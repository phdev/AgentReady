#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");

function usage() {
  return `AccelGraph CLI

Usage:
  node examples/nvidia-style-sdk-readiness/cli/accelgraph.js init starter-pipeline

Commands:
  init starter-pipeline   Create a minimal accelerated pipeline project.
`;
}

function copyDir(sourceDir, targetDir) {
  fs.mkdirSync(targetDir, { recursive: true });

  for (const entry of fs.readdirSync(sourceDir, { withFileTypes: true })) {
    const sourcePath = path.join(sourceDir, entry.name);
    const targetPath = path.join(targetDir, entry.name);

    if (entry.isDirectory()) {
      copyDir(sourcePath, targetPath);
    } else {
      fs.copyFileSync(sourcePath, targetPath);
    }
  }
}

function initStarterPipeline() {
  const templateDir = path.resolve(__dirname, "..", "templates", "starter-pipeline");
  const targetDir = path.resolve(process.cwd(), "accelgraph-pipeline");

  copyDir(templateDir, targetDir);
  process.stdout.write("Created AccelGraph starter pipeline at accelgraph-pipeline\n");
  process.stdout.write("Files: accelgraph.config.json, src/pipeline.js\n");
}

function main(argv) {
  const [command, template] = argv;

  if (!command || command === "--help" || command === "-h") {
    process.stdout.write(usage());
    return;
  }

  if (command === "init" && template === "starter-pipeline") {
    initStarterPipeline();
    return;
  }

  if (command === "init") {
    throw new Error("Unknown template. Use: init starter-pipeline");
  }

  throw new Error("Unknown command. Use: node examples/nvidia-style-sdk-readiness/cli/accelgraph.js init starter-pipeline");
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
  main
};
