import { useEffect, useRef } from 'react';
import { EditorView, basicSetup } from 'codemirror';
import { EditorState } from '@codemirror/state';
import { keymap } from '@codemirror/view';
import { python } from '@codemirror/lang-python';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { javascript } from '@codemirror/lang-javascript';
import { sql } from '@codemirror/lang-sql';

export type CodeLang = 'python' | 'html' | 'css' | 'js' | 'sql' | 'text';
const ext = (l: CodeLang) => (l === 'python' ? [python()] : l === 'html' ? [html()] : l === 'css' ? [css()] : l === 'js' ? [javascript()] : l === 'sql' ? [sql()] : []);

/** Thin CodeMirror 6 wrapper (controlled-ish). Tab inserts spaces; Escape then Tab leaves the editor for keyboard users. */
export function CodeEditor({ value, onChange, lang, readOnly = false, minHeight = 160, label }: { value: string; onChange?: (v: string) => void; lang: CodeLang; readOnly?: boolean; minHeight?: number; label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const cb = useRef(onChange);
  cb.current = onChange;

  useEffect(() => {
    if (!host.current) return;
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          basicSetup,
          ...ext(lang),
          EditorState.readOnly.of(readOnly),
          EditorView.editable.of(!readOnly),
          EditorView.lineWrapping,
          EditorView.contentAttributes.of({ 'aria-label': label }),
          EditorView.theme({ '&': { minHeight: `${minHeight}px` }, '.cm-scroller': { minHeight: `${minHeight}px` } }),
          keymap.of([{ key: 'Tab', run: (vw) => (vw.dispatch(vw.state.replaceSelection('    ')), true) }]),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) cb.current?.(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.current = v;
    return () => v.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, readOnly, minHeight, label]);

  // external value changes (reset / show solution)
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);

  return <div ref={host} />;
}
