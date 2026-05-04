"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { buildSiteData, validateSiteData } = require("../scripts/build-site");
const { stableJson } = require("../src/core/stableJson");

const rootDir = path.resolve(__dirname, "..");

test("site report data loads and validates", () => {
  const data = buildSiteData();

  validateSiteData(data);
  assert.equal(data.scenarios.length, 3);
});

test("all scenario cards have renderable report detail data", () => {
  const data = buildSiteData();

  data.scenarios.forEach((scenario) => {
    assert.ok(scenario.id);
    assert.ok(scenario.name);
    assert.ok(scenario.result);
    assert.ok(scenario.summary);
    assert.ok(scenario.scorecard.length > 0);
    assert.ok(Array.isArray(scenario.observedFailures));
    assert.ok(Array.isArray(scenario.likelyAXCauses));
    assert.ok(Array.isArray(scenario.recommendedFixes));
    assert.ok(Array.isArray(scenario.evidenceExcerpts));
  });
});

test("expected scenarios are present in static frontend data", () => {
  const data = buildSiteData();
  const ids = data.scenarios.map((scenario) => scenario.id);

  assert.deepEqual(ids, [
    "widgetkit-v1",
    "widgetkit-v2",
    "nvidia-style-case-study"
  ]);
});

test("site shell contains required mount points and links", () => {
  const html = fs.readFileSync(path.join(rootDir, "docs", "index.html"), "utf8");

  assert.match(html, /id="scenarioCards"/);
  assert.match(html, /id="reportDetail"/);
  assert.match(html, /href="#reports"/);
  assert.match(html, /href="\.\/agent-consumable-docs-checklist\.md"/);
});

test("checked-in docs report data matches generated data", () => {
  const generated = stableJson(buildSiteData());
  const checkedIn = fs.readFileSync(path.join(rootDir, "docs", "report-data.json"), "utf8");

  assert.equal(checkedIn, generated);
});
