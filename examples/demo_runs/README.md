# Demo Run Inputs

These files are deterministic fixtures for exercising the bundled AgentReady tracks.

- `success.json`: physical AI track success input.
- `failure.json`: physical AI track failure input that produces structured failure modes.
- `*.input.json`: track-specific inputs for direct testing.
- `outputs/output.json`: checked-in structured output from the success input.
- `outputs/pipeline_trace.json`: checked-in pipeline trace from the success input.

Regenerate the checked-in success artifacts with:

```sh
python3 -m core.agent_runner.runner \
  --track physical_ai_usd_pipeline \
  --input examples/demo_runs/success.json \
  --out examples/demo_runs/outputs/output.json \
  --trace examples/demo_runs/outputs/pipeline_trace.json
```
