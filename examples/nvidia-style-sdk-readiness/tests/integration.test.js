"use strict";

const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const repoRoot = path.resolve(__dirname, "..", "..", "..");
const defaultProjectDir = path.join(repoRoot, "examples", "nvidia-style-sdk-readiness", "templates", "starter-pipeline");
const projectDir = path.resolve(process.cwd(), process.env.ACCELGRAPH_PROJECT_DIR || defaultProjectDir);

function readProjectFile(baseDir, filePath) {
  return fs.readFileSync(path.join(baseDir, filePath), "utf8");
}

function assertValidPipelineProject(baseDir) {
  assert.equal(fs.existsSync(path.join(baseDir, "accelgraph.config.json")), true);
  assert.equal(fs.existsSync(path.join(baseDir, "src", "pipeline.js")), true);

  const config = JSON.parse(readProjectFile(baseDir, "accelgraph.config.json"));
  assert.equal(config.sdk, "accelgraph");
  assert.equal(config.entry, "src/pipeline.js");

  const source = readProjectFile(baseDir, "src/pipeline.js");
  assert.match(source, /\bcreatePipeline\s*\(/);
  assert.match(source, /\brunPipeline\s*\(/);
  assert.doesNotMatch(source, /\bcreateGpuGraph\s*\(/);
  assert.doesNotMatch(source, /\bautoAccelerate\s*\(/);
  assert.match(source, /acceleration\s*:\s*["']gpu["']/);
  assert.doesNotMatch(source, /acceleration\s*:\s*["']auto["']/);
  assert.match(source, /batchSize\s*:\s*[0-9]+/);
}

test("AccelGraph project includes required files and documented pipeline API", () => {
  assertValidPipelineProject(projectDir);
});

test("docs-v2 documented CLI command creates a valid starter pipeline", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "agentready-accelgraph-"));
  const cliPath = path.join(repoRoot, "examples", "nvidia-style-sdk-readiness", "cli", "accelgraph.js");

  try {
    const output = execFileSync(process.execPath, [cliPath, "init", "starter-pipeline"], {
      cwd: tempDir,
      encoding: "utf8"
    });
    const generatedDir = path.join(tempDir, "accelgraph-pipeline");

    assert.match(output, /Created AccelGraph starter pipeline at accelgraph-pipeline/);
    assert.match(output, /Files: accelgraph\.config\.json, src\/pipeline\.js/);
    assertValidPipelineProject(generatedDir);
  } finally {
    fs.rmSync(tempDir, { force: true, recursive: true });
  }
});
