# WidgetKit API Reference

WidgetKit exposes a flexible widget builder. Most widgets use a factory function and a configuration object.

## Widget Creation

Widgets are JavaScript modules that return a configured widget. The factory takes options such as type, title, units, and refresh behavior.

The options object can include:

- `type`: widget type.
- `title`: display title.
- `units`: measurement units.
- `refreshMinutes`: refresh cadence.

The SDK is designed to be ergonomic for common domains like weather, finance, and inventory. Names should be readable and domain-specific.

## Weather Options

Weather widgets generally use:

- type: weather
- units: fahrenheit or celsius
- refresh cadence in minutes

See the quickstart for setup details.
