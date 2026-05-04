#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");

function usage() {
  return `WidgetKit CLI

Usage:
  node examples/widgetkit-sdk/cli/widgetkit.js init weather-widget --out <dir>

Commands:
  init weather-widget   Create a starter weather widget project.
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

function initWeatherWidget(args) {
  const outIndex = args.indexOf("--out");
  const outDir = outIndex >= 0 ? args[outIndex + 1] : "weather-widget";

  if (!outDir) {
    throw new Error("Missing value for --out");
  }

  const templateDir = path.resolve(__dirname, "..", "templates", "starter-widget");
  const targetDir = path.resolve(process.cwd(), outDir);

  copyDir(templateDir, targetDir);
  process.stdout.write(`Created WidgetKit weather-widget project at ${path.relative(process.cwd(), targetDir)}\n`);
  process.stdout.write("Files: widget.config.json, src/widget.js\n");
}

function main(argv) {
  const [command, name, ...args] = argv;

  if (!command || command === "--help" || command === "-h") {
    process.stdout.write(usage());
    return;
  }

  if (command === "init" && name === "weather-widget") {
    initWeatherWidget(args);
    return;
  }

  if (command === "init" && name === "weather") {
    throw new Error("Unknown template weather. Use: init weather-widget --out <dir>");
  }

  throw new Error(`Unknown command. Use: node examples/widgetkit-sdk/cli/widgetkit.js init weather-widget --out <dir>`);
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
