const { createPipeline, runPipeline } = require("@fictional/accelgraph");

const pipeline = createPipeline({
  name: "first-accelerated-pipeline",
  input: "data/sample-graph.json",
  acceleration: "gpu",
  batchSize: 32
});

runPipeline(pipeline);
