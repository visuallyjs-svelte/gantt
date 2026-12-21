import { getContext } from "svelte";
export const GanttContext = Symbol('Gantt');
export function useGantt() {
  return getContext(GanttContext);
}
