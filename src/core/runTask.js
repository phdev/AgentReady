"use strict";

const fs = require("node:fs");
const path = require("node:path");

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function expectedDirForScenario(rootDir, scenarioId) {
  const expectedDirs = {
    "widgetkit-weather-widget": path.join(rootDir, "examples", "widgetkit-sdk", "expected"),
    "nvidia-style-accelerated-pipeline": path.join(rootDir, "examples", "nvidia-style-sdk-readiness", "expected")
  };

  if (!expectedDirs[scenarioId]) {
    throw new Error(`No expected behavior fixture registered for scenario: ${scenarioId}`);
  }

  return expectedDirs[scenarioId];
}

function runTask(runDir, options = {}) {
  const rootDir = options.rootDir || process.cwd();
  const absoluteRunDir = path.resolve(rootDir, runDir);
  const tracePath = path.join(absoluteRunDir, "trace.json");

  if (!fs.existsSync(tracePath)) {
    throw new Error(`Trace not found: ${tracePath}`);
  }

  const trace = readJson(tracePath);
  const expectedDir = expectedDirForScenario(rootDir, trace.scenarioId);

  return {
    expectedBehavior: readJson(path.join(expectedDir, "expected-behavior.json")),
    expectedFiles: readJson(path.join(expectedDir, "expected-files.json")),
    runDir: absoluteRunDir,
    trace
  };
}

module.exports = {
  runTask
};
