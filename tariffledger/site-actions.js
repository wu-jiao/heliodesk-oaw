// Registers TariffLedger's operations with the browser agent runtime.
import { TariffApp } from "./js/tariff-page.js";

class TariffSiteActions {
  static registerActions(actions) {
    actions.register(TariffSiteActions.getCatalogAction());
    actions.register(TariffSiteActions.lookupRegionAction());
    actions.register(TariffSiteActions.estimateIncentivesAction());
    actions.register(TariffSiteActions.selectRegionAction());
    actions.register(TariffSiteActions.sealCitationAction());
  }

  static getCatalogAction() {
    return {
      name: "get_tariff_catalog",
      description: "Read the TariffLedger registry of all 12 supported residential solar regions, current selected region, page version, sealed citation count, and official page links. Changes nothing. Call it before answering about available regions or page state, and again in each turn that needs the current version.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: () => TariffApp.page.getCatalog(),
    };
  }

  static lookupRegionAction() {
    return {
      name: "lookup_region_tariff",
      description: "Read the verified 2026 residential retail rate, peak/off-peak TOU rates, solar export/feed-in tariff, statutory incentive rules, benchmark installed $/W range, verbatim regulatory quote, official source URL, and policy digest for one region. Changes nothing on the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["regionId"],
        properties: {
          regionId: {
            type: "string",
            enum: TariffApp.page.regionIds(),
            description: "Region identifier from website_get_tariff_catalog.",
          },
        },
      },
      execute: (args) => TariffApp.page.lookupRegion(args.regionId),
    };
  }

  static estimateIncentivesAction() {
    return {
      name: "estimate_incentives",
      description: "Deterministically calculate statutory solar and battery incentives, net system cost after rebates or VAT relief, and regional fair installed price benchmark for a given region, system size in kW DC, battery kWh, and gross installer quote in USD. Changes nothing on the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["regionId", "systemKw", "grossQuoteUsd"],
        properties: {
          regionId: {
            type: "string",
            enum: TariffApp.page.regionIds(),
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
            description: "Home battery capacity in kWh (0 if solar only).",
          },
          grossQuoteUsd: {
            type: "number",
            minimum: 500,
            maximum: 250000,
            description: "Installer gross quoted price in USD before incentives.",
          },
        },
      },
      execute: (args) => TariffApp.page.estimateIncentives(args),
    };
  }

  static selectRegionAction() {
    return {
      name: "select_region",
      description: "Call it only when the visitor asks to switch or highlight a region on the TariffLedger page. Updates the visible region inspector and increments the page version. Returns the updated region record and new version.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["regionId"],
        properties: {
          regionId: {
            type: "string",
            enum: TariffApp.page.regionIds(),
            description: "Region identifier to display on the page.",
          },
        },
      },
      execute: (args) => TariffApp.page.selectRegion(args.regionId),
    };
  }

  static sealCitationAction() {
    return {
      name: "seal_tariff_citation",
      description: "Irreversibly lock and seal a timestamped TariffLedger regulatory citation record for a region into the session ledger with its policy digest. First ask the visitor for a short projectLabel. In the same turn you call this, call website_get_tariff_catalog first to get the latest version and pass it as expectedVersion. The browser asks the visitor to confirm before running. Returns the citation receipt; its private seal code is stored in private context.",
      effect: "irreversible",
      slyData: {
        reads: [],
        writes: ["citation_seal_code"],
      },
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["regionId", "projectLabel", "expectedVersion"],
        properties: {
          regionId: {
            type: "string",
            enum: TariffApp.page.regionIds(),
            description: "Region identifier to cite and seal.",
          },
          projectLabel: {
            type: "string",
            minLength: 2,
            maxLength: 80,
            description: "Short label supplied by the visitor for this citation record.",
          },
          expectedVersion: {
            type: "integer",
            minimum: 1,
            description: "Current page version from website_get_tariff_catalog in this turn.",
          },
        },
      },
      execute: (args) => TariffApp.page.sealCitation(args),
    };
  }
}

export const registerActions = TariffSiteActions.registerActions;
