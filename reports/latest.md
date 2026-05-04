# AgentReady AX Report


Scenario: WidgetKit Weather Widget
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

## Observed Failures

- No observed failures.

## Likely AX Causes

- No likely AX causes identified.

## Recommended Fixes

- No recommended fixes.


## Evidence

```json
{
  "artifacts": {
    "filesCreated": [
      "widget.config.json",
      "src/widget.js"
    ]
  },
  "steps": [
    {
      "result": "found",
      "target": "llms.txt",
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
      "command": "node examples/widgetkit-sdk/cli/widgetkit.js init weather-widget --out ./weather-widget",
      "output": "Created WidgetKit weather-widget project with widget.config.json and src/widget.js",
      "result": "passed",
      "type": "command"
    },
    {
      "apiUsed": "createWidget",
      "documented": true,
      "type": "code_generation"
    },
    {
      "command": "WIDGETKIT_PROJECT_DIR=./weather-widget node --test examples/widgetkit-sdk/tests/integration.test.js",
      "passed": true,
      "type": "test_run"
    }
  ]
}
```
