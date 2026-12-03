# Domain docs

How engineering skills consume this repo's domain docs when exploring.

## Before exploring, read these

- `docs/architecture.md` for the module layout, persistence keys, and workspace boundaries.
- `CONTEXT.md` at the repo root when it exists.
- `CONTEXT-MAP.md` at the repo root when it exists. It points at one `CONTEXT.md` per context. Read each file relevant to the topic.
- `docs/adr/` for published decisions that touch the area. This repo has no ADR log yet.

If `CONTEXT.md`, `CONTEXT-MAP.md`, or `docs/adr/` do not exist, proceed silently. `/grill-with-docs` creates them when a term or decision needs a durable home.

## Layout

Single-context. One product: the local color workbench.

Tickets, task lists, and in-flight architecture spikes never live under `docs/`. Local tickets: `.scratch/color-studio/issues/`. Operator architecture: `.scratch/architecture/`.

## Vocabulary

Use the terms already in `docs/architecture.md` and the product UI: Palette, Gradient, Scale, Contrast, Playground, Image, Library, workspace backup, and document history.

When output names a domain concept, use those terms. Do not invent a synonym for a concept the architecture doc already names. If a concept is missing, note it for `/grill-with-docs`.

## ADR conflicts

If output contradicts an existing ADR, surface it. Do not silently override it.
