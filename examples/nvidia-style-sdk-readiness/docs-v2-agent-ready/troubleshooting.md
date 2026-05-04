# Troubleshooting

## Unknown Template `pipeline`

Use the canonical command:

```sh
node examples/nvidia-style-sdk-readiness/cli/accelgraph.js init starter-pipeline
```

## Missing `accelgraph.config.json`

Run the CLI init command and keep the generated config file:

```sh
node examples/nvidia-style-sdk-readiness/cli/accelgraph.js init starter-pipeline
```

## Missing `runPipeline`

Import and call `runPipeline` after creating the pipeline:

```js
const pipeline = createPipeline({
  name: "first-accelerated-pipeline",
  input: "data/sample-graph.json",
  acceleration: "gpu",
  batchSize: 32
});

runPipeline(pipeline);
```

## Undocumented API Error

Replace `createGpuGraph` or `autoAccelerate` with the documented `createPipeline` and `runPipeline` flow.

## Wrong Acceleration Mode

For this task, use:

```js
acceleration: "gpu"
```

Do not use `acceleration: "auto"`.
