/**
 * Extracts the route table (methods, URI, name, middleware) from Laravel route files by
 * reading the PHP source: groups (prefix / name / middleware, nested), Route::match,
 * Route::resource (+ only/except) and `require auth.php`. Used to generate the manifest
 * that Next.js serves, and by a test that fails if the two ever diverge.
 *
 * It understands exactly the constructs used in this project's route files; anything it
 * cannot read throws instead of being skipped silently.
 */

export const ADMIN_PLACEHOLDER = "{ADMIN_PATH}";

const RESOURCE_ACTIONS = [
  { action: "index", methods: ["GET"], uri: "", },
  { action: "create", methods: ["GET"], uri: "/create" },
  { action: "store", methods: ["POST"], uri: "" },
  { action: "show", methods: ["GET"], uri: "/{param}" },
  { action: "edit", methods: ["GET"], uri: "/{param}/edit" },
  { action: "update", methods: ["PUT", "PATCH"], uri: "/{param}" },
  { action: "destroy", methods: ["DELETE"], uri: "/{param}" },
];

/** Lower-case singular of the last URI segment: "book-chapters" → "book_chapter" (Laravel resource parameter). */
function resourceParam(resource) {
  const last = resource.split("/").pop().replaceAll("-", "_");
  return last.endsWith("ies") ? last.slice(0, -3) + "y" : last.endsWith("s") ? last.slice(0, -1) : last;
}

/** Blank out comments but keep strings and offsets, so scanning never trips over `//` inside a URL. */
function stripComments(src) {
  let out = "";
  for (let i = 0; i < src.length; ) {
    const c = src[i];
    if (c === "'" || c === '"') {
      let j = i + 1;
      while (j < src.length && src[j] !== c) j += src[j] === "\\" ? 2 : 1;
      out += src.slice(i, j + 1);
      i = j + 1;
    } else if (c === "/" && src[i + 1] === "/") {
      while (i < src.length && src[i] !== "\n") i++;
    } else if (c === "#" && src[i + 1] !== "[") {
      while (i < src.length && src[i] !== "\n") i++;
    } else if (c === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      i = end === -1 ? src.length : end + 2;
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

const strings = (text) => [...text.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1] ?? m[2]);

/** Index just past the end of the statement starting at `start`, or a group-open marker. */
function readStatement(src, start) {
  let depth = 0;
  for (let i = start; i < src.length; ) {
    const c = src[i];
    if (c === "'" || c === '"') {
      let j = i + 1;
      while (j < src.length && src[j] !== c) j += src[j] === "\\" ? 2 : 1;
      i = j + 1;
      continue;
    }
    if (c === "{" && depth > 0) {
      // A `->group(function (...) {` opens a nested block we must walk, not skip.
      const head = src.slice(start, i);
      if (/->group\(\s*(?:static\s+)?function\s*\([^)]*\)\s*(?:use\s*\([^)]*\)\s*)?$/.test(head)) {
        return { group: true, headEnd: i, header: head.replace(/->group\([\s\S]*$/, "") };
      }
    }
    if ("([{".includes(c)) depth++;
    else if (")]}".includes(c)) depth--;
    else if (c === ";" && depth === 0) return { group: false, end: i + 1, text: src.slice(start, i) };
    i++;
  }
  throw new Error(`Unterminated route statement near: ${src.slice(start, start + 80)}`);
}

function chain(text) {
  const calls = [];
  for (const m of text.matchAll(/(?:Route::|->)(\w+)\(/g)) {
    let depth = 1;
    let i = m.index + m[0].length;
    const from = i;
    for (; i < text.length && depth > 0; i++) {
      const c = text[i];
      if (c === "'" || c === '"') {
        i++;
        while (text[i] !== c) i += text[i] === "\\" ? 2 : 1;
      } else if (c === "(") depth++;
      else if (c === ")") depth--;
    }
    calls.push({ fn: m[1], args: text.slice(from, i - 1) });
  }
  return calls;
}

const joinUri = (...parts) => "/" + parts.map((p) => p.replace(/^\/+|\/+$/g, "")).filter(Boolean).join("/");

function uriArg(args) {
  if (/config\(\s*'app\.admin_path'\s*\)/.test(args)) return ADMIN_PLACEHOLDER;
  const [first] = strings(args);
  return first ?? "";
}

/**
 * @param {{ path: string, src: string }[]} files  route files, `auth.php` included via `require`
 */
export function extractRoutes(files, entry = "web.php") {
  const byName = new Map(files.map((f) => [f.path.split("/").pop(), f.src]));
  const routes = [];

  const walk = (rawSrc, ctx) => {
    const src = stripComments(rawSrc);
    parse(src, 0, ctx, false);
  };

  function parse(src, from, ctx, inBlock) {
    let i = from;
    while (i < src.length) {
      const rest = src.slice(i);

      if (inBlock && /^\s*\}/.test(rest)) return i + rest.indexOf("}") + 1;

      const requireAt = rest.search(/(?<![\w$>:])require\s+__DIR__\s*\.\s*'\/[\w.-]+'\s*;/);
      const routeAt = rest.search(/(?<![\w$>:])Route::/);
      if (requireAt !== -1 && (routeAt === -1 || requireAt < routeAt)) {
        const m = /^require\s+__DIR__\s*\.\s*'\/([\w.-]+)'\s*;/.exec(rest.slice(requireAt));
        const included = byName.get(m[1]);
        if (included === undefined) throw new Error(`Missing included route file ${m[1]}`);
        walk(included, ctx);
        i += requireAt + m[0].length;
        continue;
      }

      const start = routeAt;
      const closeAt = inBlock ? rest.search(/\}/) : -1;
      if (start === -1) {
        if (inBlock) throw new Error("Unclosed route group");
        return src.length;
      }
      if (inBlock && closeAt !== -1 && closeAt < start) {
        return i + closeAt + 1;
      }

      const statement = readStatement(src, i + start);

      if (statement.group) {
        const next = applyGroup(ctx, chain(statement.header));
        const bodyEnd = parse(src, statement.headEnd + 1, next, true);
        const tail = /^\s*\)\s*;/.exec(src.slice(bodyEnd));
        i = bodyEnd + (tail ? tail[0].length : 0);
      } else {
        addRoute(ctx, chain(statement.text));
        i = statement.end;
      }
    }
    return i;
  }

  function applyGroup(ctx, calls) {
    const next = { prefix: ctx.prefix, name: ctx.name, middleware: [...ctx.middleware] };
    for (const { fn, args } of calls) {
      if (fn === "prefix") next.prefix = joinUri(next.prefix, uriArg(args));
      else if (fn === "name") next.name += strings(args)[0] ?? "";
      else if (fn === "middleware") next.middleware.push(...strings(args));
    }
    return next;
  }

  function addRoute(ctx, calls) {
    const [head, ...rest] = calls;
    const names = rest.filter((c) => c.fn === "name").map((c) => strings(c.args)[0]);
    const middleware = [...ctx.middleware, ...rest.filter((c) => c.fn === "middleware").flatMap((c) => strings(c.args))];
    const only = rest.find((c) => c.fn === "only");
    const except = rest.find((c) => c.fn === "except");

    if (head.fn === "resource") {
      const resource = strings(head.args)[0];
      const param = resourceParam(resource);
      for (const spec of RESOURCE_ACTIONS) {
        if (only && !strings(only.args).includes(spec.action)) continue;
        if (except && strings(except.args).includes(spec.action)) continue;
        routes.push({
          methods: spec.methods,
          uri: joinUri(ctx.prefix, resource, spec.uri.replace("{param}", `{${param}}`)),
          name: `${ctx.name}${resource.replaceAll("/", ".")}.${spec.action}`,
          middleware,
        });
      }
      return;
    }

    if (head.fn === "match") {
      const [methods, ...others] = head.args.split("]");
      routes.push({
        methods: strings(methods).map((m) => m.toUpperCase()),
        uri: joinUri(ctx.prefix, uriArg(others.join("]"))),
        name: names.length ? ctx.name + names.at(-1) : null,
        middleware,
      });
      return;
    }

    if (["get", "post", "put", "patch", "delete", "any"].includes(head.fn)) {
      routes.push({
        methods: [head.fn.toUpperCase()],
        uri: joinUri(ctx.prefix, uriArg(head.args)),
        name: names.length ? ctx.name + names.at(-1) : null,
        middleware,
      });
      return;
    }

    throw new Error(`Unsupported route construct: Route::${head.fn}(...)`);
  }

  walk(byName.get(entry), { prefix: "", name: "", middleware: [] });
  return routes;
}
