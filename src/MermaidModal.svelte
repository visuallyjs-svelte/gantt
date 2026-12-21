<script>
  import { GANTT } from './gantt/constants';
  import { useGantt } from './GanttProvider.js';
  import { exportMermaid, importMermaid } from './mermaid-codec';
  import { tick } from 'svelte';
  const gantt = useGantt();
  let open = $state.raw(false);
  let tab = $state.raw('export');
  let copied = $state.raw(false);
  let exportedText = $state.raw('');
  let importText = $state.raw('');
  let feedback = $state.raw(null);
  let fileInputRef = $state.raw(null);
  let handleOpen = () => {
    if (!gantt.value) return;
    const tasks = gantt.value.model.exportData({
      type: GANTT,
      parameters: {
        gantt: gantt.value,
      },
    });
    const mmd = exportMermaid(tasks);
    exportedText = mmd;
    importText = mmd;
    feedback = null;
    tab = 'export';
    open = true;
  };
  let handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exportedText);
      copied = true;
      setTimeout(() => (copied = false), 1800);
    } catch {
      feedback = {
        type: 'error',
        message: 'Clipboard copy failed — select and copy manually.',
      };
    }
  };
  let handleDownload = () => {
    const blob = new Blob([exportedText], {
      type: 'text/plain;charset=utf-8',
    });
    const href = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = href;
    a.download = 'gantt.mmd';
    a.click();
    URL.revokeObjectURL(href);
  };
  let handleFileLoad = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      importText = String(reader.result || '');
      feedback = null;
    };
    reader.readAsText(file);
    e.target.value = '';
  };
  let handleImport = async () => {
    if (!gantt.value) return;
    const { data, warnings } = importMermaid(importText);
    if (data.length === 0) {
      feedback = {
        type: 'error',
        message: 'No tasks found in the Mermaid gantt input.',
      };
      return;
    }
    gantt.value.model.clear();
    await tick();
    gantt.value.load(data);
    if (warnings.length > 0) {
      feedback = {
        type: 'warning',
        message: warnings.slice(0, 3).join('; '),
      };
    } else {
      open = false;
    }
  };
  function portal(node) {
    document.body.appendChild(node);
    return {
      destroy: () => node.remove(),
    };
  }
</script>

<button type="button" onclick={handleOpen} title="Import / Export Mermaid Gantt">M</button>
{#if open}<div
    use:portal
    class="vjs-mermaid-backdrop"
    onclick={() => (open = false)}
    onwheel={(e) => e.stopPropagation()}
  >
    <div class="vjs-mermaid-modal" onclick={(e) => e.stopPropagation()}>
      <div class="vjs-mermaid-header">
        <h3>Mermaid Gantt</h3>
        <button type="button" class="vjs-mermaid-close" onclick={() => (open = false)} aria-label="Close">
          ×
        </button>
      </div>
      <div class="vjs-mermaid-tabs">
        <button
          type="button"
          class={`vjs-mermaid-tab ${tab === 'export' ? 'active' : ''}`}
          onclick={() => {
            tab = 'export';
            feedback = null;
          }}
        >
          Export
        </button>
        <button
          type="button"
          class={`vjs-mermaid-tab ${tab === 'import' ? 'active' : ''}`}
          onclick={() => {
            tab = 'import';
            feedback = null;
          }}
        >
          Import
        </button>
      </div>
      {#if tab === 'export'}<div class="vjs-mermaid-body">
          <textarea class="vjs-mermaid-code" readOnly={true} value={exportedText} rows={16}></textarea>
          {#if feedback}<div class={`vjs-mermaid-feedback ${feedback.type}`}>{feedback.message}</div>{/if}
          <div class="vjs-mermaid-actions">
            <button type="button" class="vjs-mermaid-btn" onclick={handleCopy}>
              {#if copied}{'Copied!'}{:else}{'Copy Mermaid'}{/if}
            </button>
            <button type="button" class="vjs-mermaid-btn vjs-mermaid-btn-primary" onclick={handleDownload}>
              Download .mmd
            </button>
          </div>
        </div>{:else}<div class="vjs-mermaid-body">
          <textarea
            class="vjs-mermaid-code"
            value={importText}
            oninput={(e) => {
              importText = e.target.value;
              feedback = null;
            }}
            placeholder={'gantt\n    dateFormat YYYY-MM-DD\n    section Planning\n    Requirements :req, 2026-01-01, 5d\n    Design :des, after req, 4d'}
            rows={16}
          ></textarea>
          {#if feedback}<div class={`vjs-mermaid-feedback ${feedback.type}`}>{feedback.message}</div>{/if}
          <div class="vjs-mermaid-actions">
            <input
              bind:this={fileInputRef}
              type="file"
              accept=".mmd,.mermaid,.txt"
              style:display={'none'}
              onchange={handleFileLoad}
            />
            <button type="button" class="vjs-mermaid-btn" onclick={() => fileInputRef?.click()}>
              Load .mmd File
            </button>
            <button type="button" class="vjs-mermaid-btn vjs-mermaid-btn-primary" onclick={handleImport}>
              Import to Gantt
            </button>
          </div>
        </div>{/if}
    </div>
  </div>{/if}
