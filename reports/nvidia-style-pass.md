# AgentReady AX Report: NVIDIA-Style SDK Readiness Case Study

This is a fictional SDK case study inspired by common accelerated-computing developer journeys. It is not an official NVIDIA assessment and does not evaluate any proprietary NVIDIA SDK.


Scenario: NVIDIA-Style Accelerated Pipeline
Docs Version: v2-agent-ready
Overall Result: PASS

## Scorecard

| Dimension | Result |
|---|---|
| Task completion | Pass |
| Docs discovery | Pass |
| CLI correctness | Pass |
| API correctness | Pass |
| Required files | Pass |
| Test pass rate | Pass |
| Repair loops | Pass |
| Context readiness | Pass |
| Skill readiness | Pass |
| Context budgeting | Pass |
| Validation clarity | Pass |

## Observed Failures

- No observed failures.

## Likely AX Causes

- No likely AX causes identified.

## Recommended Fixes

- No recommended fixes.


## Before/After Summary

This case study compares a broad, basic accelerated SDK-style onboarding path with a focused agent-ready path that includes llms.txt routing, Skill-style guidance, copy/paste CLI setup, explicit API constraints, and validation tests.

## Evidence

```json
{
  "artifacts": {
    "filesCreated": [
      "accelgraph.config.json",
      "src/pipeline.js"
    ]
  },
  "steps": [
    {
      "result": "found",
      "target": "examples/nvidia-style-sdk-readiness/llms.txt",
      "type": "doc_lookup"
    },
    {
      "result": "found",
      "target": "skill/SKILL.md",
      "type": "skill_lookup"
    },
    {
      "result": "found",
      "target": "docs-v2-agent-ready/context-budget.md",
      "type": "doc_lookup"
    },
    {
      "result": "found",
      "target": "docs-v2-agent-ready/agent-guide.md",
      "type": "doc_lookup"
    },
    {
      "result": "found",
      "target": "docs-v2-agent-ready/quickstart.md",
      "type": "doc_lookup"
    },
    {
      "command": "node examples/nvidia-style-sdk-readiness/cli/accelgraph.js init starter-pipeline",
      "output": "Created AccelGraph starter pipeline at accelgraph-pipeline\nFiles: accelgraph.config.json, src/pipeline.js",
      "result": "passed",
      "type": "command"
    },
    {
      "apisUsed": [
        "createPipeline",
        "runPipeline"
      ],
      "documented": true,
      "options": {
        "acceleration": "gpu",
        "batchSize": 32
      },
      "type": "code_generation"
    },
    {
      "command": "npm run test:nvidia-style",
      "passed": true,
      "type": "test_run"
    }
  ]
}
```
