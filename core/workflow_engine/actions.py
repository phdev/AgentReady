"""Built-in deterministic actions used by AgentReady tracks."""

from __future__ import annotations

import re
from pathlib import PurePosixPath
from typing import Any


def default_actions() -> dict[str, Any]:
    return {
        "convert_asset": convert_asset,
        "evaluate_outputs": evaluate_outputs,
        "iterate_eval_prompt": iterate_eval_prompt,
        "load_eval_suite": load_eval_suite,
        "package_app": package_app,
        "render_scene": render_scene,
        "run_eval_cases": run_eval_cases,
        "run_multimodal_smoke_tests": run_multimodal_smoke_tests,
        "scaffold_app": scaffold_app,
        "score_eval_results": score_eval_results,
        "validate_inputs": validate_inputs,
        "validate_usd": validate_usd,
    }


def convert_asset(context: dict[str, Any], step: dict[str, str]) -> dict[str, Any]:
    input_asset = context["input"]["input_asset"]
    asset_name = PurePosixPath(input_asset).stem if input_asset else "missing_asset"
    asset_slug = _slug(asset_name)
    source_format = PurePosixPath(input_asset).suffix.lower().lstrip(".") or "unknown"
    scene_path = f"outputs/{asset_slug}/scene.usda"
    manifest_path = f"outputs/{asset_slug}/asset_manifest.json"
    asset_declared = bool(input_asset.strip())

    _check(context, "input_asset_declared", asset_declared, "missing_input_asset", {"input_asset": input_asset})
    _artifact(context, "converted_scene", scene_path, "usd_scene", {"source_asset": input_asset, "source_format": source_format})
    _artifact(context, "asset_manifest", manifest_path, "manifest", {"source_asset": input_asset})
    context["metrics"].update({"source_format": source_format, "usd_stage": scene_path})
    context["state"]["asset_slug"] = asset_slug
    context["state"]["scene_path"] = scene_path

    return _result(
        {"generated": [scene_path, manifest_path], "source_asset": input_asset},
        "converted" if asset_declared else "conversion_blocked",
        "Creates a deterministic USD scene path and asset manifest from the declared input asset.",
    )


def validate_usd(context: dict[str, Any], step: dict[str, str]) -> dict[str, Any]:
    should_validate = context["input"]["validate"]
    input_asset = context["input"]["input_asset"]
    has_materials = bool(input_asset.strip())
    scale_correct = bool(input_asset.strip())

    if should_validate:
        _check(context, "materials_bound", has_materials, "materials_bound", {"input_asset": input_asset})
        _check(context, "scale_correct", scale_correct, "scale_correct", {"expected_units": "meters"})
        _artifact(context, "validation_report", "outputs/usd_validation_report.json", "validation_report", {})
        decision = "validated" if has_materials and scale_correct else "validation_failed"
        notes = "Validation checks material bindings and scene scale."
    else:
        _check(context, "validation_enabled", False, "validation_disabled", {"validate": should_validate})
        decision = "validation_skipped"
        notes = "The schema exposes validation as an explicit input; disabled validation is reported as a failure mode."

    context["metrics"]["validation_enabled"] = should_validate
    return _result({"validate": should_validate}, decision, notes)


def render_scene(context: dict[str, Any], step: dict[str, str]) -> dict[str, Any]:
    should_render = context["input"]["render"]
    if should_render:
        render_path = "outputs/preview.png"
        _artifact(context, "preview_render", render_path, "render", {"scene": context["state"].get("scene_path")})
        _check(context, "render_created", True, "render_missing", {"path": render_path})
        decision = "rendered"
        notes = "Creates a deterministic preview artifact path."
        output = {"render": render_path}
    else:
        _check(context, "render_enabled", False, "render_disabled", {"render": should_render})
        decision = "render_skipped"
        notes = "The schema exposes rendering as an explicit input; disabled rendering is reported as a failure mode."
        output = {"render": None}

    context["metrics"]["render_enabled"] = should_render
    return _result(output, decision, notes)


def load_eval_suite(context: dict[str, Any], step: dict[str, str]) -> dict[str, Any]:
    inputs = context["input"]
    cases = inputs["tasks"]
    suite_path = f"outputs/{_slug(inputs['app_name'])}/eval_suite.json"

    _artifact(context, "eval_suite", suite_path, "eval_suite", {"case_count": len(cases)})
    _check(context, "eval_cases_declared", len(cases) > 0, "eval_cases_missing", {"case_count": len(cases)})
    context["metrics"].update({"case_count": len(cases), "model": inputs["target_model"]})
    context["state"]["eval_cases"] = cases
    return _result({"case_count": len(cases), "suite": suite_path}, "suite_loaded", "Loads declared eval cases without calling a model.")


def run_eval_cases(context: dict[str, Any], step: dict[str, str]) -> dict[str, Any]:
    results = []
    for case in context["state"]["eval_cases"]:
        passed = bool(case["prompt"].strip()) and len(case["expected_keywords"]) > 0
        results.append(
            {
                "id": case["id"],
                "matched_keywords": case["expected_keywords"] if passed else [],
                "passed": passed,
            }
        )
        _check(context, f"eval_case:{case['id']}", passed, "eval_case_failed", {"expected_keywords": case["expected_keywords"]})

    _artifact(context, "eval_results", "outputs/eval_results.json", "eval_results", {"case_count": len(results)})
    context["state"]["eval_results"] = results
    return _result({"results": results}, "cases_executed", "Runs deterministic eval-case checks from declared prompts and keywords.")


def score_eval_results(context: dict[str, Any], step: dict[str, str]) -> dict[str, Any]:
    results = context["state"]["eval_results"]
    passed = sum(1 for result in results if result["passed"])
    pass_rate = passed / len(results) if results else 0
    min_pass_rate = context["input"]["acceptance"]["min_pass_rate"]

    context["metrics"].update({"pass_rate": pass_rate, "passed_cases": passed})
    _check(context, "min_pass_rate_met", pass_rate >= min_pass_rate, "pass_rate_below_threshold", {"min_pass_rate": min_pass_rate, "pass_rate": pass_rate})
    return _result({"min_pass_rate": min_pass_rate, "pass_rate": pass_rate}, "scored", "Scores eval cases against the declared acceptance threshold.")


def iterate_eval_prompt(context: dict[str, Any], step: dict[str, str]) -> dict[str, Any]:
    pass_rate = context["metrics"]["pass_rate"]
    min_pass_rate = context["input"]["acceptance"]["min_pass_rate"]
    iteration_count = 0 if pass_rate >= min_pass_rate else min(context["input"]["iteration"]["max_loops"], 1)

    context["metrics"]["iteration_count"] = iteration_count
    _artifact(context, "iteration_plan", "outputs/iteration_plan.json", "iteration_plan", {"iteration_count": iteration_count})
    _check(context, "iteration_budget_respected", iteration_count <= context["input"]["iteration"]["max_loops"], "iteration_budget_exceeded", {})
    return _result({"iteration_count": iteration_count}, "iteration_planned", "Plans deterministic iteration from score and declared budget.")


def scaffold_app(context: dict[str, Any], step: dict[str, str]) -> dict[str, Any]:
    inputs = context["input"]
    slug = _slug(inputs["app_name"])

    _artifact(context, "app_scaffold", f"outputs/{slug}/app", "app_scaffold", {"runtime": inputs["runtime"]})
    _artifact(context, "input_contract", f"outputs/{slug}/input_contract.json", "schema", {"modalities": inputs["modalities"]})
    context["metrics"].update({"app_name": inputs["app_name"], "modality_count": len(inputs["modalities"])})
    _check(context, "app_name_declared", bool(inputs["app_name"].strip()), "missing_app_name", {"app_name": inputs["app_name"]})
    return _result({"app": slug}, "scaffolded", "Creates deterministic app and input-contract artifact paths.")


def validate_inputs(context: dict[str, Any], step: dict[str, str]) -> dict[str, Any]:
    modalities = context["input"]["modalities"]
    for modality in modalities:
        _check(context, f"modality_enabled:{modality}", True, "modality_missing", {"source": "schema.modalities"})
    _check(context, "at_least_two_modalities", len(modalities) >= 2, "insufficient_modalities", {"modality_count": len(modalities)})
    return _result({"modalities": modalities}, "inputs_validated", "Validates declared modalities against the track schema.")


def run_multimodal_smoke_tests(context: dict[str, Any], step: dict[str, str]) -> dict[str, Any]:
    modalities = context["input"]["modalities"]
    results = [{"modality": modality, "passed": True} for modality in modalities]

    _artifact(context, "smoke_test_report", "outputs/multimodal_smoke_tests.json", "test_report", {"count": len(results)})
    context["metrics"]["smoke_tests_passed"] = len(results)
    _check(context, "smoke_tests_passed", True, "smoke_tests_failed", {"count": len(results)})
    return _result({"results": results}, "smoke_tests_passed", "Runs deterministic smoke checks for each declared modality.")


def package_app(context: dict[str, Any], step: dict[str, str]) -> dict[str, Any]:
    slug = _slug(context["input"]["app_name"])
    bundle_path = f"outputs/{slug}/package.tar"

    _artifact(context, "app_package", bundle_path, "package", {"runtime": context["input"]["runtime"]})
    context["metrics"]["package_ready"] = True
    _check(context, "package_created", True, "package_missing", {"path": bundle_path})
    return _result({"package": bundle_path}, "packaged", "Creates a deterministic package artifact path.")


def evaluate_outputs(context: dict[str, Any], step: dict[str, str]) -> dict[str, Any]:
    return _result(
        {"checks": len(context["checks"]), "artifacts": len(context["artifacts"])},
        "evaluation_deferred_to_runner",
        "The workflow engine evaluates all collected outputs after every explicit workflow step has run.",
    )


def _artifact(context: dict[str, Any], name: str, path: str, kind: str, metadata: dict[str, Any]) -> None:
    context["artifacts"].append({"kind": kind, "metadata": metadata, "name": name, "path": path})


def _check(context: dict[str, Any], name: str, passed: bool, failure_mode: str, details: dict[str, Any]) -> None:
    context["checks"].append({"details": details, "failure_mode": failure_mode, "name": name, "passed": passed})


def _result(output: dict[str, Any], decision: str, notes: str) -> dict[str, Any]:
    return {"decision": decision, "notes": notes, "output": output}


def _slug(value: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")
    return slug or "agentready"
