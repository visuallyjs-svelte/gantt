<script>
  import { BAR_HEIGHT } from '../gantt/constants';
  let p = $props();
  let { data } = $derived(p);
</script>

<div
  class="vjs-gantt-milestone"
  data-vjs-target="true"
  style:left={`${data.x}px`}
  style:width={`${BAR_HEIGHT}px`}
  style:height={`${BAR_HEIGHT}px`}
  data-vjs-y-resize="false"
  data-vjs-x-resize="false"
>
  <div class="vjs-gantt-milestone-body" style:background-color={data.color}></div>
  <div class="vjs-gantt-connect" data-vjs-source="true">+</div>
</div>
