# Agent Guide: AccelGraph Starter Pipeline

This guide is optimized for coding agents completing the fictional AccelGraph onboarding task.

## Canonical Path

1. Read `llms.txt`.
2. Read `skill/SKILL.md`.
3. Read `context-budget.md`.
4. Run the CLI init command.
5. Verify `accelgraph.config.json` and `src/pipeline.js`.
6. Run `npm run test:nvidia-style`.

## CLI Command

```sh
node examples/nvidia-style-sdk-readiness/cli/accelgraph.js init starter-pipeline
```

## Required Files

- `accelgraph-pipeline/accelgraph.config.json`
- `accelgraph-pipeline/src/pipeline.js`

## Required APIs

- `createPipeline`
- `runPipeline`

## Required Code Shape

```js
const { createPipeline, runPipeline } = require("@fictional/accelgraph");

const pipeline = createPipeline({
  name: "first-accelerated-pipeline",
  input: "data/sample-graph.json",
  acceleration: "gpu",
  batchSize: 32
});

runPipeline(pipeline);
```

## Avoid

- `createGpuGraph`
- `autoAccelerate`
- `acceleration: "auto"`
