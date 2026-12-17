// Page controller for TariffLedger. Exported as TariffApp so site-actions.js
// and site.js share the exact same state and validation rules as the page's UI.
import { TariffData } from "./tariff-data.js";

export class TariffPage {
  constructor() {
    this.selectedRegionId = "us-ca";
    this.version = 1;
    this.sealedCitations = [];
    this.lastEstimatorResult = null;
    this.lastError = "";
  }

  regionIds() {
    return TariffData.regionIds();
  }

  readPageFacts() {
    const noteEl = document.querySelector("#tariff-scope-note");
    const partnerLink = document.querySelector("#heliodesk-link");
    return {
      scopeNote: noteEl ? noteEl.textContent.trim() : "Source-cited 2026 residential utility tariff, export credit, and solar incentive registry.",
      partnerHomeUrl: partnerLink ? partnerLink.href : "",
      catalogVersion: TariffData.VERSION,
      todayIso: new Date().toISOString().slice(0, 10),
    };
  }

  getCatalog() {
    const selected = TariffData.findRegion(this.selectedRegionId) || TariffData.REGIONS[0];
    return {
      catalogVersion: TariffData.VERSION,
      version: this.version,
      selectedRegionId: selected.id,
      selectedRegion: TariffData.formatRegionRecord(selected),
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
      sealedCount: this.sealedCitations.length,
      latestCitation: this.sealedCitations.length
        ? this.sealedCitations[this.sealedCitations.length - 1]
        : null,
      pageFacts: this.readPageFacts(),
    };
  }

  lookupRegion(regionId) {
    const region = TariffData.findRegion(regionId);
    if (!region) {
      return {
        ok: false,
        field: "regionId",
        reason: `Region "${regionId}" is not in the TariffLedger registry. Valid IDs: ${TariffData.regionIds().join(", ")}.`,
      };
    }
    return {
      ok: true,
      region: TariffData.formatRegionRecord(region),
    };
  }

  estimateIncentives(args) {
    return TariffData.estimateIncentives(args);
  }

  selectRegion(regionId) {
    const region = TariffData.findRegion(regionId);
    if (!region) {
      return {
        ok: false,
        field: "regionId",
        reason: `Unknown region "${regionId}". Choose one of: ${TariffData.regionIds().join(", ")}.`,
      };
    }
    this.selectedRegionId = region.id;
    this.version += 1;
    this.lastError = "";
    this.render();
    return {
      ok: true,
      version: this.version,
      selectedRegion: TariffData.formatRegionRecord(region),
    };
  }

  checkSealCitation(args) {
    if (!args || typeof args !== "object") {
      return { ok: false, field: "regionId", reason: "Citation arguments are required." };
    }
    const region = TariffData.findRegion(args.regionId);
    if (!region) {
      return { ok: false, field: "regionId", reason: `Unknown region "${args.regionId}".` };
    }
    const expectedVersion = Number(args.expectedVersion);
    if (!Number.isInteger(expectedVersion) || expectedVersion !== this.version) {
      return {
        ok: false,
        field: "expectedVersion",
        reason: `Page version mismatch: expected ${this.version}, received ${args.expectedVersion}. Read the catalog again before sealing.`,
      };
    }
    const projectLabel = String(args.projectLabel || "").trim();
    if (projectLabel.length < 2 || projectLabel.length > 80) {
      return {
        ok: false,
        field: "projectLabel",
        reason: "Project label must be between 2 and 80 characters.",
      };
    }
    return {
      ok: true,
      region: TariffData.formatRegionRecord(region),
      projectLabel,
      version: this.version,
    };
  }

  sealCitation(args) {
    const check = this.checkSealCitation(args);
    if (!check.ok) {
      return check;
    }
    const sealedAt = new Date().toISOString();
    const seq = this.sealedCitations.length + 1;
    const sealCode = `TL-${check.region.id.toUpperCase()}-${String(seq).padStart(3, "0")}-${check.region.policyDigest.slice(-6).toUpperCase()}`;
    const record = {
      citationId: `CIT-${String(seq).padStart(4, "0")}`,
      regionId: check.region.id,
      regionName: check.region.name,
      programName: check.region.programName,
      projectLabel: check.projectLabel,
      retailRateFormatted: check.region.retailRateFormatted,
      exportRateFormatted: check.region.exportRateFormatted,
      policyDigest: check.region.policyDigest,
      sourceUrl: check.region.sourceUrl,
      sealedAt,
    };
    this.sealedCitations.push(record);
    this.version += 1;
    this.lastError = "";
    this.render();
    return {
      ok: true,
      version: this.version,
      citation: record,
      sly_data: {
        citation_seal_code: sealCode,
      },
    };
  }

  clearFormError() {
    const errEl = document.querySelector("#seal-error");
    if (errEl) {
      errEl.textContent = "";
    }
  }

  render() {
    this.clearFormError();
    const region = TariffData.findRegion(this.selectedRegionId) || TariffData.REGIONS[0];
    const formatted = TariffData.formatRegionRecord(region);

    const selectEl = document.querySelector("#region-select");
    if (selectEl && selectEl.value !== region.id) {
      selectEl.value = region.id;
    }

    const setText = (selector, text) => {
      const el = document.querySelector(selector);
      if (el) el.textContent = text;
    };

    setText("#detail-region-name", `${formatted.name} — ${formatted.city}`);
    setText("#detail-program", formatted.programName);
    setText("#detail-retail", formatted.retailRateFormatted);
    setText("#detail-peak", `$${formatted.peakRateUsdKwh.toFixed(3)}/kWh`);
    setText("#detail-offpeak", `$${formatted.offPeakRateUsdKwh.toFixed(3)}/kWh`);
    setText("#detail-export", formatted.exportRateFormatted);
    setText("#detail-benchmark", formatted.benchmarkRangeFormatted);
    setText("#detail-digest", formatted.policyDigest);
    setText("#detail-quote", formatted.verbatimQuote);
    setText("#version-badge", `Registry v${TariffData.VERSION} · Page state #${this.version}`);

    const sourceLink = document.querySelector("#detail-source-link");
    if (sourceLink) {
      sourceLink.textContent = formatted.sourceName;
      sourceLink.href = formatted.sourceUrl;
    }

    const tbody = document.querySelector("#tariff-table-body");
    if (tbody) {
      tbody.textContent = "";
      for (const r of TariffData.REGIONS) {
        const tr = document.createElement("tr");
        if (r.id === region.id) tr.className = "active-row";
        const cells = [
          r.city,
          r.programName,
          `$${r.retailRateUsdKwh.toFixed(3)}`,
          `$${r.exportRateUsdKwh.toFixed(3)}`,
          `$${r.benchmarkUsdPerWattLow.toFixed(2)}–$${r.benchmarkUsdPerWattHigh.toFixed(2)}/W`,
          TariffData.policyFingerprint(r),
        ];
        for (const text of cells) {
          const td = document.createElement("td");
          td.textContent = text;
          tr.appendChild(td);
        }
        tr.addEventListener("click", () => {
          this.selectRegion(r.id);
        });
        tbody.appendChild(tr);
      }
    }

    const estRegion = document.querySelector("#est-region");
    if (estRegion && estRegion.value !== region.id) {
      estRegion.value = region.id;
    }

    const sealList = document.querySelector("#sealed-citations-list");
    if (sealList) {
      sealList.textContent = "";
      if (!this.sealedCitations.length) {
        const li = document.createElement("li");
        li.className = "muted";
        li.textContent = "No tariff citations sealed yet in this browser session.";
        sealList.appendChild(li);
      } else {
        for (const c of this.sealedCitations.slice().reverse()) {
          const li = document.createElement("li");
          li.textContent = `${c.citationId} · ${c.projectLabel} · ${c.regionName} (${c.retailRateFormatted} / export ${c.exportRateFormatted}) · Digest ${c.policyDigest}`;
          sealList.appendChild(li);
        }
      }
    }
  }

  bindEvents() {
    const regionSelect = document.querySelector("#region-select");
    const estRegion = document.querySelector("#est-region");
    for (const sel of [regionSelect, estRegion]) {
      if (!sel) continue;
      sel.textContent = "";
      for (const r of TariffData.REGIONS) {
        const opt = document.createElement("option");
        opt.value = r.id;
        opt.textContent = `${r.city} — ${r.name}`;
        sel.appendChild(opt);
      }
      sel.value = this.selectedRegionId;
    }

    if (regionSelect) {
      regionSelect.addEventListener("change", () => {
        this.selectRegion(regionSelect.value);
      });
    }

    const estForm = document.querySelector("#incentive-form");
    if (estForm) {
      estForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const result = this.estimateIncentives({
          regionId: document.querySelector("#est-region")?.value || this.selectedRegionId,
          systemKw: Number(document.querySelector("#est-kw")?.value),
          batteryKwh: Number(document.querySelector("#est-bat")?.value),
          grossQuoteUsd: Number(document.querySelector("#est-quote")?.value),
        });
        const out = document.querySelector("#est-output");
        if (!out) return;
        if (!result.ok) {
          out.textContent = `Check input: ${result.reason}`;
          return;
        }
        this.lastEstimatorResult = result;
        out.textContent = `${result.programName}: Gross ${result.grossQuoteFormatted} − Incentives ${result.incentiveAmountFormatted} (${result.effectiveDiscountPct}%) = Net ${result.netCostFormatted}. Regional fair installed benchmark: ${result.fairInstalledRangeFormatted}. Digest: ${result.policyDigest}.`;
      });
    }

    const sealForm = document.querySelector("#seal-form");
    if (sealForm) {
      sealForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const labelInput = document.querySelector("#seal-label");
        const res = this.sealCitation({
          regionId: this.selectedRegionId,
          projectLabel: labelInput ? labelInput.value : "",
          expectedVersion: this.version,
        });
        const errEl = document.querySelector("#seal-error");
        if (!res.ok) {
          if (errEl) errEl.textContent = res.reason;
          return;
        }
        if (labelInput) labelInput.value = "";
      });
    }
  }
}

export class TariffApp {
  static page = new TariffPage();

  static init() {
    if (typeof document === "undefined") return;
    TariffApp.page.bindEvents();
    TariffApp.page.render();
  }
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => TariffApp.init());
  } else {
    TariffApp.init();
  }
}
