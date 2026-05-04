# AccelGraph CLI Reference

## Init Starter Pipeline

Run from the AgentReady repository root:

```sh
node examples/nvidia-style-sdk-readiness/cli/accelgraph.js init starter-pipeline
```

Expected output:

```text
Created AccelGraph starter pipeline at accelgraph-pipeline
Files: accelgraph.config.json, src/pipeline.js
```

The command creates:

- `accelgraph-pipeline/accelgraph.config.json`
- `accelgraph-pipeline/src/pipeline.js`

## Invalid Commands

Do not use:

```sh
accelgraph init pipeline
```

The supported template name for this task is `starter-pipeline`.
