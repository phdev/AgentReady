# AgentReady Product Spec

## Problem

Startup onboarding for complex technical platforms is increasingly performed with help from coding agents, but most DevEx validation still assumes a human reader. Docs may look clear to a person while leaving an agent to guess entry points, commands, file contracts, API names, validation gates, or iteration loops.

AgentReady turns onboarding journeys into deterministic tracks that can take a startup or agent from zero context to a working pipeline with structured inputs, executable workflows, and reproducible eval output.

## Target Users

- Developer Experience managers evaluating SDK onboarding quality.
- Developer advocates improving docs and examples for agent-assisted workflows.
- SDK teams that want CI-style validation for onboarding tasks.
- Technical writers creating agent-consumable documentation.
- Startup teams that need a visible onboarding path for physical AI, LLM agents, multimodal apps, and other technical domains.

## MVP

The v0.1 MVP includes:

- A track runtime with strict input schemas and a normalized runner output envelope.
- Three startup onboarding tracks: physical AI USD pipeline, LLM agent eval stack, and multimodal app starter.
- Lab playbooks, onboarding templates, and startup guides.
- Deterministic simulated agent traces.
- A scoring harness for onboarding task completion.
- Controlled SDK readiness examples.
- Markdown AX reports.
- Static viewer.
- Node and Python runtime test coverage.

## Non-Goals

- LangSmith or Braintrust replacement.
- Live model evaluation.
- Hosted dashboard.
- Login, accounts, database, or billing.
- Leaderboard or benchmark marketplace.
- Hidden orchestration, private prompts, or manual setup paths in the default runtime.

## Future Roadmap

Future versions can add live coding-agent run capture, GitHub Actions integration, MCP scenarios, Agent Skill scenarios, new domain tracks, and public API readiness snapshots while keeping deterministic mode and practical onboarding validation as the core value.
