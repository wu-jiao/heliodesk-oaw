// Builds production HTTPS deployments for HelioDesk and TariffLedger with exact partner URLs.
// Usage:
//   node build_deployment.mjs --heliodesk https://wu-jwo.github.io/heliodesk --tariffledger https://tariff-ledger.vercel.app
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
function getArg(flag, fallback) {
  const idx = args.indexOf(flag);
  return idx !== -1 && args[idx + 1] ? args[idx + 1].replace(/\/+$/, "") : fallback;
}

const helioBase = getArg("--heliodesk", "http://127.0.0.1:8080");
const tariffBase = getArg("--tariffledger", "http://localhost:8081");
const outDir = path.resolve(getArg("--out", "./dist"));
const builderScript = path.resolve(
  getArg(
    "--builder",
    "C:/Users/Peter/.gemini/antigravity/scratch/agentic-web-ref/agentic-web-main/skills/agentify-website/scripts/build_network.mjs"
  )
);

const tariffOrigin = new URL(tariffBase).origin;
const tariffNetworkUrl = `${tariffBase}/tariff_ledger`;

const root = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const helioSrc = path.join(root, "heliodesk");
const tariffSrc = path.join(root, "tariffledger");
const helioDst = path.join(outDir, "heliodesk");
const tariffDst = path.join(outDir, "tariffledger");

fs.rmSync(outDir, { recursive: true, force: true });
fs.cpSync(helioSrc, helioDst, { recursive: true });
fs.cpSync(tariffSrc, tariffDst, { recursive: true });

// Rewrite HelioDesk partner references to production TariffLedger URL
for (const file of ["heliodesk_solar.hocon", "agent-manifest.json", "index.html"]) {
  const fp = path.join(helioDst, file);
  let text = fs.readFileSync(fp, "utf8");
  text = text.replaceAll("http://localhost:8081/tariff_ledger", tariffNetworkUrl);
  text = text.replaceAll("http://localhost:8081/", `${tariffBase}/`);
  text = text.replaceAll("http://localhost:8081", tariffOrigin);
  fs.writeFileSync(fp, text, "utf8");
}

// Rewrite TariffLedger link back to HelioDesk
{
  const fp = path.join(tariffDst, "index.html");
  let text = fs.readFileSync(fp, "utf8");
  text = text.replaceAll("http://127.0.0.1:8080/", `${helioBase}/`);
  fs.writeFileSync(fp, text, "utf8");
}

// Rebuild both networks so .network.json, .well-known/, and bridge/ stay 100% consistent
execFileSync("node", [builderScript, path.join(tariffDst, "tariff_ledger.hocon"), "--manifest", path.join(tariffDst, "agent-manifest.json")], { stdio: "inherit" });
execFileSync("node", [builderScript, path.join(helioDst, "heliodesk_solar.hocon"), "--manifest", path.join(helioDst, "agent-manifest.json")], { stdio: "inherit" });

console.log(`\nProduction bundles written to:\n  HelioDesk:    ${helioDst} (partner: ${tariffNetworkUrl})\n  TariffLedger: ${tariffDst}`);
