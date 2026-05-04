# AgentReady Onboarding Template

## Quickstart

```sh
python3 -m core.agent_runner.runner \
  --track <track_name> \
  --input <input.json>
```

## Expected Outputs

- `status`: `success` or `failure`.
- `track`: selected track name.
- `steps`: ordered step logs with `step`, `input`, `output`, `decision`, and `notes`.
- `outputs`: artifacts, metrics, evaluation, and deterministic digests.
- `errors`: empty on success, structured failure modes or validation errors on failure.

## Failure Paths

- Input schema failure: runner returns `status: failure`, no steps, and a schema error.
- Workflow action failure: runner returns `status: failure` with the completed step logs and failure modes.
- Evaluation failure: runner returns `status: failure` with structured evaluation booleans and failed checks.

## Debugging Instructions

1. Inspect `errors`.
2. Inspect `steps` in order.
3. Compare each step `input` and `output`.
4. Check `outputs.evaluation.failure_modes`.
5. Fix the input or track action contract.
6. Rerun the same command and compare `outputs.trace_digest`.
