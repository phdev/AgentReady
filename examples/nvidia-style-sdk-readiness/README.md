# NVIDIA-Style SDK Readiness Case Study

This example is a fictional accelerated SDK-style onboarding journey for AgentReady. It uses a made-up SDK called AccelGraph SDK to demonstrate how an AX validation harness can evaluate complex developer surfaces without calling live services, scraping docs, requiring GPUs, or assessing any proprietary SDK.

This is not an official NVIDIA assessment. It does not evaluate NVIDIA products. It is a neutral case study inspired by common accelerated-computing developer journeys: docs, `llms.txt`, Skill-style guidance, CLI setup, examples, templates, and tests.

## Scenario

Task: build a minimal accelerated graph-processing pipeline.

Required generated files:

- `accelgraph.config.json`
- `src/pipeline.js`

Required APIs:

- `createPipeline`
- `runPipeline`

Required options:

- `acceleration: "gpu"`
- `batchSize: number`

Avoid:

- `createGpuGraph`
- `autoAccelerate`
- `acceleration: "auto"`

## Run The Validation Test

```sh
npm run test:nvidia-style
```

## Generate Case Study Reports

```sh
npm run agentready:nvidia-style:report
```
