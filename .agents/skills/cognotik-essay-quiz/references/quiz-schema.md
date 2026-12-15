# Cognotik Quiz — Schema & Embedding Reference

## 1. Quiz Questionnaire Schema (`mode: "quiz"`)

```json
{
  "schemaVersion": "1.0",
  "title": "Document Title — Comprehension Quiz",
  "subtitle": "Test your understanding of key concepts and edge cases",
  "mode": "quiz",
  "estimatedMinutes": 5,
  "settings": {
    "navigation": "step",
    "allowSkip": false,
    "shuffleQuestions": false,
    "shuffleOptions": true,
    "timing": {
      "enabled": true,
      "showTimer": true,
      "sessionLimitSec": null,
      "pauseOnBlur": true
    },
    "scoring": {
      "showImmediateFeedback": true,
      "showResultsOnComplete": true
    }
  },
  "sections": [
    { "id": "core", "title": "Core Concepts" },
    { "id": "edge_cases", "title": "Edge Cases & Trade-offs" }
  ],
  "questions": [
    {
      "id": "q1",
      "sectionId": "core",
      "type": "single",
      "prompt": "Why does the design use monotonic clocks for active timing?",
      "context": "See Section 5 (*Monotonic Timing Model*).",
      "required": true,
      "options": [
        { "id": "a", "label": "To prevent negative or inflated durations across system clock jumps" },
        { "id": "b", "label": "To synchronize timestamps with NTP servers" },
        { "id": "c", "label": "To reduce memory allocation in localStorage" }
      ],
      "answerKey": {
        "correctOptionIds": ["a"],
        "points": 1,
        "explanation": "Monotonic deltas (performance.now()) never jump backwards or forwards when wall-clock time changes."
      }
    },
    {
      "id": "q2",
      "sectionId": "edge_cases",
      "type": "multi",
      "prompt": "Which two statements are true about hidden `showIf` questions? (Select all that apply.)",
      "required": true,
      "options": [
        { "id": "a", "label": "They are excluded from required validation and scoring" },
        { "id": "b", "label": "Their draft values are preserved if visibility toggles back" },
        { "id": "c", "label": "They are permanently deleted from the session state" }
      ],
      "answerKey": {
        "correctOptionIds": ["a", "b"],
        "points": 2,
        "explanation": "Hidden questions do not block completion or affect score, and any previously entered draft is kept if they become visible again."
      }
    }
  ]
}
```

## 2. Deterministic Quiz Grading Rules

- **Exact-set equality**: A graded question earns `answerKey.points` (default `1`) if and only if `selectedOptionIds` matches `answerKey.correctOptionIds` exactly (order-independent). No partial credit on `multi`.
- **Ungraded questions**: Any question without `answerKey.correctOptionIds` (e.g., an optional reflection `freeform` or `rating` question at the end) is excluded from `maxScore` and `gradedCount`.
- **Completion event payload** (`interview-complete` -> `ev.detail.response.evaluation`):
  ```json
  {
    "kind": "quiz",
    "score": 3,
    "maxScore": 3,
    "percent": 100,
    "correctCount": 2,
    "gradedCount": 2,
    "breakdown": [
      {
        "questionId": "q1",
        "correct": true,
        "pointsEarned": 1,
        "pointsPossible": 1,
        "correctOptionIds": ["a"],
        "explanation": "..."
      }
    ]
  }
  ```

## 3. Embedded Library Bundles (`Tools/tools/interview/dist/`)

Built via `node Tools/tools/interview/scripts/build.mjs`:

- **`cognotik-interview.iife.js`**: Self-contained classic script (embeds all CSS + `<cognotik-interview>` Web Component + `window.CognotikInterview.mountInterview`). Works directly inside `<script>` tags on `file://` URLs with zero network requests.
- **`cognotik-interview.esm.js`**: Self-contained ES module (`https://interview.cognotik.com/cognotik-interview.esm.js`) for hosted web pages.

Declarative HTML usage (zero boilerplate JS required):

```html
<cognotik-interview theme="dark">
  <script type="application/json">
    { "schemaVersion": "1.0", "title": "...", "mode": "quiz", "questions": [...] }
  </script>
</cognotik-interview>
```
