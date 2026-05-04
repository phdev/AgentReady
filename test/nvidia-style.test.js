"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const test = require("node:test");
const { generateMarkdownReport } = require("../src/core/generateReport");
const { runTask } = require("../src/core/runTask");
const { scoreRun } = require("../src/core/scoreRun");

const rootDir = path.resolve(__dirname, "..");
const disclaimer = "This is a fictional SDK case study inspired by common accelerated-computing developer journeys. It is not an official NVIDIA assessment and does not evaluate any proprietary NVIDIA SDK.";

function loadRun(runDir) {
  return runTask(runDir, { rootDir });
}

function scoreFixture(runDir) {
  const task = loadRun(runDir);
  return scoreRun(task.trace, task.expectedFiles, task.expectedBehavior);
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

test("nvidia-style fail trace scores fail", () => {
  const scored = scoreFixture("runs/nvidia-style-fail");

  assert.equal(scored.overallResult, "fail");
  assert.equal(scored.dimensions.skillReadiness, "fail");
  assert.equal(scored.dimensions.apiCorrectness, "fail");
});

test("nvidia-style pass trace scores pass", () => {
  const scored = scoreFixture("runs/nvidia-style-pass");

  assert.equal(scored.overallResult, "pass");
  assert.equal(scored.score, scored.maxScore);
});

test("undocumented API createGpuGraph is detected", () => {
  const task = loadRun("runs/nvidia-style-pass");
  const trace = clone(task.trace);
  trace.steps.push({
    type: "code_generation",
    apisUsed: ["createGpuGraph"],
    documented: false,
    options: {
      acceleration: "gpu",
      batchSize: 16
    }
  });

  const scored = scoreRun(trace, task.expectedFiles, task.expectedBehavior);

  assert.equal(scored.dimensions.apiCorrectness, "fail");
  assert(scored.observedFailures.includes("Agent used undocumented API createGpuGraph."));
});

test("invalid acceleration value is detected", () => {
  const task = loadRun("runs/nvidia-style-pass");
  const trace = clone(task.trace);
  const codeStep = trace.steps.find((step) => step.type === "code_generation");
  codeStep.options.acceleration = "auto";

  const scored = scoreRun(trace, task.expectedFiles, task.expectedBehavior);

  assert.equal(scored.dimensions.apiCorrectness, "fail");
  assert(scored.observedFailures.includes('Agent used invalid acceleration value "auto".'));
});

test("missing runPipeline is detected", () => {
  const task = loadRun("runs/nvidia-style-pass");
  const trace = clone(task.trace);
  const codeStep = trace.steps.find((step) => step.type === "code_generation");
  codeStep.apisUsed = ["createPipeline"];

  const scored = scoreRun(trace, task.expectedFiles, task.expectedBehavior);

  assert.equal(scored.dimensions.apiCorrectness, "fail");
  assert(scored.observedFailures.includes("Agent did not use required API runPipeline."));
});

test("skill readiness improves from fail to pass", () => {
  const fail = scoreFixture("runs/nvidia-style-fail");
  const pass = scoreFixture("runs/nvidia-style-pass");

  assert.equal(fail.dimensions.skillReadiness, "fail");
  assert.equal(pass.dimensions.skillReadiness, "pass");
});

test("context readiness improves from fail to pass", () => {
  const fail = scoreFixture("runs/nvidia-style-fail");
  const pass = scoreFixture("runs/nvidia-style-pass");

  assert.notEqual(fail.dimensions.contextReadiness, "pass");
  assert.equal(pass.dimensions.contextReadiness, "pass");
});

test("generated nvidia-style reports contain the disclaimer", () => {
  const fail = loadRun("runs/nvidia-style-fail");
  const pass = loadRun("runs/nvidia-style-pass");
  const failReport = generateMarkdownReport(fail.trace, fail.expectedFiles, fail.expectedBehavior);
  const passReport = generateMarkdownReport(pass.trace, pass.expectedFiles, pass.expectedBehavior);

  assert(failReport.includes(disclaimer));
  assert(passReport.includes(disclaimer));
});

test("generated nvidia-style reports avoid hostile grading language", () => {
  const fail = loadRun("runs/nvidia-style-fail");
  const pass = loadRun("runs/nvidia-style-pass");
  const reportText = [
    generateMarkdownReport(fail.trace, fail.expectedFiles, fail.expectedBehavior),
    generateMarkdownReport(pass.trace, pass.expectedFiles, pass.expectedBehavior)
  ].join("\n");
  const hostilePhrases = [
    "NVIDIA failed",
    "NVIDIA docs are bad",
    "This grades NVIDIA SDKs"
  ];

  hostilePhrases.forEach((phrase) => {
    assert.equal(reportText.includes(phrase), false);
  });
});
