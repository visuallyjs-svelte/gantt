<script>
  import { DecoratorComponent } from '@visuallyjs/browser-ui-svelte';
  import { useGantt } from '../GanttProvider.js';
  let days = $state.raw([]);
  let rightNowLine = $state.raw(0);
  const gantt = useGantt();
  $effect(() => {
    if (!gantt.value) return;
    repaint();
    gantt.value.bind('update', repaint);
    return () => gantt.value.unbind('update', repaint);
  });
  function repaint() {
    if (gantt.value != null) {
      days = gantt.value.days;
      rightNowLine = gantt.value.rightNow;
    }
  }
</script>

<DecoratorComponent
  placement="fixed"
  position={{
    x: 0,
    y: 0,
  }}
>
  {#if gantt.value != null}<div class="vjs-gantt-day-stripes">
      {#each days as day}<div
          class={day.clazz}
          style:flex-basis={`${day.size}px`}
          style:height={`${day.height}px`}
        ></div>{/each}
    </div>{/if}
</DecoratorComponent><DecoratorComponent
  placement="fixed"
  position={{
    x: 0,
    y: 0,
  }}
>
  {#if gantt.value != null}<div
      class="vjs-gantt-right-now"
      style:left={`${rightNowLine}px`}
      style:height={`${gantt.value.model.getNodes().length * gantt.value.rowHeight}px`}
    ></div>{/if}
</DecoratorComponent>
