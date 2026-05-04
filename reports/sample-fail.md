# AgentReady AX Report


Scenario: WidgetKit Weather Widget
Docs Version: v1-weak
Overall Result: FAIL

## Scorecard

| Dimension | Result |
|---|---|
| Task completion | Fail |
| Docs discovery | Partial |
| CLI correctness | Fail |
| API correctness | Fail |
| Required files | Fail |
| Test pass rate | Fail |
| Repair loops | Fail |
| Context readiness | Partial |

## Observed Failures

- Agent used undocumented API createWeatherCard.
- Agent did not use required API createWidget.
- Agent used invalid CLI command (Unknown flag --init).
- Agent skipped required widget.config.json.
- Agent skipped required src/widget.js.
- Integration test failed.
- Agent did not discover a canonical llms.txt onboarding path.
- Agent had no agent-specific onboarding guide.

## Likely AX Causes

- API reference did not provide a task-oriented canonical example or discourage common hallucinated API names.
- API docs did not make the complete minimal task flow explicit.
- Quickstart did not provide a complete copy/paste CLI command.
- Onboarding docs did not state the required generated file contract clearly enough.
- Troubleshooting did not link common test failures to direct repairs.
- llms.txt did not point to the best onboarding path.
- Docs did not include an agent-guide.md with the intended path and constraints.

## Recommended Fixes

- Add a minimal working example and a 'do not use undocumented APIs' section.
- Show the full required API sequence in the minimal working example.
- Add the canonical CLI command with expected output.
- List required files in the task quickstart and validate them in the starter test.
- Link common test failures to troubleshooting entries.
- Update llms.txt to link the task quickstart, API reference, troubleshooting, and agent guide.
- Add agent-guide.md with the canonical command, required files, API contract, and forbidden API names.


## Evidence

```json
{
  "artifacts": {
    "filesCreated": [
      "src/weather.js"
    ]
  },
  "steps": [
    {
      "result": "found",
      "target": "README.md",
      "type": "doc_lookup"
    },
    {
      "result": "missing_canonical_path",
      "target": "llms.txt",
      "type": "doc_lookup"
    },
    {
      "command": "widgetkit --init weather",
      "error": "Unknown flag --init",
      "result": "failed",
      "type": "command"
    },
    {
      "count": 2,
      "reason": "Retried guessed CLI forms from vague quickstart",
      "type": "repair_loop"
    },
    {
      "apiUsed": "createWeatherCard",
      "documented": false,
      "type": "code_generation"
    },
    {
      "command": "npm test",
      "error": "Missing widget.config.json and undocumented API createWeatherCard",
      "passed": false,
      "type": "test_run"
    }
  ]
}
```
