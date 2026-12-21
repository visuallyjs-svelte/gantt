<script>
  import { BAR_HEIGHT } from '../gantt/constants';
  let p = $props();
  let { data } = $derived(p);
</script>

<div
  class="vjs-gantt-task-group"
  data-vjs-target="true"
  style:left={`${data.x}px`}
  style:width={`${data.size}px`}
  style:height={`${BAR_HEIGHT}px`}
  style:background-color={data.color}
  data-vjs-resizable="false"
  data-vjs-not-draggable={true}
></div>
