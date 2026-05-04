"""CLI runner for AgentReady tracks."""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path
from typing import Any

from core.workflow_engine.actions import default_actions
from core.workflow_engine.engine import WorkflowEngine, load_workflow, stable_json


ROOT_DIR = Path(__file__).resolve().parents[2]


class SchemaValidationError(ValueError):
    """Raised when input JSON violates a track schema."""


def run_track(track: str, input_path: Path, root_dir: Path = ROOT_DIR) -> dict[str, Any]:
    """Run a track by name and return the structured runner envelope."""
    track_dir = root_dir / "tracks" / track
    try:
        if not track_dir.exists():
            raise FileNotFoundError(f"Track not found: {track}")

        schema = _read_json(track_dir / "schema.json")
        workflow = load_workflow(track_dir / "workflow.yaml")
        payload = _read_json(input_path)
        validate_json_schema(payload, schema, "$input")

        execution = WorkflowEngine(default_actions()).run(workflow, payload, track)
        outputs = execution["outputs"]
        trace_digest = _digest(execution["steps"])
        outputs["input_digest"] = _digest(payload)
        outputs["trace_digest"] = trace_digest
        status = "success" if outputs["evaluation"]["failed"] == 0 and outputs["evaluation"]["valid_output"] else "failure"
        errors = [] if status == "success" else outputs["evaluation"]["failure_modes"]

        return {
            "errors": errors,
            "outputs": outputs,
            "status": status,
            "steps": execution["steps"],
            "track": track,
        }
    except Exception as error:  # noqa: BLE001 - the runner must return structured failures.
        return {
            "errors": [{"message": str(error), "type": error.__class__.__name__}],
            "outputs": {},
            "status": "failure",
            "steps": [],
            "track": track,
        }


def run_track_dir(track_dir: Path, input_path: Path) -> dict[str, Any]:
    """Run a track from its directory, used by each track's run.py wrapper."""
    root_dir = track_dir.resolve().parents[1]
    return run_track(track_dir.resolve().name, input_path, root_dir)


def validate_json_schema(instance: Any, schema: dict[str, Any], path: str) -> None:
    expected_type = schema.get("type")
    if expected_type is not None and not _matches_type(instance, expected_type):
        raise SchemaValidationError(f"{path} expected {expected_type}, got {_json_type(instance)}")

    if "enum" in schema and instance not in schema["enum"]:
        raise SchemaValidationError(f"{path} expected one of {schema['enum']}, got {instance!r}")

    if isinstance(instance, dict):
        properties = schema.get("properties", {})
        required = schema.get("required", [])
        for key in required:
            if key not in instance:
                raise SchemaValidationError(f"{path}.{key} is required")

        additional = schema.get("additionalProperties", True)
        for key, value in instance.items():
            if key in properties:
                validate_json_schema(value, properties[key], f"{path}.{key}")
            elif additional is False:
                raise SchemaValidationError(f"{path}.{key} is not allowed")
            elif isinstance(additional, dict):
                validate_json_schema(value, additional, f"{path}.{key}")

    if isinstance(instance, list):
        if "minItems" in schema and len(instance) < schema["minItems"]:
            raise SchemaValidationError(f"{path} expected at least {schema['minItems']} items")
        if "maxItems" in schema and len(instance) > schema["maxItems"]:
            raise SchemaValidationError(f"{path} expected at most {schema['maxItems']} items")
        item_schema = schema.get("items")
        if item_schema:
            for index, value in enumerate(instance):
                validate_json_schema(value, item_schema, f"{path}[{index}]")

    if isinstance(instance, str):
        if "minLength" in schema and len(instance) < schema["minLength"]:
            raise SchemaValidationError(f"{path} expected at least {schema['minLength']} characters")
        if "maxLength" in schema and len(instance) > schema["maxLength"]:
            raise SchemaValidationError(f"{path} expected at most {schema['maxLength']} characters")

    if isinstance(instance, (int, float)) and not isinstance(instance, bool):
        if "minimum" in schema and instance < schema["minimum"]:
            raise SchemaValidationError(f"{path} expected minimum {schema['minimum']}")
        if "maximum" in schema and instance > schema["maximum"]:
            raise SchemaValidationError(f"{path} expected maximum {schema['maximum']}")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Run an AgentReady track deterministically.")
    parser.add_argument("--track", required=True, help="Track name under tracks/.")
    parser.add_argument("--input", required=True, help="Path to the input JSON file.")
    parser.add_argument("--out", help="Optional path for the structured runner output.")
    parser.add_argument("--trace", help="Optional path for the pipeline step trace.")
    args = parser.parse_args(argv)

    result = run_track(args.track, Path(args.input), ROOT_DIR)
    _emit_result(result, Path(args.out) if args.out else None, Path(args.trace) if args.trace else None)
    return 0 if result["status"] == "success" else 1


def main_for_track(track_dir: Path, argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Run this AgentReady track deterministically.")
    parser.add_argument("--input", required=True, help="Path to the input JSON file.")
    parser.add_argument("--out", help="Optional path for the structured runner output.")
    parser.add_argument("--trace", help="Optional path for the pipeline step trace.")
    args = parser.parse_args(argv)

    result = run_track_dir(track_dir, Path(args.input))
    _emit_result(result, Path(args.out) if args.out else None, Path(args.trace) if args.trace else None)
    return 0 if result["status"] == "success" else 1


def _emit_result(result: dict[str, Any], out_path: Path | None, trace_path: Path | None) -> None:
    if out_path:
        _write_json(out_path, result)
    else:
        sys.stdout.write(stable_json(result))

    if trace_path:
        _write_json(
            trace_path,
            {
                "input_digest": result["outputs"].get("input_digest"),
                "pipeline_trace": result["steps"],
                "status": result["status"],
                "trace_digest": result["outputs"].get("trace_digest"),
                "track": result["track"],
            },
        )


def _read_json(path: Path) -> Any:
    return json.loads(path.read_text(encoding="utf8"))


def _write_json(path: Path, value: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(stable_json(value), encoding="utf8")


def _digest(value: Any) -> str:
    return hashlib.sha256(stable_json(value).encode("utf8")).hexdigest()


def _matches_type(value: Any, expected: str | list[str]) -> bool:
    if isinstance(expected, list):
        return any(_matches_type(value, item) for item in expected)
    if expected == "object":
        return isinstance(value, dict)
    if expected == "array":
        return isinstance(value, list)
    if expected == "string":
        return isinstance(value, str)
    if expected == "integer":
        return isinstance(value, int) and not isinstance(value, bool)
    if expected == "number":
        return isinstance(value, (int, float)) and not isinstance(value, bool)
    if expected == "boolean":
        return isinstance(value, bool)
    if expected == "null":
        return value is None
    raise SchemaValidationError(f"Unsupported schema type: {expected}")


def _json_type(value: Any) -> str:
    if isinstance(value, dict):
        return "object"
    if isinstance(value, list):
        return "array"
    if isinstance(value, str):
        return "string"
    if isinstance(value, bool):
        return "boolean"
    if isinstance(value, int):
        return "integer"
    if isinstance(value, float):
        return "number"
    if value is None:
        return "null"
    return type(value).__name__


if __name__ == "__main__":
    raise SystemExit(main())
