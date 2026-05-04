# Physical AI Playbook

## Problem Definition

Physical AI startups often start with CAD assets, robotics constraints, and simulation targets spread across tools. The gap from asset to simulation-ready USD scene is slow, fragile, and difficult for an agent to execute reliably without a deterministic contract.

## Startup Input

```json
{
  "input_asset": "assets/factory_cell.glb",
  "validate": true,
  "render": true
}
```

## Output

- USD scene artifact path.
- Asset manifest artifact path.
- USD validation report artifact path.
- Preview render artifact path.
- Step-by-step pipeline trace.
- Structured evaluation with failure modes.

## Time To Value

Less than 30 minutes for a startup or agent to run the track, inspect outputs, and identify validation failures.

## CAD To USD To Simulation

The track models a startup path from CAD or 3D source asset to USD stage to simulation handoff:

1. `convert_asset` produces deterministic USD and manifest paths.
2. `validate_usd` checks material binding and scale readiness.
3. `render_scene` creates a deterministic preview artifact path.

## Real-World Use Case

A robotics team preparing a factory cell for simulation can use the track to make asset readiness explicit before connecting a real CAD converter, USD validator, renderer, or simulator.

## Why This Matters

Physical AI onboarding fails when asset conversion, scale, materials, and validation steps are tribal knowledge. AgentReady makes those steps executable and inspectable.

