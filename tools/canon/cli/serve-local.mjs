#!/usr/bin/env node
// Serves a local canon (CANON_DB=<file>) with the viewer, for development: node cli/serve-local.mjs [port]
// The viewer's key is "local-bob" (Bob's role); sessions use "local".
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { openLocal } from "../src/d1-node.js";
import { handle } from "../src/app.js";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const env = { DB: openLocal(process.env.CANON_DB || ":memory:", here("../schema.sql")), SESSION_TOKEN: "local", BOB_TOKEN: "local-bob" };
const viewer = readFileSync(here("../src/viewer.html"), "utf8");
const port = Number(process.argv[2]) || 8787;
createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = chunks.length ? Buffer.concat(chunks) : undefined;
  const r = await handle(new Request(`http://localhost:${port}${req.url}`, { method: req.method, headers: req.headers, body: req.method === "GET" ? undefined : body }), env, viewer);
  res.writeHead(r.status, Object.fromEntries(r.headers));
  res.end(Buffer.from(await r.arrayBuffer()));
}).listen(port, () => console.log(`canon viewer on http://localhost:${port}`));
