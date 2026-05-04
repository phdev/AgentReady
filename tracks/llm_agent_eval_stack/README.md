# LLM Agent Eval Stack

This track turns a startup's agent task list into a deterministic eval suite, scores declared cases, and creates an iteration plan. It is provider-neutral and does not call a live model.

## Input

Validated by `schema.json`:

- `app_name`
- `target_model`
- `tasks`
- `acceptance`
- `iteration`

## Workflow

```yaml
steps:
  - name: ingest
    action: load_eval_suite
  - name: run_cases
    action: run_eval_cases
  - name: score
    action: score_eval_results
  - name: iterate
    action: iterate_eval_prompt
```

Run:

```sh
python3 -m core.agent_runner.runner \
  --track llm_agent_eval_stack \
  --input examples/demo_runs/llm_agent_eval_stack.input.json
```

