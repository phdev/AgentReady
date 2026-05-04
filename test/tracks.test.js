"use strict";

const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const rootDir = path.resolve(__dirname, "..");
const python = process.env.PYTHON || "python3";

const tracks = [
  {
    input: "examples/demo_runs/success.json",
    name: "physical_ai_usd_pipeline"
  },
  {
    input: "examples/demo_runs/llm_agent_eval_stack.input.json",
    name: "llm_agent_eval_stack"
  },
  {
    input: "examples/demo_runs/multimodal_app_starter.input.json",
    name: "multimodal_app_starter"
  }
];

function runTrack(track, tempDir, suffix) {
  const outPath = path.join(tempDir, `${track.name}.${suffix}.output.json`);
  const tracePath = path.join(tempDir, `${track.name}.${suffix}.trace.json`);

  execFileSync(
    python,
    [
      "-m",
      "core.agent_runner.runner",
      "--track",
      track.name,
      "--input",
      track.input,
      "--out",
      outPath,
      "--trace",
      tracePath
    ],
    {
      cwd: rootDir,
      stdio: ["ignore", "pipe", "pipe"]
    }
  );

  return {
    output: JSON.parse(fs.readFileSync(outPath, "utf8")),
    outputText: fs.readFileSync(outPath, "utf8"),
    trace: JSON.parse(fs.readFileSync(tracePath, "utf8")),
    traceText: fs.readFileSync(tracePath, "utf8")
  };
}

test("bundled tracks run with one command and emit stable JSON", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "agentready-tracks-"));

  tracks.forEach((track) => {
    const first = runTrack(track, tempDir, "first");
    const second = runTrack(track, tempDir, "second");

    assert.equal(first.outputText, second.outputText);
    assert.equal(first.traceText, second.traceText);
    assert.equal(first.output.track, track.name);
    assert.equal(first.output.status, "success");
    assert.deepEqual(first.output.errors, []);
    assert.equal(first.output.outputs.trace_digest, first.trace.trace_digest);
    assert(first.output.outputs.artifacts.length > 0);
    assert(first.output.outputs.evaluation.valid_output);
    first.output.steps.forEach((step) => {
      assert.deepEqual(Object.keys(step).sort(), ["decision", "input", "notes", "output", "step"]);
    });
  });
});

test("track run.py wrappers return the same structured envelope", () => {
  const output = execFileSync(
    python,
    [
      "tracks/physical_ai_usd_pipeline/run.py",
      "--input",
      "examples/demo_runs/success.json"
    ],
    {
      cwd: rootDir,
      encoding: "utf8"
    }
  );
  const result = JSON.parse(output);

  assert.equal(result.track, "physical_ai_usd_pipeline");
  assert.equal(result.status, "success");
  assert.equal(result.steps.length, 3);
});

test("valid failure input produces structured failure output", () => {
  let failure;
  try {
    execFileSync(
      python,
      [
        "-m",
        "core.agent_runner.runner",
        "--track",
        "physical_ai_usd_pipeline",
        "--input",
        "examples/demo_runs/failure.json"
      ],
      {
        cwd: rootDir,
        stdio: ["ignore", "pipe", "pipe"]
      }
    );
  } catch (error) {
    failure = error;
  }
  assert(failure);
  const result = JSON.parse(failure.stdout.toString());

  assert.equal(result.status, "failure");
  assert(result.errors.includes("validation_disabled"));
  assert.equal(result.steps.length, 3);
  assert.equal(result.outputs.evaluation.valid_output, false);
});

test("track runner rejects inputs outside the schema", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "agentready-schema-"));
  const source = JSON.parse(fs.readFileSync(path.join(rootDir, "examples/demo_runs/multimodal_app_starter.input.json"), "utf8"));
  source.hidden_step = true;
  const badInput = path.join(tempDir, "bad-input.json");
  fs.writeFileSync(badInput, JSON.stringify(source));

  let failure;
  try {
    execFileSync(
      python,
      [
        "-m",
        "core.agent_runner.runner",
        "--track",
        "multimodal_app_starter",
        "--input",
        badInput
      ],
      {
        cwd: rootDir,
        stdio: ["ignore", "pipe", "pipe"]
      }
    );
  } catch (error) {
    failure = error;
  }

  assert(failure);
  const result = JSON.parse(failure.stdout.toString());
  assert.equal(result.status, "failure");
  assert.match(result.errors[0].message, /hidden_step is not allowed/);
  assert.deepEqual(result.steps, []);
});
