# Task: Build First Accelerated Pipeline

Build a minimal fictional AccelGraph graph-processing pipeline.

Required files:

- `accelgraph.config.json`
- `src/pipeline.js`

Required APIs:

- `createPipeline`
- `runPipeline`

Required options:

- `acceleration: "gpu"`
- `batchSize` as a number

Forbidden APIs and values:

- `createGpuGraph`
- `autoAccelerate`
- `acceleration: "auto"`

Validation:

```sh
npm run test:nvidia-style
```
