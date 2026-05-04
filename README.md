# AgentReady

AgentReady is an AI Native Startup Enablement Lab.

It turns complex technical platforms into deterministic, schema-driven, agent-executable onboarding workflows.

## Problem

Startups struggle to adopt complex AI, simulation, multimodal, and agent systems because onboarding is usually spread across docs, commands, examples, setup assumptions, and debugging knowledge.

That path is hard for humans and brittle for AI agents.

## Solution

AgentReady converts these systems into deterministic workflows that can be run, inspected, evaluated, and repeated.

```text
Startup -> Track -> Workflow -> Outputs
```

The target path is:

```text
ZERO -> WORKING PIPELINE
```

## How It Works

1. A startup chooses a track.
2. The startup or agent supplies JSON input.
3. The runner validates input against `tracks/<track>/schema.json`.
4. The workflow engine loads `workflow.yaml`.
5. Steps execute in order with explicit action mappings.
6. Every step is logged.
7. The evaluator produces structured results and failure modes.

## Quickstart

```sh
python3 -m core.agent_runner.runner \
  --track physical_ai_usd_pipeline \
  --input examples/demo_runs/success.json
```

Write output and trace files:

```sh
python3 -m core.agent_runner.runner \
  --track physical_ai_usd_pipeline \
  --input examples/demo_runs/success.json \
  --out examples/demo_runs/outputs/output.json \
  --trace examples/demo_runs/outputs/pipeline_trace.json
```

Run all bundled tracks:

```sh
npm run agentready:tracks
```

Run tests:

```sh
npm test
```

## Runner Output

```json
{
  "status": "success | failure",
  "track": "physical_ai_usd_pipeline",
  "steps": [],
  "outputs": {},
  "errors": []
}
```

Each step log uses this shape:

```json
{
  "step": "validate",
  "input": {},
  "output": {},
  "decision": "validated",
  "notes": "Validation checks material bindings and scene scale."
}
```

## Repository Structure

```text
AgentReady/
  tracks/
    physical_ai_usd_pipeline/
    llm_agent_eval_stack/
    multimodal_app_starter/
  core/
    agent_runner/
    workflow_engine/
    evals/
    schemas/
  lab/
    playbooks/
    onboarding_templates/
    startup_guides/
  examples/
    demo_runs/
  README.md
```

## Tracks

Every track contains:

- `README.md`
- `workflow.yaml`
- `schema.json`
- `run.py`

Current tracks:

- `physical_ai_usd_pipeline`: CAD or 3D asset to USD simulation handoff.
- `llm_agent_eval_stack`: agent task list to deterministic eval and iteration plan.
- `multimodal_app_starter`: multimodal app declaration to scaffold, smoke checks, and package artifact.

## Properties

- Deterministic: no randomness, wall-clock state, or live service dependency in the default runtime.
- Schema-driven: every track input is validated before execution.
- Machine-executable: workflows map each step to an action function.
- Human-readable: tracks are small directories with README, YAML, and JSON.
- Debuggable: every step logs input, output, decision, and notes.
- Composable: outputs are structured JSON with artifacts, metrics, evaluation, and digests.
- Agent-native: an AI agent can discover, validate, execute, debug, and rerun the same path.
- Reproducible: identical input produces identical step traces and digests.

## Success Criteria

The system must:

- Run any track with one command.
- Validate all inputs strictly.
- Produce structured outputs.
- Log every step.
- Support both human and agent execution.

## Non-Goals

- No UI complexity.
- No model training.
- No feature expansion outside deterministic startup onboarding workflows.

## Existing AX Harness

This repository also includes the earlier deterministic AX validation harness in `src/`, `docs/`, `reports/`, `runs/`, and `viewer/`. It remains available for report generation and static GitHub Pages output, but the core AgentReady system is the track-based runtime above.
