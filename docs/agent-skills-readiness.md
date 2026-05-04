# Agent Skills Readiness

A Skill-style instruction package is a concise task guide that a coding agent can load when it needs specialized product instructions.

AgentReady treats Skill-style files as one possible developer surface. They are useful when a task has specific command sequences, API constraints, generated files, or validation steps that should not be buried in broad docs.

## What AgentReady Checks

- Whether a Skill-style file is discoverable from `llms.txt` or the agent guide.
- Whether it states when to use the instructions.
- Whether it gives a canonical onboarding path.
- Whether required APIs are explicit.
- Whether avoided APIs and invalid values are explicit.
- Whether it includes a validation command.
- Whether it stays concise enough to fit into an agent context budget.

## Recommended Sections

### When To Use

State the exact task or product workflow the skill supports.

### Canonical Path

List the shortest reliable sequence:

1. Read the entry point.
2. Run the setup command.
3. Edit the expected files.
4. Run validation.

### Required APIs

Name the APIs that must appear in generated code.

### Avoided APIs

Name common hallucinated, deprecated, or wrong APIs that should not be used.

### Validation Command

Provide one command that proves the task is complete.

### Troubleshooting

Map common failure messages to direct repairs.

## Keep It Task-Oriented

Skill-style files work best when they are short. Link to broader docs, but keep the skill focused on the command, files, APIs, constraints, and validation path needed for one task.
