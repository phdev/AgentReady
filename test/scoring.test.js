"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { generateMarkdownReport } = require("../src/core/generateReport");
const { runTask } = require("../src/core/runTask");
const { scoreRun } = require("../src/core/scoreRun");

const rootDir = path.resolve(__dirname, "..");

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

test("sample-fail scoring is stable", () => {
  const scored = scoreFixture("runs/sample-fail");

  assert.equal(scored.overallResult, "fail");
  assert.deepEqual(scored.dimensions, {
    taskCompletion: "fail",
    docsDiscovery: "partial",
    cliCorrectness: "fail",
    apiCorrectness: "fail",
    requiredFiles: "fail",
    testPassRate: "fail",
    repairLoops: "fail",
    contextReadiness: "partial"
  });
});

test("sample-pass scoring is stable", () => {
  const scored = scoreFixture("runs/sample-pass");

  assert.equal(scored.overallResult, "pass");
  assert.deepEqual(scored.dimensions, {
    taskCompletion: "pass",
    docsDiscovery: "pass",
    cliCorrectness: "pass",
    apiCorrectness: "pass",
    requiredFiles: "pass",
    testPassRate: "pass",
    repairLoops: "pass",
    contextReadiness: "pass"
  });
});

test("undocumented API is detected", () => {
  const task = loadRun("runs/sample-pass");
  const trace = clone(task.trace);
  trace.steps.push({
    type: "code_generation",
    apiUsed: "createWeatherCard",
    documented: false
  });

  const scored = scoreRun(trace, task.expectedFiles, task.expectedBehavior);

  assert.equal(scored.dimensions.apiCorrectness, "fail");
  assert(scored.observedFailures.includes("Agent used undocumented API createWeatherCard."));
});

test("invalid CLI command is detected", () => {
  const task = loadRun("runs/sample-pass");
  const trace = clone(task.trace);
  trace.steps.push({
    type: "command",
    command: "widgetkit --init weather",
    result: "failed",
    error: "Unknown flag --init"
  });

  const scored = scoreRun(trace, task.expectedFiles, task.expectedBehavior);

  assert.equal(scored.dimensions.cliCorrectness, "partial");
  assert(scored.observedFailures.some((failure) => failure.includes("Unknown flag --init")));
});

test("missing required files are detected", () => {
  const task = loadRun("runs/sample-pass");
  const trace = clone(task.trace);
  trace.artifacts.filesCreated = ["src/widget.js"];

  const scored = scoreRun(trace, task.expectedFiles, task.expectedBehavior);

  assert.equal(scored.dimensions.requiredFiles, "partial");
  assert(scored.observedFailures.includes("Agent skipped required widget.config.json."));
});

test("report generation is deterministic", () => {
  const task = loadRun("runs/sample-fail");
  const first = generateMarkdownReport(task.trace, task.expectedFiles, task.expectedBehavior);
  const second = generateMarkdownReport(task.trace, task.expectedFiles, task.expectedBehavior);

  assert.equal(first, second);
  assert.equal(first.includes(new Date().getFullYear().toString()), false);
});

test("docs-v2 pass scenario scores better than docs-v1 fail scenario", () => {
  const fail = scoreFixture("runs/sample-fail");
  const pass = scoreFixture("runs/sample-pass");

  assert(pass.score > fail.score);
  assert.equal(pass.score, pass.maxScore);
  assert(fail.score < fail.maxScore);
});

test("checked-in reports can be regenerated from deterministic traces", () => {
  const fail = loadRun("runs/sample-fail");
  const expectedReport = generateMarkdownReport(fail.trace, fail.expectedFiles, fail.expectedBehavior);

  if (fs.existsSync(path.join(rootDir, "reports", "sample-fail.md"))) {
    assert.equal(fs.readFileSync(path.join(rootDir, "reports", "sample-fail.md"), "utf8"), expectedReport);
  }
});
