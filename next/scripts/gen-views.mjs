#!/usr/bin/env node
/**
 * One-off (phase 8): runs blade-to-tsx on a list of views and wraps each result in a
 * server component under src/views/. Hand edits go on top of the generated files.
 *   node --experimental-strip-types scripts/gen-views.mjs <blade-path>:<OutFile>:<Component> ...
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
for (const spec of process.argv.slice(2)) {
  const [view, out, name] = spec.split(":");
  const raw = execFileSync("node", ["--experimental-strip-types", resolve(root, "next/scripts/blade-to-tsx.mjs"), resolve(root, "resources/views", view)], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });
  const at = raw.indexOf("\n(\n<>");
  const header = raw.slice(0, at);
  let body = raw.slice(at + 3).trimEnd();
  body = body.replace(/\)\s*$/, "");
  body = body.replace(/\.count\(\)/g, ".length").replace(/\?\.count\(\)/g, "?.length");

  const consts = header.split("\n").map((l) => l).join("\n");
  const file = `// Generated from resources/views/${view} by scripts/gen-views.mjs, then edited by hand.
import { Fragment } from "react";
import type { View } from "@/views/context";
import { escapeHtml } from "@/views/helpers";

export function ${name}({ view }: { view: View }) {
  const { route, setting, site_image, storageAsset, numberFormat, cssObject, user, flash, old, errors } = view;
${consts.split("\n").map((l) => "  " + l).join("\n")}

  return (
${body.split("\n").map((l) => "  " + l).join("\n")}
  );
}
`;
  const path = resolve(root, "next/src/views", out);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, file);
  console.log("wrote", out);
}
