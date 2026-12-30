// The store on this machine: a write that is reported as done is there, also where another program reads the file.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { D1Node } from "../src/d1-node.js";

const module = new URL("../src/d1-node.js", import.meta.url).href;
const WRITES = {
  first: `await db.prepare("INSERT INTO t VALUES (?) RETURNING n").bind(1).first()`,
  all: `await db.prepare("INSERT INTO t VALUES (?) RETURNING n").bind(1).all()`,
  run: `await db.prepare("INSERT INTO t VALUES (?)").bind(1).run()`,
  batch: `await db.batch([db.prepare("INSERT INTO t VALUES (?)").bind(1)])`,
};

for (const [name, write] of Object.entries(WRITES)) {
  test(`${name}: a write waits for another program's reading, and isn't lost`, async () => {
    const dir = mkdtempSync(join(tmpdir(), "canon-d1-"));
    try {
      const path = join(dir, "store.db");
      const reader = new D1Node(path);
      await reader.exec("CREATE TABLE t (n)");
      await reader.exec("INSERT INTO t VALUES (0)");
      await reader.exec("BEGIN");
      await reader.prepare("SELECT * FROM t").all(); // from here on this connection holds the file for reading

      const child = spawn(process.execPath, ["--no-warnings", "--input-type=module", "-e",
        `import { D1Node } from ${JSON.stringify(module)}; const db = new D1Node(${JSON.stringify(path)}); console.log("ready"); ${write}; console.log("done");`]);
      let said = "", wrong = "";
      child.stderr.on("data", (d) => { wrong += d; });
      const ended = new Promise((end) => child.on("close", end));
      await new Promise((ready) => { child.stdout.on("data", (d) => { said += d; if (said.includes("ready")) ready(); }); child.on("close", ready); });
      await new Promise((r) => setTimeout(r, 300));
      assert.ok(!said.includes("done"), "it said done while the file couldn't be written");
      await reader.exec("COMMIT");
      assert.equal(await ended, 0, wrong);
      assert.equal(await reader.prepare("SELECT count(*) AS n FROM t").first("n"), 2);
      reader.db.close();
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
}
