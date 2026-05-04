# AX Standards

Agent experience standards describe whether a coding agent can consume developer product surfaces with minimal guessing.

## Markdown-First Docs

Keep canonical onboarding docs available as plain markdown. Agents can retrieve, quote, diff, and patch markdown reliably.

## Canonical Quickstart Path

Provide one obvious path for the target task. Link it from the README and `llms.txt`.

## `llms.txt`

Use `llms.txt` to point agents at the best current entry points:

- Quickstart.
- API reference.
- Agent guide.
- Troubleshooting.
- Tests.

## Copy/Paste Commands

Commands should be complete, runnable from a stated directory, and include flags and output paths.

## Expected Outputs

Show what a successful command prints and which files should exist afterward.

## Minimal Working Examples

Provide the smallest complete code sample for the task. Avoid prose-only API descriptions when the agent needs to write code.

## Tests Agents Can Run

Include a validation command the agent can run locally. The test should encode the file and behavior contract.

## Troubleshooting Linked To Common Errors

Troubleshooting should map concrete failures to repairs:

- Unknown CLI flag.
- Missing config file.
- Invalid API name.
- Invalid option value.
- Failing test assertion.

## Context Budgeting

Keep the canonical path short. Use focused pages and avoid burying the task in broad product narrative.

## Clear API Affordances

State which APIs are valid and which common hallucinated names are invalid. Agents benefit from explicit negative constraints.
