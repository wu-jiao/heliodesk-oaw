# HelioDesk + TariffLedger — Federated Home Solar & Battery Anti-Hype Open Agentic Websites

Built for the **Open Agentic Web Challenge** (MVP Profile 0.3).

Homeowners shopping for rooftop solar and battery storage routinely face inflated generation claims, aggressive payback projections, and opaque installer pricing—yet checking quotes on centralized "lead-gen" sites means surrendering your exact home address, utility bills, and financing details to ad brokers.

**HelioDesk** and **TariffLedger** solve this as **two independent, mutually interoperable Open Agentic Websites** that run 100% in the visitor's browser with zero backend servers, zero tracking, and strict privacy boundaries:

1. **HelioDesk (`heliodesk/` — `heliodesk_solar` network)**  
   - **Zero-Key Deterministic Solar & Battery Physics Workbench**: PVWatts-style irradiance & orientation physics across 12 global solar regions, hemisphere-aware tilt/azimuth modeling, realistic battery self-consumption shifting, 25-year cashflow & NPV modeling, and live SVG charts—works immediately with no API key required.
   - **Coarse 0.1° Privacy Cell & Browser-Local Vault**: Optional live Open-Meteo irradiance sync snaps coordinates to a ~11 km grid cell (`0.1°`). Homeowner private notes and financing caps stay inside browser memory and deny-by-default `sly_data` rules, never sent to LLMs or partner sites.
   - **2-Agent Neuro SAN Network**:
     - `heliodesk_advisor` (front agent): reads page state (`website_get_solar_state`), evaluates hypothetical quotes (`website_evaluate_quote`), updates the live workbench & SVG charts (`website_update_system_config`), and queries **TariffLedger** across origins after an explicit visitor **Consent Card**.
     - `heliodesk_rfp_sealer` (specialist): isolates the irreversible `website_seal_rfp_dossier` action behind optimistic concurrency (`expectedVersion` + `expectedFairMaxUsd`) and an explicit visitor confirmation dialog, writing the private seal code only to `sly_data.dossier_seal_code`.
   - **Callable by Any Peer (`callerOrigins: ["*"]`)**: Exposes `get_solar_state` and `evaluate_quote` via `bridge/bridge-actions.js` so any other Open Agentic Website can audit a solar quote without seeing visitor state.

2. **TariffLedger (`tariffledger/` — `tariff_ledger` network)**  
   - **Independent Source-Cited 2026 Tariff & Incentive Peer**: Publishes verified retail import rates, peak/off-peak TOU spreads, solar export/feed-in tariffs, regional fair installed $/W benchmarks, verbatim regulatory quotes, official source URLs, and deterministic policy digests across 12 global regions.
   - **2-Agent Neuro SAN Network**: `tariff_ledger_clerk` (front agent) + `tariff_citation_sealer` (irreversible specialist behind confirmation dialog).
   - **Callable by Any Peer (`callerOrigins: ["*"]`)**: Shares 3 read-only actions (`get_tariff_catalog`, `lookup_region_tariff`, `estimate_incentives`) through its action bridge.

## Local Development & Verification

Requires **Node.js 22+**. Run from the `agentic-web` reference repository or pass paths directly:

```bash
# 1. Run unit tests (physics, incentives, privacy vault isolation, optimistic locking)
node --test "heliodesk/tests/*.test.mjs"

# 2. Serve both linked sites on distinct local origins (keeps BYOK key cookies isolated)
node <agentic-web>/skills/agentify-website/scripts/serve_site.mjs heliodesk --port 8080 --open-as 127.0.0.1
node <agentic-web>/skills/agentify-website/scripts/serve_site.mjs tariffledger --port 8081 --open-as localhost

# 3. Verify cross-origin partner linking
node <agentic-web>/skills/agentify-website/scripts/check_partner.mjs http://localhost:8081/tariff_ledger --origin http://127.0.0.1:8080

# 4. Run the official Stage 1 conformance checker
node <agentic-web>/conformance/check_site.mjs http://127.0.0.1:8080/ --local-site
node <agentic-web>/conformance/check_site.mjs http://localhost:8081/ --local-site
```

## Production HTTPS Deployment (Two Distinct Origins)

Use `build_deployment.mjs` to rewrite partner URLs, `allowed_peers`, and `link_labels` for your two HTTPS hosts (for example, GitHub Pages + Vercel/Cloudflare Pages) and rebuild all `.network.json`, `.well-known/`, and `bridge/` artifacts:

```bash
node build_deployment.mjs \
  --heliodesk https://<your-heliodesk-host> \
  --tariffledger https://<your-tariffledger-host> \
  --out ./dist
```

Both output folders include `_headers` with `Access-Control-Allow-Origin: *` on public agent files and a strict CSP on `runtime/sandbox-worker.js`.

## Privacy & BYOK Notice

- When you use the embedded AI assistant, your chat messages and the page data the assistant reads are sent to the LLM provider you configure in **⚙ AI model settings** using your own key.
- Neither HelioDesk nor TariffLedger sends your API key to any partner site.
- When testing locally on `127.0.0.1` / `localhost`, use a key with a low spending limit; afterward, click **Delete setup** under Advanced settings and close the tab.

## License

MIT License. The unmodified browser runtime in `runtime/` is Apache-2.0 (`runtime/LICENSE.txt`).
