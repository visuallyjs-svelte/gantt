<script>
  import GanttChart from './GanttChart.svelte';
  import GanttControls from './GanttControls.svelte';
  import GanttProvider from './GanttProvider.svelte';
  import { SurfaceProvider } from '@visuallyjs/browser-ui-svelte';
  import GanttLabels from './decorators/GanttLabels.svelte';
  import GanttBodyDecorator from './decorators/GanttBody.svelte';
  import GanttHeaders from './decorators/GanttHeaders.svelte';
</script>

<div class="vjs-gantt-main">
  <SurfaceProvider>
    <GanttProvider>
      <GanttControls></GanttControls>
      <div class="vjs-gantt-body">
        <GanttLabels></GanttLabels>
        <div class="vjs-gantt-body-content"><GanttHeaders></GanttHeaders><GanttChart></GanttChart></div>
        <GanttBodyDecorator></GanttBodyDecorator>
      </div>
    </GanttProvider>
  </SurfaceProvider>
</div>
