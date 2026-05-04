#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { runTask } = require("../src/core/runTask");
const { scoreRun, titleCaseResult } = require("../src/core/scoreRun");
const { stableJson } = require("../src/core/stableJson");

const rootDir = path.resolve(__dirname, "..");
const docsDir = path.join(rootDir, "docs");

const HOSTILE_LANGUAGE = [
  "NVIDIA failed",
  "NVIDIA docs are bad",
  "This grades NVIDIA SDKs",
  "SDK leaderboard"
];

const REPORTS = [
  {
    id: "widgetkit-v1",
    name: "WidgetKit SDK - Weak Docs",
    runDir: "runs/sample-fail",
    summary: "A controlled SDK onboarding run where vague docs lead to an invalid CLI command, hallucinated API usage, missing files, and failed tests."
  },
  {
    id: "widgetkit-v2",
    name: "WidgetKit SDK - Agent-Ready Docs",
    runDir: "runs/sample-pass",
    summary: "The same WidgetKit task succeeds after adding a canonical quickstart, copy/paste CLI command, expected files, explicit API guidance, and validation."
  },
  {
    id: "nvidia-style-case-study",
    name: "NVIDIA-Style SDK Readiness Case Study",
    runDir: "runs/nvidia-style-fail",
    comparisonRunDir: "runs/nvidia-style-pass",
    disclaimer: "This is a fictional SDK case study inspired by common accelerated-computing developer journeys. It is not an official NVIDIA assessment and does not evaluate any proprietary NVIDIA SDK.",
    resultLabel: "FAIL -> PASS",
    summary: "Fictional accelerated SDK case study demonstrating how AgentReady can evaluate llms.txt, Skill-style guidance, CLI setup, API usage, and validation tests."
  }
];

function loadScoredRun(runDir) {
  const task = runTask(runDir, { rootDir });
  const scored = scoreRun(task.trace, task.expectedFiles, task.expectedBehavior);

  return {
    scored,
    task
  };
}

function scorecardEntries(scored) {
  return Object.entries(scored.dimensions).map(([key, result]) => ({
    dimension: scored.dimensionLabels[key],
    result
  }));
}

function evidenceFromTrace(trace) {
  return (trace.steps || []).map((step) => {
    const excerpt = {
      type: step.type
    };

    ["target", "command", "result", "error", "apiUsed", "apisUsed", "documented", "options", "passed", "reason"].forEach((key) => {
      if (step[key] !== undefined) {
        excerpt[key] = step[key];
      }
    });

    return excerpt;
  });
}

function scenarioFromReport(config) {
  const primary = loadScoredRun(config.runDir);
  const comparison = config.comparisonRunDir ? loadScoredRun(config.comparisonRunDir) : undefined;
  const trace = primary.task.trace;
  const scored = comparison?.scored || primary.scored;
  const failScored = comparison ? primary.scored : undefined;
  const passScored = comparison?.scored;

  return {
    id: config.id,
    name: config.name,
    docsVersion: comparison ? `${trace.docsVersion} -> ${comparison.task.trace.docsVersion}` : trace.docsVersion,
    result: comparison ? "mixed" : primary.scored.overallResult,
    resultLabel: config.resultLabel || titleCaseResult(primary.scored.overallResult),
    summary: config.summary,
    scenario: trace.scenarioId === "widgetkit-weather-widget" ? "WidgetKit Weather Widget" : "NVIDIA-Style Accelerated Pipeline",
    scoreLabel: comparison ? `${failScored.score}/${failScored.maxScore} -> ${passScored.score}/${passScored.maxScore}` : `${primary.scored.score}/${primary.scored.maxScore}`,
    scorecard: scorecardEntries(scored),
    observedFailures: comparison ? failScored.observedFailures : primary.scored.observedFailures,
    likelyAXCauses: comparison ? failScored.likelyAXCauses : primary.scored.likelyAXCauses,
    recommendedFixes: comparison ? failScored.recommendedFixes : primary.scored.recommendedFixes,
    evidenceExcerpts: comparison
      ? [
          {
            label: "Basic docs trace",
            steps: evidenceFromTrace(primary.task.trace)
          },
          {
            label: "Agent-ready docs trace",
            steps: evidenceFromTrace(comparison.task.trace)
          }
        ]
      : [
          {
            label: "Trace excerpt",
            steps: evidenceFromTrace(primary.task.trace)
          }
        ],
    disclaimer: config.disclaimer,
    links: [
      {
        href: config.id === "widgetkit-v1" ? "https://github.com/phdev/AgentReady/blob/main/reports/sample-fail.md" :
          config.id === "widgetkit-v2" ? "https://github.com/phdev/AgentReady/blob/main/reports/sample-pass.md" :
            "https://github.com/phdev/AgentReady/blob/main/reports/nvidia-style-fail.md",
        label: config.comparisonRunDir ? "Fail report" : "Markdown report"
      },
      ...(config.comparisonRunDir ? [
        {
          href: "https://github.com/phdev/AgentReady/blob/main/reports/nvidia-style-pass.md",
          label: "Pass report"
        },
        {
          href: "./nvidia-style-case-study.md",
          label: "Case study"
        }
      ] : [])
    ]
  };
}

function buildSiteData() {
  return {
    title: "AgentReady",
    subtitle: "AX validation for developer-agent onboarding journeys.",
    description: "AgentReady tests whether coding agents can successfully use developer surfaces - docs, CLIs, templates, examples, context files, Skill-style guidance, and tests - to complete real onboarding tasks.",
    repoUrl: "https://github.com/phdev/AgentReady",
    checklistUrl: "./agent-consumable-docs-checklist.md",
    docsLinks: [
      { href: "./ax-standards.md", label: "AX standards" },
      { href: "./agent-consumable-docs-checklist.md", label: "AX checklist" },
      { href: "./llms-txt-guidance.md", label: "llms.txt guidance" },
      { href: "./agent-skills-readiness.md", label: "Skill readiness" },
      { href: "./mcp-cli-skill-decision-guide.md", label: "MCP/CLI/Skill guide" },
      { href: "./nvidia-style-case-study.md", label: "NVIDIA-style case study" }
    ],
    whyQuestions: [
      "Can agents find the right docs?",
      "Can they use the CLI correctly?",
      "Can they avoid hallucinated APIs?",
      "Can they generate expected files?",
      "Can they run validation tests?",
      "Where does onboarding break?",
      "What should the team fix?"
    ],
    beforeAfter: {
      weakDocs: [
        "Vague quickstart",
        "Ambiguous CLI command",
        "Undocumented API hallucination",
        "Missing config",
        "Failed tests"
      ],
      agentReadyDocs: [
        "Canonical quickstart",
        "Copy/paste CLI command",
        "llms.txt entry point",
        "Skill-style guidance",
        "Explicit allowed and avoided APIs",
        "Validation tests pass"
      ]
    },
    standards: [
      "Markdown-first docs",
      "llms.txt entry point",
      "Canonical quickstart path",
      "Copy/paste commands",
      "Expected outputs",
      "Minimal working examples",
      "Tests agents can run",
      "Troubleshooting mapped to errors",
      "Explicit allowed and avoided APIs",
      "Context budgeting",
      "Prompt-ready templates"
    ],
    scenarios: REPORTS.map(scenarioFromReport),
    notes: [
      "Examples are fictional and deterministic unless explicitly stated.",
      "The NVIDIA-style case study is not an official NVIDIA assessment and does not evaluate any proprietary NVIDIA SDK."
    ]
  };
}

function validateSiteData(data) {
  if (!Array.isArray(data.scenarios) || data.scenarios.length < 3) {
    throw new Error("Expected at least three scenarios in site data.");
  }

  const ids = new Set();
  data.scenarios.forEach((scenario) => {
    if (!scenario.id || !scenario.name || !scenario.summary || !scenario.result || !scenario.scorecard.length) {
      throw new Error(`Scenario is missing required display data: ${scenario.id || "unknown"}`);
    }

    if (ids.has(scenario.id)) {
      throw new Error(`Duplicate scenario id: ${scenario.id}`);
    }

    ids.add(scenario.id);
  });

  data.docsLinks.forEach((link) => {
    if (link.href.startsWith("./")) {
      const target = path.join(docsDir, link.href.slice(2));
      if (!fs.existsSync(target)) {
        throw new Error(`Broken docs link target: ${link.href}`);
      }
    }
  });

  const serialized = JSON.stringify(data);
  HOSTILE_LANGUAGE.forEach((phrase) => {
    if (serialized.includes(phrase)) {
      throw new Error(`Site data contains disallowed phrase: ${phrase}`);
    }
  });
}

function validateStaticFiles() {
  ["index.html", "styles.css", "app.js"].forEach((file) => {
    const target = path.join(docsDir, file);
    if (!fs.existsSync(target)) {
      throw new Error(`Missing static site file: docs/${file}`);
    }
  });

  const html = fs.readFileSync(path.join(docsDir, "index.html"), "utf8");
  const localLinks = [...html.matchAll(/href="\.\/([^"#]+)"/g)].map((match) => match[1]);
  localLinks.forEach((link) => {
    const target = path.join(docsDir, link);
    if (!fs.existsSync(target)) {
      throw new Error(`Broken static site link target: ./${link}`);
    }
  });
}

function main() {
  validateStaticFiles();
  const data = buildSiteData();
  validateSiteData(data);
  fs.writeFileSync(path.join(docsDir, "report-data.json"), stableJson(data));
  process.stdout.write("Built docs/report-data.json\n");
  process.stdout.write(`Validated ${data.scenarios.length} site scenarios\n`);
}

if (require.main === module) {
  try {
    main();
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  }
}

module.exports = {
  buildSiteData,
  validateSiteData
};
