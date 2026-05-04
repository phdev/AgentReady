# AccelGraph SDK Quickstart

AccelGraph SDK helps teams describe graph-processing workloads and prepare them for accelerated execution environments. A typical project includes a graph input, a pipeline description, runtime settings, and environment-specific deployment choices.

Before creating a project, decide whether your workload is experimental, batch-oriented, interactive, or production-bound. You may also want to review the API reference, runtime guide, and deployment examples.

## Setup

Install AccelGraph in your project and initialize a pipeline:

```sh
accelgraph init
```

The CLI can create project files for common pipeline shapes. After setup, add pipeline code under `src/` and configure acceleration settings based on your environment.

## Pipeline

Create a pipeline object, choose acceleration behavior, then run it from your application entry point. For local development, automatic acceleration can be convenient when hardware availability is unknown.

Run your test suite after the pipeline is created.
