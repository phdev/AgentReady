"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");

const projectDir = path.resolve(
  process.cwd(),
  process.env.WIDGETKIT_PROJECT_DIR || "examples/widgetkit-sdk/templates/starter-widget"
);

function readProjectFile(filePath) {
  return fs.readFileSync(path.join(projectDir, filePath), "utf8");
}

test("weather widget project includes required files", () => {
  assert.equal(fs.existsSync(path.join(projectDir, "widget.config.json")), true);
  assert.equal(fs.existsSync(path.join(projectDir, "src", "widget.js")), true);
});

test("weather widget config points to src/widget.js", () => {
  const config = JSON.parse(readProjectFile("widget.config.json"));

  assert.equal(config.sdk, "widgetkit");
  assert.equal(config.entry, "src/widget.js");
});

test("weather widget uses only the documented createWidget API", () => {
  const source = readProjectFile("src/widget.js");

  assert.match(source, /\bcreateWidget\s*\(/);
  assert.doesNotMatch(source, /\bcreateWeatherCard\s*\(/);
  assert.doesNotMatch(source, /\bmakeWeatherWidget\s*\(/);
  assert.doesNotMatch(source, /\bWidgetKit\.weather\b/);
  assert.doesNotMatch(source, /\bnew\s+WeatherWidget\b/);
});

test("weather widget includes valid required options", () => {
  const source = readProjectFile("src/widget.js");

  assert.match(source, /type\s*:\s*["']weather["']/);
  assert.match(source, /title\s*:\s*["'][^"']+["']/);
  assert.match(source, /units\s*:\s*["'](?:fahrenheit|celsius)["']/);
  assert.match(source, /refreshMinutes\s*:\s*[1-9][0-9]*/);
});
