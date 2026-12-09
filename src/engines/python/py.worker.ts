/// <reference lib="webworker" />
import { loadPyodide } from 'pyodide';
import { executePython, type PyodideLike } from './core';

/** Runs Python in a background thread so a runaway loop can be stopped without freezing the page. */
let pyPromise: Promise<PyodideLike> | null = null;

self.onmessage = async (ev: MessageEvent) => {
  const m = ev.data as { type: 'init'; indexURL: string } | { type: 'run'; id: number; code: string; inputs: string[]; echo: boolean };
  if (m.type === 'init') {
    pyPromise ??= loadPyodide({ indexURL: m.indexURL }) as unknown as Promise<PyodideLike>;
    try {
      await pyPromise;
      (self as unknown as Worker).postMessage({ type: 'ready' });
    } catch (e) {
      pyPromise = null;
      (self as unknown as Worker).postMessage({ type: 'init-error', error: String((e as Error)?.message ?? e) });
    }
    return;
  }
  if (m.type === 'run') {
    try {
      const py = await pyPromise!;
      const res = await executePython(py, m.code, m.inputs, m.echo);
      (self as unknown as Worker).postMessage({ type: 'result', id: m.id, res });
    } catch (e) {
      (self as unknown as Worker).postMessage({ type: 'result', id: m.id, res: { ok: false, stdout: '', error: String((e as Error)?.message ?? e) } });
    }
  }
};
