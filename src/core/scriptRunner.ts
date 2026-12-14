export interface ScriptInputItem {
  id: string;
  name: string;
  ext: string;
  file: unknown;
  index: number;
}

export interface ScriptResultItem {
  id: string;
  name: string;
  error?: string;
}

const WORKER_SOURCE = `
self.onmessage = function(e) {
  const { code, items } = e.data;
  let fn;
  try {
    fn = new Function(
      'name', 'ext', 'file', 'index',
      'fetch', 'XMLHttpRequest', 'WebSocket', 'importScripts',
      '"use strict";\\n' + code + '\\n' +
      'if (typeof newName !== "undefined") return newName;\\n' +
      'if (typeof rename === "function") return rename(name, ext, file, index);\\n' +
      'return name;'
    );
  } catch (err) {
    self.postMessage({ compileError: err && err.message ? err.message : String(err) });
    return;
  }

  const results = items.map(function(item) {
    try {
      const out = fn(item.name, item.ext, item.file, item.index, undefined, undefined, undefined, undefined);
      return { id: item.id, name: typeof out === 'string' ? out : String(out ?? item.name) };
    } catch (err) {
      return { id: item.id, name: item.name, error: err && err.message ? err.message : String(err) };
    }
  });
  self.postMessage({ results });
};
`;

/**
 * Runs user-supplied renaming JS inside an isolated Web Worker with a timeout
 * so scripts cannot access window/electronAPI or freeze the UI.
 */
export function runUserScriptBatch(
  code: string,
  items: ScriptInputItem[],
  timeoutMs: number = 1500
): Promise<{ results: ScriptResultItem[]; compileError?: string }> {
  return new Promise((resolve) => {
    if (!code.trim() || items.length === 0) {
      resolve({ results: items.map(i => ({ id: i.id, name: i.name })) });
      return;
    }

    const blob = new Blob([WORKER_SOURCE], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    let settled = false;
    const finish = (payload: { results: ScriptResultItem[]; compileError?: string }) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(payload);
    };

    const timer = setTimeout(() => {
      finish({
        results: items.map(i => ({ id: i.id, name: i.name, error: 'Script timed out' })),
        compileError: `Script timed out after ${timeoutMs}ms`
      });
    }, timeoutMs);

    worker.onmessage = (e) => {
      const data = e.data || {};
      if (data.compileError) {
        finish({
          results: items.map(i => ({ id: i.id, name: i.name, error: data.compileError })),
          compileError: data.compileError
        });
      } else {
        finish({ results: data.results || [] });
      }
    };

    worker.onerror = (err) => {
      const msg = err.message || 'Worker execution error';
      finish({
        results: items.map(i => ({ id: i.id, name: i.name, error: msg })),
        compileError: msg
      });
    };

    worker.postMessage({ code, items });
  });
}
