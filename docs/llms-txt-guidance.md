# `llms.txt` Guidance

`llms.txt` should act as a compact routing file for coding agents. It is not a full documentation site. It tells the agent where to spend context first.

## Recommended Shape

```text
# Product LLM Entry Points

Canonical onboarding path:

1. Read docs/agent-guide.md.
2. Follow docs/quickstart.md.
3. Use docs/api-reference.md for API details.
4. Use docs/troubleshooting.md when tests fail.
```

## What To Include

- The best quickstart for the current SDK version.
- The API reference that matches the examples.
- Troubleshooting for common local failures.
- Test commands or validation docs.
- Any known APIs that agents should avoid.

## What To Avoid

- A generic link to all docs with no task path.
- Marketing pages.
- Outdated examples.
- Multiple competing quickstarts for the same task.
- Hidden prerequisites that only appear deep in prose.
