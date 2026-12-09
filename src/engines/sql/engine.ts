import type { Database, SqlJsStatic } from 'sql.js';

/** Local SQL lab: sql.js (SQLite compiled to WebAssembly) runs entirely in the browser. */
export const DATASETS = {
  school: `
CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, class INTEGER, city TEXT, marks INTEGER);
INSERT INTO students VALUES
 (1,'Rafi',6,'Dhaka',78),(2,'Nusrat',7,'Chattogram',91),(3,'Tanvir',6,'Dhaka',64),(4,'Mim',8,'Sylhet',85),
 (5,'Sakib',7,'Khulna',55),(6,'Ayesha',8,'Dhaka',97),(7,'Imran',6,'Rajshahi',70),(8,'Tania',7,'Dhaka',88),
 (9,'Fahim',8,'Chattogram',42),(10,'Lamia',6,'Sylhet',93);`,
  shop: `
CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price INTEGER, stock INTEGER);
INSERT INTO products VALUES
 (1,'Notebook','Stationery',60,120),(2,'Pencil','Stationery',10,300),(3,'Rice 1kg','Grocery',70,80),
 (4,'Milk 1L','Grocery',90,40),(5,'Football','Sports',650,15),(6,'Bat','Sports',1200,6),
 (7,'Story Book','Books',250,30),(8,'Atlas','Books',400,12);`,
} as const;
export type DatasetId = keyof typeof DATASETS;

export interface SqlOut {
  ok: boolean;
  columns: string[];
  rows: (string | number | null)[][];
  error?: string;
}

let sqlPromise: Promise<SqlJsStatic> | null = null;
export function loadSqlEngine(locate?: (file: string) => string): Promise<SqlJsStatic> {
  sqlPromise ??= import('sql.js').then((m) => {
    const init = (m as unknown as { default: (c: { locateFile: (f: string) => string }) => Promise<SqlJsStatic> }).default;
    return init({ locateFile: locate ?? ((f) => new URL('sql/' + f, document.baseURI).href) });
  });
  sqlPromise.catch(() => (sqlPromise = null));
  return sqlPromise;
}

export function createDb(SQL: SqlJsStatic, dataset: DatasetId): Database {
  const db = new SQL.Database();
  db.run(DATASETS[dataset]);
  return db;
}

export function runSql(db: Database, sql: string): SqlOut {
  try {
    const res = db.exec(sql);
    if (!res.length) return { ok: true, columns: [], rows: [] };
    const last = res[res.length - 1];
    return { ok: true, columns: last.columns, rows: last.values as SqlOut['rows'] };
  } catch (e) {
    return { ok: false, columns: [], rows: [], error: String((e as Error).message ?? e) };
  }
}

export const sameResult = (a: SqlOut, b: SqlOut, ordered: boolean) => {
  if (!a.ok || !b.ok) return false;
  if (a.columns.length !== b.columns.length) return false;
  const fa = a.rows.map((r) => JSON.stringify(r));
  const fb = b.rows.map((r) => JSON.stringify(r));
  if (!ordered) {
    fa.sort();
    fb.sort();
  }
  return fa.length === fb.length && fa.every((v, i) => v === fb[i]);
};

/** Checks a student's SQL against the reference solution on a fresh database. */
export function checkSql(SQL: SqlJsStatic, dataset: DatasetId, student: string, solution: string, verify?: string, ordered = false) {
  const a = createDb(SQL, dataset);
  const b = createDb(SQL, dataset);
  try {
    const sa = runSql(a, student);
    const sb = runSql(b, solution);
    if (!sa.ok) return { pass: false, student: sa, expected: sb };
    if (verify) {
      const va = runSql(a, verify);
      const vb = runSql(b, verify);
      return { pass: sameResult(va, vb, true), student: va, expected: vb };
    }
    return { pass: sameResult(sa, sb, ordered), student: sa, expected: sb };
  } finally {
    a.close();
    b.close();
  }
}
