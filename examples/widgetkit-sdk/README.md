# WidgetKit SDK Lab

WidgetKit is a fictional SDK used by AgentReady to validate whether an SDK onboarding path is usable by coding agents.

The lab contains two documentation versions for the same task:

- `docs-v1-weak/`: plausible human-facing docs that leave too much for an agent to infer.
- `docs-v2-agent-ready/`: task-oriented docs with a canonical path, copy/paste command, expected output, API contract, and troubleshooting.

The target task is in `tasks/build-weather-widget.md`. A successful solution creates:

- `widget.config.json`
- `src/widget.js`

The correct API is:

```js
createWidget({
  type: "weather",
  title: "Local Weather",
  units: "fahrenheit",
  refreshMinutes: 30
});
```

Run the WidgetKit integration test against a generated widget project:

```sh
WIDGETKIT_PROJECT_DIR=./weather-widget node --test examples/widgetkit-sdk/tests/integration.test.js
```
