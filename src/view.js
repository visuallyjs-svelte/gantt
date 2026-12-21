import { EVENT_TAP, PlainArrowOverlay } from "@visuallyjs/browser-ui";
import { TYPE_MILESTONE, TYPE_TASK, TYPE_TASK_GROUP } from "./gantt/constants";
import TaskComponent from "./components/TaskComponent.svelte";
import TaskGroupComponent from "./components/TaskGroupComponent.svelte";
import MilestoneComponent from "./components/MilestoneComponent.svelte";
/**
 * Generates the view for the canvas - maps node types to Svelte component, sets up tap to select for nodes,
 * and configures edges.
 * @param model
 * @param removeTask
 */
export function generateView(gantt) {
  return {
    vertices: {
      nodeTypes: {
        selectable: {
          events: {
            [EVENT_TAP]: p => {
              p.model.setSelection(p.obj);
            }
          }
        },
        [TYPE_TASK]: {
          component: TaskComponent,
          parent: "selectable"
        },
        [TYPE_TASK_GROUP]: {
          component: TaskGroupComponent,
          parent: "selectable"
        },
        [TYPE_MILESTONE]: {
          component: MilestoneComponent,
          parent: "selectable"
        }
      }
    },
    edgeTypes: {
      default: {
        overlays: [{
          type: PlainArrowOverlay.type,
          options: {
            location: 1,
            width: 8,
            length: 8
          }
        }],
        events: {
          [EVENT_TAP]: e => {
            gantt.maybeDeleteDependency(e.obj);
          }
        }
      }
    }
  };
}
