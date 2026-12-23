// What a program's process and its working folder let the host have, and what they keep from it.

import assert from "node:assert/strict";
import { link, mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { readWork } from "../container/keeping.mts";
import { Program } from "../container/process.mts";

/** A home folder with a sign-in in it, for as long as `use` takes. */
async function inHome(use: (home: string) => Promise<void>): Promise<void> {
  const home = await mkdtemp(join(tmpdir(), "program-"));
  try {
    for (const folder of ["work", ".kept"]) await mkdir(join(home, folder));
    await writeFile(join(home, ".kept/sign-in.json"), "token-0");
    await use(home);
  } finally {
    await rm(home, { recursive: true, force: true });
  }
}

// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
test("what a program prints once it is typed into never comes here, however much it is", async () => {
  await inHome(async (home) => {
    for (const terminal of [false, true]) {
      // It repeats what it is given on both its outputs, and then prints more than a pipe holds.
      const script = "echo ready; read -r code; echo $code; echo $code >&2; head -c 1000000 /dev/zero; exit 3";
      const argv = ["sh", "-c", script];
      const program = new Program({ bin: "/bin", user: null, ca: null }, { argv, home, terminal }).listen();
      await program.until((text) => (text.includes("ready") ? true : null), 10_000);
      const { stdout, stderr } = program.child;
      const before = [stdout, stderr].map((stream) => (stream as unknown as { bytesRead: number }).bytesRead);
      const typed = await program.typedBy(async (input) => {
        input.write("THE-CODE\n");
        return true;
      });
      assert.equal(typed, true);
      // It is still heard to end, and how.
      assert.equal(await program.exited, 3);
      const after = [stdout, stderr].map((stream) => (stream as unknown as { bytesRead: number }).bytesRead);
      assert.deepEqual(after, before);
      assert.doesNotMatch(program.text, /THE-CODE/);
      await program.kill();
    }
  });
});

// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
test("a program is given its key in its environment, and in no list of processes", async () => {
  await inHome(async (home) => {
    const file = join(home, ".kept/sign-in.json");
    const argv = ["sh", "-c", 'echo "$THE_KEY $# $1"; tr "\\0" " " < /proc/$$/cmdline', "sh", "a 'word'"];
    const key = { file, name: "THE_KEY" };
    const program = new Program({ bin: "/bin", user: null, ca: null }, { argv, home, key }).listen();
    assert.equal(await program.exited, 0);
    const [first, ...rest] = program.text.split("\n");
    assert.equal(first, "token-0 1 a 'word'");
    assert.doesNotMatch(rest.join(), /token-0/);
    // Without its file it is not started at all.
    const none = new Program(
      { bin: "/bin", user: null, ca: null },
      { argv, home, key: { ...key, file: join(home, "none") } },
    ).listen();
    assert.notEqual(await none.exited, 0);
    assert.doesNotMatch(none.text, /word/);
  });
});

test("a program is told of its own folder for its temporary files", async () => {
  await inHome(async (home) => {
    const argv = ["sh", "-c", 'echo "$TMPDIR $TMP $TEMP"'];
    const program = new Program({ bin: "/bin", user: null, ca: null }, { argv, home }).listen();
    await program.exited;
    const folder = join(home, "tmp");
    assert.equal(program.text, `${folder} ${folder} ${folder}\n`);
  });
});

// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
test("of a program's folders only its working one is read, and nothing in it that leads out", async () => {
  await inHome(async (home) => {
    const kept = join(home, ".kept/sign-in.json");
    await writeFile(join(home, "work/use.json"), "{}");
    await symlink(kept, join(home, "work/linked.json"));
    await symlink(join(home, ".kept"), join(home, "work/folder"));
    await link(kept, join(home, "work/named.json"));
    assert.equal(await readWork(home, "work/use.json"), "{}");
    for (const path of ["linked.json", "folder/sign-in.json", "named.json", "absent.json"]) {
      assert.equal(await readWork(home, `work/${path}`), null, path);
    }
    for (const path of [".kept/sign-in.json", "work/../.kept/sign-in.json", "work"]) {
      await assert.rejects(readWork(home, path), /only the working folder/, path);
    }
  });
});
