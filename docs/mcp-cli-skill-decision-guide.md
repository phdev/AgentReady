# MCP, CLI, Skill, And Template Decision Guide

Agent-ready developer products do not need every possible integration surface. Pick the smallest surface that reliably helps agents complete the task.

## When A CLI Is Enough

Use a CLI when the task is deterministic and file-oriented:

- Initialize a project.
- Generate templates.
- Validate local config.
- Run tests.

Tradeoff: CLIs are easy to test and document, but agents still need clear docs for which command to run.

## When A Skill-Style File Is Useful

Use a Skill-style file when agents need compact task instructions:

- Canonical path.
- Required APIs.
- Avoided APIs.
- Validation command.
- Common repairs.

Tradeoff: Skills are low-cost and context-friendly, but they need maintenance when commands or APIs change.

## When An MCP Server Is Justified

Use MCP when the agent needs structured access to live product context or actions:

- Querying project state.
- Inspecting remote resources.
- Running product-specific operations.
- Fetching authenticated metadata.

Tradeoff: MCP can improve reliability for complex workflows, but it adds setup cost, security review, and maintenance.

## When Prompt-Ready Templates Are Enough

Use templates when the main problem is code shape:

- Starter files.
- Known-good examples.
- Config contracts.
- Test fixtures.

Tradeoff: Templates reduce generation errors, but they do not replace clear API docs or validation.

## Practical Selection

For a first agent-ready pass:

1. Add a canonical markdown quickstart.
2. Add complete CLI commands and expected output.
3. Add a minimal working template.
4. Add a Skill-style file if the task has non-obvious constraints.
5. Add MCP only when static docs and CLI commands cannot give the agent enough reliable context.

Evaluate setup cost, maintenance burden, context budget, and expected reliability before adding another surface.
