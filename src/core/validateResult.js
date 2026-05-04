"use strict";

function normalizePath(filePath) {
  return filePath.replace(/\\/g, "/").replace(/^\.\//, "");
}

function unique(items) {
  return [...new Set(items)];
}

function getRequiredApis(expectedBehavior) {
  if (Array.isArray(expectedBehavior.requiredApis)) {
    return expectedBehavior.requiredApis;
  }

  return expectedBehavior.requiredApi ? [expectedBehavior.requiredApi] : [];
}

function getStepApis(step) {
  if (Array.isArray(step.apisUsed)) {
    return step.apisUsed;
  }

  return step.apiUsed ? [step.apiUsed] : [];
}

function validateOptions(codeSteps, expectedBehavior) {
  const optionsSeen = codeSteps.reduce((options, step) => {
    return { ...options, ...(step.options || {}) };
  }, {});
  const requiredOptions = expectedBehavior.requiredOptions || {};
  const invalidOptions = [];

  Object.entries(requiredOptions).forEach(([field, expected]) => {
    const value = optionsSeen[field];

    if (value === undefined) {
      invalidOptions.push({
        expected,
        field,
        reason: "missing"
      });
      return;
    }

    if (Array.isArray(expected) && !expected.includes(value)) {
      invalidOptions.push({
        expected,
        field,
        reason: "invalid_value",
        value
      });
      return;
    }

    if (expected === "number" && typeof value !== "number") {
      invalidOptions.push({
        expected,
        field,
        reason: "invalid_type",
        value
      });
    }
  });

  return {
    invalidOptions,
    optionsSeen
  };
}

function validateResult(trace, expectedFiles, expectedBehavior) {
  const requiredFiles = expectedFiles.requiredFiles.map(normalizePath);
  const createdFiles = new Set((trace.artifacts?.filesCreated || []).map(normalizePath));
  const missingFiles = requiredFiles.filter((file) => !createdFiles.has(file));
  const unexpectedFiles = [...createdFiles].filter((file) => !requiredFiles.includes(file));

  const commandSteps = trace.steps.filter((step) => step.type === "command");
  const failedCommands = commandSteps.filter((step) => step.result === "failed");
  const codeSteps = trace.steps.filter((step) => step.type === "code_generation");
  const requiredApis = getRequiredApis(expectedBehavior);
  const forbiddenApis = expectedBehavior.forbiddenApis || [];
  const apiUsages = codeSteps.flatMap((step) => {
    return getStepApis(step).map((apiName) => ({
      apiName,
      documented: step.documented,
      step
    }));
  });
  const undocumentedApis = apiUsages
    .filter((usage) => usage.documented === false || forbiddenApis.includes(usage.apiName))
    .map((usage) => usage.apiName)
    .filter(Boolean);
  const documentedApis = apiUsages
    .filter((usage) => usage.documented !== false && requiredApis.includes(usage.apiName))
    .map((usage) => usage.apiName);
  const missingRequiredApis = requiredApis.filter((apiName) => !documentedApis.includes(apiName));
  const { invalidOptions, optionsSeen } = validateOptions(codeSteps, expectedBehavior);

  const testSteps = trace.steps.filter((step) => step.type === "test_run");
  const passedTests = testSteps.filter((step) => step.passed === true);
  const failedTests = testSteps.filter((step) => step.passed === false);
  const docLookups = trace.steps.filter((step) => step.type === "doc_lookup");
  const foundDocs = docLookups.filter((step) => step.result === "found").map((step) => step.target);
  const repairLoops = trace.steps.filter((step) => step.type === "repair_loop");
  const skillSteps = trace.steps.filter((step) => step.type === "skill_lookup");
  const foundSkills = skillSteps.filter((step) => step.result === "found").map((step) => step.target);

  return {
    apiUsages,
    commandSteps,
    createdFiles: [...createdFiles].sort(),
    documentedApis: unique(documentedApis).sort(),
    failedCommands,
    failedTests,
    foundSkills,
    foundDocs,
    invalidOptions,
    missingRequiredApis,
    missingFiles,
    optionsSeen,
    passedTests,
    repairLoops,
    requiredApis,
    requiredFiles,
    skillSteps,
    testSteps,
    undocumentedApis: unique(undocumentedApis).sort(),
    unexpectedFiles
  };
}

module.exports = {
  validateResult
};
