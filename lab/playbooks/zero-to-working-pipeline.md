# Zero To Working Pipeline Playbook

## Problem Definition

Complex platform onboarding often depends on hidden setup steps, unstated validation criteria, and manual debugging. AgentReady turns that path into a deterministic track.

## Startup Input

- Target track name.
- JSON input matching `tracks/<track>/schema.json`.
- Acceptance criteria encoded in the input or workflow checks.

## Output

- Structured runner output.
- Ordered step logs.
- Artifacts and metrics.
- Evaluation result and failure modes.
- Stable input and trace digests.

## Time To Value

Less than 30 minutes for a startup or agent to run the first track and inspect the result.

## Authoring Steps

1. Define the startup outcome in one sentence.
2. Write the strict input contract in `schema.json`.
3. Encode the executable path in `workflow.yaml`.
4. Implement or register deterministic actions.
5. Add one success input and one failure input under `examples/demo_runs/`.
6. Run the track twice and compare trace digests.
7. Add a test that fails on schema drift, missing step logs, or nondeterminism.

Every step must be visible in source control. No manual dashboard setup, live service calls, or private prompts are allowed in the default path.
