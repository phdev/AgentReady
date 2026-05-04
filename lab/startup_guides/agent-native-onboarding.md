# Agent Native Onboarding Guide

AgentReady tracks should let a startup or agent move from zero context to a working pipeline with no hidden coordination.

## Required Properties

- Machine-executable: every workflow step maps to a named action.
- Human-readable: every track has a README and a small YAML workflow.
- Reproducible: default actions use no network, randomness, wall-clock time, or private state.
- Composable: tracks exchange JSON-compatible artifacts, metrics, checks, and trace digests.
- Extensible: domains add actions without changing the track contract shape.

## Startup Input Checklist

- Product or pipeline name.
- Target domain and runtime assumptions.
- Required generated artifacts.
- Validation gates.
- Acceptance thresholds.
- Iteration budget.

## Agent Execution Checklist

- Read `README.md`.
- Validate the input JSON against `schema.json`.
- Execute `workflow.yaml` in order.
- Emit output JSON and optional trace JSON.
- Compare `outputs.trace_digest` across reruns.
