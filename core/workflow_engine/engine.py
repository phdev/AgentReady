"""Deterministic workflow engine for AgentReady tracks."""

from __future__ import annotations

import copy
import json
from pathlib import Path
from typing import Any, Callable

from core.evals.evaluator import evaluate_outputs


class WorkflowError(ValueError):
    """Raised when a workflow cannot be loaded or executed."""


Action = Callable[[dict[str, Any], dict[str, str]], dict[str, Any]]


def stable_json(value: Any) -> str:
    """Serialize JSON with stable key ordering and a final newline."""
    return json.dumps(value, indent=2, sort_keys=True) + "\n"


def load_workflow(workflow_path: Path) -> dict[str, Any]:
    """Load a track workflow from the restricted AgentReady YAML subset."""
    if not workflow_path.exists():
        raise WorkflowError(f"Workflow not found: {workflow_path}")
    return parse_workflow_yaml(workflow_path.read_text(encoding="utf8"))


def parse_workflow_yaml(text: str) -> dict[str, Any]:
    """Parse workflows containing only `steps` with scalar `name` and `action` fields."""
    steps: list[dict[str, str]] = []
    current: dict[str, str] | None = None
    seen_steps_key = False

    for line_number, raw_line in enumerate(text.splitlines(), start=1):
        line = raw_line.split("#", 1)[0].rstrip()
        if not line.strip():
            continue

        stripped = line.strip()
        if stripped == "steps:":
            seen_steps_key = True
            continue

        if not seen_steps_key:
            raise WorkflowError(f"Unsupported workflow content before steps at line {line_number}.")

        if stripped.startswith("- "):
            if current is not None:
                steps.append(current)
            current = {}
            key, value = _parse_scalar_pair(stripped[2:], line_number)
            current[key] = value
            continue

        if current is None:
            raise WorkflowError(f"Expected a step item at line {line_number}.")

        key, value = _parse_scalar_pair(stripped, line_number)
        current[key] = value

    if current is not None:
        steps.append(current)

    if not steps:
        raise WorkflowError("Workflow must define at least one step.")

    for index, step in enumerate(steps, start=1):
        missing = {"name", "action"} - set(step)
        if missing:
            raise WorkflowError(f"Workflow step {index} is missing: {', '.join(sorted(missing))}")

    return {"steps": steps}


class WorkflowEngine:
    """Execute workflow steps in order and log each step."""

    def __init__(self, actions: dict[str, Action]):
        self.actions = actions

    def run(self, workflow: dict[str, Any], inputs: dict[str, Any], track: str) -> dict[str, Any]:
        context: dict[str, Any] = {
            "artifacts": [],
            "checks": [],
            "input": copy.deepcopy(inputs),
            "metrics": {},
            "state": {},
            "track": track,
        }
        step_logs: list[dict[str, Any]] = []

        for step in workflow["steps"]:
            action_name = step["action"]
            action = self.actions.get(action_name)
            if action is None:
                raise WorkflowError(f"No action registered for workflow action: {action_name}")

            step_input = {
                "action": action_name,
                "artifacts_before": [artifact["name"] for artifact in context["artifacts"]],
                "checks_before": len(context["checks"]),
                "state": copy.deepcopy(context["state"]),
                "track_input": copy.deepcopy(context["input"]),
            }
            result = _normalize_action_result(action(context, step))
            step_logs.append(
                {
                    "decision": result["decision"],
                    "input": step_input,
                    "notes": result["notes"],
                    "output": result["output"],
                    "step": step["name"],
                }
            )

        evaluation = evaluate_outputs(context["artifacts"], context["checks"])
        outputs = {
            "artifacts": context["artifacts"],
            "evaluation": evaluation,
            "metrics": context["metrics"],
        }

        return {
            "outputs": outputs,
            "steps": step_logs,
        }


def _normalize_action_result(result: dict[str, Any]) -> dict[str, Any]:
    return {
        "decision": str(result.get("decision", "completed")),
        "notes": str(result.get("notes", "")),
        "output": copy.deepcopy(result.get("output", result)),
    }


def _parse_scalar_pair(text: str, line_number: int) -> tuple[str, str]:
    if ":" not in text:
        raise WorkflowError(f"Expected key: value at line {line_number}.")
    key, value = text.split(":", 1)
    key = key.strip()
    value = value.strip().strip('"').strip("'")
    if not key or not value:
        raise WorkflowError(f"Expected non-empty key and value at line {line_number}.")
    return key, value
