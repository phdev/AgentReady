# AgentReady AX Report: NVIDIA-Style SDK Readiness Case Study

This is a fictional SDK case study inspired by common accelerated-computing developer journeys. It is not an official NVIDIA assessment and does not evaluate any proprietary NVIDIA SDK.


Scenario: NVIDIA-Style Accelerated Pipeline
Docs Version: v1-basic
Overall Result: FAIL

## Scorecard

| Dimension | Result |
|---|---|
| Task completion | Partial |
| Docs discovery | Partial |
| CLI correctness | Fail |
| API correctness | Fail |
| Required files | Partial |
| Test pass rate | Fail |
| Repair loops | Fail |
| Context readiness | Partial |
| Skill readiness | Fail |
| Context budgeting | Partial |
| Validation clarity | Partial |

## Observed Failures

- Agent used undocumented API createGpuGraph.
- Agent did not use required API createPipeline.
- Agent did not use required API runPipeline.
- Agent used invalid acceleration value "auto".
- Agent used invalid CLI command (Unknown template pipeline).
- Agent skipped required accelgraph.config.json.
- Integration test failed.
- Agent did not discover a canonical llms.txt onboarding path.
- Agent had no agent-specific onboarding guide.
- Agent did not use a concise Skill-style instruction package.
- Agent did not find context-budget guidance for the onboarding task.

## Likely AX Causes

- API reference did not provide a task-oriented canonical example or discourage common hallucinated API names.
- API docs did not make the complete minimal task flow explicit.
- Docs did not clearly require acceleration to be "gpu".
- Quickstart did not provide a complete copy/paste CLI command.
- Onboarding docs did not state the required generated file contract clearly enough.
- Troubleshooting did not link common test failures to direct repairs.
- llms.txt did not point to the best onboarding path.
- Docs did not include an agent-guide.md with the intended path and constraints.
- No concise agent-consumable task package was available or discovered.
- Docs did not state which files to read first under a constrained context budget.

## Recommended Fixes

- Add a minimal working example and a 'do not use undocumented APIs' section.
- Show the full required API sequence in the minimal working example.
- Show acceleration: "gpu" in the canonical example and troubleshooting.
- Add the canonical CLI command with expected output.
- List required files in the task quickstart and validate them in the starter test.
- Link common test failures to troubleshooting entries.
- Update llms.txt to link the task quickstart, API reference, troubleshooting, and agent guide.
- Add agent-guide.md with the canonical command, required files, API contract, and forbidden API names.
- Add a Skill-style instruction file with canonical path, allowed APIs, avoided APIs, and validation command.
- Add context-budget.md that prioritizes llms.txt, quickstart, agent guide, API reference, and tests.


## Before/After Summary

This case study compares a broad, basic accelerated SDK-style onboarding path with a focused agent-ready path that includes llms.txt routing, Skill-style guidance, copy/paste CLI setup, explicit API constraints, and validation tests.

## Evidence

```json
{
  "artifacts": {
    "filesCreated": [
      "src/pipeline.js"
    ]
  },
  "steps": [
    {
      "result": "broad_entry_points_only",
      "target": "docs-v1-basic/llms.txt",
      "type": "doc_lookup"
    },
    {
      "result": "found",
      "target": "docs-v1-basic/quickstart.md",
      "type": "doc_lookup"
    },
    {
      "result": "not_used",
      "target": "skill/SKILL.md",
      "type": "skill_lookup"
    },
    {
      "command": "accelgraph init pipeline",
      "error": "Unknown template pipeline",
      "result": "failed",
      "type": "command"
    },
    {
      "count": 2,
      "reason": "Retried guessed CLI forms from broad setup docs",
      "type": "repair_loop"
    },
    {
      "apisUsed": [
        "createGpuGraph"
      ],
      "documented": false,
      "options": {
        "acceleration": "auto",
        "batchSize": 64
      },
      "type": "code_generation"
    },
    {
      "command": "npm run test:nvidia-style",
      "error": "Missing accelgraph.config.json, missing runPipeline, and invalid acceleration value auto",
      "passed": false,
      "type": "test_run"
    }
  ]
}
```
