import type { L } from '@/types';

/** Minimal slice of the Pyodide API we rely on (keeps this file testable in Node and in the browser worker). */
export interface PyodideLike {
  runPythonAsync(code: string, options?: { globals?: unknown }): Promise<unknown>;
  setStdout(o: { batched: (s: string) => void }): void;
  setStderr(o: { batched: (s: string) => void }): void;
  globals: { get(name: string): any; set(name: string, v: unknown): void };
}

export interface PyRun {
  ok: boolean;
  stdout: string;
  /** raw error text (last traceback line) */
  error?: string;
  errorType?: string;
  errorLine?: number;
  timedOut?: boolean;
}

const PRELUDE = `
import builtins, sys
def __sd_make_input(values, echo):
    q = list(values)
    def _input(prompt=''):
        if echo:
            print(prompt, end='')
        if not q:
            raise EOFError('input() was called but there are no more input values. Add values in the "Inputs" box (one per line).')
        v = str(q.pop(0))
        if echo:
            print(v)
        return v
    return _input
builtins.input = __sd_make_input(__sd_inputs.to_py() if hasattr(__sd_inputs, 'to_py') else __sd_inputs, __sd_echo)
`;

/** Runs student code in a fresh namespace and returns everything printed. */
/** echo=true shows prompts and typed values like a terminal; echo=false (used for automatic checks) prints only what the program prints. */
export async function executePython(py: PyodideLike, code: string, inputs: string[] = [], echo = true): Promise<PyRun> {
  let out = '';
  py.setStdout({ batched: (s) => (out += s + '\n') });
  py.setStderr({ batched: (s) => (out += s + '\n') });
  try {
    const ns = py.globals.get('dict')();
    ns.set('__sd_inputs', inputs);
    ns.set('__sd_echo', echo);
    await py.runPythonAsync(PRELUDE + '\n' + code, { globals: ns });
    ns.destroy?.();
    return { ok: true, stdout: out };
  } catch (e) {
    const msg = String((e as Error)?.message ?? e);
    const lines = msg.trim().split('\n');
    const last = lines[lines.length - 1] ?? msg;
    const type = /^([A-Za-z]+(?:Error|Exception|Interrupt)):/.exec(last)?.[1] ?? (/^([A-Za-z]+Error)$/.exec(last)?.[1]);
    // line numbers inside the student's code: prelude adds a fixed offset
    const offset = PRELUDE.split('\n').length;
    const m = [...msg.matchAll(/File "<exec>", line (\d+)/g)].pop();
    const errorLine = m ? Math.max(1, Number(m[1]) - offset) : undefined;
    return { ok: false, stdout: out, error: last, errorType: type, errorLine };
  }
}

/** Friendly, bilingual explanation of the most common beginner Python errors. */
export function explainPythonError(type: string | undefined, text: string | undefined): L {
  const t = text ?? '';
  switch (type) {
    case 'SyntaxError':
      return { bn: 'Syntax ভুল: কোডের লেখায় কিছু ভুল আছে — হয়তো ) বা " বন্ধ করা হয়নি, অথবা : (colon) বাদ পড়েছে।', en: 'Syntax error: something is written the wrong way — maybe a ) or a quote is not closed, or a colon “:” is missing.' };
    case 'IndentationError':
      return { bn: 'Indentation ভুল: if, for, while বা def-এর পরের লাইনগুলো ডানদিকে (৪টি space) সরিয়ে লিখতে হয়।', en: 'Indentation error: lines after if, for, while or def must be moved to the right (4 spaces).' };
    case 'NameError':
      return { bn: `Python এমন একটি নাম খুঁজে পায়নি (${/'([^']+)'/.exec(t)?.[1] ?? 'নাম'}) — বানান ঠিক আছে কি? আগে variable-এ মান রাখা হয়েছে কি?`, en: `Python cannot find that name (${/'([^']+)'/.exec(t)?.[1] ?? 'name'}). Is it spelled correctly, and did you create the variable first?` };
    case 'TypeError':
      return { bn: 'Type ভুল: দুটি ভিন্ন ধরনের ডেটা একসাথে ব্যবহার করা হয়েছে — যেমন লেখা (text) আর সংখ্যা। int() বা str() দিয়ে বদলে নাও।', en: 'Type error: two different kinds of data were mixed — like text and a number. Convert with int() or str().' };
    case 'ValueError':
      return { bn: 'Value ভুল: মানটি ঠিক ধরনের নয় — যেমন সংখ্যা চাওয়া হয়েছে কিন্তু লেখা দেওয়া হয়েছে।', en: 'Value error: the value is not the right kind — for example text was given where a number was needed.' };
    case 'ZeroDivisionError':
      return { bn: 'কোনো সংখ্যাকে ০ দিয়ে ভাগ করা যায় না।', en: 'You cannot divide a number by zero.' };
    case 'IndexError':
      return { bn: 'List-এর যে অবস্থান (index) চাওয়া হয়েছে তা নেই। মনে রেখো, গণনা ০ থেকে শুরু হয়।', en: 'That position (index) is not in the list. Remember: counting starts at 0.' };
    case 'KeyError':
      return { bn: 'Dictionary-তে এই key পাওয়া যায়নি।', en: 'That key was not found in the dictionary.' };
    case 'EOFError':
      return { bn: 'প্রোগ্রাম input() চেয়েছিল, কিন্তু "Inputs" বক্সে আর কোনো মান নেই। প্রতি লাইনে একটি মান লেখো।', en: 'The program asked for input() but the “Inputs” box has no more values. Write one value per line.' };
    case 'AttributeError':
      return { bn: 'এই জিনিসের এমন কোনো method বা property নেই — বানান দেখো।', en: 'That thing has no such method or property — check the spelling.' };
    case 'RecursionError':
      return { bn: 'Function নিজেকে বারবার ডাকছে এবং থামছে না — থামার শর্ত (base case) লাগবে।', en: 'The function keeps calling itself and never stops — it needs a stopping condition (base case).' };
    default:
      return { bn: 'কিছু একটা ভুল হয়েছে। Error বার্তার শেষ লাইনটি মন দিয়ে পড়ো — সেখানেই সূত্র থাকে।', en: 'Something went wrong. Read the last line of the error message carefully — it holds the clue.' };
  }
}

/** Normalises output for comparison (trailing spaces / blank end lines don't matter). */
export const normOut = (s: string) => s.replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').trim();
