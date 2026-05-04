# NVIDIA-Style SDK Readiness Case Study

This case study shows how AgentReady can evaluate an accelerated SDK-style developer journey using a fictional SDK called AccelGraph SDK.

It is not an official NVIDIA assessment. It does not evaluate NVIDIA products, proprietary SDKs, or private documentation. The goal is to demonstrate a constructive method for validating agent-ready developer surfaces that are common in complex SDK ecosystems.

## Why This Case Study Exists

Accelerated developer products often include several surfaces that a coding agent must coordinate:

- `llms.txt` entry points.
- Skill-style instruction packages.
- SDK docs.
- CLI setup.
- Templates.
- Examples.
- Validation tests.
- Troubleshooting paths.

AgentReady checks whether those surfaces lead an agent through a reliable onboarding path without requiring live APIs, GPUs, scraped docs, or model calls.

## What It Does And Does Not Claim

This case study does:

- Simulate an accelerated SDK-style onboarding journey.
- Compare a broad basic docs path with an agent-ready path.
- Generate deterministic AX reports.
- Show how Skill-style guidance can reduce ambiguity.
- Validate CLI, API, file, and test behavior.

This case study does not:

- Assess NVIDIA SDK quality.
- Rank public developer products.
- Use proprietary NVIDIA content.
- Require GPU hardware.
- Claim affiliation with NVIDIA.

## AX Mapping

The AccelGraph scenario validates whether a coding agent can:

- Discover the canonical path through `llms.txt`.
- Use Skill-style guidance for the task contract.
- Run the documented CLI command.
- Generate required files from a template.
- Use only documented APIs.
- Avoid hallucinated helper APIs.
- Set required options explicitly.
- Run validation tests.
- Use troubleshooting when repairs are needed.

## Surfaces Validated

`llms.txt`: Routes agents to the Skill-style package, context budget, quickstart, API reference, and troubleshooting.

Skill-style guidance: Compresses the task into when-to-use, canonical path, required APIs, avoided APIs, and validation.

CLI: Provides a copy/paste command with expected output and generated files.

Docs: Provide a minimal working example, explicit documented APIs, and do-not-use guidance.

Templates: Create a known-good starter pipeline.

Tests: Encode the file contract and API behavior in a deterministic local check.

## Applying This To Real SDK Teams

Real SDK teams can use the same method without public grading:

- Pick one high-value onboarding task.
- Capture the intended path through docs, CLI, examples, and tests.
- Simulate or record an agent attempt.
- Report friction as observed failures, likely AX causes, and recommended fixes.
- Re-run after docs and tooling improvements.

The useful output is not a leaderboard. It is a concrete repair list for improving agent-assisted onboarding.
