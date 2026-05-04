# WidgetKit API Reference

Use only the documented `createWidget` API for this lab.

## `createWidget(options)`

Creates a WidgetKit widget.

```ts
createWidget({
  type: "weather",
  title: string,
  units: "fahrenheit" | "celsius",
  refreshMinutes: number
})
```

Required fields:

- `type`: must be `"weather"` for the weather widget task.
- `title`: non-empty string shown as the widget title.
- `units`: either `"fahrenheit"` or `"celsius"`.
- `refreshMinutes`: positive number.

Minimal working example:

```js
const { createWidget } = require("@fictional/widgetkit");

module.exports = createWidget({
  type: "weather",
  title: "Local Weather",
  units: "fahrenheit",
  refreshMinutes: 30
});
```

## Do Not Use Undocumented APIs

These names are not part of WidgetKit and should not appear in generated code:

- `createWeatherCard`
- `makeWeatherWidget`
- `WidgetKit.weather`
- `new WeatherWidget`

If you are tempted to use one of those names, use `createWidget` instead.
