// The specification is judged by following it: nothing here reads an opening by the package's own code.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { openingSpecification, SEAL_FORMAT, writeOpening } from "../contract.ts";
import { AUTHORITY } from "./fixtures.ts";
import { hash, sealed } from "./support.ts";

const TEXT = openingSpecification(SEAL_FORMAT);
const NO_OPENSSL = spawnSync("openssl", ["version"]).error ? "openssl is not on PATH" : false;

// canon:wznj1g — Every number recomputes without Civicsmith
test("each example's digest is the SHA-256 of the text above it", () => {
  const examples = [...TEXT.matchAll(/```text\n([\s\S]*?)\n```\n\n[^`]*`([0-9a-f]{64})`/g)];
  assert.deepEqual(
    examples.map(([, text]) => text?.split("\n")[0]),
    ["civicsmith-seal-work/1", "civicsmith-seal-project/1", "civicsmith-seal-pair/1", SEAL_FORMAT],
  );
  for (const [, text = "", digest] of examples) {
    assert.equal(hash(text.startsWith(SEAL_FORMAT) ? `${text}\n` : text), digest, text);
  }
});

test("the tables name every field of an opening, and no other", () => {
  const opening = sealed(1);
  const [line] = opening.work;
  const objects = [opening, line, opening.project, line.place, opening.timestamp];
  const tables = [...TEXT.matchAll(/\| Field \| What it holds \|\n\|---\|---\|\n((?:\|.*\|\n)+)/g)].map(
    ([, rows = ""]) => [...rows.matchAll(/^\| `(\w+)` \|/gm)].map(([, name]) => name),
  );
  assert.deepEqual(
    tables.map((names) => names.sort()),
    objects.map((one) => Object.keys(one).sort()),
  );
});

// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
test("the specification's own commands verify a real opening's timestamp, and refuse another week's", {
  skip: NO_OPENSSL,
}, (t) => {
  const dir = mkdtempSync(join(tmpdir(), "seal-format-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const opening = JSON.parse(writeOpening(sealed(3)));
  writeFileSync(join(dir, "root.pem"), AUTHORITY);
  const [read, verify] = [...TEXT.matchAll(/```sh\n([\s\S]*?)```/g)].map(([, commands = ""]) =>
    commands
      .replace("TEAM WEEK ROOT", `${opening.team} ${opening.week} ${opening.root}`)
      .replace("TOKEN", opening.timestamp.token),
  );
  assert.ok(read && verify);
  const run = (commands: string) =>
    execFileSync("sh", ["-e", "-c", commands], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });

  const said = run(read);
  assert.match(said, /^Hash Algorithm: sha256$/m);
  const digest = hash(readFileSync(join(dir, "statement.txt"), "utf8"));
  assert.ok(said.includes(digest), "openssl's own digest of the statement");
  const imprint = [...said.matchAll(/^ {4}00[01]0 - (.{47})/gm)].map(([, bytes = ""]) => bytes.replace(/[ -]/g, ""));
  assert.equal(imprint.join(""), digest);
  const [, day, seconds, decimals = "", year] =
    /^Time stamp: (\w+ +\d+) ([\d:]+)(\.\d+)? (\d{4}) GMT$/m.exec(said) ?? [];
  const stated = new Date(`${day} ${year} ${seconds} GMT`).toISOString();
  assert.equal(opening.timestamp.states, stated.replace(".000Z", `${decimals.slice(0, 4).padEnd(4, "0")}Z`));

  assert.match(run(verify), /Verification: OK/);
  writeFileSync(join(dir, "statement.txt"), readFileSync(join(dir, "statement.txt"), "utf8").replace("W51", "W50"));
  assert.throws(() => run(verify));
});

// canon:wznj1g — Every number recomputes without Civicsmith
test("climbing the trees as the specification says reaches both roots", () => {
  const opening = JSON.parse(writeOpening(sealed(3)));
  const climb = (digest: string, { at, beside }: { at: number; beside: string[] }): string => {
    let mine = digest;
    let number = at;
    for (const next of beside) {
      mine = hash(`civicsmith-seal-pair/1\n${number % 2 === 0 ? mine + next : next + mine}`);
      number = Math.floor(number / 2);
    }
    return mine;
  };
  for (const { place, as, record, salt } of opening.work) {
    const digest = hash(`civicsmith-seal-work/1\n${JSON.stringify({ as, record, salt })}`);
    assert.equal(climb(digest, place), opening.project.root);
  }
  const { place, project, root, salt } = opening.project;
  assert.equal(
    climb(hash(`civicsmith-seal-project/1\n${JSON.stringify({ project, root, salt })}`), place),
    opening.root,
  );
});
