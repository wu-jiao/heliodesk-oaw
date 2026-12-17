import test from "node:test";
import assert from "node:assert/strict";
import { SolarPhysics } from "../js/solar-physics.js";
import { HelioDeskPage } from "../js/heliodesk-page.js";
import { TariffData } from "../../tariffledger/js/tariff-data.js";
import { TariffPage } from "../../tariffledger/js/tariff-page.js";

test("SolarPhysics snaps coordinates to coarse 0.1-degree privacy cell", () => {
  const cell = SolarPhysics.snapToPrivacyCell(34.052235, -118.243683);
  assert.equal(cell.lat, 34.1);
  assert.equal(cell.lon, -118.2);
  assert.match(cell.label, /34\.1°, -118\.2°/);
});

test("SolarPhysics accounts for hemisphere orientation (Sydney North beats South)", () => {
  const sydney = SolarPhysics.findRegion("au-syd");
  const northFactor = SolarPhysics.orientationFactor(sydney, "N", 28);
  const southFactor = SolarPhysics.orientationFactor(sydney, "S", 28);
  assert.ok(northFactor > southFactor, `Expected N (${northFactor}) > S (${southFactor}) in Southern Hemisphere`);
});

test("SolarPhysics flags overpriced and overpromised installer quote deterministically", () => {
  const res = SolarPhysics.evaluate({
    regionId: "us-ca",
    systemKw: 8,
    batteryKwh: 13.5,
    azimuth: "S",
    tiltDeg: 25,
    shadingLossPct: 6,
    annualUsageKwh: 9600,
    retailRateUsd: 0.42,
    exportRateUsd: 0.08,
    quotedPriceUsd: 52000,
    incentiveUsd: 2025,
    claimedAnnualKwh: 18500,
    claimedPaybackYears: 4.0,
  });
  assert.equal(res.ok, true);
  assert.equal(res.verdict, "HYPED_OR_OVERPRICED");
  const codes = res.flags.map((f) => f.code);
  assert.ok(codes.includes("PRICE_MARKUP_HIGH"));
  assert.ok(codes.includes("GENERATION_OVERPROMISE"));
  assert.ok(codes.includes("PAYBACK_UNDERSTATED"));
});

test("SolarPhysics awards FAIR_QUOTE when pricing and claims align with physics", () => {
  const baseline = SolarPhysics.evaluate({
    regionId: "de-by",
    systemKw: 8,
    batteryKwh: 10,
    quotedPriceUsd: 22000,
    incentiveUsd: 3500,
  });
  assert.equal(baseline.ok, true);
  assert.equal(baseline.verdict, "FAIR_QUOTE");
  assert.equal(baseline.flags.length, 0);
});

test("SolarPhysics battery increases self-consumption vs solar-only", () => {
  const noBat = SolarPhysics.evaluate({
    regionId: "us-ca",
    systemKw: 8,
    batteryKwh: 0,
    quotedPriceUsd: 24000,
  });
  const withBat = SolarPhysics.evaluate({
    regionId: "us-ca",
    systemKw: 8,
    batteryKwh: 13.5,
    quotedPriceUsd: 32000,
  });
  assert.ok(withBat.physics.selfConsumptionPct > noBat.physics.selfConsumptionPct);
  assert.ok(noBat.flags.some((f) => f.code === "LOW_EXPORT_NO_BATTERY"));
});

test("HelioDeskPage keeps private vault out of getState and enforces version/fairMax on seal", () => {
  const page = new HelioDeskPage();
  // Stub minimal browser globals not needed for pure state checks
  globalThis.document = { querySelector: () => null };
  page.privateVault.homeownerAlias = "SECRET_HOMEOWNER_XYZ";
  page.privateVault.financingAprCapPct = "4.9";

  const state = page.getState();
  const serialized = JSON.stringify(state);
  assert.equal(serialized.includes("SECRET_HOMEOWNER_XYZ"), false, "Private vault must never appear in getState");

  // Stale version rejected
  const stale = page.sealRfpDossier({
    projectTitle: "Test Roof Audit",
    expectedVersion: 999,
    expectedFairMaxUsd: state.evaluation.economics.fairRangeUsd.high,
  });
  assert.equal(stale.ok, false);
  assert.equal(stale.field, "expectedVersion");

  // Stale fair max rejected
  const badMax = page.sealRfpDossier({
    projectTitle: "Test Roof Audit",
    expectedVersion: state.version,
    expectedFairMaxUsd: 1000,
  });
  assert.equal(badMax.ok, false);
  assert.equal(badMax.field, "expectedFairMaxUsd");

  // Valid seal succeeds and returns sly_data seal code
  const ok = page.sealRfpDossier({
    projectTitle: "South Roof Solar Audit",
    expectedVersion: state.version,
    expectedFairMaxUsd: state.evaluation.economics.fairRangeUsd.high,
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.dossier.dossierId, "RFP-0001");
  assert.match(ok.sly_data.dossier_seal_code, /^HD-US-CA-001-/);
  assert.equal(page.version, state.version + 1);
  delete globalThis.document;
});

test("TariffData computes statutory incentives accurately across regions", () => {
  // Germany 0% VAT relief (19% VAT -> 19/119 of gross)
  const de = TariffData.estimateIncentives({
    regionId: "de-by",
    systemKw: 10,
    batteryKwh: 10,
    grossQuoteUsd: 23800,
  });
  assert.equal(de.ok, true);
  assert.equal(de.incentiveAmountUsd, 3800);
  assert.equal(de.netCostUsd, 20000);

  // India PM Surya Ghar capped at 3 kW ($930)
  const india = TariffData.estimateIncentives({
    regionId: "in-blr",
    systemKw: 8,
    batteryKwh: 0,
    grossQuoteUsd: 6500,
  });
  assert.equal(india.ok, true);
  assert.equal(india.incentiveAmountUsd, 930);

  // California battery SGIP rebate ($150/kWh)
  const ca = TariffData.estimateIncentives({
    regionId: "us-ca",
    systemKw: 8,
    batteryKwh: 13.5,
    grossQuoteUsd: 38000,
  });
  assert.equal(ca.ok, true);
  assert.equal(ca.incentiveAmountUsd, 2025);
});

test("TariffPage enforces optimistic version lock on sealCitation", () => {
  const page = new TariffPage();
  globalThis.document = { querySelector: () => null };
  const initialVersion = page.version;
  const bad = page.sealCitation({ regionId: "us-ca", projectLabel: "Check", expectedVersion: initialVersion + 5 });
  assert.equal(bad.ok, false);
  const good = page.sealCitation({ regionId: "us-ca", projectLabel: "California Quote Check", expectedVersion: initialVersion });
  assert.equal(good.ok, true);
  assert.match(good.sly_data.citation_seal_code, /^TL-US-CA-001-/);
  delete globalThis.document;
});
