// Pure data and deterministic tariff/incentive calculator for TariffLedger.
// No DOM dependencies: imported by both the page script and bridge/bridge-actions.js.

export class TariffData {
  static VERSION = "2026.12";

  static REGIONS = [
    {
      id: "us-ca",
      name: "California (PG&E / SCE / SDG&E)",
      city: "Los Angeles, CA",
      country: "United States",
      lat: 34.1,
      lon: -118.2,
      currency: "USD",
      programName: "CPUC Net Billing Tariff (NBT / NEM 3.0) + SGIP Storage",
      effectivePeriod: "2026 Residential Schedule",
      netMeteringType: "net_billing",
      retailRateUsdKwh: 0.42,
      peakRateUsdKwh: 0.56,
      offPeakRateUsdKwh: 0.31,
      exportRateUsdKwh: 0.08,
      incentiveType: "storage_rebate",
      incentiveRatePct: 0,
      fixedRebatePerKwUsd: 0,
      batteryBonusPerKwhUsd: 150,
      maxIncentiveUsd: 4500,
      vatExemptPct: 0,
      benchmarkUsdPerWattLow: 2.65,
      benchmarkUsdPerWattHigh: 3.45,
      verbatimQuote: "Under CPUC Decision 22-12-056 (Net Billing Tariff), residential solar exports are credited at Avoided Cost Calculator (ACC) hourly values averaging ~75% lower than retail import rates, making battery self-consumption critical for payback.",
      sourceName: "California Public Utilities Commission (CPUC)",
      sourceUrl: "https://www.cpuc.ca.gov/industries-and-topics/electrical-energy/demand-side-management/net-energy-metering",
    },
    {
      id: "us-az",
      name: "Arizona (APS / SRP)",
      city: "Phoenix, AZ",
      country: "United States",
      lat: 33.4,
      lon: -112.1,
      currency: "USD",
      programName: "APS Resource Comparison Proxy (RCP) + AZ State Solar Credit",
      effectivePeriod: "2026 Residential Schedule",
      netMeteringType: "net_billing",
      retailRateUsdKwh: 0.16,
      peakRateUsdKwh: 0.28,
      offPeakRateUsdKwh: 0.11,
      exportRateUsdKwh: 0.076,
      incentiveType: "state_credit",
      incentiveRatePct: 25,
      fixedRebatePerKwUsd: 0,
      batteryBonusPerKwhUsd: 0,
      maxIncentiveUsd: 1000,
      vatExemptPct: 0,
      benchmarkUsdPerWattLow: 2.35,
      benchmarkUsdPerWattHigh: 3.10,
      verbatimQuote: "Arizona A.R.S. § 43-1083 provides a 25% state personal income tax credit capped at $1,000 for residential solar installations; APS credits excess generation at the Resource Comparison Proxy rate locked for 10 years upon interconnection.",
      sourceName: "Arizona Department of Revenue / APS",
      sourceUrl: "https://azdor.gov/tax-credits/credit-solar-energy-devices",
    },
    {
      id: "us-tx",
      name: "Texas (ERCOT / Austin Energy)",
      city: "Austin, TX",
      country: "United States",
      lat: 30.3,
      lon: -97.7,
      currency: "USD",
      programName: "Austin Energy Value of Solar (VoS) + Solar Rebate",
      effectivePeriod: "2026 Residential Schedule",
      netMeteringType: "value_of_solar",
      retailRateUsdKwh: 0.15,
      peakRateUsdKwh: 0.19,
      offPeakRateUsdKwh: 0.12,
      exportRateUsdKwh: 0.099,
      incentiveType: "flat_utility_rebate",
      incentiveRatePct: 0,
      fixedRebatePerKwUsd: 350,
      batteryBonusPerKwhUsd: 0,
      maxIncentiveUsd: 2500,
      vatExemptPct: 0,
      benchmarkUsdPerWattLow: 2.30,
      benchmarkUsdPerWattHigh: 3.05,
      verbatimQuote: "Austin Energy credits 100% of solar production at the annually reviewed Value of Solar tariff ($0.0991/kWh) while offering a residential solar rebate up to $2,500 after completing solar education.",
      sourceName: "Austin Energy Residential Solar",
      sourceUrl: "https://austinenergy.com/green-power/solar-solutions/for-your-home",
    },
    {
      id: "de-by",
      name: "Germany (Bavaria / Nationwide EEG)",
      city: "Munich, Germany",
      country: "Germany",
      lat: 48.1,
      lon: 11.6,
      currency: "USD",
      programName: "EEG 2026 Einspeisevergütung + 0% MwSt (§ 12 Abs. 3 UStG)",
      effectivePeriod: "2026 Residential Schedule",
      netMeteringType: "feed_in_tariff",
      retailRateUsdKwh: 0.39,
      peakRateUsdKwh: 0.43,
      offPeakRateUsdKwh: 0.34,
      exportRateUsdKwh: 0.085,
      incentiveType: "vat_exemption",
      incentiveRatePct: 0,
      fixedRebatePerKwUsd: 0,
      batteryBonusPerKwhUsd: 0,
      maxIncentiveUsd: 12000,
      vatExemptPct: 19,
      benchmarkUsdPerWattLow: 1.55,
      benchmarkUsdPerWattHigh: 2.25,
      verbatimQuote: "Under § 12 Abs. 3 UStG, residential PV systems and storage up to 30 kWp qualify for 0% VAT (saving 19% gross), while Bundesnetzagentur EEG partial feed-in tariffs pay ~€0.078/kWh (~$0.085/kWh) for 20 years.",
      sourceName: "Bundesnetzagentur (EEG)",
      sourceUrl: "https://www.bundesnetzagentur.de/DE/Fachthemen/ElektrizitaetundGas/ErneuerbareEnergien/EEG_Foerderung/start.html",
    },
    {
      id: "uk-ldn",
      name: "United Kingdom (Great Britain SEG)",
      city: "London, UK",
      country: "United Kingdom",
      lat: 51.5,
      lon: -0.1,
      currency: "USD",
      programName: "Smart Export Guarantee (SEG) + 0% VAT on Solar & Batteries",
      effectivePeriod: "2026 Residential Schedule",
      netMeteringType: "feed_in_tariff",
      retailRateUsdKwh: 0.32,
      peakRateUsdKwh: 0.44,
      offPeakRateUsdKwh: 0.14,
      exportRateUsdKwh: 0.18,
      incentiveType: "vat_exemption",
      incentiveRatePct: 0,
      fixedRebatePerKwUsd: 0,
      batteryBonusPerKwhUsd: 0,
      maxIncentiveUsd: 10000,
      vatExemptPct: 20,
      benchmarkUsdPerWattLow: 1.75,
      benchmarkUsdPerWattHigh: 2.50,
      verbatimQuote: "HMRC Energy-Saving Materials relief applies 0% VAT through March 2027 to residential solar panels and standalone/retrofitted home batteries; Ofgem Smart Export Guarantee licensees pay competitive export tariffs (typically 12–15p/kWh).",
      sourceName: "Ofgem Smart Export Guarantee / GOV.UK",
      sourceUrl: "https://www.ofgem.gov.uk/environmental-and-social-schemes/smart-export-guarantee-seg",
    },
    {
      id: "jp-tyo",
      name: "Japan (Tokyo / TEPCO Area)",
      city: "Tokyo, Japan",
      country: "Japan",
      lat: 35.7,
      lon: 139.7,
      currency: "USD",
      programName: "METI Residential FIT (<10 kW) + Tokyo Metropolitan Solar Subsidy",
      effectivePeriod: "FY2026 Schedule",
      netMeteringType: "feed_in_tariff",
      retailRateUsdKwh: 0.26,
      peakRateUsdKwh: 0.31,
      offPeakRateUsdKwh: 0.19,
      exportRateUsdKwh: 0.10,
      incentiveType: "per_kw_and_battery",
      incentiveRatePct: 0,
      fixedRebatePerKwUsd: 650,
      batteryBonusPerKwhUsd: 180,
      maxIncentiveUsd: 5500,
      vatExemptPct: 0,
      benchmarkUsdPerWattLow: 1.80,
      benchmarkUsdPerWattHigh: 2.60,
      verbatimQuote: "METI residential surplus FIT (<10 kW) applies a 10-year fixed purchase period while Tokyo Metropolitan Government subsidies stack per-kW PV and per-kWh battery grants for qualifying urban roofs.",
      sourceName: "METI Agency for Natural Resources and Energy",
      sourceUrl: "https://www.enecho.meti.go.jp/category/saving_and_new/saiene/kaitori/",
    },
    {
      id: "au-syd",
      name: "Australia (New South Wales / Ausgrid)",
      city: "Sydney, Australia",
      country: "Australia",
      lat: -33.9,
      lon: 151.2,
      currency: "USD",
      programName: "Federal SRES Small-scale Technology Certificates (STCs) + Battery Program",
      effectivePeriod: "2026 Residential Schedule",
      netMeteringType: "feed_in_tariff",
      retailRateUsdKwh: 0.25,
      peakRateUsdKwh: 0.38,
      offPeakRateUsdKwh: 0.15,
      exportRateUsdKwh: 0.045,
      incentiveType: "per_kw_and_battery",
      incentiveRatePct: 0,
      fixedRebatePerKwUsd: 260,
      batteryBonusPerKwhUsd: 210,
      maxIncentiveUsd: 6500,
      vatExemptPct: 0,
      benchmarkUsdPerWattLow: 0.95,
      benchmarkUsdPerWattHigh: 1.50,
      verbatimQuote: "Clean Energy Regulator STCs provide an upfront point-of-sale discount scaling with system kW and postcode zone, while low midday feed-in tariffs (~A$0.05–0.07/kWh) make battery shifting essential.",
      sourceName: "Australian Clean Energy Regulator",
      sourceUrl: "https://cer.gov.au/schemes/renewable-energy-target/small-scale-renewable-energy-scheme",
    },
    {
      id: "es-mad",
      name: "Spain (Peninsula / RD 244/2019)",
      city: "Madrid, Spain",
      country: "Spain",
      lat: 40.4,
      lon: -3.7,
      currency: "USD",
      programName: "Compensación Simplificada (RD 244/2019) + IBI Municipal Rebate",
      effectivePeriod: "2026 Residential Schedule",
      netMeteringType: "net_billing",
      retailRateUsdKwh: 0.23,
      peakRateUsdKwh: 0.30,
      offPeakRateUsdKwh: 0.14,
      exportRateUsdKwh: 0.07,
      incentiveType: "percentage_grant",
      incentiveRatePct: 20,
      fixedRebatePerKwUsd: 0,
      batteryBonusPerKwhUsd: 0,
      maxIncentiveUsd: 3500,
      vatExemptPct: 0,
      benchmarkUsdPerWattLow: 1.35,
      benchmarkUsdPerWattHigh: 1.95,
      verbatimQuote: "Royal Decree 244/2019 enables simplified surplus compensation against the energy term of monthly bills (capped at zero energy charge per billing cycle), paired with regional IRPF energy efficiency deductions.",
      sourceName: "IDAE / MITECO Spain",
      sourceUrl: "https://www.idae.es/tecnologias/energias-renovables/uso-electrico/autoconsumo",
    },
    {
      id: "sg-sin",
      name: "Singapore (SP Group)",
      city: "Singapore",
      country: "Singapore",
      lat: 1.3,
      lon: 103.8,
      currency: "USD",
      programName: "EMA Enhanced Central Intermediary Scheme (ECIS)",
      effectivePeriod: "2026 Residential Schedule",
      netMeteringType: "net_billing",
      retailRateUsdKwh: 0.24,
      peakRateUsdKwh: 0.24,
      offPeakRateUsdKwh: 0.24,
      exportRateUsdKwh: 0.16,
      incentiveType: "none",
      incentiveRatePct: 0,
      fixedRebatePerKwUsd: 0,
      batteryBonusPerKwhUsd: 0,
      maxIncentiveUsd: 0,
      vatExemptPct: 0,
      benchmarkUsdPerWattLow: 1.65,
      benchmarkUsdPerWattHigh: 2.35,
      verbatimQuote: "Under EMA's Simplified Credit Treatment / ECIS, residential solar owners selling excess electricity to the grid receive credits based on the prevailing low-tension tariff less grid charges (no direct capital subsidy).",
      sourceName: "Energy Market Authority (EMA) Singapore",
      sourceUrl: "https://www.ema.gov.sg/our-energy-story/energy-supply/solar",
    },
    {
      id: "cn-sh",
      name: "China (Shanghai State Grid)",
      city: "Shanghai, China",
      country: "China",
      lat: 31.2,
      lon: 121.5,
      currency: "USD",
      programName: "Residential Distributed PV Self-Consumption + Desulfurized Coal Benchmark",
      effectivePeriod: "2026 Schedule",
      netMeteringType: "feed_in_tariff",
      retailRateUsdKwh: 0.095,
      peakRateUsdKwh: 0.125,
      offPeakRateUsdKwh: 0.055,
      exportRateUsdKwh: 0.058,
      incentiveType: "none",
      incentiveRatePct: 0,
      fixedRebatePerKwUsd: 0,
      batteryBonusPerKwhUsd: 0,
      maxIncentiveUsd: 0,
      vatExemptPct: 0,
      benchmarkUsdPerWattLow: 0.55,
      benchmarkUsdPerWattHigh: 0.90,
      verbatimQuote: "Residential distributed PV connects under 'self-generation with surplus to grid' (自发自用、余电上网); exported kWh settle at the local provincial desulfurized coal benchmark (~¥0.4155/kWh in Shanghai).",
      sourceName: "National Energy Administration (NEA) / State Grid",
      sourceUrl: "https://www.nea.gov.cn/",
    },
    {
      id: "in-blr",
      name: "India (Karnataka / BESCOM)",
      city: "Bengaluru, India",
      country: "India",
      lat: 13.0,
      lon: 77.6,
      currency: "USD",
      programName: "PM Surya Ghar: Muft Bijli Yojana + BESCOM Net Metering",
      effectivePeriod: "2026 Residential Schedule",
      netMeteringType: "net_metering",
      retailRateUsdKwh: 0.10,
      peakRateUsdKwh: 0.12,
      offPeakRateUsdKwh: 0.08,
      exportRateUsdKwh: 0.048,
      incentiveType: "tiered_grant",
      incentiveRatePct: 0,
      fixedRebatePerKwUsd: 310,
      batteryBonusPerKwhUsd: 0,
      maxIncentiveUsd: 930,
      vatExemptPct: 0,
      benchmarkUsdPerWattLow: 0.60,
      benchmarkUsdPerWattHigh: 0.95,
      verbatimQuote: "PM Surya Ghar provides a direct central subsidy of ₹30,000/kW up to 2 kW and ₹18,000 for the 3rd kW (capped at ₹78,000, ~$930 USD) for DCR-compliant residential rooftop systems.",
      sourceName: "MNRE National Portal for Rooftop Solar",
      sourceUrl: "https://pmsuryaghar.gov.in/",
    },
    {
      id: "fr-par",
      name: "France (Enedis / EDF OA)",
      city: "Paris, France",
      country: "France",
      lat: 48.9,
      lon: 2.4,
      currency: "USD",
      programName: "EDF OA Prime à l'Autoconsommation + Surplus Tariff",
      effectivePeriod: "2026 Residential Schedule",
      netMeteringType: "self_consumption_bonus",
      retailRateUsdKwh: 0.27,
      peakRateUsdKwh: 0.30,
      offPeakRateUsdKwh: 0.22,
      exportRateUsdKwh: 0.135,
      incentiveType: "per_kw_bonus",
      incentiveRatePct: 0,
      fixedRebatePerKwUsd: 240,
      batteryBonusPerKwhUsd: 0,
      maxIncentiveUsd: 2200,
      vatExemptPct: 10,
      benchmarkUsdPerWattLow: 1.85,
      benchmarkUsdPerWattHigh: 2.65,
      verbatimQuote: "France's CRE tariff order grants a per-kWp self-consumption investment bonus paid after Year 1 alongside a 20-year EDF Obligation d'Achat surplus purchase contract and reduced 10% VAT for systems <=3 kWp.",
      sourceName: "Commission de Régulation de l'Énergie (CRE)",
      sourceUrl: "https://www.cre.fr/",
    },
  ];

  static regionIds() {
    return TariffData.REGIONS.map((r) => r.id);
  }

  static findRegion(regionId) {
    return TariffData.REGIONS.find((r) => r.id === regionId) || null;
  }

  /**
   * Deterministic canonical hash (synchronous hex digest) for policy tamper checks.
   * For sealed dossiers in the browser, Web Crypto SHA-256 is also computed.
   */
  static policyFingerprint(region) {
    const canonical = JSON.stringify({
      id: region.id,
      programName: region.programName,
      retailRateUsdKwh: region.retailRateUsdKwh,
      exportRateUsdKwh: region.exportRateUsdKwh,
      incentiveRatePct: region.incentiveRatePct,
      fixedRebatePerKwUsd: region.fixedRebatePerKwUsd,
      batteryBonusPerKwhUsd: region.batteryBonusPerKwhUsd,
      maxIncentiveUsd: region.maxIncentiveUsd,
      vatExemptPct: region.vatExemptPct,
      verbatimQuote: region.verbatimQuote,
    });
    let h1 = 0xdeadbeef ^ canonical.length;
    let h2 = 0x41c6ce57 ^ canonical.length;
    for (let i = 0; i < canonical.length; i += 1) {
      const ch = canonical.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    const hex = (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
    return `tl-v1-${hex}`;
  }

  static formatRegionRecord(region) {
    return {
      ...region,
      policyDigest: TariffData.policyFingerprint(region),
      retailRateFormatted: `$${region.retailRateUsdKwh.toFixed(3)}/kWh`,
      exportRateFormatted: `$${region.exportRateUsdKwh.toFixed(3)}/kWh`,
      benchmarkRangeFormatted: `$${region.benchmarkUsdPerWattLow.toFixed(2)}–$${region.benchmarkUsdPerWattHigh.toFixed(2)}/W`,
    };
  }

  /**
   * Deterministically compute statutory incentives and net system cost.
   */
  static estimateIncentives({ regionId, systemKw, batteryKwh = 0, grossQuoteUsd }) {
    const region = TariffData.findRegion(regionId);
    if (!region) {
      return { ok: false, field: "regionId", reason: `Unknown region "${regionId}". Choose a region from the TariffLedger catalog.` };
    }
    const kw = Number(systemKw);
    const bat = Number(batteryKwh ?? 0);
    const gross = Number(grossQuoteUsd);
    if (!Number.isFinite(kw) || kw < 1 || kw > 50) {
      return { ok: false, field: "systemKw", reason: "System size must be between 1 and 50 kW DC." };
    }
    if (!Number.isFinite(bat) || bat < 0 || bat > 60) {
      return { ok: false, field: "batteryKwh", reason: "Battery capacity must be between 0 and 60 kWh." };
    }
    if (!Number.isFinite(gross) || gross < 500 || gross > 250000) {
      return { ok: false, field: "grossQuoteUsd", reason: "Gross quote must be between $500 and $250,000 USD." };
    }

    let pctIncentive = 0;
    let kwRebate = 0;
    let batteryRebate = 0;
    let vatSavings = 0;

    if (region.incentiveRatePct > 0) {
      pctIncentive = gross * (region.incentiveRatePct / 100);
    }
    if (region.fixedRebatePerKwUsd > 0) {
      const effectiveKw = region.id === "in-blr" ? Math.min(kw, 3) : kw;
      kwRebate = effectiveKw * region.fixedRebatePerKwUsd;
    }
    if (region.batteryBonusPerKwhUsd > 0 && bat > 0) {
      batteryRebate = bat * region.batteryBonusPerKwhUsd;
    }
    if (region.vatExemptPct > 0) {
      // Gross quote compared to VAT-inclusive baseline: VAT relief removes vat/(1+vat) if VAT were charged
      vatSavings = gross * (region.vatExemptPct / (100 + region.vatExemptPct));
    }

    const rawIncentive = pctIncentive + kwRebate + batteryRebate + vatSavings;
    const cappedIncentive = region.maxIncentiveUsd > 0
      ? Math.min(rawIncentive, region.maxIncentiveUsd)
      : rawIncentive;
    const incentiveAmountUsd = Math.round(cappedIncentive);
    const netCostUsd = Math.max(0, Math.round(gross - incentiveAmountUsd));
    const effectiveDiscountPct = gross > 0 ? Number(((incentiveAmountUsd / gross) * 100).toFixed(1)) : 0;

    const fairLowUsd = Math.round(kw * 1000 * region.benchmarkUsdPerWattLow + bat * 550);
    const fairHighUsd = Math.round(kw * 1000 * region.benchmarkUsdPerWattHigh + bat * 850);

    return {
      ok: true,
      regionId: region.id,
      regionName: region.name,
      programName: region.programName,
      effectivePeriod: region.effectivePeriod,
      systemKw: kw,
      batteryKwh: bat,
      grossQuoteUsd: Math.round(gross),
      grossQuoteFormatted: `$${Math.round(gross).toLocaleString("en-US")}`,
      incentiveAmountUsd,
      incentiveAmountFormatted: `$${incentiveAmountUsd.toLocaleString("en-US")}`,
      netCostUsd,
      netCostFormatted: `$${netCostUsd.toLocaleString("en-US")}`,
      effectiveDiscountPct,
      fairInstalledRangeUsd: { low: fairLowUsd, high: fairHighUsd },
      fairInstalledRangeFormatted: `$${fairLowUsd.toLocaleString("en-US")}–$${fairHighUsd.toLocaleString("en-US")}`,
      retailRateUsdKwh: region.retailRateUsdKwh,
      peakRateUsdKwh: region.peakRateUsdKwh,
      offPeakRateUsdKwh: region.offPeakRateUsdKwh,
      exportRateUsdKwh: region.exportRateUsdKwh,
      netMeteringType: region.netMeteringType,
      verbatimQuote: region.verbatimQuote,
      sourceName: region.sourceName,
      sourceUrl: region.sourceUrl,
      policyDigest: TariffData.policyFingerprint(region),
    };
  }
}
