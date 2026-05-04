# Track Template

Create a new track with this shape:

```text
tracks/<track_name>/
  README.md
  workflow.yaml
  schema.json
  run.py
```

## README.md

Explain what the track enables, who it is for, the contract, and the run command.

## workflow.yaml

Use a top-level `steps` list. Each step must have `name` and `action`.

```yaml
steps:
  - name: prepare
    action: prepare_inputs
  - name: validate
    action: validate_outputs
```

## schema.json

Include:

- `type: object`
- `required`
- `properties`
- `additionalProperties: false`

Set `additionalProperties: false` for every object unless extension fields are intentional.

Example:

```json
{
  "additionalProperties": false,
  "properties": {
    "input_asset": {
      "type": "string"
    },
    "render": {
      "type": "boolean"
    },
    "validate": {
      "type": "boolean"
    }
  },
  "required": [
    "input_asset",
    "validate",
    "render"
  ],
  "type": "object"
}
```

## run.py

Use the shared runner:

```py
#!/usr/bin/env python3
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))

from core.agent_runner.runner import main_for_track

if __name__ == "__main__":
    raise SystemExit(main_for_track(Path(__file__).resolve().parent))
```
