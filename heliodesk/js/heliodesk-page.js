// Page controller for HelioDesk. Exported as HelioApp so manual UI, site-actions.js,
// and site.js share one single source of truth and identical validation rules.
import { SolarPhysics } from "./solar-physics.js";
import { SolarCharts } from "./charts.js";

export class HelioDeskPage {
  constructor() {
    this.config = {
      regionId: "us-ca",
      systemKw: 8,
      batteryKwh: 13.5,
      azimuth: "S",
      tiltDeg: 25,
      shadingLossPct: 6,
      annualUsageKwh: 9600,
      retailRateUsd: 0.42,
      exportRateUsd: 0.08,
      quotedPriceUsd: 38500,
      incentiveUsd: 2025,
      claimedAnnualKwh: 15500,
      claimedPaybackYears: 5.2,
      irradianceScale: 1.0,
    };
    this.version = 1;
    this.liveWeatherNote = "Using NREL/PVGIS regional climatology baseline (no external calls made yet).";
    // Browser-local private vault: NEVER included in getState() or sent to models/partners.
    this.privateVault = {
      homeownerAlias: "",
      financingAprCapPct: "",
    };
    this.sealedDossiers = [];
    this.currentEval = SolarPhysics.evaluate(this.config);
  }

  regionIds() {
    return SolarPhysics.regionIds();
  }

  readPageFacts() {
    const scopeEl = document.querySelector("#heliodesk-scope-note");
    const partnerLink = document.querySelector("#tariffledger-link");
    return {
      scopeNote: scopeEl ? scopeEl.textContent.trim() : "Deterministic PVWatts-style solar & battery quote anti-hype workbench running 100% in your browser.",
      tariffLedgerPageUrl: partnerLink ? partnerLink.href : "",
      todayIso: new Date().toISOString().slice(0, 10),
      privacyPolicy: "Exact home addresses and private vault notes stay in browser memory only; weather sync snaps coordinates to a 0.1-degree (~11 km) cell.",
    };
  }

  getState() {
    this.currentEval = SolarPhysics.evaluate(this.config);
    return {
      version: this.version,
      config: { ...this.config },
      evaluation: this.currentEval,
      liveWeatherNote: this.liveWeatherNote,
      supportedRegions: SolarPhysics.REGIONS.map((r) => ({
        id: r.id,
        city: r.city,
        regionName: r.regionName,
        defaultRetailRate: r.defaultRetailRate,
        defaultExportRate: r.defaultExportRate,
        benchmarkRangeFormatted: `$${r.benchmarkLowPerW.toFixed(2)}–$${r.benchmarkHighPerW.toFixed(2)}/W`,
      })),
      sealedCount: this.sealedDossiers.length,
      latestDossier: this.sealedDossiers.length
        ? this.sealedDossiers[this.sealedDossiers.length - 1]
        : null,
      pageFacts: this.readPageFacts(),
    };
  }

  /**
   * Read-only hypothetical evaluation. Leaves page state untouched.
   */
  evaluateQuote(args) {
    return SolarPhysics.evaluate(args);
  }

  /**
   * Reversible write: updates the live workbench configuration and SVG charts.
   */
  updateSystemConfig(patch) {
    if (!patch || typeof patch !== "object") {
      return { ok: false, field: "regionId", reason: "Configuration fields are required." };
    }
    const next = { ...this.config };
    // If region changes and retail/export rates were not explicitly passed, adopt the new region's defaults.
    if (patch.regionId && patch.regionId !== this.config.regionId) {
      const newRegion = SolarPhysics.findRegion(patch.regionId);
      if (!newRegion) {
        return { ok: false, field: "regionId", reason: `Unknown region "${patch.regionId}".` };
      }
      next.regionId = newRegion.id;
      if (patch.retailRateUsd === undefined) next.retailRateUsd = newRegion.defaultRetailRate;
      if (patch.exportRateUsd === undefined) next.exportRateUsd = newRegion.defaultExportRate;
      if (patch.azimuth === undefined) next.azimuth = newRegion.hemisphere === "S" ? "N" : "S";
      next.irradianceScale = 1.0;
    }

    const keys = [
      "systemKw", "batteryKwh", "azimuth", "tiltDeg", "shadingLossPct",
      "annualUsageKwh", "retailRateUsd", "exportRateUsd", "quotedPriceUsd",
      "incentiveUsd", "claimedAnnualKwh", "claimedPaybackYears",
    ];
    for (const k of keys) {
      if (patch[k] !== undefined) {
        next[k] = patch[k];
      }
    }

    const evaluated = SolarPhysics.evaluate(next);
    if (!evaluated.ok) {
      return evaluated;
    }
    this.config = evaluated.config;
    this.currentEval = evaluated;
    this.version += 1;
    this.render();
    return {
      ok: true,
      version: this.version,
      evaluation: evaluated,
    };
  }

  /**
   * Read-only pre-flight check called by BOTH site.js confirmation dialog and sealRfpDossier.
   */
  checkSealDossier(args) {
    if (!args || typeof args !== "object") {
      return { ok: false, field: "projectTitle", reason: "Dossier details are required." };
    }
    const projectTitle = String(args.projectTitle || "").trim();
    if (projectTitle.length < 3 || projectTitle.length > 80) {
      return { ok: false, field: "projectTitle", reason: "Project title must be between 3 and 80 characters." };
    }
    const expectedVersion = Number(args.expectedVersion);
    if (!Number.isInteger(expectedVersion) || expectedVersion !== this.version) {
      return {
        ok: false,
        field: "expectedVersion",
        reason: `Workbench version changed (current is ${this.version}, got ${args.expectedVersion}). Read the current state again before sealing.`,
      };
    }
    const evaluated = SolarPhysics.evaluate(this.config);
    if (!evaluated.ok) {
      return evaluated;
    }
    if (args.expectedFairMaxUsd !== undefined) {
      const expMax = Number(args.expectedFairMaxUsd);
      if (!Number.isFinite(expMax) || Math.round(expMax) !== evaluated.economics.fairRangeUsd.high) {
        return {
          ok: false,
          field: "expectedFairMaxUsd",
          reason: `Fair ceiling changed (current is $${evaluated.economics.fairRangeUsd.high.toLocaleString("en-US")}). Read the current state again before sealing.`,
        };
      }
    }
    return {
      ok: true,
      projectTitle,
      version: this.version,
      evaluation: evaluated,
    };
  }

  /**
   * Irreversible action: locks and seals an Anti-Hype Solar Audit & RFP Dossier.
   */
  sealRfpDossier(args, context = null) {
    const check = this.checkSealDossier(args);
    if (!check.ok) {
      return check;
    }
    const ev = check.evaluation;
    const seq = this.sealedDossiers.length + 1;
    const sealedAt = new Date().toISOString();
    const dossierPayload = {
      dossierId: `RFP-${String(seq).padStart(4, "0")}`,
      projectTitle: check.projectTitle,
      sealedAt,
      regionId: ev.region.id,
      city: ev.region.city,
      privacyCell: ev.region.privacyCell.label,
      systemKw: ev.config.systemKw,
      batteryKwh: ev.config.batteryKwh,
      quotedPriceUsd: ev.economics.quotedPriceUsd,
      fairRangeUsd: ev.economics.fairRangeUsd,
      year1GenerationKwh: ev.physics.year1GenerationKwh,
      simplePaybackYears: ev.economics.simplePaybackYears,
      verdict: ev.verdict,
      flagCodes: ev.flags.map((f) => f.code),
      pushbackQuestions: ev.pushbackQuestions,
    };
    const digest = SolarPhysics.canonicalDigest(dossierPayload);
    const hasPrivateRef = Boolean(context?.slyData?.homeowner_ref || this.privateVault.homeownerAlias);
    const sealCode = `HD-${ev.region.id.toUpperCase()}-${String(seq).padStart(3, "0")}-${digest.slice(-6).toUpperCase()}`;

    const record = {
      ...dossierPayload,
      digest,
      privateVaultAttached: hasPrivateRef,
    };

    this.sealedDossiers.push(record);
    this.version += 1;
    this.render();

    return {
      ok: true,
      version: this.version,
      dossier: record,
      sly_data: {
        dossier_seal_code: sealCode,
      },
    };
  }

  async syncLiveOpenMeteo() {
    const region = SolarPhysics.findRegion(this.config.regionId);
    if (!region || typeof fetch === "undefined") return;
    const cell = SolarPhysics.snapToPrivacyCell(region.lat, region.lon);
    const statusEl = document.querySelector("#weather-status");
    if (statusEl) {
      statusEl.textContent = `Fetching live Open-Meteo solar irradiance for coarse privacy cell ${cell.label}…`;
    }
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${cell.lat}&longitude=${cell.lon}&daily=shortwave_radiation_sum&forecast_days=7&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const sums = data?.daily?.shortwave_radiation_sum || [];
      if (!sums.length) throw new Error("No irradiance values returned");
      // Convert MJ/m²/day to kWh/m²/day (1 kWh = 3.6 MJ)
      const avgPsh7d = sums.reduce((a, b) => a + b, 0) / sums.length / 3.6;
      const monthIdx = new Date().getMonth();
      const baselinePsh = region.monthlyPsh[monthIdx] || 4.0;
      const ratio = Math.min(1.15, Math.max(0.85, avgPsh7d / baselinePsh));
      this.config.irradianceScale = Number(ratio.toFixed(3));
      this.liveWeatherNote = `Live Open-Meteo 7-day avg at ${cell.label}: ${avgPsh7d.toFixed(2)} kWh/m²/day (seasonal scale ×${this.config.irradianceScale}).`;
      this.version += 1;
      this.render();
    } catch (err) {
      this.liveWeatherNote = `Live Open-Meteo unavailable (${err.message}); using NREL/PVGIS deterministic climatology.`;
      if (statusEl) statusEl.textContent = this.liveWeatherNote;
    }
  }

  clearSealError() {
    const errEl = document.querySelector("#dossier-error");
    if (errEl) errEl.textContent = "";
  }

  render() {
    this.clearSealError();
    const ev = SolarPhysics.evaluate(this.config);
    if (!ev.ok) return;
    this.currentEval = ev;

    const setVal = (id, v) => {
      const el = document.querySelector(id);
      if (el && String(el.value) !== String(v ?? "")) el.value = v ?? "";
    };
    const setText = (id, t) => {
      const el = document.querySelector(id);
      if (el) el.textContent = t;
    };

    setVal("#cfg-region", this.config.regionId);
    setVal("#cfg-kw", this.config.systemKw);
    setVal("#cfg-bat", this.config.batteryKwh);
    setVal("#cfg-azimuth", this.config.azimuth);
    setVal("#cfg-tilt", this.config.tiltDeg);
    setVal("#cfg-shading", this.config.shadingLossPct);
    setVal("#cfg-usage", this.config.annualUsageKwh);
    setVal("#cfg-retail", this.config.retailRateUsd);
    setVal("#cfg-export", this.config.exportRateUsd);
    setVal("#cfg-quote", this.config.quotedPriceUsd);
    setVal("#cfg-incentive", this.config.incentiveUsd);
    setVal("#cfg-claimed-kwh", this.config.claimedAnnualKwh ?? "");
    setVal("#cfg-claimed-payback", this.config.claimedPaybackYears ?? "");

    setText("#version-badge", `Workbench v${SolarPhysics.VERSION} · State #${this.version}`);
    setText("#privacy-cell-badge", `Privacy Cell: ${ev.region.privacyCell.label}`);
    setText("#weather-status", this.liveWeatherNote);

    // Verdict banner
    const verdictEl = document.querySelector("#verdict-banner");
    if (verdictEl) {
      verdictEl.textContent = ev.verdictLabel;
      verdictEl.className = `verdict-banner verdict-${ev.verdict.toLowerCase()}`;
    }

    // KPI Cards
    setText("#kpi-gen", `${ev.physics.year1GenerationKwh.toLocaleString("en-US")} kWh/yr`);
    setText("#kpi-yield", `${ev.physics.specificYieldKwhPerKw} kWh/kW · ${ev.physics.selfConsumptionPct}% self-used`);
    setText("#kpi-fair", ev.economics.fairRangeFormatted);
    setText("#kpi-quote-vs", `Quoted: ${ev.economics.quotedPriceFormatted} ($${ev.economics.effectiveUsdPerWatt}/W eq.)`);
    setText("#kpi-payback", `${ev.economics.simplePaybackYears} yrs`);
    setText("#kpi-savings", `${ev.economics.year1SavingsFormatted} · Net upfront ${ev.economics.netUpfrontFormatted}`);
    setText("#kpi-profit", ev.economics.netProfit25YrFormatted);
    setText("#kpi-co2", `25-yr NPV $${ev.economics.npv5PctUsd.toLocaleString("en-US")} · ${ev.physics.lifetimeCo2Tons} t CO₂e avoided`);

    // Hype flags list
    const flagList = document.querySelector("#flags-list");
    if (flagList) {
      flagList.textContent = "";
      if (!ev.flags.length) {
        const li = document.createElement("li");
        li.className = "flag-item flag-ok";
        li.textContent = "No pricing or generation hype flags detected against regional benchmarks.";
        flagList.appendChild(li);
      } else {
        for (const f of ev.flags) {
          const li = document.createElement("li");
          li.className = `flag-item flag-${f.severity}`;
          li.textContent = `[${f.severity.toUpperCase()}] ${f.title}: ${f.detail}`;
          flagList.appendChild(li);
        }
      }
    }

    // Pushback questions
    const qList = document.querySelector("#pushback-list");
    if (qList) {
      qList.textContent = "";
      for (const q of ev.pushbackQuestions) {
        const li = document.createElement("li");
        li.textContent = q;
        qList.appendChild(li);
      }
    }

    // SVG Charts
    SolarCharts.renderMonthly(
      document.querySelector("#chart-monthly"),
      ev.physics.monthlyGenerationKwh,
      ev.physics.monthlyLoadKwh
    );
    SolarCharts.renderCashflow(
      document.querySelector("#chart-cashflow"),
      ev.economics.cashflow25,
      ev.economics.claimedCashflow25
    );

    // Sealed Dossiers
    const dossierList = document.querySelector("#dossiers-list");
    if (dossierList) {
      dossierList.textContent = "";
      if (!this.sealedDossiers.length) {
        const li = document.createElement("li");
        li.className = "muted";
        li.textContent = "No Anti-Hype RFP Dossiers sealed yet in this browser session.";
        dossierList.appendChild(li);
      } else {
        for (const d of this.sealedDossiers.slice().reverse()) {
          const li = document.createElement("li");
          li.textContent = `${d.dossierId} · ${d.projectTitle} · ${d.city} (${d.systemKw} kW / ${d.batteryKwh} kWh) · Verdict: ${d.verdict} · Seal: ${d.digest}`;
          dossierList.appendChild(li);
        }
      }
    }
  }

  bindEvents() {
    const regionSel = document.querySelector("#cfg-region");
    if (regionSel) {
      regionSel.textContent = "";
      for (const r of SolarPhysics.REGIONS) {
        const opt = document.createElement("option");
        opt.value = r.id;
        opt.textContent = `${r.city} — ${r.regionName}`;
        regionSel.appendChild(opt);
      }
      regionSel.value = this.config.regionId;
    }

    const form = document.querySelector("#solar-config-form");
    if (form) {
      const onFormChange = (event) => {
        const isRegionChange = event?.target?.id === "cfg-region";
        const patch = {
          regionId: document.querySelector("#cfg-region")?.value,
          systemKw: Number(document.querySelector("#cfg-kw")?.value),
          batteryKwh: Number(document.querySelector("#cfg-bat")?.value),
          azimuth: document.querySelector("#cfg-azimuth")?.value,
          tiltDeg: Number(document.querySelector("#cfg-tilt")?.value),
          shadingLossPct: Number(document.querySelector("#cfg-shading")?.value),
          annualUsageKwh: Number(document.querySelector("#cfg-usage")?.value),
          quotedPriceUsd: Number(document.querySelector("#cfg-quote")?.value),
          incentiveUsd: Number(document.querySelector("#cfg-incentive")?.value),
          claimedAnnualKwh: document.querySelector("#cfg-claimed-kwh")?.value === "" ? null : Number(document.querySelector("#cfg-claimed-kwh")?.value),
          claimedPaybackYears: document.querySelector("#cfg-claimed-payback")?.value === "" ? null : Number(document.querySelector("#cfg-claimed-payback")?.value),
        };
        if (!isRegionChange) {
          patch.retailRateUsd = Number(document.querySelector("#cfg-retail")?.value);
          patch.exportRateUsd = Number(document.querySelector("#cfg-export")?.value);
        }
        const res = this.updateSystemConfig(patch);
        const err = document.querySelector("#config-error");
        if (err) err.textContent = res.ok ? "" : res.reason;
      };
      form.addEventListener("change", onFormChange);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        onFormChange(e);
      });
    }

    const weatherBtn = document.querySelector("#sync-weather-btn");
    if (weatherBtn) {
      weatherBtn.addEventListener("click", () => {
        void this.syncLiveOpenMeteo();
      });
    }

    const vaultAlias = document.querySelector("#vault-alias");
    const vaultApr = document.querySelector("#vault-apr");
    if (vaultAlias) {
      vaultAlias.addEventListener("input", () => {
        this.privateVault.homeownerAlias = vaultAlias.value;
      });
    }
    if (vaultApr) {
      vaultApr.addEventListener("input", () => {
        this.privateVault.financingAprCapPct = vaultApr.value;
      });
    }

    const sealForm = document.querySelector("#dossier-seal-form");
    if (sealForm) {
      sealForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const titleInput = document.querySelector("#dossier-title");
        const res = this.sealRfpDossier({
          projectTitle: titleInput ? titleInput.value : "",
          expectedVersion: this.version,
          expectedFairMaxUsd: this.currentEval.economics.fairRangeUsd.high,
        });
        const errEl = document.querySelector("#dossier-error");
        if (!res.ok) {
          if (errEl) errEl.textContent = res.reason;
          return;
        }
        if (titleInput) titleInput.value = "";
      });
    }
  }
}

export class HelioApp {
  static page = new HelioDeskPage();

  static init() {
    if (typeof document === "undefined") return;
    HelioApp.page.bindEvents();
    HelioApp.page.render();
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => HelioApp.init());
  } else {
    HelioApp.init();
  }
}
