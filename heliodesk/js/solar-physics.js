// Pure physics & anti-hype solar quote evaluator for HelioDesk.
// Zero DOM dependencies: imported by heliodesk-page.js and bridge/bridge-actions.js.

export class SolarPhysics {
  static VERSION = "2026.12";
  static MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  static DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  // NREL/PVGIS-grounded monthly average Peak Sun Hours (kWh/m²/day on horizontal plane)
  // plus baseline regional utility benchmarks & grid carbon intensity (gCO2e/kWh).
  static REGIONS = [
    {
      id: "us-ca",
      city: "Los Angeles, CA",
      regionName: "California (PG&E / SCE / SDG&E)",
      lat: 34.1,
      lon: -118.2,
      hemisphere: "N",
      monthlyPsh: [3.6, 4.4, 5.5, 6.4, 6.8, 7.1, 7.3, 6.9, 5.9, 4.9, 4.0, 3.4],
      defaultRetailRate: 0.42,
      defaultExportRate: 0.08,
      benchmarkLowPerW: 2.65,
      benchmarkHighPerW: 3.45,
      gridCarbonGPerKwh: 230,
    },
    {
      id: "us-az",
      city: "Phoenix, AZ",
      regionName: "Arizona (APS / SRP)",
      lat: 33.4,
      lon: -112.1,
      hemisphere: "N",
      monthlyPsh: [4.2, 5.0, 6.2, 7.2, 7.8, 8.1, 7.4, 6.9, 6.3, 5.4, 4.5, 3.9],
      defaultRetailRate: 0.16,
      defaultExportRate: 0.076,
      benchmarkLowPerW: 2.35,
      benchmarkHighPerW: 3.10,
      gridCarbonGPerKwh: 365,
    },
    {
      id: "us-tx",
      city: "Austin, TX",
      regionName: "Texas (ERCOT / Austin Energy)",
      lat: 30.3,
      lon: -97.7,
      hemisphere: "N",
      monthlyPsh: [3.4, 4.1, 5.0, 5.6, 6.0, 6.5, 6.6, 6.2, 5.4, 4.6, 3.7, 3.2],
      defaultRetailRate: 0.15,
      defaultExportRate: 0.099,
      benchmarkLowPerW: 2.30,
      benchmarkHighPerW: 3.05,
      gridCarbonGPerKwh: 380,
    },
    {
      id: "de-by",
      city: "Munich, Germany",
      regionName: "Germany (Bavaria / EEG 2026)",
      lat: 48.1,
      lon: 11.6,
      hemisphere: "N",
      monthlyPsh: [1.3, 2.2, 3.4, 4.5, 5.2, 5.6, 5.5, 4.8, 3.7, 2.4, 1.4, 1.1],
      defaultRetailRate: 0.39,
      defaultExportRate: 0.085,
      benchmarkLowPerW: 1.55,
      benchmarkHighPerW: 2.25,
      gridCarbonGPerKwh: 345,
    },
    {
      id: "uk-ldn",
      city: "London, UK",
      regionName: "United Kingdom (Great Britain SEG)",
      lat: 51.5,
      lon: -0.1,
      hemisphere: "N",
      monthlyPsh: [0.9, 1.6, 2.7, 3.9, 4.8, 5.1, 4.9, 4.2, 3.1, 1.9, 1.1, 0.7],
      defaultRetailRate: 0.32,
      defaultExportRate: 0.18,
      benchmarkLowPerW: 1.75,
      benchmarkHighPerW: 2.50,
      gridCarbonGPerKwh: 195,
    },
    {
      id: "jp-tyo",
      city: "Tokyo, Japan",
      regionName: "Japan (Tokyo / TEPCO Area)",
      lat: 35.7,
      lon: 139.7,
      hemisphere: "N",
      monthlyPsh: [3.0, 3.6, 4.2, 4.7, 4.9, 4.3, 4.6, 5.0, 3.8, 3.3, 2.9, 2.7],
      defaultRetailRate: 0.26,
      defaultExportRate: 0.10,
      benchmarkLowPerW: 1.80,
      benchmarkHighPerW: 2.60,
      gridCarbonGPerKwh: 440,
    },
    {
      id: "au-syd",
      city: "Sydney, Australia",
      regionName: "Australia (New South Wales / Ausgrid)",
      lat: -33.9,
      lon: 151.2,
      hemisphere: "S",
      monthlyPsh: [6.4, 5.7, 4.9, 4.0, 3.2, 2.8, 3.0, 3.8, 4.8, 5.6, 6.1, 6.5],
      defaultRetailRate: 0.25,
      defaultExportRate: 0.045,
      benchmarkLowPerW: 0.95,
      benchmarkHighPerW: 1.50,
      gridCarbonGPerKwh: 560,
    },
    {
      id: "es-mad",
      city: "Madrid, Spain",
      regionName: "Spain (Peninsula / RD 244/2019)",
      lat: 40.4,
      lon: -3.7,
      hemisphere: "N",
      monthlyPsh: [2.6, 3.5, 4.8, 5.7, 6.5, 7.3, 7.6, 6.8, 5.4, 3.9, 2.8, 2.3],
      defaultRetailRate: 0.23,
      defaultExportRate: 0.07,
      benchmarkLowPerW: 1.35,
      benchmarkHighPerW: 1.95,
      gridCarbonGPerKwh: 165,
    },
    {
      id: "sg-sin",
      city: "Singapore",
      regionName: "Singapore (SP Group)",
      lat: 1.3,
      lon: 103.8,
      hemisphere: "N",
      monthlyPsh: [4.5, 5.1, 5.0, 4.8, 4.6, 4.5, 4.5, 4.6, 4.6, 4.6, 4.2, 4.0],
      defaultRetailRate: 0.24,
      defaultExportRate: 0.16,
      benchmarkLowPerW: 1.65,
      benchmarkHighPerW: 2.35,
      gridCarbonGPerKwh: 405,
    },
    {
      id: "cn-sh",
      city: "Shanghai, China",
      regionName: "China (Shanghai State Grid)",
      lat: 31.2,
      lon: 121.5,
      hemisphere: "N",
      monthlyPsh: [2.5, 3.0, 3.8, 4.5, 4.9, 4.6, 5.3, 5.2, 4.2, 3.6, 2.9, 2.5],
      defaultRetailRate: 0.095,
      defaultExportRate: 0.058,
      benchmarkLowPerW: 0.55,
      benchmarkHighPerW: 0.90,
      gridCarbonGPerKwh: 525,
    },
    {
      id: "in-blr",
      city: "Bengaluru, India",
      regionName: "India (Karnataka / BESCOM)",
      lat: 13.0,
      lon: 77.6,
      hemisphere: "N",
      monthlyPsh: [5.4, 6.1, 6.5, 6.3, 5.9, 4.9, 4.6, 4.8, 5.1, 5.0, 4.9, 5.0],
      defaultRetailRate: 0.10,
      defaultExportRate: 0.048,
      benchmarkLowPerW: 0.60,
      benchmarkHighPerW: 0.95,
      gridCarbonGPerKwh: 650,
    },
    {
      id: "fr-par",
      city: "Paris, France",
      regionName: "France (Enedis / EDF OA)",
      lat: 48.9,
      lon: 2.4,
      hemisphere: "N",
      monthlyPsh: [1.1, 1.9, 3.1, 4.3, 5.1, 5.5, 5.4, 4.7, 3.6, 2.2, 1.3, 0.9],
      defaultRetailRate: 0.27,
      defaultExportRate: 0.135,
      benchmarkLowPerW: 1.85,
      benchmarkHighPerW: 2.65,
      gridCarbonGPerKwh: 58,
    },
  ];

  static regionIds() {
    return SolarPhysics.REGIONS.map((r) => r.id);
  }

  static findRegion(regionId) {
    return SolarPhysics.REGIONS.find((r) => r.id === regionId) || null;
  }

  /**
   * Snap coordinates to a coarse 0.1-degree (~11 km) privacy grid cell so
   * exact home addresses never leave the browser.
   */
  static snapToPrivacyCell(lat, lon) {
    const cLat = Math.round(Number(lat) * 10) / 10;
    const cLon = Math.round(Number(lon) * 10) / 10;
    return {
      lat: cLat,
      lon: cLon,
      label: `${cLat.toFixed(1)}°, ${cLon.toFixed(1)}° (~11 km cell)`,
    };
  }

  /**
   * Orientation & tilt performance multiplier relative to optimal fixed array.
   */
  static orientationFactor(region, azimuth, tiltDeg) {
    const optAzimuth = region.hemisphere === "S" ? "N" : "S";
    const optTilt = Math.min(45, Math.max(10, Math.abs(region.lat) * 0.85));
    const tiltPenalty = Math.min(0.18, Math.abs(tiltDeg - optTilt) * 0.0028);

    let azFactor = 1.0;
    if (azimuth === optAzimuth) {
      azFactor = 1.07; // Tilted toward equator beats horizontal GHI slightly
    } else if (azimuth === "E" || azimuth === "W") {
      azFactor = 0.91;
    } else if (azimuth === "FLAT") {
      azFactor = 0.96;
    } else {
      // Facing away from equator
      azFactor = 0.72;
    }
    return Number((azFactor * (1 - tiltPenalty)).toFixed(3));
  }

  static validateInput(raw) {
    if (!raw || typeof raw !== "object") {
      return { ok: false, field: "regionId", reason: "Solar evaluation parameters are required." };
    }
    const region = SolarPhysics.findRegion(raw.regionId);
    if (!region) {
      return { ok: false, field: "regionId", reason: `Unknown region "${raw.regionId}". Valid IDs: ${SolarPhysics.regionIds().join(", ")}.` };
    }
    const systemKw = Number(raw.systemKw);
    const batteryKwh = Number(raw.batteryKwh ?? 0);
    const tiltDeg = Number(raw.tiltDeg ?? 25);
    const shadingLossPct = Number(raw.shadingLossPct ?? 5);
    const annualUsageKwh = Number(raw.annualUsageKwh ?? 9000);
    const retailRateUsd = Number(raw.retailRateUsd ?? region.defaultRetailRate);
    const exportRateUsd = Number(raw.exportRateUsd ?? region.defaultExportRate);
    const quotedPriceUsd = Number(raw.quotedPriceUsd);
    const incentiveUsd = Number(raw.incentiveUsd ?? 0);
    const claimedAnnualKwh = raw.claimedAnnualKwh === undefined || raw.claimedAnnualKwh === null || raw.claimedAnnualKwh === ""
      ? null
      : Number(raw.claimedAnnualKwh);
    const claimedPaybackYears = raw.claimedPaybackYears === undefined || raw.claimedPaybackYears === null || raw.claimedPaybackYears === ""
      ? null
      : Number(raw.claimedPaybackYears);
    const azimuth = String(raw.azimuth || (region.hemisphere === "S" ? "N" : "S")).toUpperCase();

    if (!["N", "S", "E", "W", "FLAT"].includes(azimuth)) {
      return { ok: false, field: "azimuth", reason: "Azimuth must be one of N, S, E, W, or FLAT." };
    }
    if (!Number.isFinite(systemKw) || systemKw < 1 || systemKw > 30) {
      return { ok: false, field: "systemKw", reason: "System size must be between 1 and 30 kW DC." };
    }
    if (!Number.isFinite(batteryKwh) || batteryKwh < 0 || batteryKwh > 50) {
      return { ok: false, field: "batteryKwh", reason: "Battery capacity must be between 0 and 50 kWh." };
    }
    if (!Number.isFinite(tiltDeg) || tiltDeg < 0 || tiltDeg > 60) {
      return { ok: false, field: "tiltDeg", reason: "Roof tilt must be between 0 and 60 degrees." };
    }
    if (!Number.isFinite(shadingLossPct) || shadingLossPct < 0 || shadingLossPct > 45) {
      return { ok: false, field: "shadingLossPct", reason: "Shading loss must be between 0% and 45%." };
    }
    if (!Number.isFinite(annualUsageKwh) || annualUsageKwh < 1000 || annualUsageKwh > 60000) {
      return { ok: false, field: "annualUsageKwh", reason: "Annual household electricity use must be between 1,000 and 60,000 kWh." };
    }
    if (!Number.isFinite(retailRateUsd) || retailRateUsd < 0.03 || retailRateUsd > 1.5) {
      return { ok: false, field: "retailRateUsd", reason: "Retail electricity rate must be between $0.03 and $1.50/kWh." };
    }
    if (!Number.isFinite(exportRateUsd) || exportRateUsd < 0 || exportRateUsd > 1.0) {
      return { ok: false, field: "exportRateUsd", reason: "Export/feed-in rate must be between $0.00 and $1.00/kWh." };
    }
    if (!Number.isFinite(quotedPriceUsd) || quotedPriceUsd < 500 || quotedPriceUsd > 250000) {
      return { ok: false, field: "quotedPriceUsd", reason: "Installer quoted price must be between $500 and $250,000 USD." };
    }
    if (!Number.isFinite(incentiveUsd) || incentiveUsd < 0 || incentiveUsd > quotedPriceUsd) {
      return { ok: false, field: "incentiveUsd", reason: "Incentive amount must be between $0 and the quoted price." };
    }
    if (claimedAnnualKwh !== null && (!Number.isFinite(claimedAnnualKwh) || claimedAnnualKwh < 100 || claimedAnnualKwh > 100000)) {
      return { ok: false, field: "claimedAnnualKwh", reason: "Installer claimed annual kWh must be between 100 and 100,000." };
    }
    if (claimedPaybackYears !== null && (!Number.isFinite(claimedPaybackYears) || claimedPaybackYears < 0.5 || claimedPaybackYears > 40)) {
      return { ok: false, field: "claimedPaybackYears", reason: "Installer claimed payback must be between 0.5 and 40 years." };
    }

    return {
      ok: true,
      region,
      normalized: {
        regionId: region.id,
        systemKw,
        batteryKwh,
        azimuth,
        tiltDeg,
        shadingLossPct,
        annualUsageKwh,
        retailRateUsd,
        exportRateUsd,
        quotedPriceUsd: Math.round(quotedPriceUsd),
        incentiveUsd: Math.round(incentiveUsd),
        claimedAnnualKwh: claimedAnnualKwh === null ? null : Math.round(claimedAnnualKwh),
        claimedPaybackYears,
        irradianceScale: Number.isFinite(Number(raw.irradianceScale)) ? Math.min(1.25, Math.max(0.75, Number(raw.irradianceScale))) : 1.0,
      },
    };
  }

  /**
   * Deterministic PVWatts-style physics + financial + anti-hype evaluation.
   */
  static evaluate(raw) {
    const check = SolarPhysics.validateInput(raw);
    if (!check.ok) return check;

    const { region, normalized: cfg } = check;
    const privacyCell = SolarPhysics.snapToPrivacyCell(region.lat, region.lon);
    const orientFactor = SolarPhysics.orientationFactor(region, cfg.azimuth, cfg.tiltDeg);
    const baseSystemDerate = 0.86; // 14% inverter + wiring + temp + soiling baseline loss
    const shadingFactor = 1 - cfg.shadingLossPct / 100;
    const totalDerate = baseSystemDerate * shadingFactor * orientFactor * cfg.irradianceScale;

    // 12-month solar generation and seasonal household load profile
    const seasonalLoadWeights = region.hemisphere === "S"
      ? [1.12, 1.08, 0.98, 0.90, 0.92, 1.00, 1.05, 1.00, 0.92, 0.94, 1.00, 1.09]
      : [1.04, 0.96, 0.92, 0.88, 0.94, 1.08, 1.18, 1.16, 1.00, 0.90, 0.92, 1.02];
    const loadSum = seasonalLoadWeights.reduce((a, b) => a + b, 0);

    const monthlyGenerationKwh = region.monthlyPsh.map((psh, idx) =>
      Math.round(cfg.systemKw * psh * SolarPhysics.DAYS_IN_MONTH[idx] * totalDerate)
    );
    const monthlyLoadKwh = seasonalLoadWeights.map((w) =>
      Math.round((cfg.annualUsageKwh * w) / loadSum)
    );

    const year1GenerationKwh = monthlyGenerationKwh.reduce((a, b) => a + b, 0);
    const specificYieldKwhPerKw = Math.round(year1GenerationKwh / cfg.systemKw);

    // Self-consumption physics (solar-only baseline + realistic battery time-shifting)
    const loadToGenRatio = cfg.annualUsageKwh / Math.max(1, year1GenerationKwh);
    const baseSelfConsumeRatio = Math.min(0.68, Math.max(0.24, 0.30 * Math.pow(loadToGenRatio, 0.45)));
    const directSelfKwh = Math.min(year1GenerationKwh, cfg.annualUsageKwh, year1GenerationKwh * baseSelfConsumeRatio);
    const surplusAfterDirect = Math.max(0, year1GenerationKwh - directSelfKwh);
    const remainingEveningLoad = Math.max(0, cfg.annualUsageKwh - directSelfKwh);
    // Battery cycles ~290 days/yr at 85% round-trip efficiency
    const batteryShiftCapacity = cfg.batteryKwh * 0.85 * 290;
    const batteryShiftedKwh = Math.min(surplusAfterDirect * 0.85, remainingEveningLoad, batteryShiftCapacity);

    const totalSelfConsumedKwh = Math.round(directSelfKwh + batteryShiftedKwh);
    const exportedKwh = Math.max(0, Math.round(year1GenerationKwh - directSelfKwh - (batteryShiftedKwh / 0.85)));
    const selfConsumptionPct = Number(((totalSelfConsumedKwh / Math.max(1, year1GenerationKwh)) * 100).toFixed(1));

    const year1SavingsUsd = Math.round(
      totalSelfConsumedKwh * cfg.retailRateUsd + exportedKwh * cfg.exportRateUsd
    );

    const netUpfrontUsd = Math.max(0, cfg.quotedPriceUsd - cfg.incentiveUsd);
    const simplePaybackYears = year1SavingsUsd > 0
      ? Number((netUpfrontUsd / year1SavingsUsd).toFixed(1))
      : 99.9;

    // 25-year cashflow (0.5%/yr degradation, 2.5%/yr tariff escalation, 5% discount rate)
    const degradation = 0.005;
    const rateEscalation = 0.025;
    const discountRate = 0.05;
    const batteryReplacementCost = cfg.batteryKwh > 0 ? Math.round(cfg.batteryKwh * 320) : 0;

    let cumCash = -netUpfrontUsd;
    let npv = -netUpfrontUsd;
    let breakEvenYear = null;
    const cashflow25 = [Math.round(cumCash)];

    // Comparison curve for installer's claimed payback (if provided)
    const claimedAnnualSavings = cfg.claimedPaybackYears
      ? netUpfrontUsd / cfg.claimedPaybackYears
      : null;
    const claimedCashflow25 = claimedAnnualSavings ? [Math.round(-netUpfrontUsd)] : null;

    let lifetimeKwh = 0;
    for (let yr = 1; yr <= 25; yr += 1) {
      const degFactor = Math.pow(1 - degradation, yr - 1);
      const escFactor = Math.pow(1 + rateEscalation, yr - 1);
      const annualKwh = year1GenerationKwh * degFactor;
      lifetimeKwh += annualKwh;
      let yrSavings = year1SavingsUsd * degFactor * escFactor;
      if (yr === 13 && batteryReplacementCost > 0) {
        yrSavings -= batteryReplacementCost;
      }
      cumCash += yrSavings;
      npv += yrSavings / Math.pow(1 + discountRate, yr);
      if (breakEvenYear === null && cumCash >= 0) {
        breakEvenYear = yr;
      }
      cashflow25.push(Math.round(cumCash));
      if (claimedCashflow25) {
        claimedCashflow25.push(Math.round(-netUpfrontUsd + claimedAnnualSavings * yr));
      }
    }

    const lifetimeCo2Tons = Number(((lifetimeKwh * region.gridCarbonGPerKwh) / 1_000_000).toFixed(1));

    // Fair benchmark pricing (USD)
    const fairLowUsd = Math.round(cfg.systemKw * 1000 * region.benchmarkLowPerW + cfg.batteryKwh * 550);
    const fairHighUsd = Math.round(cfg.systemKw * 1000 * region.benchmarkHighPerW + cfg.batteryKwh * 850);
    const effectiveUsdPerWatt = Number(((cfg.quotedPriceUsd - cfg.batteryKwh * 700) / (cfg.systemKw * 1000)).toFixed(2));
    const overchargeVsFairHighUsd = Math.max(0, cfg.quotedPriceUsd - fairHighUsd);
    const overchargePct = fairHighUsd > 0 ? Number(((overchargeVsFairHighUsd / fairHighUsd) * 100).toFixed(1)) : 0;

    // Deterministic Anti-Hype Flags
    const flags = [];
    if (cfg.quotedPriceUsd > fairHighUsd * 1.20) {
      flags.push({
        code: "PRICE_MARKUP_HIGH",
        severity: "high",
        title: `Quote is ${overchargePct}% above fair ceiling`,
        detail: `Gross quote $${cfg.quotedPriceUsd.toLocaleString("en-US")} exceeds the regional fair range ($${fairLowUsd.toLocaleString("en-US")}–$${fairHighUsd.toLocaleString("en-US")}) by $${overchargeVsFairHighUsd.toLocaleString("en-US")}.`,
      });
    } else if (cfg.quotedPriceUsd > fairHighUsd) {
      flags.push({
        code: "PRICE_ABOVE_BENCHMARK",
        severity: "medium",
        title: `Quote is slightly above regional benchmark`,
        detail: `Gross quote $${cfg.quotedPriceUsd.toLocaleString("en-US")} sits $${overchargeVsFairHighUsd.toLocaleString("en-US")} above the upper fair benchmark ($${fairHighUsd.toLocaleString("en-US")}).`,
      });
    }

    let claimedGenDeltaPct = null;
    if (cfg.claimedAnnualKwh !== null) {
      claimedGenDeltaPct = Number((((cfg.claimedAnnualKwh - year1GenerationKwh) / Math.max(1, year1GenerationKwh)) * 100).toFixed(1));
      if (claimedGenDeltaPct > 12) {
        flags.push({
          code: "GENERATION_OVERPROMISE",
          severity: "high",
          title: `Installer overstates generation by +${claimedGenDeltaPct}%`,
          detail: `Installer claims ${cfg.claimedAnnualKwh.toLocaleString("en-US")} kWh/yr, but regional irradiance & ${cfg.shadingLossPct}% shading physics yield ~${year1GenerationKwh.toLocaleString("en-US")} kWh/yr.`,
        });
      }
    }

    if (cfg.claimedPaybackYears !== null && simplePaybackYears - cfg.claimedPaybackYears > 1.5) {
      flags.push({
        code: "PAYBACK_UNDERSTATED",
        severity: "high",
        title: `Payback understated by ${(simplePaybackYears - cfg.claimedPaybackYears).toFixed(1)} years`,
        detail: `Installer promises ${cfg.claimedPaybackYears} yr payback, while realistic self-consumption & export rates give ~${simplePaybackYears} yrs.`,
      });
    }

    if (cfg.exportRateUsd < cfg.retailRateUsd * 0.30 && cfg.batteryKwh === 0) {
      flags.push({
        code: "LOW_EXPORT_NO_BATTERY",
        severity: "medium",
        title: "Low export tariff without battery storage",
        detail: `Export credit ($${cfg.exportRateUsd.toFixed(3)}/kWh) is under 30% of retail ($${cfg.retailRateUsd.toFixed(3)}/kWh). Adding 10–13.5 kWh storage can materially raise self-consumption.`,
      });
    }

    const highFlags = flags.filter((f) => f.severity === "high").length;
    const medFlags = flags.filter((f) => f.severity === "medium").length;
    let verdict = "FAIR_QUOTE";
    let verdictLabel = "Fair Quote — Physics & Pricing Align";
    if (highFlags >= 1) {
      verdict = "HYPED_OR_OVERPRICED";
      verdictLabel = "Overpriced or Hyped — Renegotiate Before Signing";
    } else if (medFlags >= 1) {
      verdict = "CAUTION_CHECK_ASSUMPTIONS";
      verdictLabel = "Caution — Verify Installer Assumptions";
    }

    const pushbackQuestions = [
      `Provide itemized hardware vs. labor costs and confirm the exact $/W price (fair regional ceiling here is $${fairHighUsd.toLocaleString("en-US")}).`,
      `Show the shade-adjusted PVsyst or PVWatts simulation behind your Year-1 production estimate (physics model here yields ~${year1GenerationKwh.toLocaleString("en-US")} kWh/yr).`,
      `State the exact utility export credit ($${cfg.exportRateUsd.toFixed(3)}/kWh) and annual tariff escalation rate assumed in your payback projection.`,
    ];

    return {
      ok: true,
      config: cfg,
      region: {
        id: region.id,
        city: region.city,
        regionName: region.regionName,
        privacyCell,
      },
      physics: {
        orientationFactor: orientFactor,
        specificYieldKwhPerKw,
        year1GenerationKwh,
        monthlyGenerationKwh,
        monthlyLoadKwh,
        selfConsumptionPct,
        totalSelfConsumedKwh,
        exportedKwh,
        lifetimeCo2Tons,
      },
      economics: {
        quotedPriceUsd: cfg.quotedPriceUsd,
        quotedPriceFormatted: `$${cfg.quotedPriceUsd.toLocaleString("en-US")}`,
        incentiveUsd: cfg.incentiveUsd,
        netUpfrontUsd,
        netUpfrontFormatted: `$${netUpfrontUsd.toLocaleString("en-US")}`,
        fairRangeUsd: { low: fairLowUsd, high: fairHighUsd },
        fairRangeFormatted: `$${fairLowUsd.toLocaleString("en-US")}–$${fairHighUsd.toLocaleString("en-US")}`,
        effectiveUsdPerWatt,
        overchargeVsFairHighUsd,
        overchargePct,
        year1SavingsUsd,
        year1SavingsFormatted: `$${year1SavingsUsd.toLocaleString("en-US")}/yr`,
        simplePaybackYears,
        breakEvenYear,
        netProfit25YrUsd: Math.round(cumCash),
        netProfit25YrFormatted: `$${Math.round(cumCash).toLocaleString("en-US")}`,
        npv5PctUsd: Math.round(npv),
        batteryReplacementReserveUsd: batteryReplacementCost,
        cashflow25,
        claimedCashflow25,
        claimedGenDeltaPct,
      },
      verdict,
      verdictLabel,
      flags,
      pushbackQuestions,
    };
  }

  static canonicalDigest(payload) {
    const text = JSON.stringify(payload);
    let h1 = 0x811c9dc5 ^ text.length;
    let h2 = 0x9e3779b9 ^ text.length;
    for (let i = 0; i < text.length; i += 1) {
      const c = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 16777619);
      h2 = Math.imul(h2 ^ c, 2246822519);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return `hd-seal-${(h2 >>> 0).toString(16).padStart(8, "0")}${(h1 >>> 0).toString(16).padStart(8, "0")}`;
  }
}
