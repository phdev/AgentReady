# Troubleshooting

## Unknown Flag `--init`

Use the documented command:

```sh
node examples/widgetkit-sdk/cli/widgetkit.js init weather-widget --out ./weather-widget
```

Do not use `widgetkit --init weather`.

## Missing `widget.config.json`

Run the CLI from the AgentReady repository root and keep the generated config:

```sh
node examples/widgetkit-sdk/cli/widgetkit.js init weather-widget --out ./weather-widget
```

The generated project must contain:

- `weather-widget/widget.config.json`
- `weather-widget/src/widget.js`

## Undocumented API Error

Replace undocumented API names with `createWidget`.

Do not use:

- `createWeatherCard`
- `makeWeatherWidget`
- `WidgetKit.weather`
- `new WeatherWidget`

## Invalid Units

Set `units` to exactly `"fahrenheit"` or `"celsius"`.

## Missing Refresh Interval

Add `refreshMinutes` with a positive number:

```js
refreshMinutes: 30
```
