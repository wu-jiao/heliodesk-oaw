// Public read-only actions HelioDesk shares with any peer site on the Open Agentic Web.
// Runs inside a hidden frame on HelioDesk's origin; exposes zero private visitor data.
import { SolarPhysics } from "../js/solar-physics.js";
import { trustedHtml } from "../runtime/trusted-types.js";

class HelioBridgeActions {
  static EVERY_SITE = ["*"];
  static PAGE = new URL("../index.html", import.meta.url).href;

  static registerActions(actions) {
    actions.register(HelioBridgeActions.getSolarStateAction());
    actions.register(HelioBridgeActions.evaluateQuoteAction());
  }

  static getSolarStateAction() {
    return {
      name: "get_solar_state",
      description: "Read HelioDesk's public catalog of 12 supported solar regions, baseline regional utility benchmarks, and public page links. Changes nothing and exposes no private homeowner data.",
      effect: "read",
      availability: "bridge",
      callerOrigins: HelioBridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: HelioBridgeActions.readPublicState,
    };
  }

  static evaluateQuoteAction() {
    return {
      name: "evaluate_quote",
      description: "Run HelioDesk's deterministic PVWatts-style physics, 25-year cashflow, and anti-hype solar quote audit for any supported region, solar kW, battery kWh, and installer quote in USD. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: HelioBridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["regionId", "systemKw", "quotedPriceUsd"],
        properties: {
          regionId: {
            type: "string",
            enum: SolarPhysics.regionIds(),
            description: "Region id from website_get_solar_state.",
          },
          systemKw: {
            type: "number",
            minimum: 1,
            maximum: 30,
            description: "Solar PV size in kW DC.",
          },
          batteryKwh: {
            type: "number",
            minimum: 0,
            maximum: 50,
            description: "Battery storage size in kWh.",
          },
          quotedPriceUsd: {
            type: "number",
            minimum: 500,
            maximum: 250000,
            description: "Installer gross quote in USD.",
          },
          incentiveUsd: {
            type: "number",
            minimum: 0,
            maximum: 250000,
            description: "Optional verified statutory incentive in USD.",
          },
          claimedAnnualKwh: {
            type: "number",
            minimum: 100,
            maximum: 100000,
            description: "Optional installer-claimed Year-1 kWh generation.",
          },
          claimedPaybackYears: {
            type: "number",
            minimum: 0.5,
            maximum: 40,
            description: "Optional installer-claimed payback period in years.",
          },
        },
      },
      execute: (args) => SolarPhysics.evaluate(args),
    };
  }

  static async readPublicState() {
    let scopeNote = "Deterministic PVWatts-style solar & battery quote anti-hype workbench.";
    let tariffLedgerPageUrl = "";
    try {
      const page = await HelioBridgeActions.readPage(HelioBridgeActions.PAGE);
      const noteEl = page.querySelector("#heliodesk-scope-note");
      if (noteEl && noteEl.textContent.trim()) scopeNote = noteEl.textContent.trim();
      const linkEl = page.querySelector("#tariffledger-link");
      if (linkEl) tariffLedgerPageUrl = linkEl.href;
    } catch {
      // Fallback safely when running outside a DOMParser environment.
    }
    return {
      supportedRegions: SolarPhysics.REGIONS.map((r) => ({
        id: r.id,
        city: r.city,
        regionName: r.regionName,
        defaultRetailRate: r.defaultRetailRate,
        defaultExportRate: r.defaultExportRate,
        benchmarkRangeFormatted: `$${r.benchmarkLowPerW.toFixed(2)}–$${r.benchmarkHighPerW.toFixed(2)}/W`,
      })),
      pageFacts: {
        scopeNote,
        tariffLedgerPageUrl,
        pageUrl: HelioBridgeActions.PAGE,
      },
    };
  }

  static async readPage(url) {
    if (typeof DOMParser === "undefined") {
      throw new Error("Reading the site's page needs a browser.");
    }
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`The site's page answered ${response.status}.`);
    }
    const page = new DOMParser().parseFromString(trustedHtml(await response.text()), "text/html");
    const base = page.createElement("base");
    base.href = url;
    page.head.prepend(base);
    return page;
  }
}

export const registerActions = HelioBridgeActions.registerActions;
