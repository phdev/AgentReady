# CLI Design For Agents

Coding agents can use CLIs effectively when commands are explicit, deterministic, and easy to validate.

## Good CLI Traits

- Commands work from a documented directory.
- Required arguments and flags are shown in full.
- Output paths are explicit.
- Successful output names created files.
- Errors include the nearest valid command.
- Commands are idempotent where practical.
- A validation command can run immediately after generation.

## Example

```sh
node examples/widgetkit-sdk/cli/widgetkit.js init weather-widget --out ./weather-widget
```

Expected output:

```text
Created WidgetKit weather-widget project at weather-widget
Files: widget.config.json, src/widget.js
```

## Anti-Patterns

- `widgetkit init` with no template or output path.
- Flags mentioned only in prose.
- Errors that say "invalid command" without a valid replacement.
- Generated files that differ from docs examples.
- Commands that require hidden environment setup for a local quickstart.
