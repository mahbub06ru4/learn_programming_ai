import type { PyRun } from './core';

export type PyStatus = 'idle' | 'loading' | 'ready' | 'error';

let worker: Worker | null = null;
let status: PyStatus = 'idle';
let initError = '';
let readyPromise: Promise<void> | null = null;
let nextId = 1;
const listeners = new Set<() => void>();
const pending = new Map<number, (r: PyRun) => void>();

const emit = () => listeners.forEach((l) => l());
export const pyStatus = () => ({ status, error: initError });
export const subscribePy = (l: () => void) => (listeners.add(l), () => listeners.delete(l));

function spawn(): Promise<void> {
  worker?.terminate();
  worker = new Worker(new URL('./py.worker.ts', import.meta.url), { type: 'module' });
  status = 'loading';
  initError = '';
  emit();
  readyPromise = new Promise<void>((resolve, reject) => {
    worker!.onmessage = (ev) => {
      const m = ev.data;
      if (m.type === 'ready') {
        status = 'ready';
        emit();
        resolve();
      } else if (m.type === 'init-error') {
        status = 'error';
        initError = m.error;
        emit();
        reject(new Error(m.error));
      } else if (m.type === 'result') {
        pending.get(m.id)?.(m.res);
        pending.delete(m.id);
      }
    };
    worker!.onerror = (e) => {
      status = 'error';
      initError = e.message || 'worker failed';
      emit();
      reject(new Error(initError));
    };
    worker!.postMessage({ type: 'init', indexURL: new URL('pyodide/', document.baseURI).href });
  });
  readyPromise.catch(() => undefined);
  return readyPromise;
}

/** Starts loading the Python runtime (only when a student actually needs it). */
export function ensurePython(): Promise<void> {
  if ((status === 'ready' || status === 'loading') && readyPromise) return readyPromise;
  return spawn();
}

/**
 * Runs Python code with optional scripted input() values.
 * Times out after `timeoutMs` (default 8 s) by terminating the worker — the next run restarts it.
 */
export async function runPython(code: string, inputs: string[] = [], timeoutMs = 8000, echo = true): Promise<PyRun> {
  try {
    await ensurePython();
  } catch (e) {
    return { ok: false, stdout: '', error: 'RuntimeLoadError: ' + String((e as Error).message), errorType: 'RuntimeLoadError' };
  }
  const id = nextId++;
  return new Promise<PyRun>((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      worker?.terminate();
      worker = null;
      status = 'idle';
      readyPromise = null;
      emit();
      resolve({ ok: false, stdout: '', timedOut: true, error: 'TimeoutError: the program ran too long', errorType: 'TimeoutError' });
    }, timeoutMs);
    pending.set(id, (r) => {
      clearTimeout(timer);
      resolve(r);
    });
    worker!.postMessage({ type: 'run', id, code, inputs, echo });
  });
}

/** Stops whatever is running right now (Stop button). */
export function stopPython() {
  if (!worker) return;
  worker.terminate();
  worker = null;
  status = 'idle';
  readyPromise = null;
  for (const [id, cb] of pending) {
    cb({ ok: false, stdout: '', error: 'Stopped', errorType: 'Stopped' });
    pending.delete(id);
  }
  emit();
}
