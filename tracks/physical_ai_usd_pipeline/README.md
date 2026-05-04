# Physical AI USD Pipeline

This track turns a declared CAD or 3D asset into a USD-ready simulation handoff. It is for factory automation, robotics simulation, synthetic-data, and physical AI teams that need a reproducible first pipeline.

## Input

Validated by `schema.json`:

- `input_asset`: source asset path.
- `validate`: whether USD validation is required.
- `render`: whether a preview render artifact is required.

## Workflow

```yaml
steps:
  - name: convert
    action: convert_asset
  - name: validate
    action: validate_usd
  - name: render
    action: render_scene
```

## Output

The runner returns:

- structured `status`
- full step logs
- artifact paths
- evaluation results
- deterministic input and trace digests

Run:

```sh
python3 -m core.agent_runner.runner \
  --track physical_ai_usd_pipeline \
  --input examples/demo_runs/success.json
```

