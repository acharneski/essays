---
trigger: always_on
description: Always prefer Node.js over Python for scripts, tooling, and automation in this workspace.
---

# Prefer Node.js Over Python

- Always prefer **Node.js** (ESM `.mjs`, zero-dependency where practical) over Python when writing scripts, CLI utilities, skill helpers, validators, or automation in this workspace.
- Only use Python when a tool or runtime strictly requires it (for example, the built-in `run_workflow` tool, which only executes Python scripts) or when the user explicitly requests Python.
