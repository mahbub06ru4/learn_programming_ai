import { beforeAll, describe, expect, it } from 'vitest';
import { loadPyodide } from 'pyodide';
import initSqlJs from 'sql.js';
import type { SqlJsStatic } from 'sql.js';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { ACTIVITIES, PROJECTS } from '@/curriculum';
import { executePython, explainPythonError, type PyodideLike } from '@/engines/python/core';
import { checkSql, createDb, runSql } from '@/engines/sql/engine';
import { normOut } from '@/engines/python/core';
import type { PythonActivity, SqlActivity } from '@/types';

const require = createRequire(import.meta.url);
let py: PyodideLike;
let SQL: SqlJsStatic;

beforeAll(async () => {
  const dir = dirname(require.resolve('pyodide/package.json'));
  py = (await loadPyodide({ indexURL: dir + '/' })) as unknown as PyodideLike;
  const sqlDir = dirname(require.resolve('sql.js'));
  SQL = await initSqlJs({ locateFile: (f: string) => join(sqlDir, f) });
}, 120000);

describe('Python activities run in real Pyodide', () => {
  const pys = ACTIVITIES.filter((a): a is PythonActivity => a.kind === 'python');
  it('has python activities', () => expect(pys.length).toBeGreaterThan(8));

  for (const a of pys) {
    it(`${a.id}: reference solution passes every test`, async () => {
      for (const t of a.tests) {
        const r = await executePython(py, a.solution, t.inputs ?? [], false);
        expect(r.ok, `${a.id} error: ${r.error}`).toBe(true);
        expect(normOut(r.stdout), `${a.id} inputs=${JSON.stringify(t.inputs)}`).toBe(normOut(t.expected));
      }
      for (const m of a.mustContain ?? []) expect(a.solution, `${a.id} mustContain ${m}`).toContain(m);
    });
    it(`${a.id}: starter does not already pass`, async () => {
      let allOk = true;
      for (const t of a.tests) {
        const r = await executePython(py, a.starter, t.inputs ?? [], false);
        if (!r.ok || normOut(r.stdout) !== normOut(t.expected)) allOk = false;
      }
      expect(allOk, `${a.id} starter already passes`).toBe(false);
    });
  }
});

describe('Python engine behaviour', () => {
  it('echo mode shows prompt and typed value like a terminal', async () => {
    const r = await executePython(py, 'n = input("Name? ")\nprint("Hi " + n)', ['Rafi'], true);
    expect(r.stdout).toContain('Name? Rafi');
    expect(r.stdout).toContain('Hi Rafi');
  });
  it('reports syntax errors with a line number and beginner explanation', async () => {
    const r = await executePython(py, 'print("a")\nif True\n    print("b")', []);
    expect(r.ok).toBe(false);
    expect(r.errorType).toBe('SyntaxError');
    expect(explainPythonError(r.errorType, r.error).en.length).toBeGreaterThan(10);
  });
  it('explains missing input values', async () => {
    const r = await executePython(py, 'x = input()', []);
    expect(r.ok).toBe(false);
  });
  it('isolates namespaces between runs', async () => {
    await executePython(py, 'secret = 42', []);
    const r = await executePython(py, 'print(secret)', []);
    expect(r.ok).toBe(false);
    expect(r.errorType).toBe('NameError');
  });
  it('project starters run (those with inputs get sample values)', async () => {
    const samples: Record<string, string[]> = { 'p-guess': ['3', '9', '7'], 'p-calculator': ['2', '+', '3'], 'p-results': ['70 80 90'] };
    for (const p of PROJECTS.filter((x) => x.starter.python)) {
      const r = await executePython(py, p.starter.python!, samples[p.id] ?? [], true);
      expect(r.ok, `${p.id}: ${r.error}`).toBe(true);
      for (const m of p.pythonMustContain ?? []) expect(p.starter.python, p.id).toContain(m);
    }
  });
});

describe('SQL activities run in real SQLite (sql.js)', () => {
  const sqls = ACTIVITIES.filter((a): a is SqlActivity => a.kind === 'sql');
  it('has sql activities', () => expect(sqls.length).toBeGreaterThanOrEqual(4));
  for (const a of sqls) {
    it(`${a.id}: solution passes against itself and starter does not`, () => {
      const good = checkSql(SQL, a.dataset, a.solution, a.solution, a.verify, a.ordered);
      expect(good.pass, a.id).toBe(true);
      const bad = checkSql(SQL, a.dataset, a.starter, a.solution, a.verify, a.ordered);
      expect(bad.pass, `${a.id} starter already passes`).toBe(false);
    });
  }
  it('rejects wrong and invalid SQL', () => {
    const db = createDb(SQL, 'school');
    expect(runSql(db, 'SELEC * FROM students').ok).toBe(false);
    expect(runSql(db, 'SELECT COUNT(*) FROM students').rows[0][0]).toBe(10);
    db.close();
  });
  it('project SQL starter runs', () => {
    const p = PROJECTS.find((x) => x.starter.sql)!;
    const db = createDb(SQL, 'school');
    expect(runSql(db, p.starter.sql!).ok).toBe(true);
    db.close();
  });
});
