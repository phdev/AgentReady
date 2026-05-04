"use strict";

const { scoreRun, titleCaseResult } = require("./scoreRun");
const { stableJson } = require("./stableJson");

const SCENARIOS = {
  "widgetkit-weather-widget": {
    name: "WidgetKit Weather Widget",
    reportTitle: "AgentReady AX Report"
  },
  "nvidia-style-accelerated-pipeline": {
    beforeAfterSummary: "This case study compares a broad, basic accelerated SDK-style onboarding path with a focused agent-ready path that includes llms.txt routing, Skill-style guidance, copy/paste CLI setup, explicit API constraints, and validation tests.",
    disclaimer: "This is a fictional SDK case study inspired by common accelerated-computing developer journeys. It is not an official NVIDIA assessment and does not evaluate any proprietary NVIDIA SDK.",
    name: "NVIDIA-Style Accelerated Pipeline",
    reportTitle: "AgentReady AX Report: NVIDIA-Style SDK Readiness Case Study"
  }
};

function listOrNone(items, emptyText) {
  if (!items.length) {
    return `- ${emptyText}\n`;
  }

  return items.map((item) => `- ${item}`).join("\n") + "\n";
}

function generateMarkdownReport(trace, expectedFiles, expectedBehavior) {
  const scored = scoreRun(trace, expectedFiles, expectedBehavior);
  const scenario = SCENARIOS[trace.scenarioId] || {
    name: trace.scenarioId,
    reportTitle: "AgentReady AX Report"
  };
  const scenarioName = scenario.name;
  const rows = Object.entries(scored.dimensions)
    .map(([key, result]) => `| ${scored.dimensionLabels[key]} | ${titleCaseResult(result)} |`)
    .join("\n");

  const evidence = {
    artifacts: trace.artifacts || {},
    steps: trace.steps
  };

  const disclaimer = scenario.disclaimer ? `\n${scenario.disclaimer}\n` : "";
  const beforeAfterSummary = scenario.beforeAfterSummary
    ? `\n## Before/After Summary\n\n${scenario.beforeAfterSummary}\n`
    : "";

  return `# ${scenario.reportTitle}
${disclaimer}

Scenario: ${scenarioName}
Docs Version: ${trace.docsVersion}
Overall Result: ${scored.overallResult.toUpperCase()}

## Scorecard

| Dimension | Result |
|---|---|
${rows}

## Observed Failures

${listOrNone(scored.observedFailures, "No observed failures.")}
## Likely AX Causes

${listOrNone(scored.likelyAXCauses, "No likely AX causes identified.")}
## Recommended Fixes

${listOrNone(scored.recommendedFixes, "No recommended fixes.")}
${beforeAfterSummary}
## Evidence

\`\`\`json
${stableJson(evidence).trimEnd()}
\`\`\`
`;
}

function generateReportData(runs) {
  const runCards = runs.map(({ name, description, links, trace, expectedFiles, expectedBehavior }) => {
    const scored = scoreRun(trace, expectedFiles, expectedBehavior);

    return {
      description,
      docsVersion: trace.docsVersion,
      likelyAXCauses: scored.likelyAXCauses,
      links: links || [],
      name,
      observedFailures: scored.observedFailures,
      overallResult: scored.overallResult,
      recommendedFixes: scored.recommendedFixes,
      score: scored.score,
      maxScore: scored.maxScore,
      scorecard: Object.entries(scored.dimensions).map(([key, result]) => ({
        dimension: scored.dimensionLabels[key],
        result
      })),
      scenario: SCENARIOS[trace.scenarioId]?.name || trace.scenarioId,
      scenarioId: trace.scenarioId
    };
  });
  const nvidiaFail = runCards.find((run) => run.scenarioId === "nvidia-style-accelerated-pipeline" && run.overallResult === "fail");
  const nvidiaPass = runCards.find((run) => run.scenarioId === "nvidia-style-accelerated-pipeline" && run.overallResult === "pass");
  const examples = runCards.filter((run) => run.scenarioId !== "nvidia-style-accelerated-pipeline");

  if (nvidiaFail && nvidiaPass) {
    examples.push({
      description: "Fictional accelerated SDK case study demonstrating how AgentReady can evaluate llms.txt, Skill-style guidance, CLI setup, API usage, and validation tests.",
      docsVersion: `${nvidiaFail.docsVersion} to ${nvidiaPass.docsVersion}`,
      likelyAXCauses: nvidiaFail.likelyAXCauses,
      links: [
        { href: "../reports/nvidia-style-fail.md", label: "Fail report" },
        { href: "../reports/nvidia-style-pass.md", label: "Pass report" },
        { href: "../docs/nvidia-style-case-study.md", label: "Case-study doc" }
      ],
      name: "NVIDIA-style SDK readiness case study",
      observedFailures: nvidiaFail.observedFailures,
      overallResult: "mixed",
      recommendedFixes: nvidiaFail.recommendedFixes,
      resultLabel: "FAIL -> PASS",
      score: `${nvidiaFail.score}/${nvidiaFail.maxScore} -> ${nvidiaPass.score}/${nvidiaPass.maxScore}`,
      scorecard: nvidiaPass.scorecard,
      scenario: nvidiaPass.scenario
    });
  }

  return {
    comparisons: [
      {
        after: "docs-v2-agent-ready",
        before: "docs-v1-weak",
        highlights: [
          "Weak docs leave the agent guessing at the CLI command and API shape.",
          "Agent-ready docs provide a canonical path, copy/paste command, expected output, and forbidden API names.",
          "The same simulated task moves from fail to pass without changing the task requirements."
        ],
        title: "WidgetKit onboarding before/after"
      },
      {
        after: "docs-v2-agent-ready",
        before: "docs-v1-basic",
        highlights: [
          "The fictional accelerated SDK-style path moves from broad docs and guessed APIs to a canonical agent-ready path.",
          "Skill-style guidance narrows the task to required APIs, avoided APIs, the CLI command, and validation tests.",
          "The case study stays method-focused and does not assess any proprietary SDK."
        ],
        title: "NVIDIA-style accelerated SDK readiness before/after"
      }
    ],
    thesis: "Modern DevEx has two users: the human developer and the coding agent helping that developer. AgentReady checks whether an SDK onboarding path is ready for both.",
    title: "AgentReady AX Validation Harness",
    examples,
    runs: runCards
  };
}

module.exports = {
  generateMarkdownReport,
  generateReportData
};
