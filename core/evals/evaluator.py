"""Structured evaluation for deterministic AgentReady workflows."""

from __future__ import annotations

from typing import Any


def evaluate_outputs(artifacts: list[dict[str, Any]], checks: list[dict[str, Any]]) -> dict[str, Any]:
    """Evaluate workflow artifacts and checks into a stable result object."""
    failed_checks = [check for check in checks if check.get("passed") is not True]
    passed_checks = len(checks) - len(failed_checks)
    failure_modes = [_failure_mode(check) for check in failed_checks]
    artifact_names = {artifact["name"] for artifact in artifacts}

    return {
        "artifact_count": len(artifacts),
        "artifacts_present": sorted(artifact_names),
        "failed": len(failed_checks),
        "failure_modes": failure_modes,
        "valid_output": len(artifacts) > 0 and not failed_checks,
        "missing_materials": "materials_bound" in failure_modes,
        "passed": passed_checks,
        "scale_correct": "scale_correct" not in failure_modes,
    }


def _failure_mode(check: dict[str, Any]) -> str:
    mode = check.get("failure_mode")
    if mode:
        return str(mode)
    return str(check.get("name", "unknown_failure"))
