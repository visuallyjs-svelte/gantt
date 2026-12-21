<script>
  import { GanttContext } from './GanttProvider.js';
  import { setContext } from 'svelte';
  let _ = $props();
  const chart = $state({
    value: null,
  });
  setContext(GanttContext, chart);
</script>

{@render _.children?.()}
