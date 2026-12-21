<script>
  import { BAR_HEIGHT } from '../gantt/constants';
  let p = $props();
  let { data } = $derived(p);
</script>

<div
  class="vjs-gantt-task"
  data-vjs-target="true"
  style:left={`${data.x}px`}
  style:width={`${data.size}px`}
  style:height={`${BAR_HEIGHT}px`}
  style:background-color={`${data.color}`}
  data-vjs-y-resize="false"
  data-vjs-show-progress={p.showProgress}
>
  <div class="vjs-gantt-progress-value">{data.progress}</div>
  <div class="vjs-gantt-progress-gauge" style:width={`${data.progress}%`}></div>
  <div class="vjs-gantt-connect" data-vjs-source="true">+</div>
</div>
