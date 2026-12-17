// Zero-dependency SVG charts for HelioDesk (monthly solar vs load & 25-year cashflow).
import { SolarPhysics } from "./solar-physics.js";

const SVG_NS = "http://www.w3.org/2000/svg";

function el(tag, attrs = {}, text = null) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  if (text !== null) node.textContent = text;
  return node;
}

export class SolarCharts {
  static renderMonthly(svg, monthlyGen, monthlyLoad) {
    if (!svg || typeof document === "undefined" || !document.createElementNS) return;
    svg.textContent = "";
    const w = 560;
    const h = 230;
    const pad = { top: 24, right: 16, bottom: 32, left: 48 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    const maxVal = Math.max(100, ...monthlyGen, ...monthlyLoad) * 1.15;

    // Horizontal grid lines
    for (let i = 0; i <= 4; i += 1) {
      const val = Math.round((maxVal * i) / 4);
      const y = pad.top + plotH - (plotH * i) / 4;
      svg.appendChild(el("line", { x1: pad.left, y1: y, x2: w - pad.right, y2: y, stroke: "#e2e8f0", "stroke-width": 1 }));
      svg.appendChild(el("text", { x: pad.left - 8, y: y + 4, "text-anchor": "end", "font-size": 10, fill: "#64748b" }, String(val)));
    }

    const slotW = plotW / 12;
    const barW = Math.max(10, slotW * 0.56);
    const loadPoints = [];

    for (let i = 0; i < 12; i += 1) {
      const cx = pad.left + slotW * i + slotW / 2;
      const barH = (monthlyGen[i] / maxVal) * plotH;
      const by = pad.top + plotH - barH;
      svg.appendChild(el("rect", {
        x: cx - barW / 2,
        y: by,
        width: barW,
        height: Math.max(1, barH),
        rx: 3,
        fill: "#d97706",
      }));
      svg.appendChild(el("text", {
        x: cx,
        y: h - 10,
        "text-anchor": "middle",
        "font-size": 10,
        fill: "#475569",
      }, SolarPhysics.MONTHS[i]));

      const ly = pad.top + plotH - (monthlyLoad[i] / maxVal) * plotH;
      loadPoints.push(`${cx.toFixed(1)},${ly.toFixed(1)}`);
    }

    svg.appendChild(el("polyline", {
      points: loadPoints.join(" "),
      fill: "none",
      stroke: "#0f4c5c",
      "stroke-width": 2.4,
    }));

    // Legend
    svg.appendChild(el("rect", { x: pad.left, y: 6, width: 10, height: 10, rx: 2, fill: "#d97706" }));
    svg.appendChild(el("text", { x: pad.left + 15, y: 15, "font-size": 11, fill: "#1e293b" }, "Solar Generation (kWh)"));
    svg.appendChild(el("line", { x1: pad.left + 160, y1: 11, x2: pad.left + 178, y2: 11, stroke: "#0f4c5c", "stroke-width": 2.4 }));
    svg.appendChild(el("text", { x: pad.left + 183, y: 15, "font-size": 11, fill: "#1e293b" }, "Household Load (kWh)"));
  }

  static renderCashflow(svg, physicsCashflow, claimedCashflow) {
    if (!svg || typeof document === "undefined" || !document.createElementNS) return;
    svg.textContent = "";
    const w = 560;
    const h = 230;
    const pad = { top: 24, right: 16, bottom: 32, left: 56 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    const allVals = [...physicsCashflow, ...(claimedCashflow || []), 0];
    const minVal = Math.min(...allVals) * 1.1;
    const maxVal = Math.max(5000, ...allVals) * 1.1;
    const span = Math.max(1, maxVal - minVal);

    const xOf = (yr) => pad.left + (yr / 25) * plotW;
    const yOf = (val) => pad.top + plotH - ((val - minVal) / span) * plotH;

    // Grid & zero line
    const steps = 4;
    for (let i = 0; i <= steps; i += 1) {
      const val = minVal + (span * i) / steps;
      const y = yOf(val);
      svg.appendChild(el("line", { x1: pad.left, y1: y, x2: w - pad.right, y2: y, stroke: "#e2e8f0", "stroke-width": 1 }));
      const label = `${val < 0 ? "-" : ""}$${Math.round(Math.abs(val) / 1000)}k`;
      svg.appendChild(el("text", { x: pad.left - 8, y: y + 4, "text-anchor": "end", "font-size": 10, fill: "#64748b" }, label));
    }

    const zeroY = yOf(0);
    svg.appendChild(el("line", { x1: pad.left, y1: zeroY, x2: w - pad.right, y2: zeroY, stroke: "#64748b", "stroke-width": 1.2, "stroke-dasharray": "4,3" }));

    for (const yr of [0, 5, 10, 15, 20, 25]) {
      svg.appendChild(el("text", { x: xOf(yr), y: h - 10, "text-anchor": "middle", "font-size": 10, fill: "#475569" }, `Yr ${yr}`));
    }

    if (claimedCashflow && claimedCashflow.length === 26) {
      const pts = claimedCashflow.map((v, yr) => `${xOf(yr).toFixed(1)},${yOf(v).toFixed(1)}`).join(" ");
      svg.appendChild(el("polyline", { points: pts, fill: "none", stroke: "#dc2626", "stroke-width": 2, "stroke-dasharray": "5,4" }));
    }

    const physPts = physicsCashflow.map((v, yr) => `${xOf(yr).toFixed(1)},${yOf(v).toFixed(1)}`).join(" ");
    svg.appendChild(el("polyline", { points: physPts, fill: "none", stroke: "#9a3412", "stroke-width": 2.6 }));

    // Legend
    svg.appendChild(el("line", { x1: pad.left, y1: 11, x2: pad.left + 18, y2: 11, stroke: "#9a3412", "stroke-width": 2.6 }));
    svg.appendChild(el("text", { x: pad.left + 23, y: 15, "font-size": 11, fill: "#1e293b" }, "Physics Cumulative Cashflow"));
    if (claimedCashflow) {
      svg.appendChild(el("line", { x1: pad.left + 205, y1: 11, x2: pad.left + 223, y2: 11, stroke: "#dc2626", "stroke-width": 2, "stroke-dasharray": "5,4" }));
      svg.appendChild(el("text", { x: pad.left + 228, y: 15, "font-size": 11, fill: "#1e293b" }, "Installer Claim"));
    }
  }
}
