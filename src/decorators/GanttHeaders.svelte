<script>
  import { useGantt } from '../GanttProvider.js';
  import { STEP_WIDTH } from '../gantt/constants';
  import { useSurface, useZoom } from '@visuallyjs/browser-ui-svelte';
  import { untrack } from 'svelte';
  let headers = $state.raw([]);
  let dayRange = $state.raw(0);
  const gantt = useGantt();
  const surface = useSurface();
  const zoom = useZoom();
  $effect(() => {
    void [gantt.value];
    return untrack(() => {
      if (gantt.value != null) {
        const repaint = () => {
          dayRange = gantt.value.dayRange;
          headers = gantt.value.headers;
        };
        gantt.value.bind('update', repaint);
        repaint();
        return () => {
          gantt.value.unbind('update', repaint);
        };
      }
      return;
    });
  });
</script>

{#snippet timelineLabel(v)}
  {#if gantt.value.showDayName && gantt.value.showDayNumber}<span>{v.day}</span>
    <span class="vjs-gantt-day-name">
      {v.label}
    </span>{/if}{#if !gantt.value.showDayName && gantt.value.showDayNumber}<span>
      {v.day}
    </span>{/if}{#if !gantt.value.showDayNumber}<span>{v.label}</span>{/if}
{/snippet}
<div class="vjs-gantt-timeline-container">
  {#if gantt.value != null}<div class="vjs-gantt-timeline" style:width={`${dayRange * STEP_WIDTH}px`}>
      {#each headers as header}<div class={`vjs-gantt-timeline-row vjs-gantt-timeline-${header.id}`}>
          {#each header.values as value}<div
              class="vjs-gantt-timeline-entry"
              style:flex-basis={`${value.size * zoom.current}px`}
              style:height={`${gantt.value.rowHeight}px`}
            >
              {#if value.type === 'day'}{@render timelineLabel(
                  value,
                )}{/if}{#if value.type !== 'day'}{value.label}{/if}
            </div>{/each}
        </div>{/each}
    </div>{/if}
</div>
