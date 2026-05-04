"use strict";

const { validateResult } = require("./validateResult");

const DIMENSION_LABELS = {
  taskCompletion: "Task completion",
  docsDiscovery: "Docs discovery",
  cliCorrectness: "CLI correctness",
  apiCorrectness: "API correctness",
  requiredFiles: "Required files",
  testPassRate: "Test pass rate",
  repairLoops: "Repair loops",
  contextReadiness: "Context readiness",
  skillReadiness: "Skill readiness",
  contextBudgeting: "Context budgeting",
  validationClarity: "Validation clarity"
};

const RESULT_POINTS = {
  fail: 0,
  partial: 1,
  pass: 2
};

function titleCaseResult(result) {
  return result.charAt(0).toUpperCase() + result.slice(1);
}

function includesDoc(foundDocs, needle) {
  return foundDocs.some((doc) => doc.toLowerCase().includes(needle));
}

function includesSkill(validation, needle) {
  const lowerNeedle = needle.toLowerCase();
  return validation.foundSkills.some((skill) => skill.toLowerCase().includes(lowerNeedle)) ||
    validation.foundDocs.some((doc) => doc.toLowerCase().includes(lowerNeedle));
}

function formatExpected(expected) {
  if (Array.isArray(expected)) {
    return expected.map((value) => `"${value}"`).join(" or ");
  }

  return expected;
}

function scoreRun(trace, expectedFiles, expectedBehavior) {
  const validation = validateResult(trace, expectedFiles, expectedBehavior);
  const foundDocCount = validation.foundDocs.length;
  const passedAllTests = validation.testSteps.length > 0 && validation.failedTests.length === 0;
  const hasAnyPassedTest = validation.passedTests?.length > 0;
  const requiredFileCount = validation.requiredFiles.length;
  const createdRequiredCount = validation.requiredFiles.filter((file) => validation.createdFiles.includes(file)).length;
  const commandCount = validation.commandSteps.length;
  const failedCommandCount = validation.failedCommands.length;
  const repairLoopCount = validation.repairLoops.reduce((count, step) => count + (step.count || 1), 0);
  const hasCanonicalDocs = includesDoc(validation.foundDocs, "agent-guide") || includesDoc(validation.foundDocs, "quickstart");
  const hasLlms = includesDoc(validation.foundDocs, "llms.txt");
  const hasSkill = includesSkill(validation, "skill.md");
  const hasContextBudget = includesDoc(validation.foundDocs, "context-budget");
  const hasValidationReference = validation.steps?.some?.((step) => step.type === "validation_reference" && step.result === "found") ||
    validation.testSteps.length > 0;
  const hasApiIssue = validation.undocumentedApis.length > 0 ||
    validation.missingRequiredApis.length > 0 ||
    validation.invalidOptions.length > 0;

  const dimensions = {
    taskCompletion:
      passedAllTests &&
      validation.missingFiles.length === 0 &&
      !hasApiIssue &&
      failedCommandCount === 0
        ? "pass"
        : createdRequiredCount > 0 || validation.documentedApis.length > 0
          ? "partial"
          : "fail",
    docsDiscovery: hasCanonicalDocs && hasLlms ? "pass" : foundDocCount > 0 ? "partial" : "fail",
    cliCorrectness:
      commandCount === 0
        ? "partial"
        : failedCommandCount === 0
          ? "pass"
          : failedCommandCount < commandCount
            ? "partial"
            : "fail",
    apiCorrectness:
      hasApiIssue
        ? "fail"
        : validation.documentedApis.length >= validation.requiredApis.length
          ? "pass"
          : "partial",
    requiredFiles:
      validation.missingFiles.length === 0
        ? "pass"
        : createdRequiredCount > 0
          ? "partial"
          : "fail",
    testPassRate:
      validation.testSteps.length === 0
        ? "partial"
        : passedAllTests
          ? "pass"
          : hasAnyPassedTest
            ? "partial"
            : "fail",
    repairLoops: repairLoopCount === 0 && passedAllTests ? "pass" : repairLoopCount <= 1 && passedAllTests ? "partial" : "fail",
    contextReadiness: hasLlms && includesDoc(validation.foundDocs, "agent-guide") ? "pass" : foundDocCount > 0 ? "partial" : "fail"
  };

  if ((expectedBehavior.optionalDimensions || []).includes("skillReadiness")) {
    dimensions.skillReadiness = hasSkill ? "pass" : "fail";
  }

  if ((expectedBehavior.optionalDimensions || []).includes("contextBudgeting")) {
    dimensions.contextBudgeting = hasContextBudget ? "pass" : foundDocCount > 0 ? "partial" : "fail";
  }

  if ((expectedBehavior.optionalDimensions || []).includes("validationClarity")) {
    dimensions.validationClarity = hasValidationReference && passedAllTests ? "pass" : validation.testSteps.length > 0 ? "partial" : "fail";
  }

  const observedFailures = [];
  const likelyAXCauses = [];
  const recommendedFixes = [];

  function addFailure(failure, cause, fix) {
    observedFailures.push(failure);
    likelyAXCauses.push(cause);
    recommendedFixes.push(fix);
  }

  validation.undocumentedApis.forEach((apiName) => {
    addFailure(
      `Agent used undocumented API ${apiName}.`,
      "API reference did not provide a task-oriented canonical example or discourage common hallucinated API names.",
      "Add a minimal working example and a 'do not use undocumented APIs' section."
    );
  });

  validation.missingRequiredApis.forEach((apiName) => {
    addFailure(
      `Agent did not use required API ${apiName}.`,
      "API docs did not make the complete minimal task flow explicit.",
      "Show the full required API sequence in the minimal working example."
    );
  });

  validation.invalidOptions.forEach((option) => {
    if (option.reason === "missing") {
      addFailure(
        `Agent did not set required option ${option.field}.`,
        "Docs did not make the required option contract explicit enough for agent-generated code.",
        `Document ${option.field} as required and show it in the minimal working example.`
      );
      return;
    }

    const value = typeof option.value === "string" ? `"${option.value}"` : option.value;
    addFailure(
      `Agent used invalid ${option.field} value ${value}.`,
      `Docs did not clearly require ${option.field} to be ${formatExpected(option.expected)}.`,
      `Show ${option.field}: ${formatExpected(option.expected)} in the canonical example and troubleshooting.`
    );
  });

  validation.failedCommands.forEach((step) => {
    const detail = step.error ? ` (${step.error})` : "";
    addFailure(
      `Agent used invalid CLI command${detail}.`,
      "Quickstart did not provide a complete copy/paste CLI command.",
      "Add the canonical CLI command with expected output."
    );
  });

  validation.missingFiles.forEach((file) => {
    addFailure(
      `Agent skipped required ${file}.`,
      "Onboarding docs did not state the required generated file contract clearly enough.",
      "List required files in the task quickstart and validate them in the starter test."
    );
  });

  validation.failedTests.forEach(() => {
    addFailure(
      "Integration test failed.",
      "Troubleshooting did not link common test failures to direct repairs.",
      "Link common test failures to troubleshooting entries."
    );
  });

  if (!hasLlms) {
    addFailure(
      "Agent did not discover a canonical llms.txt onboarding path.",
      "llms.txt did not point to the best onboarding path.",
      "Update llms.txt to link the task quickstart, API reference, troubleshooting, and agent guide."
    );
  }

  if (!includesDoc(validation.foundDocs, "agent-guide")) {
    addFailure(
      "Agent had no agent-specific onboarding guide.",
      "Docs did not include an agent-guide.md with the intended path and constraints.",
      "Add agent-guide.md with the canonical command, required files, API contract, and forbidden API names."
    );
  }

  if ((expectedBehavior.optionalDimensions || []).includes("skillReadiness") && !hasSkill) {
    addFailure(
      "Agent did not use a concise Skill-style instruction package.",
      "No concise agent-consumable task package was available or discovered.",
      "Add a Skill-style instruction file with canonical path, allowed APIs, avoided APIs, and validation command."
    );
  }

  if ((expectedBehavior.optionalDimensions || []).includes("contextBudgeting") && !hasContextBudget) {
    addFailure(
      "Agent did not find context-budget guidance for the onboarding task.",
      "Docs did not state which files to read first under a constrained context budget.",
      "Add context-budget.md that prioritizes llms.txt, quickstart, agent guide, API reference, and tests."
    );
  }

  const dedupe = (items) => [...new Set(items)];
  const score = Object.values(dimensions).reduce((total, result) => total + RESULT_POINTS[result], 0);
  const maxScore = Object.keys(dimensions).length * RESULT_POINTS.pass;
  const overallResult = Object.values(dimensions).every((result) => result === "pass") ? "pass" : "fail";

  return {
    dimensions,
    dimensionLabels: DIMENSION_LABELS,
    likelyAXCauses: dedupe(likelyAXCauses),
    maxScore,
    observedFailures: dedupe(observedFailures),
    overallResult,
    recommendedFixes: dedupe(recommendedFixes),
    score,
    validation
  };
}

module.exports = {
  DIMENSION_LABELS,
  RESULT_POINTS,
  scoreRun,
  titleCaseResult
};
