# Multimodal App Starter

This track turns a multimodal app declaration into a deterministic scaffold, input contract, smoke-test report, and package artifact.

## Input

Validated by `schema.json`:

- `app_name`
- `use_case`
- `runtime`
- `modalities`

## Workflow

```yaml
steps:
  - name: scaffold
    action: scaffold_app
  - name: validate
    action: validate_inputs
  - name: smoke_tests
    action: run_multimodal_smoke_tests
  - name: package
    action: package_app
```

Run:

```sh
python3 -m core.agent_runner.runner \
  --track multimodal_app_starter \
  --input examples/demo_runs/multimodal_app_starter.input.json
```
