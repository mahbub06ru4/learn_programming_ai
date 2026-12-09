import type { WebCheck } from '@/types';

/**
 * Builds the document shown in the preview iframe.
 * The iframe is rendered with sandbox="allow-scripts" (no allow-same-origin), so student JavaScript can never reach
 * the app, its storage or cookies. A strict CSP also blocks every network request from the preview.
 */
export const PREVIEW_CSP =
  "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:";

export function buildSrcDoc(html: string, css: string, js: string): string {
  const csp = `<meta http-equiv="Content-Security-Policy" content="${PREVIEW_CSP}">`;
  const meta = `${csp}<meta name="viewport" content="width=device-width, initial-scale=1">`;
  const style = css.trim() ? `<style>\n${css}\n</style>` : '';
  const script = js.trim() ? `<script>\ntry {\n${js}\n} catch (e) { document.body.insertAdjacentHTML('beforeend', '<pre style="color:#b91c1c;font:14px monospace;white-space:pre-wrap">JavaScript error: ' + String(e).replace(/</g,'&lt;') + '</pre>'); }\n</script>` : '';
  if (/<\s*(!doctype|html)/i.test(html)) {
    let doc = html;
    doc = /<head[^>]*>/i.test(doc) ? doc.replace(/<head[^>]*>/i, (m) => m + meta + style) : doc.replace(/<html[^>]*>/i, (m) => m + '<head>' + meta + style + '</head>');
    doc = /<\/body>/i.test(doc) ? doc.replace(/<\/body>/i, script + '</body>') : doc + script;
    return doc;
  }
  return `<!doctype html><html><head><meta charset="utf-8">${meta}${style}</head><body>${html}${script}</body></html>`;
}

export interface CheckResult {
  check: WebCheck;
  pass: boolean;
}

const stripTags = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

export function runWebChecks(checks: WebCheck[], code: { html: string; css: string; js: string }): CheckResult[] {
  return checks.map((check) => {
    let pass = false;
    try {
      const re = new RegExp(check.pattern, 'i');
      switch (check.type) {
        case 'html-has': pass = re.test(code.html); break;
        case 'css-has': pass = re.test(code.css) || re.test(code.html.match(/<style[\s\S]*?<\/style>/gi)?.join('\n') ?? ''); break;
        case 'js-has': pass = re.test(code.js) || re.test(code.html.match(/<script[\s\S]*?<\/script>/gi)?.join('\n') ?? ''); break;
        case 'text-in-tag': {
          const tag = check.tag ?? 'h1';
          const all = [...code.html.matchAll(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`, 'gi'))];
          pass = all.some((m) => re.test(stripTags(m[1])));
          break;
        }
        case 'css-prop': {
          const css = code.css + '\n' + (code.html.match(/<style[\s\S]*?<\/style>/gi)?.join('\n') ?? '');
          const prop = check.prop ?? 'color';
          const decl = [...css.matchAll(new RegExp(`(?:^|[;{\\s])(?:${prop})\\s*:\\s*(?<v>[^;}]+)`, 'gi'))];
          pass = decl.some((m) => re.test((m.groups?.v ?? '').trim()));
          break;
        }
      }
    } catch {
      pass = false;
    }
    return { check, pass };
  });
}

export const allPass = (r: CheckResult[]) => r.length > 0 && r.every((x) => x.pass);

export const DEFAULT_WEB = {
  html: '<h1>Hello, SkillDev!</h1>\n<p>এটি আমার প্রথম ওয়েবসাইট।</p>\n<button id="btn">Click me</button>',
  css: 'body {\n  font-family: sans-serif;\n  background: #eef2ff;\n  text-align: center;\n  padding: 24px;\n}\nh1 { color: #4338ca; }\nbutton { padding: 10px 18px; border-radius: 10px; border: 0; background: #f97316; color: white; font-size: 16px; }',
  js: "document.getElementById('btn').addEventListener('click', () => {\n  document.querySelector('p').textContent = 'You clicked the button! 🎉';\n});",
};
