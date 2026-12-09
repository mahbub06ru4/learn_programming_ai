// Copies the self-hosted Python (Pyodide) runtime and the SQL engine (sql.js) wasm into /public
// so that student code never has to be sent to — or downloaded from — a third-party server.
import { cpSync, mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const py = resolve(root, 'node_modules/pyodide');
const out = resolve(root, 'public/pyodide');
mkdirSync(out, { recursive: true });
for (const f of ['pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) {
  if (!existsSync(resolve(py, f))) { console.error('missing pyodide file', f); process.exit(1); }
  cpSync(resolve(py, f), resolve(out, f));
}
mkdirSync(resolve(root, 'public/sql'), { recursive: true });
// the browser build of sql.js asks for sql-wasm-browser.wasm, the Node build for sql-wasm.wasm
for (const f of ['sql-wasm.wasm', 'sql-wasm-browser.wasm']) cpSync(resolve(root, 'node_modules/sql.js/dist', f), resolve(root, 'public/sql', f));
console.log('runtimes copied to public/');
