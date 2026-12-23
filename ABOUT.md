---
documentationVersion: 1
visuallyjsVersion: 2
ready: true
---

# Gantt in Svelte

Build interactive Gantt charts with draggable and resizable tasks, hierarchical task groups, milestones, task dependencies, progress tracking, a zoomable timeline, undo/redo and Mermaid import/export.

> **For coding agents.** This guide explains how the starter works and where to make changes. If you already have it running, jump to [Architecture](#architecture).

## Architecture

The Gantt instance coordinates task dates and its graph model. The header, task labels, canvas and controls share the same timeline. Format conversion belongs to the Gantt modules, so display changes can leave the task data intact.

[GanttProvider](src/GanttProvider.svelte) sets `GanttContext`. [GanttChart](src/GanttChart.svelte) writes the instance into that context and loads tasks in `onMount`. The controls access it through `useGantt`.

## Project structure

- [App](src/App.svelte) composes the views and binds their inputs.
- [GanttChart.svelte](src/GanttChart.svelte) — `GanttChart` creates the model and registers the task parser and exporter.
- [Global styles](src/index.css) provide the entry point for the layout and theme.

## Initialisation

[main.js](src/main.js) imports the stylesheet and mounts `App` on the `root` element in [index.html](index.html). [Vite](vite.config.js) compiles Svelte components with the Svelte plugin. `GanttChart` loads `subtaskDataset` on mount.

## Data model

[subtaskDataset](src/gantt/data-generator.ts) computes dates relative to a base day. The parent references a group by id.

```ts
{ name: 'Requirements', id: 'requirements', parent: 'planning', start: base, end: datePlus(base,5) }
```

The Requirements task uses a stable id and a parent id for Planning. `datePlus` computes its end relative to the base date. A change to the example’s base day shifts dates without changing parent relationships.

## Rendering

The root arranges labels, headers, task surface and body decorator. [GanttProvider](src/GanttProvider.svelte) provides the chart to its controls and decorators through Svelte context.

## User interactions

Use Zoom In in [GanttControls](src/GanttControls.svelte). The handler calls `zoomIn` on the shared instance, changing the timeline scale. Compare the task bar with its exported start and end dates. Undo and Redo operate on the task model.

## Custom functionality

Mermaid uses ISO dates. Nested groups flatten during transfer, so verify task dates and dependencies after import.

## Extending the application

Change the Requirements end offset in `subtaskDataset` in [data-generator.ts](src/gantt/data-generator.ts) from five to seven. Verify the later end date on the chart and in the Mermaid export. Check that the task remains under Planning in the original model.

## Related documentation

See [Building a rich content app](https://visuallyjs.com/docs/apps/building-an-app?lib=svelte) for component setup and [Adding interactivity](https://visuallyjs.com/docs/apps/adding-interactivity?lib=svelte) for event handling.
