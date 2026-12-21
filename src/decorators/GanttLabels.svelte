<script>
  import { useGantt } from '../GanttProvider.js';
  import { useSurface, useZoom } from '@visuallyjs/browser-ui-svelte';
  import { TYPE_TASK_GROUP } from '../gantt/constants';
  import { untrack } from 'svelte';
  let entries = $state.raw([]);
  let headerSize = $state.raw(0);
  const gantt = useGantt();
  const surface = useSurface();
  const zoom = useZoom();
  $effect(() => {
    void [gantt.value];
    return untrack(() => {
      if (gantt.value != null) {
        const repaint = () => {
          headerSize = gantt.value.headerSize;
          entries = gantt.value.labels;
        };
        gantt.value.bind('update', repaint);
        repaint();
        return () => {
          gantt.value.unbind('update', repaint);
        };
      }
    });
  });
</script>

{#if gantt.value}<div class="vjs-gantt-task-labels-container">
    <div class="vjs-gantt-task-labels">
      <div
        style:height={`${headerSize}px`}
        style:top={0}
        style:background-color={'white'}
        style:position={'sticky'}
      ></div>
      {#each entries as entry}<div
          data-vjs-type={entry.type}
          class="vjs-gantt-task-label"
          style:height={`${gantt.value.rowHeight * zoom.current}px`}
          style:margin-left={`${entry.indent}rem`}
        >
          {#if entry.type === TYPE_TASK_GROUP}<div
              class="vjs-gantt-task-group-toggle"
              onclick={() => gantt.value.toggleCollapse(entry.id)}
            >
              {#if entry.collapsed}{'+'}{:else}{'-'}{/if}
            </div>{/if}{entry.name}
          <div class="vjs-gantt-task-label-controls">
            <div
              class="vjs-gantt-task-label-edit"
              onclick={(e) => {
                e.stopPropagation();
                gantt.value.editTask(entry.id);
              }}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
              </svg>
            </div>
            <div
              class="vjs-gantt-task-label-delete"
              onclick={(e) => {
                e.stopPropagation();
                gantt.value.removeTask(entry.id);
              }}
            >
              ×
            </div>
          </div>
        </div>{/each}
    </div>
  </div>{/if}
