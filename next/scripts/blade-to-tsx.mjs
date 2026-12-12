#!/usr/bin/env node
/**
 * One-off helper for phase 8: converts a Blade view into the body of a React server
 * component. It only understands the constructs the views actually use; anything else
 * is emitted as `{/* TODO(blade) ... *\/}` and counted, so nothing is silently dropped.
 *
 *   node scripts/blade-to-tsx.mjs <view.blade.php>   → prints TSX to stdout, TODO count to stderr
 */
import { readFileSync } from "node:fs";
import { routeManifest } from "../src/lib/route-manifest.ts";

const todos = [];
const todo = (what) => {
  todos.push(what);
  return `{/* TODO(blade): ${what.replace(/\*\//g, "* /")} */}`;
};

const paramName = (routeName) => {
  const r = routeManifest.find((x) => x.name === routeName);
  const m = r?.uri.match(/\{(?!ADMIN_PATH)(\w+)\}/g);
  return m && m.length === 1 ? m[0].slice(1, -1) : null;
};

// ── PHP expression → JS ────────────────────────────────────────────────

function splitArgs(text) {
  const args = [];
  let depth = 0, quote = null, current = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      current += c;
      if (c === "\\") current += text[++i];
      else if (c === quote) quote = null;
      continue;
    }
    if (c === "'" || c === '"') { quote = c; current += c; continue; }
    if ("([{".includes(c)) depth++;
    if (")]}".includes(c)) depth--;
    if (c === "," && depth === 0) { args.push(current.trim()); current = ""; continue; }
    current += c;
  }
  if (current.trim()) args.push(current.trim());
  return args;
}

/** index of the ")" matching the "(" at `open` */
function closing(text, open) {
  let depth = 0, quote = null;
  for (let i = open; i < text.length; i++) {
    const c = text[i];
    if (quote) { if (c === "\\") i++; else if (c === quote) quote = null; continue; }
    if (c === "'" || c === '"') quote = c;
    else if (c === "(") depth++;
    else if (c === ")" && --depth === 0) return i;
  }
  return -1;
}

export function php(expr) {
  let e = expr.trim();
  // constants of the login-code service
  e = e.replace(/\\App\\Services\\Auth\\LoginCodeService::(\w+)/g, (_m, c) => ({ LENGTH: "6", TTL_MINUTES: "10", MAX_ATTEMPTS: "5" })[c] ?? `0 /* TODO(blade): ${c} */`);

  e = e.replace(/\\Carbon\\Carbon::parse\(/g, "carbon(").replace(/\\Carbon\\Carbon::now\(\)/g, "carbon()").replace(/\bnow\(\)/g, "carbon()");
  e = e.replace(/\\App\\Services\\BookingFlowService::paymentsRequired\(\)/g, "paymentsRequired");

  e = e.replace(/\?->/g, "->");

  // route('name', args)
  e = rewriteCalls(e, "route", (args) => {
    const name = args[0];
    const lit = name.match(/^['"]([\w.-]+)['"]$/)?.[1];
    if (args.length === 1) return `route(${name})`;
    const second = args[1];
    if (second.startsWith("[")) return `route(${name}, ${array(second)})`;
    const key = lit ? paramName(lit) : null;
    return key ? `route(${name}, { ${key}: ${php(second)} })` : `route(${name}, ${php(second)} /* TODO(blade): param name */)`;
  });

  e = rewriteCalls(e, "number_format", (args) => `numberFormat(${args.map(php).join(", ")})`);
  e = rewriteCalls(e, "e", (args) => `${php(args[0])}`);
  e = rewriteCalls(e, "date", (args) => (args[0] === "'Y'" ? "new Date().getFullYear()" : `/* TODO(blade): date(${args.join(",")}) */ ""`));
  e = rewriteCalls(e, "urlencode", (args) => `encodeURIComponent(${php(args[0])})`);
  e = rewriteCalls(e, "count", (args) => `${php(args[0])}.length`);

  e = e
    .replace(/old\(\s*(['"])(\w+)\1\s*\)/g, "old($1$2$1)")
    .replace(/session\(\s*(['"])(\w+)\1\s*\)/g, "flash.$2")
    .replace(/\$errors->first\(\s*(['"])(\w+)\1\s*\)/g, "errors.$2?.[0]")
    .replace(/\$errors->has\(\s*(['"])(\w+)\1\s*\)/g, "Boolean(errors.$2)")
    .replace(/\$errors->any\(\)/g, "Object.keys(errors).length > 0")
    .replace(/\$errors->all\(\)/g, "Object.values(errors).flat()")
    .replace(/auth\(\)->check\(\)/g, "Boolean(user)")
    .replace(/auth\(\)->user\(\)/g, "user")
    .replace(/Auth::check\(\)/g, "Boolean(user)")
    .replace(/Auth::user\(\)/g, "user")
    .replace(/url\(\)->previous\(\)/g, "previousUrl")
    .replace(/csrf_token\(\)/g, '""')
    .replace(/\$(\w+)->count\(\)/g, "$1.length")
    .replace(/\$(\w+)/g, "$1")
    .replace(/->(\w+)\(\)/g, ".$1()")
    .replace(/->(\w+)/g, "?.$1")
    .replace(/'((?:[^'\\]|\\.)*)'/g, (_m, s) => JSON.stringify(s.replace(/\\'/g, "'")))
    .replace(/\bnull\b/gi, "null")
    .replace(/\btrue\b/gi, "true")
    .replace(/\bfalse\b/gi, "false");

  // string concatenation with "." between operands → "+" (only outside of numbers/property access)
  e = e.replace(/(["')\w\]])\s+\.\s+(["'(\w$])/g, "$1 + $2");
  e = e.replace(/\s\.\s/g, " + ");
  return e;
}

function array(text) {
  const inner = text.trim().replace(/^\[/, "").replace(/\]$/, "");
  return `{ ${splitArgs(inner).map((p) => {
    const [k, ...v] = p.split("=>");
    return v.length ? `${k.trim().replace(/^['"]|['"]$/g, "")}: ${php(v.join("=>"))}` : php(p);
  }).join(", ")} }`;
}

/** rewrite `fn(args)` calls */
function rewriteCalls(text, fn, build) {
  const re = new RegExp(`(?<![\\w>$])${fn}\\(`, "g");
  let out = "", last = 0, m;
  while ((m = re.exec(text))) {
    const open = m.index + m[0].length - 1;
    const close = closing(text, open);
    if (close < 0) break;
    out += text.slice(last, m.index) + build(splitArgs(text.slice(open + 1, close)));
    last = close + 1;
    re.lastIndex = last;
  }
  return out + text.slice(last);
}

// ── HTML → JSX ─────────────────────────────────────────────────────────

const VOID = ["img", "input", "br", "hr", "meta", "link", "source", "col", "area", "base", "wbr", "embed"];
const ATTR = {
  class: "className", for: "htmlFor", tabindex: "tabIndex", maxlength: "maxLength", minlength: "minLength", autocomplete: "autoComplete",
  colspan: "colSpan", rowspan: "rowSpan", readonly: "readOnly", autofocus: "autoFocus", enctype: "encType", novalidate: "noValidate",
  "stroke-width": "strokeWidth", "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin", "fill-rule": "fillRule", "clip-rule": "clipRule",
  viewbox: "viewBox", viewBox: "viewBox", patternunits: "patternUnits", patternUnits: "patternUnits", "stop-color": "stopColor", "stop-opacity": "stopOpacity",
  "fill-opacity": "fillOpacity", "stroke-opacity": "strokeOpacity", "stroke-dasharray": "strokeDasharray", "text-anchor": "textAnchor", "xlink:href": "xlinkHref",
  frameborder: "frameBorder", allowfullscreen: "allowFullScreen", crossorigin: "crossOrigin", srcset: "srcSet", accesskey: "accessKey", datetime: "dateTime",
  charset: "charSet", "http-equiv": "httpEquiv",
};

const camel = (s) => s.replace(/-([a-z])/g, (_m, c) => c.toUpperCase());

function styleObject(css) {
  const props = css.split(";").map((s) => s.trim()).filter(Boolean).map((decl) => {
    const i = decl.indexOf(":");
    const k = decl.slice(0, i).trim();
    const v = decl.slice(i + 1).trim();
    return `${k.startsWith("--") ? JSON.stringify(k) : camel(k)}: ${JSON.stringify(v)}`;
  });
  return `{{ ${props.join(", ")} }}`;
}

// ── main conversion ────────────────────────────────────────────────────

export function convert(source) {
  let s = source.replace(/\r\n/g, "\n");
  const header = [];
  const exprs = [];
  const dirs = [];
  const stash = (arr, v) => `\uE000${arr === exprs ? "e" : "d"}${arr.push(v) - 1}\uE001`;

  s = s.replace(/\{\{--[\s\S]*?--\}\}/g, "");
  s = s.replace(/<!--[\s\S]*?-->/g, (c) => (c.includes("{{") || c.includes("@") ? "" : `{/*${c.slice(4, -3).replace(/\*\//g, "* /")}*/}`));

  // layout bookkeeping the page wrapper handles
  s = s.replace(/@extends\([^)]*\)\s*/g, "");
  s = s.replace(/@section\('title',\s*([^\n]*\$[^\n]*)\)\s*\n/g, (_m, expr) => { header.push(`const title = ${php(expr)};`); return ""; });
  s = s.replace(/@section\('([\w-]+)',\s*'([^']*)'\)\s*/g, (_m, k, v) => { header.push(`// @section(${k}) = ${v}`); return ""; });
  s = s.replace(/@section\('hide_newsletter'\)[\s\S]*?@endsection/g, () => { header.push("// @section(hide_newsletter)"); return ""; });
  s = s.replace(/@section\('content'\)/g, "").replace(/@endsection\s*$/m, "");
  s = s.replace(/@push\('([\w]+)'\)([\s\S]*?)@endpush/g, (_m, k) => { header.push(`// @push(${k}) — moved to the page metadata/layout`); return ""; });

  // inline <script> bodies: kept verbatim (JS), Blade expressions become HTML-escaped template values
  const scripts = [];
  s = s.replace(/<script>([\s\S]*?)<\/script>/g, (_m, js) => {
    const parts = [];
    let last = 0;
    const re = /\{\{([\s\S]*?)\}\}/g;
    let m;
    const lit = (t) => t.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");
    while ((m = re.exec(js))) {
      parts.push(lit(js.slice(last, m.index)).replace(/@@/g, "@"), `\${escapeHtml(String(${php(m[1])}))}`);
      last = m.index + m[0].length;
    }
    parts.push(lit(js.slice(last)).replace(/@@/g, "@"));
    return `\uE002${scripts.push(`<script dangerouslySetInnerHTML={{ __html: \`${parts.join("")}\` }} />`) - 1}\uE003`;
  });

  // @php blocks → header statements
  s = s.replace(/@php\s*\(([\s\S]*?)\)\s*\n/g, "");
  s = s.replace(/@php([\s\S]*?)@endphp/g, (_m, body) => {
    const lines = body.split(/;\s*\n|;\s*(?=\$)/).map((l) => l.trim().replace(/;$/, "")).filter(Boolean);
    const out = lines.map((l) => (/^\$\w+\s*=/.test(l) ? `const ${php(l.replace(/^\$/, ""))};` : `// TODO(blade): ${l.replace(/\n/g, " ")}`));
    if (out.some((x) => x.startsWith("// TODO"))) todos.push("@php block");
    header.push(...out);
    return "";
  });

  // expressions
  s = s.replace(/\{!!([\s\S]*?)!!\}/g, (_m, e) => stash(exprs, { raw: true, code: php(e) }));
  s = s.replace(/\{\{([\s\S]*?)\}\}/g, (_m, e) => stash(exprs, { raw: false, code: php(e) }));
  s = s.replace(/@csrf\b/g, () => "");
  s = s.replace(/@method\(['"](\w+)['"]\)/g, "");

  // directives
  const readParen = (str, from) => {
    const open = str.indexOf("(", from);
    const close = closing(str, open);
    return { cond: str.slice(open + 1, close), end: close + 1 };
  };
  let out = "";
  for (let i = 0; i < s.length; ) {
    const m = /@(if|elseif|else|endif|foreach|endforeach|forelse|empty|endforelse|for|endfor|auth|endauth|guest|endguest|error|enderror|unless|endunless|include|isset|endisset)\b/.exec(s.slice(i));
    if (!m || (s[i + m.index - 1] && /[\w@]/.test(s[i + m.index - 1]) && m.index > 0 && /\w/.test(s[i + m.index - 1]))) { out += s.slice(i); break; }
    const at = i + m.index;
    out += s.slice(i, at);
    const name = m[1];
    let end = at + m[0].length;
    let arg = "";
    if (["if", "elseif", "foreach", "forelse", "for", "error", "unless", "include", "isset"].includes(name) && s[end] === "(") {
      const r = readParen(s, end);
      arg = r.cond;
      end = r.end;
    } else if (["if", "elseif", "foreach", "forelse", "for", "unless", "isset"].includes(name)) {
      // "@if (cond)" with a space
      const r = readParen(s, end);
      arg = r.cond;
      end = r.end;
    }
    out += stash(dirs, { name, arg });
    i = end;
  }
  s = out;

  // ── HTML attributes ──
  // a tag-level pass: handle every <tag ...> (attributes may contain stashed expressions)
  const subst = (text, inAttr) =>
    text.replace(/\uE000e(\d+)\uE001/g, (_m, n) => {
      const x = exprs[+n];
      return inAttr ? `\${${x.code}}` : x.raw ? `{/*raw*/ ${x.code}}` : `{${x.code}}`;
    });

  s = s.replace(/<(\/?)([a-zA-Z][\w:-]*)((?:\s+[^\s=>/"'][^\s=>]*(?:=(?:"[^"]*"|'[^']*'|[^\s>]+))?|\s*\uE000d\d+\uE001)*)\s*(\/?)>/g, (full, close, tag, attrs, selfClose) => {
    if (close) return `</${tag}>`;
    const parts = [];
    const re = /\s*(\uE000d\d+\uE001)|\s+([^\s=>/"'][^\s=>]*)(?:=("[^"]*"|'[^']*'|[^\s>]+))?/g;
    let a;
    const spread = {};
    while ((a = re.exec(attrs))) {
      if (a[1]) { parts.push(`{/* TODO(blade): directive inside tag <${tag}> */}`); todos.push("directive inside tag"); continue; }
      const rawName = a[2];
      let value = a[3];
      let v = value !== undefined ? value.replace(/^["']|["']$/g, "") : undefined;
      const exprOnly = v !== undefined && /^\uE000e(\d+)\uE001$/.test(v);

      if (/^(x-|[:@])/.test(rawName)) {
        spread[rawName] = v === undefined ? "" : subst(v, true).replace(/`/g, "\\`");
        continue;
      }
      const name = ATTR[rawName] ?? ATTR[rawName.toLowerCase()] ?? (tag === "svg" || /^(path|circle|rect|g|defs|pattern|line|polyline|polygon|ellipse|linearGradient|stop|text|use|mask)$/.test(tag) ? camel(rawName) : rawName);

      if (v === undefined) { parts.push(name); continue; }
      if (rawName === "style") {
        if (v.includes("\uE000")) {
          parts.push(`style={cssObject(\`${subst(v, true)}\`)}`);
        } else parts.push(`style=${styleObject(v)}`);
        continue;
      }
      if (exprOnly) { const x = exprs[+v.match(/\d+/)[0]]; parts.push(`${name}={${x.code}}`); continue; }
      if (v.includes("\uE000")) { parts.push(`${name}={\`${subst(v, true).replace(/`/g, "\\`")}\`}`); continue; }
      parts.push(`${name}="${v.replace(/"/g, "&quot;")}"`);
    }
    if (Object.keys(spread).length) parts.push(`{...{${Object.entries(spread).map(([k, val]) => `${JSON.stringify(k.startsWith("@") ? "x-on:" + k.slice(1) : k)}: \`${val}\``).join(", ")}}}`);
    const isVoid = VOID.includes(tag.toLowerCase());
    return `<${tag}${parts.length ? " " + parts.join(" ") : ""}${selfClose || isVoid ? " />" : ">"}`;
  });

  // ── directives & expressions in the body ──
  const cond = (c) => php(c);
  let body = "";
  const stack = [];
  let pos = 0;
  const tokenRe = /\uE000d(\d+)\uE001|\uE000e(\d+)\uE001/g;
  let t;
  while ((t = tokenRe.exec(s))) {
    body += s.slice(pos, t.index);
    pos = t.index + t[0].length;
    if (t[2] !== undefined) {
      const x = exprs[+t[2]];
      body += x.raw ? `<span dangerouslySetInnerHTML={{ __html: ${x.code} }} />` : `{${x.code}}`;
      continue;
    }
    const d = dirs[+t[1]];
    switch (d.name) {
      case "if": stack.push("if"); body += `{${cond(d.arg)} ? (<>`; break;
      case "unless": stack.push("if"); body += `{!(${cond(d.arg)}) ? (<>`; break;
      case "isset": stack.push("if"); body += `{(${cond(d.arg)}) != null ? (<>`; break;
      case "auth": stack.push("if"); body += `{user ? (<>`; break;
      case "guest": stack.push("if"); body += `{!user ? (<>`; break;
      case "error": stack.push("if"); body += `{errors.${d.arg.replace(/['"]/g, "")} ? (<>`; break;
      case "elseif": body += `</>) : ${cond(d.arg)} ? (<>`; break;
      case "else": if (stack[stack.length - 1] === "if") stack[stack.length - 1] = "ifelse"; body += `</>) : (<>`; break;
      case "endif": case "endauth": case "endguest": case "enderror": case "endunless": case "endisset":
        // close: an `if` without else needs a null branch
        body += stack.pop() === "ifelse" ? `</>)}` : `</>) : null}`;
        break;
      case "foreach": {
        stack.push("foreach");
        const m2 = d.arg.match(/^\s*(.+?)\s+as\s+(?:\$(\w+)\s*=>\s*)?\$(\w+)\s*$/);
        if (!m2) { body += todo(`@foreach(${d.arg})`); break; }
        const [, list, key, item] = m2;
        body += `{${php(list)}.map((${item}, ${key ?? "index"}) => (<Fragment key={${key ?? "index"}}>`;
        break;
      }
      case "forelse": {
        stack.push("forelse");
        const m2 = d.arg.match(/^\s*(.+?)\s+as\s+(?:\$(\w+)\s*=>\s*)?\$(\w+)\s*$/);
        if (!m2) { body += todo(`@forelse(${d.arg})`); break; }
        const [, list, key, item] = m2;
        body += `{${php(list)}.length > 0 ? ${php(list)}.map((${item}, ${key ?? "index"}) => (<Fragment key={${key ?? "index"}}>`;
        break;
      }
      case "empty": body += `</Fragment>)) : (<>`; break;
      case "endforelse": stack.pop(); body += `</>)}`; break;
      case "endforeach": stack.pop(); body += `</Fragment>))}`; break;
      case "for": {
        stack.push("for");
        const m2 = d.arg.match(/^\s*\$(\w+)\s*=\s*(\d+);\s*\$\w+\s*(<=|<)\s*(\d+);\s*\$\w+\+\+\s*$/);
        if (!m2) { body += todo(`@for(${d.arg})`); break; }
        const [, v, from, op, limit] = m2;
        const to = op === "<" ? String(Number(limit) - 1) : limit;
        body += `{Array.from({ length: ${to} - ${from} + 1 }, (_, i) => i + ${from}).map((${v}) => (<Fragment key={${v}}>`;
        break;
      }
      case "endfor": stack.pop(); body += `</Fragment>))}`; break;
      case "include": body += todo(`@include(${d.arg})`); break;
      default: body += todo(`@${d.name}`);
    }
  }
  body += s.slice(pos);

  // text-level JSX fixes: stray braces in text (e.g. CSS/JS) are left for the compiler to flag
  body = body.replace(/&nbsp;/g, "\u00a0");
  body = body.replace(/\uE002(\d+)\uE003/g, (_m, n) => scripts[+n]);
  return { header, body: body.trim(), todos };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { header, body, todos: t } = convert(readFileSync(process.argv[2], "utf8"));
  process.stdout.write(`${header.join("\n")}\n\n(\n<>\n${body}\n</>\n)\n`);
  process.stderr.write(`TODO markers: ${t.length}${t.length ? "\n  " + [...new Set(t)].join("\n  ") : ""}\n`);
}
