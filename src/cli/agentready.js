#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { generateMarkdownReport, generateReportData } = require("../core/generateReport");
const { runTask } = require("../core/runTask");
const { stableJson } = require("../core/stableJson");

const rootDir = path.resolve(__dirname, "..", "..");

function usage() {
  return `AgentReady

Usage:
  node src/cli/agentready.js run <run-dir> --out <report.md>
  node src/cli/agentready.js report
  node src/cli/agentready.js nvidia-style-report
  node src/cli/agentready.js viewer
`;
}

function writeReport(runDir, outPath) {
  const task = runTask(runDir, { rootDir });
  const report = generateMarkdownReport(task.trace, task.expectedFiles, task.expectedBehavior);
  const absoluteOutPath = path.resolve(rootDir, outPath);
  fs.mkdirSync(path.dirname(absoluteOutPath), { recursive: true });
  fs.writeFileSync(absoluteOutPath, report);
  return { ...task, outPath: absoluteOutPath, report };
}

function writeAllReports() {
  const fail = writeReport("runs/sample-fail", "reports/sample-fail.md");
  const pass = writeReport("runs/sample-pass", "reports/sample-pass.md");
  const nvidiaFail = writeReport("runs/nvidia-style-fail", "reports/nvidia-style-fail.md");
  const nvidiaPass = writeReport("runs/nvidia-style-pass", "reports/nvidia-style-pass.md");
  fs.writeFileSync(path.join(rootDir, "reports", "latest.md"), pass.report);

  const reportData = generateReportData([
    { name: "WidgetKit v1 weak docs", links: [{ href: "../reports/sample-fail.md", label: "Fail report" }], ...fail },
    { name: "WidgetKit v2 agent-ready docs", links: [{ href: "../reports/sample-pass.md", label: "Pass report" }], ...pass },
    { name: "NVIDIA-style basic docs", ...nvidiaFail },
    { name: "NVIDIA-style agent-ready docs", ...nvidiaPass }
  ]);
  fs.writeFileSync(path.join(rootDir, "viewer", "report-data.json"), stableJson(reportData));

  return [fail, pass, nvidiaFail, nvidiaPass];
}

function writeNvidiaStyleReports() {
  const fail = writeReport("runs/nvidia-style-fail", "reports/nvidia-style-fail.md");
  const pass = writeReport("runs/nvidia-style-pass", "reports/nvidia-style-pass.md");
  return [fail, pass];
}

function main(argv) {
  const [command, ...args] = argv;

  if (!command || command === "--help" || command === "-h") {
    process.stdout.write(usage());
    return;
  }

  if (command === "run") {
    const runDir = args[0];
    const outIndex = args.indexOf("--out");
    const outPath = outIndex >= 0 ? args[outIndex + 1] : undefined;

    if (!runDir || !outPath) {
      throw new Error("Expected: run <run-dir> --out <report.md>");
    }

    const result = writeReport(runDir, outPath);
    process.stdout.write(`Generated ${path.relative(rootDir, result.outPath)}\n`);
    return;
  }

  if (command === "report") {
    const results = writeAllReports();
    results.forEach((result) => {
      process.stdout.write(`Generated ${path.relative(rootDir, result.outPath)}\n`);
    });
    process.stdout.write("Updated reports/latest.md and viewer/report-data.json\n");
    return;
  }

  if (command === "nvidia-style-report") {
    const results = writeNvidiaStyleReports();
    results.forEach((result) => {
      process.stdout.write(`Generated ${path.relative(rootDir, result.outPath)}\n`);
    });
    return;
  }

  if (command === "viewer") {
    if (!fs.existsSync(path.join(rootDir, "viewer", "report-data.json"))) {
      writeAllReports();
    }

    process.stdout.write("Serve the static viewer with:\n");
    process.stdout.write("  python3 -m http.server 4173 -d viewer\n");
    process.stdout.write("Then visit http://localhost:4173\n");
    return;
  }

  throw new Error(`Unknown command: ${command}\n\n${usage()}`);
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}

module.exports = {
  main,
  writeAllReports,
  writeNvidiaStyleReports,
  writeReport
};
