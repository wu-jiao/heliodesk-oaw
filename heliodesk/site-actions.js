// Registers HelioDesk's site operations with the browser agent runtime.
import { HelioApp } from "./js/heliodesk-page.js";

class HelioSiteActions {
  static registerActions(actions) {
    actions.register(HelioSiteActions.getSolarStateAction());
    actions.register(HelioSiteActions.evaluateQuoteAction());
    actions.register(HelioSiteActions.updateSystemConfigAction());
    actions.register(HelioSiteActions.sealRfpDossierAction());
  }

  static getSolarStateAction() {
    return {
      name: "get_solar_state",
      description: "Read the current HelioDesk workbench configuration, physics generation and payback evaluation, anti-hype verdict and flags, supported 12 regions, page version, sealed dossier count, and partner links. Changes nothing. Call it before answering about the current quote or page state, and again in each turn that needs the current version.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => HelioApp.page.getState(),
    };
  }

  static evaluateQuoteAction() {
    return {
      name: "evaluate_quote",
      description: "Run a read-only deterministic PVWatts-style physics, 25-year cashflow, and anti-hype quote audit for any region, solar kW, battery kWh, and installer quote without changing the workbench page. Returns generation, self-consumption, payback, fair price benchmark, and hype flags.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["regionId", "systemKw", "quotedPriceUsd"],
        properties: {
          regionId: {
            type: "string",
            enum: HelioApp.page.regionIds(),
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
            description: "Battery storage size in kWh (default 0).",
          },
          azimuth: {
            type: "string",
            enum: ["N", "S", "E", "W", "FLAT"],
            description: "Roof facing direction.",
          },
          tiltDeg: {
            type: "number",
            minimum: 0,
            maximum: 60,
            description: "Roof tilt angle in degrees.",
          },
          shadingLossPct: {
            type: "number",
            minimum: 0,
            maximum: 45,
            description: "Estimated shading loss percentage.",
          },
          annualUsageKwh: {
            type: "number",
            minimum: 1000,
            maximum: 60000,
            description: "Annual household electricity consumption in kWh.",
          },
          retailRateUsd: {
            type: "number",
            minimum: 0.03,
            maximum: 1.5,
            description: "Retail electricity import rate in USD/kWh.",
          },
          exportRateUsd: {
            type: "number",
            minimum: 0,
            maximum: 1.0,
            description: "Solar export / feed-in credit in USD/kWh.",
          },
          quotedPriceUsd: {
            type: "number",
            minimum: 500,
            maximum: 250000,
            description: "Installer gross quote in USD before incentives.",
          },
          incentiveUsd: {
            type: "number",
            minimum: 0,
            maximum: 250000,
            description: "Verified statutory incentive/rebate in USD.",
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
      execute: (args) => HelioApp.page.evaluateQuote(args),
    };
  }

  static updateSystemConfigAction() {
    return {
      name: "update_system_config",
      description: "Call it only when the visitor asks to update the visible HelioDesk workbench inputs and charts. Updates any supplied system, tariff, quote, or installer-claim fields, re-renders the SVG charts, and returns the new evaluation and incremented page version.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          regionId: {
            type: "string",
            enum: HelioApp.page.regionIds(),
            description: "Region id to load on the workbench.",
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
            description: "Battery storage capacity in kWh.",
          },
          azimuth: {
            type: "string",
            enum: ["N", "S", "E", "W", "FLAT"],
            description: "Roof azimuth direction.",
          },
          tiltDeg: {
            type: "number",
            minimum: 0,
            maximum: 60,
            description: "Roof tilt in degrees.",
          },
          shadingLossPct: {
            type: "number",
            minimum: 0,
            maximum: 45,
            description: "Shading loss percentage.",
          },
          annualUsageKwh: {
            type: "number",
            minimum: 1000,
            maximum: 60000,
            description: "Annual household electricity consumption in kWh.",
          },
          retailRateUsd: {
            type: "number",
            minimum: 0.03,
            maximum: 1.5,
            description: "Retail electricity rate in USD/kWh.",
          },
          exportRateUsd: {
            type: "number",
            minimum: 0,
            maximum: 1.0,
            description: "Solar export credit in USD/kWh.",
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
            description: "Verified statutory incentive in USD.",
          },
          claimedAnnualKwh: {
            type: "number",
            minimum: 100,
            maximum: 100000,
            description: "Installer-claimed Year-1 kWh generation.",
          },
          claimedPaybackYears: {
            type: "number",
            minimum: 0.5,
            maximum: 40,
            description: "Installer-claimed payback in years.",
          },
        },
      },
      execute: (args) => HelioApp.page.updateSystemConfig(args),
    };
  }

  static sealRfpDossierAction() {
    return {
      name: "seal_rfp_dossier",
      description: "Irreversibly lock and seal an Anti-Hype Solar Audit & RFP Dossier for the current workbench configuration with a tamper-evident digest. First ask the visitor for a short projectTitle. In the same turn you call this, call website_get_solar_state first to get the current version and fairRangeUsd.high (expectedFairMaxUsd). The browser asks the visitor to confirm before running. Its private seal code is stored in private context.",
      effect: "irreversible",
      slyData: {
        reads: ["homeowner_ref"],
        writes: ["dossier_seal_code"],
      },
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["projectTitle", "expectedVersion"],
        properties: {
          projectTitle: {
            type: "string",
            minLength: 3,
            maxLength: 80,
            description: "Short title provided by the visitor for the sealed RFP dossier.",
          },
          expectedVersion: {
            type: "integer",
            minimum: 1,
            description: "Latest page version from website_get_solar_state in this turn.",
          },
          expectedFairMaxUsd: {
            type: "number",
            minimum: 500,
            maximum: 250000,
            description: "Optional fairRangeUsd.high from website_get_solar_state to guard against benchmark drift.",
          },
        },
      },
      execute: (args, context) => HelioApp.page.sealRfpDossier(args, context),
    };
  }
}

export const registerActions = HelioSiteActions.registerActions;
