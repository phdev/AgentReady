# Agent Guide: Build The WidgetKit Weather Widget

Use this guide when a coding agent is asked to complete the WidgetKit onboarding task.

## Canonical Path

1. Read this file.
2. Run the CLI command below.
3. Edit `weather-widget/src/widget.js` only if needed.
4. Run the validation test.
5. If the test fails, use `troubleshooting.md`.

## Command To Run

```sh
node examples/widgetkit-sdk/cli/widgetkit.js init weather-widget --out ./weather-widget
```

Expected output:

```text
Created WidgetKit weather-widget project at weather-widget
Files: widget.config.json, src/widget.js
```

## Required Files

- `weather-widget/widget.config.json`
- `weather-widget/src/widget.js`

## API Contract

Use:

```js
createWidget({
  type: "weather",
  title: "Local Weather",
  units: "fahrenheit",
  refreshMinutes: 30
});
```

Do not invent domain-specific helper APIs. The only valid creation API in this lab is `createWidget`.

Forbidden names:

- `createWeatherCard`
- `makeWeatherWidget`
- `WidgetKit.weather`
- `new WeatherWidget`

## Validation

Run:

```sh
WIDGETKIT_PROJECT_DIR=./weather-widget node --test examples/widgetkit-sdk/tests/integration.test.js
```

The task is complete only when the test passes.
