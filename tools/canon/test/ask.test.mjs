// `canon ask` refuses a second open question on an entry, so that Bob is never asked the same thing twice.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { owing } from "./owes.mjs";

const cli = fileURLToPath(new URL("../cli/canon.mjs", import.meta.url));

function local(t) {
  const dir = mkdtempSync(join(tmpdir(), "canon-ask-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = (name, text) => { const p = join(dir, name); writeFileSync(p, text); return p; };
  const run = (...a) => {
    const r = spawnSync(process.execPath, ["--no-warnings", cli, ...a, "--as", "architect", "--by", "asker"], { encoding: "utf8", env: { ...process.env, CANON_DB: join(dir, "canon.db") } });
    return { ok: r.status === 0, out: r.stdout.trim(), err: r.stderr };
  };
  const fold = file("fold.json", JSON.stringify(owing({ reason: "r", ops: [
    { op: "add", ref: "a", kind: "group", title: "The work" },
    { op: "add", ref: "b", kind: "group", title: "Common ground" }] })));
  const { a, b } = JSON.parse(run("fold", fold).out).keys;
  const open = () => JSON.parse(run("questions", "--json").out).map((q) => q.id);
  return { file, run, open, a, b };
}

test("a second question or challenge on an entry is refused, naming the open one's id and first line", (t) => {
  const { file, run, open, a, b } = local(t);
  const first = file("first.txt", "May a member do this?\n\nMore context."), second = file("second.txt", "Something else?");
  const id = run("ask", a, first).out;
  for (const kind of ["question", "challenge"]) {
    const r = run("ask", a, second, "--kind", kind);
    assert.equal(r.ok, false);
    assert.match(r.err, new RegExp(`${id} question by asker: May a member do this\\?`));
    assert.doesNotMatch(r.err, /More context/);
    assert.match(r.err, /--also/);
  }
  assert.deepEqual(open(), [id]);
  assert.ok(run("ask", b, second).ok, "another entry is free");
});

test("--also, wherever it stands, raises a different question, and an open challenge blocks as a question does", (t) => {
  const { file, run, open, a } = local(t);
  const text = file("q.txt", "Which side governs?");
  const id = run("ask", a, text, "--kind", "challenge").out;
  assert.match(run("ask", a, text).err, new RegExp(id));
  assert.ok(run("ask", "--also", a, text, "--kind", "question").ok);
  assert.equal(open().length, 2);
});

test("an answered question, a lapse and a question on no entry block nothing", (t) => {
  const { file, run, a } = local(t);
  const text = file("q.txt", "Is it so?");
  assert.ok(run("ask", a, text, "--kind", "lapse").ok);
  const id = run("ask", a, text);
  assert.ok(id.ok, "an open lapse does not block a question");
  assert.ok(run("ask", a, text, "--kind", "lapse").ok, "nor a question a lapse");
  assert.ok(run("answer", id.out, text).ok);
  assert.ok(run("ask", a, text).ok);
  assert.ok(run("ask", "-", text).ok);
  assert.ok(run("ask", "-", text).ok);
});

test("a command asked for its help prints it and does nothing", (t) => {
  const { file, run, open, a } = local(t);
  const text = file("q.txt", "May a member do this?");
  for (const help of ["--help", "-h"]) {
    const r = run("ask", a, text, help);
    assert.ok(r.ok);
    assert.match(r.out, /^canon <command>[^\n]*\n {2}ask /);
    assert.doesNotMatch(r.out, /\n {2}ls /);
  }
  assert.deepEqual(open(), []);
});

test("an option the command doesn't have, or one without its value, is refused before anything is done", (t) => {
  const { file, run, open, a } = local(t);
  const text = file("q.txt", "May a member do this?");
  for (const [given, says] of [[["--alsoo"], /ask has no option --alsoo; it takes --kind, --also,/], [["--dry-run"], /no option --dry-run/], [["--kind"], /--kind needs a value/]]) {
    const r = run("ask", a, text, ...given);
    assert.equal(r.ok, false);
    assert.match(r.err, says);
  }
  assert.deepEqual(open(), []);
});
