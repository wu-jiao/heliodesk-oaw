// Public read-only actions TariffLedger shares with any peer site on the Open Agentic Web.
// Runs inside a hidden iframe on TariffLedger's own origin; exposes only public tariff facts.
import { TariffData } from "../js/tariff-data.js";
import { trustedHtml } from "../runtime/trusted-types.js";

class TariffBridgeActions {
  static EVERY_SITE = ["*"];
  static PAGE = new URL("../index.html", import.meta.url).href;

  static registerActions(actions) {
    actions.register(TariffBridgeActions.getCatalogAction());
    actions.register(TariffBridgeActions.lookupRegionAction());
    actions.register(TariffBridgeActions.estimateIncentivesAction());
  }

  static getCatalogAction() {
    return {
      name: "get_tariff_catalog",
      description: "Read TariffLedger's public registry of 12 supported solar tariff regions, program names, retail/export rates, policy digests, and public page links. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: TariffBridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: TariffBridgeActions.readCatalog,
    };
  }

  static lookupRegionAction() {
    return {
      name: "lookup_region_tariff",
      description: "Read the verified 2026 residential retail rate, TOU spread, solar export/feed-in rate, statutory incentive rules, fair installed $/W benchmark range, verbatim regulatory quote, official source URL, and policy digest for one region. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: TariffBridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["regionId"],
        properties: {
          regionId: {
            type: "string",
            enum: TariffData.regionIds(),
            description: "Region identifier from website_get_tariff_catalog.",
          },
        },
      },
      execute: (args) => {
        const region = TariffData.findRegion(args.regionId);
        if (!region) {
          return { ok: false, field: "regionId", reason: `Unknown region "${args.regionId}".` };
        }
        return { ok: true, region: TariffData.formatRegionRecord(region) };
      },
    };
  }

  static estimateIncentivesAction() {
    return {
      name: "estimate_incentives",
      description: "Deterministically calculate statutory solar and battery incentives, net cost after rebates or VAT exemption, and regional fair installed price benchmark for a region, kW size, battery kWh, and gross quote in USD. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: TariffBridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["regionId", "systemKw", "grossQuoteUsd"],
        properties: {
          regionId: {
            type: "string",
            enum: TariffData.regionIds(),
            description: "Region identifier from website_get_tariff_catalog.",
          },
          systemKw: {
            type: "number",
            minimum: 1,
            maximum: 50,
            description: "Solar array size in kW DC.",
          },
          batteryKwh: {
            type: "number",
            minimum: 0,
            maximum: 60,
            description: "Home battery capacity in kWh.",
          },
          grossQuoteUsd: {
            type: "number",
            minimum: 500,
            maximum: 250000,
            description: "Installer gross quote in USD before incentives.",
          },
        },
      },
      execute: (args) => TariffData.estimateIncentives(args),
    };
  }

  static async readCatalog() {
    let scopeNote = "Source-cited 2026 residential utility tariff, export credit, and solar incentive registry.";
    try {
      const page = await TariffBridgeActions.readPage(TariffBridgeActions.PAGE);
      const noteEl = page.querySelector("#tariff-scope-note");
      if (noteEl && noteEl.textContent.trim()) {
        scopeNote = noteEl.textContent.trim();
      }
    } catch {
      // Fallback safely when running outside a DOMParser environment.
    }
    return {
      catalogVersion: TariffData.VERSION,
      regions: TariffData.REGIONS.map((r) => ({
        id: r.id,
        name: r.name,
        city: r.city,
        country: r.country,
        programName: r.programName,
        retailRateFormatted: `$${r.retailRateUsdKwh.toFixed(3)}/kWh`,
        exportRateFormatted: `$${r.exportRateUsdKwh.toFixed(3)}/kWh`,
        netMeteringType: r.netMeteringType,
        policyDigest: TariffData.policyFingerprint(r),
      })),
      pageFacts: {
        scopeNote,
        catalogVersion: TariffData.VERSION,
        pageUrl: TariffBridgeActions.PAGE,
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

export const registerActions = TariffBridgeActions.registerActions;
