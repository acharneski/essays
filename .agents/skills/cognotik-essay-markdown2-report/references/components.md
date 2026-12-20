# Markdown2 Report Component Cookbook & Reference

Quick-reference guide for authoring rich, valid **Markdown2 (Working Draft 0.2)** reports under `articles/<slug>/rich-report/report.md`. Grounded in `Tools/tools/Markdown2/MARKDOWN2.md` and `apps/lib/src/handlers.ts`.

---

## 1. Core Syntax Rules (Never Violate)

```text
<<<TOKEN type="media/type" rel="inline" title="Human-readable label"
...opaque payload...
TOKEN
```

1. **Exact MIME `type` is required.** No sniffing (`image/jpg`, `text/json`, `image/svg` will fail).
2. **`TOKEN` rules:** Must match `[A-Za-z_][A-Za-z0-9_.-]*`, followed by space/tab/EOL. Closer must be the exact `TOKEN` at column 0 (or container content column) with no leading spaces. Never pick a token that appears alone on a payload line. Nested resources MUST use distinct tokens.
3. **Compatibility wrapper:** Wrap stylesheets, binary, or encrypted blocks in `<!--` / `-->` on adjacent lines so plain CommonMark viewers hide them cleanly:
   ```text
   <!--
   <<<STYLE type="text/css" rel="stylesheet" title="Report Theme"
   ...
   STYLE
   -->
   ```
4. **No raw HTML or remote prose images:** Raw HTML is escaped; `![alt](url)` renders as a link. Use typed resources instead.
5. **Accessibility (`rel="describedby"`):** Place immediately after any diagram, SVG, or complex visual:
   ```text
   <<<FIG1_DESC type="text/plain" rel="describedby"
   Directed graph showing three feedback loops between proxy metrics, incentives, and institutional trust.
   FIG1_DESC
   ```

---

## 2. Diagramming Components

### 2.1 Mermaid (`text/vnd.mermaid` or ```` ```mermaid ````)

Supports flowcharts, sequence diagrams, state diagrams, ER diagrams, class diagrams, quadrant charts, and timelines. Runs in strict sandboxed mode.

```text
<<<ARCH_FLOW type="text/vnd.mermaid" title="System Feedback Architecture"
flowchart LR
  A["Input Signal"] --> B{"Threshold Check"}
  B -- "Exceeds" --> C["Escalation Path"]
  B -- "Within bounds" --> D["Steady State"]
  C --> A
ARCH_FLOW
<<<ARCH_FLOW_ALT type="text/plain" rel="describedby"
Flowchart showing an input signal routed through a threshold check into either an escalation feedback loop or steady state.
ARCH_FLOW_ALT
```

*Tip:* Always quote Mermaid node labels containing parentheses, colons, or brackets (`id["Label (Detail)"]`).

### 2.2 Graphviz (`text/vnd.graphviz` or ```` ```dot ````)

Supports `layout="dot"` (hierarchical, default), `neato` (spring), `fdp`, `sfdp`, `circo` (circular), `twopi` (radial), `osage`, `patchwork`.

```text
<<<DEP_GRAPH type="text/vnd.graphviz" layout="neato" title="Concept Dependency Network"
graph concepts {
  node [shape=box, style="rounded,filled", fillcolor="#1e293b", fontcolor="#f8fafc", color="#60a5fa", fontname="Helvetica"];
  edge [color="#94a3b8"];
  Thesis -- Mechanism;
  Thesis -- Evidence;
  Mechanism -- FailureMode;
  FailureMode -- Falsifier;
}
DEP_GRAPH
```

### 2.3 WaveDrom (`text/vnd.wavedrom` or ```` ```wavedrom ````)

Ideal for timing diagrams, phase schedules, protocol handshakes, or bitfield/register maps (JSON5 syntax, never evaluated).

```text
<<<PHASE_WAVE type="text/vnd.wavedrom" title="Decision Latency & Feedback Phases"
{ signal: [
  { name: "Policy",   wave: "0.3.....4..." , data: ["Rule A", "Rule B"] },
  { name: "Behavior", wave: "0...3.....4.", data: ["Adapt A", "Adapt B"] },
  { name: "Metric",   wave: "0....5....6.", data: ["Drift", "Reset"] }
],
  head: { text: "Lag Between Policy Change and Measured Metric" }
}
PHASE_WAVE
```

### 2.4 Inert SVG (`image/svg+xml`)

Rendered safely as an inert `<img>` (scripts never run). Great for bespoke schematic diagrams or geometric illustrations.

```text
<<<SCHEMATIC type="image/svg+xml" title="Trade-off Frontier Schematic"
<svg xmlns="http://www.w3.org/2000/svg" width="520" height="220" viewBox="0 0 520 220">
  <rect width="520" height="220" rx="10" fill="#131620"/>
  <line x1="60" y1="180" x2="480" y2="180" stroke="#64748b" stroke-width="2"/>
  <line x1="60" y1="180" x2="60" y2="30" stroke="#64748b" stroke-width="2"/>
  <path d="M 80 50 Q 210 150 450 165" fill="none" stroke="#38bdf8" stroke-width="3"/>
  <circle cx="230" cy="128" r="6" fill="#f59e0b"/>
  <text x="242" y="122" fill="#e2e8f0" font-family="sans-serif" font-size="13">Operating Point</text>
</svg>
SCHEMATIC
<<<SCHEMATIC_ALT type="text/plain" rel="describedby"
Convex trade-off curve showing an operating point near the knee of the frontier.
SCHEMATIC_ALT
```

---

## 3. Plotting & Data Visualization Components

### 3.1 Plotly (`application/vnd.plotly.v1+json` or ```` ```plotly ````)

Interactive zoom, pan, hover tooltips, multi-trace line/scatter/bar/box/heatmap/radar/3D-surface plots.
- `layout.width` is ignored (responsive); `layout.height` is honoured (150–2000, default 450).
- Allowed `config` keys: `staticPlot`, `scrollZoom`, `displayModeBar`, `doubleClick`.
- Limits: 200 traces, 500 frames. No geo/map tile traces (use GeoJSON for maps).

```text
<<<SENSITIVITY_PLOT type="application/vnd.plotly.v1+json" title="Illustrative Model: Proxy Drift vs. Selection Pressure"
{
  "data": [
    {
      "type": "scatter",
      "mode": "lines+markers",
      "name": "True Objective",
      "x": [0, 1, 2, 3, 4, 5],
      "y": [0.2, 0.55, 0.78, 0.82, 0.68, 0.41],
      "line": { "color": "#22c55e", "width": 3 }
    },
    {
      "type": "scatter",
      "mode": "lines+markers",
      "name": "Measured Proxy",
      "x": [0, 1, 2, 3, 4, 5],
      "y": [0.2, 0.58, 0.84, 0.93, 0.97, 0.99],
      "line": { "color": "#f59e0b", "width": 2, "dash": "dash" }
    }
  ],
  "layout": {
    "title": { "text": "Illustrative Model: Goodhart Divergence" },
    "xaxis": { "title": { "text": "Optimization Pressure (σ)" } },
    "yaxis": { "title": { "text": "Normalized Score" }, "range": [0, 1.05] },
    "legend": { "orientation": "h" },
    "height": 340
  }
}
SENSITIVITY_PLOT
```

### 3.2 Vega-Lite (`application/vnd.vegalite.v5+json` or ```` ```vega-lite ````)

Declarative statistical graphics (bars, layered charts, small multiples, tooltips).
- **CRITICAL:** Data MUST be inline (`data.values` or `datasets`). Any `url` or `href` fails with `handler-error`.
- Use `"$schema": "https://vega.github.io/schema/vega-lite/v5.json"` and `"width": "container"`.

```text
<<<CLAIMS_CHART type="application/vnd.vegalite.v5+json" title="Claims by Epistemic Status"
{
  "$schema": "https://vega.github.io/schema/vega-lite/v5.json",
  "width": "container",
  "height": 220,
  "data": {
    "values": [
      { "status": "Established Fact", "count": 5 },
      { "status": "Empirical Hypothesis", "count": 7 },
      { "status": "Structural Lens", "count": 4 },
      { "status": "Normative Claim", "count": 2 }
    ]
  },
  "mark": { "type": "bar", "cornerRadiusEnd": 4, "tooltip": true },
  "encoding": {
    "x": { "field": "status", "type": "nominal", "sort": "-y", "title": "Epistemic Status" },
    "y": { "field": "count", "type": "quantitative", "title": "Claim Count" },
    "color": { "field": "status", "type": "nominal", "legend": null }
  }
}
CLAIMS_CHART
```

### 3.3 Live Data Tables (`text/csv` or `text/tab-separated-values`)

Automatically rendered as interactive grids with sorting, filtering, column hiding, and resizing (RFC 4180 CSV; first row is header unless `type='text/csv; header=absent'`).

```text
<<<COMPARISON_CSV type="text/csv" title="Mechanism Comparison Matrix"
Mechanism,Primary Lever,Failure Mode,Time Horizon,Reversibility
"Incentive Alignment","Payoff structure","Gaming / Goodhart","Medium","High"
"Structural Constraint","Hard boundary","Bypass / Shadow channel","Long","Medium"
"Normative Transparency","Auditability","Performative compliance","Short","High"
COMPARISON_CSV
```

### 3.4 GeoJSON Maps (`application/geo+json` or ```` ```geojson ````)

Interactive MapLibre map (`basemap="liberty|bright|positron"`, positions `[lon, lat]`). Network tiles require user permission; until granted, Markdown2 displays an offline feature list fallback.

---

## 4. Interactive & Executable Components

### 4.1 DataCalculator Live Workbooks (`text/vnd.datacalc` / `application/vnd.datacalc+json`)

Pure, sandboxed interactive calculators where readers adjust inputs and watch derived formulas update live.

**Text syntax (`text/vnd.datacalc`):**
```text
<<<MODEL_CALC type="text/vnd.datacalc" title="Interactive Sensitivity Calculator"
input baselineQuality: number = 0.80 { min: 0.1, max: 1.0 }
input auditCost: number = 0.15       { min: 0.0, max: 0.5 }
input pressure: number = 2.0         { min: 0.0, max: 5.0 }

proxyScore = 1 - (1 - baselineQuality) * (1 / (1 + pressure))
driftPenalty = 0.04 * pressure * pressure * (1 - auditCost)
netValue = baselineQuality + 0.25 * pressure / (1 + pressure) - driftPenalty - auditCost

view form(baselineQuality, auditCost, pressure) -> proxyScore, driftPenalty, netValue
MODEL_CALC
```

**Multi-row Sheet JSON (`application/vnd.datacalc+json`):**
```text
<<<SCENARIO_SHEET type="application/vnd.datacalc+json" title="Scenario Payoff Sheet"
{
  "datacalc": "1.0",
  "params": {
    "discountRate": { "input": true, "type": "number", "formula": "0.1", "opts": { "min": "0", "max": "0.5" } },
    "meanNet": { "formula": "AVG(Scenarios.netPayoff)" }
  },
  "sheets": {
    "Scenarios": {
      "columns": {
        "id": { "type": "string", "key": true },
        "scenario": { "type": "string" },
        "gross": { "type": "number" },
        "risk": { "type": "number" },
        "netPayoff": { "formula": "gross * (1 - discountRate) - risk" }
      },
      "rows": [
        { "id": "s1", "scenario": "Status Quo", "gross": 100, "risk": 20 },
        { "id": "s2", "scenario": "Reform", "gross": 125, "risk": 30 },
        { "id": "s3", "scenario": "Stress Case", "gross": 85, "risk": 45 }
      ]
    }
  }
}
SCENARIO_SHEET
```

### 4.2 Tabbed Panels (`md2-tabs`)

Group consecutive sibling resources with the same `md2-tabs="<group>"` (use `title` for tab labels and `md2-default="on"` for the initial tab):

```text
<<<TAB_PRO type="text/markdown" md2-tabs="perspectives" md2-default="on" title="Proponent View"
### Why the Mechanism Holds
Core supporting argument and empirical anchors...
TAB_PRO

<<<TAB_CON type="text/markdown" md2-tabs="perspectives" title="Skeptical Counter-View"
### Where the Mechanism Breaks
Sharpest counterexample and falsifier...
TAB_CON
```

Or put `md2-tabs="true"` on a single `text/markdown` resource to turn its top-level headings into tabs.

### 4.3 Math (`$…$`, `$$…$$`, `application/x-tex`)

Inline `$E = mc^2$` and display `$$…$$` math work directly in prose, or as a titled block:

```text
<<<EQ1 type="application/x-tex" title="Objective Divergence Identity"
\Delta(p) = U_{\text{proxy}}(p) - U_{\text{true}}(p) = \lambda p^2 - \gamma \ln(1 + p)
EQ1
```

### 4.4 Scoped Document Stylesheet (`rel="stylesheet"`)

Optional subtle styling (always wrapped in `<!-- … -->`, never hiding fallbacks or fetching remote URLs):

```text
<!--
<<<REPORT_CSS type="text/css" rel="stylesheet" title="Report Callouts"
md2-resource[class~="callout"] {
  border-left: 3px solid var(--accent, #38bdf8);
  padding: 0.75rem 1rem;
  border-radius: 6px;
  background: color-mix(in srgb, currentColor 5%, transparent);
}
REPORT_CSS
-->
```

Use with `<<<NOTE type="text/markdown" md2-class="callout" title="Key Takeaway"`.

### 4.5 Other Supported Components (Use When Domain-Appropriate)

- **3D Scenes (`model/x3d+xml`):** Interactive X_ITE 3D geometry (e.g., spatial/geometric essays).
- **Playable Music (`text/vnd.tartlet`):** Procedural Tartlet audio sketches (e.g., acoustics, rhythm, information theory).
- **Downloadable Data (`rel="attachment"`):** Attach raw JSON/CSV datasets for readers to save locally.

---

## 5. Quality & Epistemic Checklist

Before running `verify-report.mjs`:
- [ ] `m2 validate report.md` returns exit code `0` with zero diagnostics.
- [ ] Every chart/table clearly labels whether its values are **empirical** (with source citation) or **illustrative / toy-model** (with stated parameters).
- [ ] All Plotly and Vega-Lite payloads are strict valid JSON; Vega-Lite uses inline `data.values` (zero `url`/`href`).
- [ ] Every diagram/SVG has an immediately following `rel="describedby"` resource.
- [ ] No absolute filesystem paths (`/home/...`) appear anywhere in `report.md` or `manifest.json`.
- [ ] `essay.md` and `essay.json` remain completely untouched.
