# Causal Systems Analysis Templates

## 1. `causal-model.json` Schema

```json
{
  "schemaVersion": 1,
  "title": "Essay Title",
  "variables": [
    { "id": "V1", "label": "Proxy Metric Strictness", "kind": "auxiliary", "description": "How tightly rewards couple to the proxy" },
    { "id": "V2", "label": "Metric Gaming Effort", "kind": "flow", "description": "Actor energy diverted from real goals to proxy optimization" },
    { "id": "V3", "label": "True Institutional Quality", "kind": "stock", "description": "Underlying capability or trust" }
  ],
  "edges": [
    { "from": "V1", "to": "V2", "polarity": "+", "delay": false, "mechanism": "Higher stakes increase incentive to game proxy" },
    { "from": "V2", "to": "V3", "polarity": "-", "delay": true, "mechanism": "Gaming erodes underlying quality over time" }
  ],
  "loops": [
    { "id": "R1", "name": "Goodhart Erosion Spiral", "type": "R", "variables": ["V1", "V2", "V3"], "summary": "Declining true quality prompts stricter metrics, accelerating gaming." }
  ]
}
```

## 2. Battery Report (`analyses/<slug>.md`)

```markdown
# <Module Name> — <Essay Title>

[← Back to Summary](../summary.md) · [View Causal Model](../model.md)

## Headline Finding
1–2 sentences summarizing the core dynamic uncovered by this module.

## Detailed Analysis
Grounded in specific variable IDs (`V1`, `V2`), loop IDs (`R1`, `B1`), and essay passages.

## System Failure Modes & Interventions
- ...

## Open Questions & Model Sensitivities
- ...
```
