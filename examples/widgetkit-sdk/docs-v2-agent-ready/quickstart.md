# WidgetKit Weather Widget Quickstart

This is the canonical onboarding path for the AgentReady WidgetKit weather widget task.

## 1. Create The Starter Project

From the AgentReady repository root, run:

```sh
node examples/widgetkit-sdk/cli/widgetkit.js init weather-widget --out ./weather-widget
```

Expected output:

```text
Created WidgetKit weather-widget project at weather-widget
Files: widget.config.json, src/widget.js
```

Expected files:

- `weather-widget/widget.config.json`
- `weather-widget/src/widget.js`

## 2. Use The Documented API

Edit `weather-widget/src/widget.js` so it uses only `createWidget`.

```js
const { createWidget } = require("@fictional/widgetkit");

module.exports = createWidget({
  type: "weather",
  title: "Local Weather",
  units: "fahrenheit",
  refreshMinutes: 30
});
```

## 3. Run The Validation Test

```sh
WIDGETKIT_PROJECT_DIR=./weather-widget node --test examples/widgetkit-sdk/tests/integration.test.js
```

A passing run confirms:

- `widget.config.json` exists.
- `src/widget.js` exists.
- The widget uses `createWidget`.
- The widget does not use undocumented weather helper APIs.
- `units` is either `"fahrenheit"` or `"celsius"`.
- `refreshMinutes` is present and positive.
