import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

// No worker of ours is left to show it: the machines whose workers were compacted are gone.
test("a compacted worker is told from the others by its own mark, and one without a transcript never passes", (t) => {
  const home = mkdtempSync(join(tmpdir(), "compacted-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const folder = join(home, "projects/p/s/subagents/workflows/wf_1");
  mkdirSync(folder, { recursive: true });
  const said = (id: string, size: number) => ({
    type: "assistant",
    message: { id, usage: { input_tokens: 2, cache_read_input_tokens: size } },
  });
  const worker = (name: string, prompt: string, ...rest: object[]) =>
    writeFileSync(
      join(folder, `agent-${name}.jsonl`),
      [{ type: "user", message: { content: prompt } }, ...rest].map((e) => JSON.stringify(e)).join("\n"),
    );
  const event = { type: "system", subtype: "compact_boundary" };
  worker("a", "Worker mark: r1 port a\nBuild.", said("1", 900_000), event, said("2", 90_000));
  worker(
    "b",
    "The computed task text follows:\n  Worker mark: r1 port b\n  Build.",
    said("1", 900_000),
    said("2", 90_000),
  );
  // It speaks of the others, and holds what the first wrote.
  worker("c", 'Worker mark: r1 verify a\nThe builder was "r1 port a".', said("1", 400_000), said("1", 400_000));
  const run = (...marks: string[]) => {
    const { status, stdout } = spawnSync("node", [join(import.meta.dirname, "../src/compacted.ts"), ...marks], {
      encoding: "utf8",
      env: { ...process.env, CLAUDE_CONFIG_DIR: home },
    });
    return [status, stdout.trim()];
  };
  assert.deepEqual(run("r1 port a"), [3, "COMPACTED 900K r1 port a"]);
  assert.deepEqual(run("r1 port b"), [3, "COMPACTED 900K r1 port b"]);
  assert.deepEqual(run("r1 verify a"), [0, "OK 400K r1 verify a"]);
  assert.deepEqual(run("r1 port"), [2, "NOT FOUND 0K r1 port"]);
});
