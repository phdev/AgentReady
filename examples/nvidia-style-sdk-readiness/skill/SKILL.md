# AccelGraph SDK Skill

This is a fictional Skill-style instruction package inspired by agent-consumable onboarding patterns. It is not an official NVIDIA Agent Skill.

## When To Use This Skill

Use this skill when building a minimal AccelGraph accelerated pipeline.

## Canonical Onboarding Path

1. Read `llms.txt`.
2. Read `docs-v2-agent-ready/quickstart.md`.
3. Use the CLI init command.
4. Edit `src/pipeline.js`.
5. Run integration tests.

## Required APIs

- `createPipeline`
- `runPipeline`

## Avoid

- `createGpuGraph`
- `autoAccelerate`
- `acceleration: "auto"`

## Validation

Run:

```sh
npm run test:nvidia-style
```
