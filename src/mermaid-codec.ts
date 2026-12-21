import { TYPE_TASK, TYPE_TASK_GROUP, TYPE_MILESTONE } from "./gantt/constants";
import type { SerializedTask } from "./gantt/defs";
import { serializeDate, todayAsString } from "./gantt/util";

function sanitizeTaskId(rawId: string, usedIds: Set<string>): string {
    let base = String(rawId || "t")
        .replace(/[^A-Za-z0-9_]/g, "_")
        .replace(/^(\d)/, "t_$1");
    if (!base) base = "t";
    let candidate = base;
    let suffix = 2;
    while (usedIds.has(candidate)) {
        candidate = `${base}_${suffix++}`;
    }
    usedIds.add(candidate);
    return candidate;
}

function sanitizeLabel(text: string): string {
    return String(text ?? "Task").replace(/:/g, " -").replace(/[\r\n]+/g, " ").trim();
}

function normalizeDateStr(val?: string | number | null): string | null {
    if (val == null) return null;
    const date = typeof val === "number" ? serializeDate(new Date(val)) : val.trim();
    const parts = date.match(/^(\d{4})-?(\d{2})-?(\d{2})/);
    return parts ? parts.slice(1).join("-") : null;
}

function datePlus(start: string, days: number): string {
    const date = new Date(start + "T00:00:00Z");
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
}

function latestDependencyEnd(deps: string[], taskEndById: Map<string, string>): string | null {
    const depEnds = deps.map((d) => taskEndById.get(d)).filter(Boolean) as string[];
    return depEnds.length > 0 ? depEnds.sort().pop()! : null;
}

function addDuration(startIso: string, durationToken: string): string {
    const m = durationToken.trim().match(/^(\d+)\s*([dwmh])$/i);
    if (!m) return datePlus(startIso, 3);
    const amount = parseInt(m[1], 10);
    const unit = m[2].toLowerCase();
    if (unit === "w") return datePlus(startIso, amount * 7);
    if (unit === "m") return datePlus(startIso, amount * 30);
    if (unit === "h") return datePlus(startIso, Math.max(1, Math.ceil(amount / 24)));
    return datePlus(startIso, amount);
}

/**
 * Exports a VisuallyJS Gantt `SerializedTask[]` array to Mermaid `gantt` syntax.
 */
export function exportMermaid(tasks: SerializedTask[]): string {
    const list = Array.isArray(tasks) ? tasks : [];
    const parentIds = new Set(list.map((t) => t.parent).filter(Boolean));
    const usedIds = new Set<string>();
    const idMap = new Map<string, string>();

    for (const t of list) {
        idMap.set(t.id, sanitizeTaskId(t.id, usedIds));
    }

    const lines: string[] = [
        "gantt",
        "    dateFormat YYYY-MM-DD"
    ];

    const emitTask = (t: SerializedTask) => {
        const tid = idMap.get(t.id) || t.id;
        const label = sanitizeLabel(t.name || t.id);
        const parts: string[] = [];

        if (t.milestone) {
            parts.push("milestone");
        } else if ((t.progress ?? 0) >= 100) {
            parts.push("done");
        } else if ((t.progress ?? 0) > 0) {
            parts.push("active");
        }

        parts.push(tid);

        const deps = Array.isArray(t.dependency)
            ? t.dependency
            : (t.dependency ? [t.dependency] : []);
        const validDeps = deps
            .filter((d) => idMap.has(d) && !parentIds.has(d))
            .map((d) => idMap.get(d)!);

        const startDate = normalizeDateStr(t.start);
        const endDate = normalizeDateStr(t.end);

        if (startDate) {
            parts.push(startDate);
        } else if (validDeps.length > 0) {
            parts.push(`after ${validDeps.join(" ")}`);
        } else {
            parts.push(normalizeDateStr(todayAsString())!);
        }

        if (t.milestone) {
            parts.push("0d");
        } else if (endDate) {
            parts.push(endDate);
        } else {
            parts.push("3d");
        }

        lines.push(`    ${label} :${parts.join(", ")}`);
    };

    // Group leaf tasks under their top-level parent sections
    const emitted = new Set<string>();
    const topLevel = list.filter((t) => !t.parent);

    for (const top of topLevel) {
        if (parentIds.has(top.id)) {
            lines.push(`    section ${sanitizeLabel(top.name || top.id)}`);
            // Collect all leaf descendants of `top`
            const queue = list.filter((t) => t.parent === top.id);
            while (queue.length > 0) {
                const cur = queue.shift()!;
                if (parentIds.has(cur.id)) {
                    const children = list.filter((t) => t.parent === cur.id);
                    queue.unshift(...children);
                } else if (!emitted.has(cur.id)) {
                    emitted.add(cur.id);
                    emitTask(cur);
                }
            }
        } else if (!emitted.has(top.id)) {
            emitted.add(top.id);
            emitTask(top);
        }
    }

    for (const t of list) {
        if (!parentIds.has(t.id) && !emitted.has(t.id)) {
            emitted.add(t.id);
            emitTask(t);
        }
    }

    return lines.join("\n") + "\n";
}

export interface MermaidGanttImportResult {
    data: SerializedTask[];
    warnings: string[];
}

/**
 * Parses Mermaid `gantt` syntax into a VisuallyJS Gantt `SerializedTask[]` array.
 */
export function importMermaid(text: string): MermaidGanttImportResult {
    const rawLines = String(text ?? "").split(/\r?\n/);
    const warnings: string[] = [];
    const tasks: SerializedTask[] = [];
    const taskEndById = new Map<string, string>();
    const usedIds = new Set<string>();

    let startIdx = 0;
    while (startIdx < rawLines.length && rawLines[startIdx].trim() === "") startIdx++;
    if (rawLines[startIdx]?.trim() === "---") {
        const endFm = rawLines.findIndex((l, idx) => idx > startIdx && l.trim() === "---");
        if (endFm > startIdx) startIdx = endFm + 1;
    }

    let currentSectionId: string | null = null;
    let lastEndDate = normalizeDateStr(todayAsString())!;
    let seq = 1;

    const TAG_KEYWORDS = new Set(["done", "active", "crit", "milestone", "vert"]);

    for (let i = startIdx; i < rawLines.length; i++) {
        const line = rawLines[i].replace(/%%.*$/, "").trim();
        if (!line || /^gantt$/i.test(line)) continue;
        if (/^(?:title|dateFormat|axisFormat|tickInterval|excludes|includes|todayMarker|weekday|weekend)\b/i.test(line)) {
            continue;
        }

        const sectionMatch = line.match(/^section\s+(.+)$/i);
        if (sectionMatch) {
            const name = sectionMatch[1].trim();
            const id = sanitizeTaskId(name.toLowerCase(), usedIds);
            currentSectionId = id;
            tasks.push({id, name, type: TYPE_TASK_GROUP, parent: null, start: null, end: null});
            continue;
        }

        const colonIdx = line.indexOf(":");
        if (colonIdx === -1) {
            warnings.push(`Line ${i + 1}: unrecognized syntax "${line}"`);
            continue;
        }

        const name = line.slice(0, colonIdx).trim();
        const rawParts = line.slice(colonIdx + 1).split(",").map((p) => p.trim()).filter(Boolean);

        const tags = new Set<string>();
        let idx = 0;
        while (idx < rawParts.length && TAG_KEYWORDS.has(rawParts[idx].toLowerCase())) {
            tags.add(rawParts[idx].toLowerCase());
            idx++;
        }

        const rest = rawParts.slice(idx);
        let id: string | null = null;
        let startStr: string | null = null;
        let endStr: string | null = null;
        let deps: string[] = [];

        const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s);
        const isAfter = (s: string) => /^after\s+/i.test(s);
        const isDuration = (s: string) => /^\d+\s*[dwmh]$/i.test(s);

        for (const token of rest) {
            if (isAfter(token)) {
                deps = token.replace(/^after\s+/i, "").trim().split(/\s+/).filter(Boolean);
            } else if (isDate(token)) {
                if (!startStr) startStr = token;
                else endStr = token;
            } else if (isDuration(token)) {
                const baseStart: string = startStr
                    || latestDependencyEnd(deps, taskEndById)
                    || lastEndDate;
                if (!startStr) startStr = baseStart;
                endStr = addDuration(startStr, token);
            } else if (!id && /^[A-Za-z0-9_-]+$/.test(token)) {
                id = token;
            }
        }

        const finalId = id ? sanitizeTaskId(id, usedIds) : sanitizeTaskId(`task_${seq++}`, usedIds);
        if (!startStr) {
            startStr = latestDependencyEnd(deps, taskEndById) || lastEndDate;
        }
        const isMilestone = tags.has("milestone");
        if (!endStr) {
            endStr = isMilestone ? startStr : datePlus(startStr, 3);
        }

        const task: SerializedTask = {
            id: finalId,
            name: name || finalId,
            start: startStr.replaceAll("-", ""),
            end: endStr.replaceAll("-", ""),
            milestone: isMilestone,
            type: isMilestone ? TYPE_MILESTONE : TYPE_TASK,
            parent: currentSectionId,
            ...(deps.length > 0 ? { dependency: deps } : {}),
            ...(tags.has("done") ? { progress: 100 } : tags.has("active") ? { progress: 50 } : {})
        };

        tasks.push(task);
        taskEndById.set(finalId, endStr);
        lastEndDate = endStr;
    }

    return { data: tasks, warnings };
}
