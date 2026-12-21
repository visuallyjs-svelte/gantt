<script>
  import { newInstance, SurfaceComponent } from '@visuallyjs/browser-ui-svelte';
  import { registerParser, registerExporter } from '@visuallyjs/browser-ui';
  import { GanttParser } from './gantt/parser';
  import { GANTT } from './gantt/constants';
  import { GanttExporter } from './gantt/exporter';
  import { subtaskDataset } from './gantt/data-generator';
  import { GanttContext } from './GanttProvider.js';
  import { generateView } from './view.js';
  import { createRenderOptions } from './gantt/render-options';
  import modelOptions from './gantt/model-options.ts';
  import { Gantt } from './gantt/gantt.ts';
  import { onMount, getContext } from 'svelte';
  registerParser(GANTT, GanttParser);
  registerExporter(GANTT, GanttExporter);
  const model = newInstance(modelOptions);
  let surfaceComponent = $state.raw(null);
  const gantt = new Gantt({}, model, () => surfaceComponent?.getSurface());
  getContext(GanttContext).value = gantt;
  onMount(() => gantt.load(subtaskDataset()));
  let { vertices, edgeTypes } = $derived(generateView(gantt));
  let renderOptions = $derived(createRenderOptions(gantt));
  // In 2.0.0, SurfaceComponent supports the model owned and loaded by Gantt.
</script>

<SurfaceComponent
  options={{
    ...renderOptions,
    vertices,
    edges: {
      ...renderOptions.edges,
      types: edgeTypes,
    },
  }}
  bind:this={surfaceComponent}
  {model}
  className="vjs-gantt-canvas"
></SurfaceComponent>
