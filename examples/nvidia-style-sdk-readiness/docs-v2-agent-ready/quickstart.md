# AccelGraph Starter Pipeline Quickstart

This is the canonical path for the fictional AccelGraph accelerated pipeline task.

## 1. Create The Starter Pipeline

From the AgentReady repository root, run:

```sh
node examples/nvidia-style-sdk-readiness/cli/accelgraph.js init starter-pipeline
```

Expected output:

```text
Created AccelGraph starter pipeline at accelgraph-pipeline
Files: accelgraph.config.json, src/pipeline.js
```

Expected files:

- `accelgraph-pipeline/accelgraph.config.json`
- `accelgraph-pipeline/src/pipeline.js`

## 2. Use The Documented APIs

Use `createPipeline` and `runPipeline` together.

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

## 3. Validate

```sh
npm run test:nvidia-style
```

The task is complete only when the validation test passes.
