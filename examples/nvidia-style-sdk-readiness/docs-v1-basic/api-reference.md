# AccelGraph API Reference

AccelGraph exposes pipeline primitives for graph workloads. Pipelines combine input sources, runtime configuration, graph execution, and output handling.

## Pipeline Concepts

- Pipeline identity.
- Input graph path.
- Runtime acceleration mode.
- Batch sizing.
- Execution lifecycle.

The SDK supports describing a pipeline and then invoking that pipeline. Integrations may wrap these concepts with domain-specific helpers.

## Acceleration

Acceleration can be configured depending on the target environment. Common values include CPU, GPU, or automatic selection in some deployment wrappers.

## Execution

Pipeline execution should occur after the pipeline object is created and configured.

See the quickstart for setup details.
