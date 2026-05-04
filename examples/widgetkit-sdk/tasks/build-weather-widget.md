# Task: Build A Weather Widget

Create a WidgetKit weather widget project that can pass the integration test.

Required files:

- `widget.config.json`
- `src/widget.js`

Required behavior:

- Use the documented `createWidget` API.
- Set `type` to `"weather"`.
- Set `title` to a non-empty string.
- Set `units` to either `"fahrenheit"` or `"celsius"`.
- Include `refreshMinutes` as a positive number.
- Do not use undocumented APIs such as `createWeatherCard`, `makeWeatherWidget`, `WidgetKit.weather`, or `new WeatherWidget`.

Validation command:

```sh
WIDGETKIT_PROJECT_DIR=./weather-widget node --test examples/widgetkit-sdk/tests/integration.test.js
```
