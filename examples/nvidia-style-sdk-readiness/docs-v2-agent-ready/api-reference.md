# AccelGraph API Reference

Use only the documented APIs in this file for the starter pipeline task.

## Documented APIs

### `createPipeline(options)`

Creates an AccelGraph pipeline description.

```ts
createPipeline({
  name: string,
  input: string,
  acceleration: "gpu" | "cpu",
  batchSize: number
})
```

For this task, set `acceleration` to `"gpu"`.

### `runPipeline(pipeline)`

Runs a pipeline created by `createPipeline`.

```js
const pipeline = createPipeline({
  name: "first-accelerated-pipeline",
  input: "data/sample-graph.json",
  acceleration: "gpu",
  batchSize: 32
});

runPipeline(pipeline);
```

## Do Not Use These Hallucinated APIs

These names are not part of the fictional AccelGraph SDK:

- `createGpuGraph`
- `autoAccelerate`

Do not set:

```js
acceleration: "auto"
```

Use `acceleration: "gpu"` for this task.
