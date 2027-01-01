// Giving a copy in a folder to a new Civicsmith: whole, broken off, and refused by either side.
import assert from "node:assert/strict";
import { type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { Civicsmith } from "../../contract.ts";
import {
  ADMINISTRATOR,
  BODY,
  emptied,
  fill,
  GIVEN_BY,
  givenBy,
  MemoryFolder,
  PUT_BACK,
  program,
  rowsOf,
  SECRET,
  TABLES,
  TAKE,
  VERSION,
  version,
  type World,
  world,
  write,
} from "./support.ts";

/** The ops a restoration asks that only look: they answer what they tell, with no receipt. */
const LOOKS = new Set(["restoration_progress", "read_copy", "copy_files_wanted", "first_in_choices"]);

async function takenIn(s: DurableObjectState, env: { readonly FILES: R2Bucket }, name: string) {
  const old = await world(s, env, name);
  const letter = await fill(old);
  const folder = new MemoryFolder();
  const ran = await program(TAKE, folder, old.at("operator"), old.own);
  assert.equal(ran.status, 0);
  const fingerprint = ran.lines.find((line) => line.startsWith("program.fingerprint"))?.split("|")[3] ?? "";
  const held = [VERSION, BODY].map((of) => rowsOf(old, of));
  await emptied(s);
  return { folder, letter, fingerprint, held };
}
const putBack = (
  w: World,
  folder: MemoryFolder,
  civicsmith: Civicsmith | null = w.at("operator"),
  more: string[] = [],
) => program([...PUT_BACK, ...more], folder, civicsmith, w.own);

export const Cases = casesObject({
  // canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
  "a copy in a folder is put back into a new Civicsmith, which says first what will come back empty": async (
    s,
    env,
  ) => {
    const { folder, fingerprint, held } = await takenIn(s, env, "tool-back");
    const w = await world(s, env, "tool-back-new");
    const ran = await putBack(w, folder, undefined, ["--fingerprint", fingerprint]);
    assert.deepEqual(
      [ran.status, ran.keys],
      [
        0,
        [
          "program.taken",
          "empty.never_leaves",
          "kind.reduced",
          "lacks.sources",
          "lacks.giver_words",
          "lacks.cover_names",
          "lacks.waiting_files",
          "lacks.earlier_parts",
          "lacks.held_copies",
          "lacks.own_ties",
          "lacks.people_contacts",
          "lacks.standing_questions",
          "lacks.reminders",
          "lacks.security_tools",
          "left_out.private_leads",
          "program.checking_there",
          "verdict.verified",
          "program.fingerprint",
          "program.writing",
          "program.put_back",
          "program.enter_again",
          "program.unknown_secrets",
          "program.founder_first",
          "program.may_enter",
        ],
      ],
    );
    const { export: id, made } = JSON.parse(folder.text("manifest.json"));
    assert.equal(ran.lines[0], `program.taken ${id}|{count}|{code}|{fingerprint}|{ends}|${made}|{password}|{key}`);
    assert.ok(ran.lines.some((line) => line.startsWith("empty.never_leaves corpus @civicsmith/slice-probe secret")));
    assert.deepEqual(
      [VERSION, BODY].map((of) => rowsOf(w, of)),
      held,
    );
    assert.equal(rowsOf(w, SECRET).length, 0);
    assert.equal((await putBack(w, folder)).status, 0, "put back already, it is so");
  },

  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  // canon:pg8wrt — Every full export is recorded and every administrator is told
  "a copy is said to be a reduced one wherever it is told of, from its beginning until it is put back": async (
    s,
    env,
  ) => {
    const tables = [...TABLES, GIVEN_BY];
    const old = await world(s, env, "tool-kind", tables);
    await fill(old);
    write(old, givenBy("Dana gave it"));
    const folder = new MemoryFolder();
    const kinds: JsonValue[] = [];
    const kindOf = async (w: World, op: string, args: JsonValue, list: string | null) => {
      const answered = await w.at(list === null ? "operator" : ADMINISTRATOR)(op, args);
      assert.ok(answered.ok, op);
      const told = answered.value as { readonly [field: string]: JsonValue };
      return ((list === null ? told : (told[list] as JsonValue[])[0]) as { readonly kind: JsonValue }).kind;
    };
    const taking: Civicsmith = async (op, args) => {
      const answered = await old.at("operator")(op, args);
      if (op === "begin_export" && answered.ok)
        kinds.push((answered.value as { readonly written: { readonly kind: JsonValue } }).written.kind);
      return answered;
    };
    const took = await program(TAKE, folder, taking, old.own);
    // What a copy lacks is said first, however much that is.
    const begun = took.keys.slice(took.keys.indexOf("program.begun"));
    assert.deepEqual([took.status, begun.slice(0, 3)], [0, ["program.begun", "kind.reduced", "program.took"]]);
    kinds.push(await kindOf(old, "export_log", { after: null }, "entries"));
    kinds.push(await kindOf(old, "export_notices", {}, "notices"));
    const manifest = folder.text("manifest.json");
    kinds.push(JSON.parse(manifest).kind);
    const checked = await program(["check", "copy"], folder, null, old.own);
    assert.deepEqual([checked.status, checked.keys.includes("kind.reduced")], [0, true]);
    await emptied(s);
    const w = await world(s, env, "tool-kind-new", tables);
    kinds.push(await kindOf(w, "read_copy", { manifest }, null));
    const back = await putBack(w, folder);
    assert.equal(back.status, 0);
    assert.ok(back.lines.some((line) => line.startsWith("empty.only_locked corpus @civicsmith/slice-probe given_by")));
    const after = back.lines.findIndex((line) => line.startsWith("program.put_back"));
    assert.ok(back.lines[after + 1]?.startsWith("kind.reduced"));
    kinds.push(await kindOf(w, "restoration_log", {}, "entries"));
    assert.deepEqual(kinds, Array(6).fill("reduced"));
  },

  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  "once a copy is put back it is said who may get in first, and the one named is given a one-time password": async (
    s,
    env,
  ) => {
    const { folder } = await takenIn(s, env, "tool-entry");
    const w = await world(s, env, "tool-entry-new");
    const letIn = (member: string, more: string[] = [], civicsmith = w.at("operator")) =>
      program(
        ["let-in", member, "--to", "https://harbor.example", "--reason", "Who can be reached.", ...more],
        null,
        civicsmith,
        w.own,
      );
    const { lines } = await putBack(w, folder);
    assert.deepEqual(
      lines.slice(-2).map((line) => line.split("|")[0]),
      ["program.founder_first fay", "program.may_enter ann"],
      "the founder is said first, and apart from the others",
    );
    for (const [others, said] of [
      [["ann" as Actor], ["program.may_enter ann"]],
      [[], []],
    ] as const) {
      const again = await putBack(await world(s, env, "tool-entry-new", TABLES, { founder: null, others }), folder);
      const entering = again.lines.findIndex((line) => line.startsWith("program.unknown_secrets"));
      assert.deepEqual(
        again.lines.slice(entering + 1).map((line) => line.split("|")[0]),
        said,
        "a founder is said only where they may be named, and nobody once an administrator has got in",
      );
    }
    const refused = await letIn("mal");
    assert.deepEqual([refused.status, refused.keys], [2, ["refused.administrator_absent"]]);
    for (const member of ["fay", "ann"])
      assert.deepEqual(await letIn(member), {
        status: 0,
        lines: [`program.let_in ${member}|{count}|{code}|{fingerprint}|2026-12-29T09:30:00Z|{at}|csr_0f|{key}`],
        keys: ["program.let_in"],
      });
    assert.deepEqual((await letIn("fay", [], w.at("ann"))).keys, ["refused.class_refused"]);
    assert.deepEqual((await letIn("fay", ["--fingerprint", "0".repeat(64)])).keys, ["program.usage"]);
    assert.deepEqual((await program(["let-in", "fay"], null, null, w.own)).keys, ["program.usage"]);
  },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a copy put back with remarks, and without its fingerprint, is said to be so": async (s, env) => {
    const old = await world(s, env, "tool-back-remarks");
    await fill(old);
    const absent = sha256("a file never held");
    write(old, version("ITEM-9", 1, absent));
    const folder = new MemoryFolder();
    assert.equal((await program(TAKE, folder, old.at("operator"), old.own)).status, 0);
    await emptied(s);
    const w = await world(s, env, "tool-back-remarks-new");
    const said = ["verdict.verified_with_remarks", "remark.absent_at_source", "unchecked.fingerprint_unknown"];
    for (const when of ["put back", "put back already"]) {
      const ran = await putBack(w, folder);
      assert.equal(ran.status, 0, when);
      assert.deepEqual(ran.keys.slice(ran.keys.indexOf("verdict.verified_with_remarks")).slice(0, 3), said, when);
      assert.ok(ran.lines.some((line) => line.startsWith(`remark.absent_at_source captured ${absent}|`)));
    }
  },

  // canon:z4kz1j — Product packages are written in strict TypeScript
  "whatever that Civicsmith answers, the program ends and says why, a code it has no word for included": async (
    s,
    env,
  ) => {
    const { folder } = await takenIn(s, env, "tool-back-answers");
    const none = { listed: [], total: 0 };
    const place = { scope: "corpus", owner: "@civicsmith/slice-probe", table: "secret" };
    const verdict = { verdict: "verified", fingerprint: null, unchecked: [], remarks: none, counts: {} };
    const found = (listed: JsonValue) => ({
      verdict: { ...verdict, verdict: "not_verified", findings: { listed, total: 1 } },
    });
    const wanted = { files: "captured", sha256: "0".repeat(64), size: 9, next: 0 };
    const ways: readonly (readonly [string, JsonValue, number, string])[] = [
      ["read_copy", { misfits: [{ ...place, why: "table_retired" }], empty: [] }, 1, "program.other"],
      ["read_copy", { misfits: [{ ...place, why: 1 }], empty: [] }, 2, "refused.unreachable"],
      ["read_copy", { misfits: [{ ...place, table: { toString: 1 }, why: "x" }], empty: [] }, 2, "refused.unreachable"],
      ["judge_copy", found([{ code: "row_forged", at: { item: { toString: 1 } } }]), 1, "program.other"],
      ["judge_copy", found("row_forged"), 2, "refused.unreachable"],
      ["judge_copy", {}, 2, "refused.unreachable"],
      ["judge_copy", { verdict: { verdict: "verified" } }, 2, "refused.unreachable"],
      ["judge_copy", { verdict: { ...verdict, verdict: "splendid" } }, 2, "refused.unreachable"],
      ["give_copy_file", { next: 0 }, 2, "refused.unreachable"],
      ["give_copy_file", { next: 24 }, 2, "refused.unreachable"],
      ["give_copy_file", { next: null }, 2, "refused.unreachable"],
      ["give_copy_file", {}, 2, "refused.unreachable"],
      ["copy_files_wanted", { files: [{ ...wanted, next: null }] }, 2, "refused.unreachable"],
      ["complete_restoration", {}, 2, "refused.unreachable"],
      ["first_in_choices", { founder: null, others: {} }, 2, "refused.unreachable"],
      ["first_in_choices", { founder: "fay", others: [7, null] }, 2, "refused.unreachable"],
    ];
    for (const [op, told, status, last] of ways) {
      const label = `${op} ${JSON.stringify(told)}`;
      await emptied(s);
      const w = await world(s, env, "tool-back-answers-new");
      let calls = 0;
      const answering: Civicsmith = async (asked, args) => {
        calls += 1;
        assert.ok(calls < 200, `${label}: it never ends`);
        if (asked !== op) return w.at("operator")(asked, args);
        return { ok: true, value: LOOKS.has(op) ? told : { written: told, by: "operator", at: "" } };
      };
      const ran = await putBack(w, folder, answering);
      assert.deepEqual([ran.status, ran.keys.at(-1)], [status, last], label);
    }
  },

  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "broken off at any call, it goes on from where that Civicsmith stands when it is run again": async (s, env) => {
    const { folder, held } = await takenIn(s, env, "tool-back-broken");
    let w = await world(s, env, "tool-back-broken-new");
    let runs = 0;
    for (let status = 2; status !== 0; runs += 1) {
      assert.ok(runs < 200, "it never ends");
      w = await world(s, env, "tool-back-broken-new");
      let left = 2;
      const breaking: Civicsmith = async (op, args) =>
        LOOKS.has(op) || left-- > 0 ? w.at("operator")(op, args) : { ok: false, code: "unreachable" };
      status = (await putBack(w, folder, breaking)).status;
    }
    assert.ok(runs > 5);
    assert.deepEqual(
      [VERSION, BODY].map((of) => rowsOf(w, of)),
      held,
    );
  },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a copy at fault is given to no one, and one that Civicsmith finds at fault is not written there": async (s, env) => {
    const { folder, letter } = await takenIn(s, env, "tool-back-fault");
    const w = await world(s, env, "tool-back-fault-new");
    const file = `files/captured/${letter.slice(0, 2)}/${letter}`;
    const kept = folder.text(file);
    folder.put(file, kept.toUpperCase());
    const here = await putBack(w, folder, async () => assert.fail("nothing is asked of it"));
    assert.deepEqual([here.status, here.keys[0]], [1, "verdict.not_verified"]);
    assert.ok(here.keys.includes("kind.reduced"));
    folder.put(file, kept);
    const wrong = await putBack(w, folder, undefined, ["--fingerprint", "0".repeat(64)]);
    assert.deepEqual([wrong.status, wrong.keys[1]], [1, "found.manifest_altered"]);
    const finding: Civicsmith = async (op, args) => {
      if (op !== "judge_copy") return w.at("operator")(op, args);
      const none = { listed: [], total: 0 };
      const findings = { listed: [{ code: "history_broken", at: { item: "ITEM-1" } }], total: 1 };
      const verdict = { verdict: "not_verified", fingerprint: null, unchecked: [], remarks: none, findings };
      return { ok: true, value: { written: { verdict }, by: "operator", at: "" } };
    };
    const there = await putBack(w, folder, finding);
    assert.deepEqual([there.status, there.keys.slice(-2)], [1, ["verdict.not_verified", "found.history_broken"]]);
    assert.equal(rowsOf(w, VERSION).length, 0);
  },

  "a Civicsmith that cannot take the copy says why: tables it has no place for, a record of its own, another caller":
    async (s, env) => {
      const { folder } = await takenIn(s, env, "tool-back-refused");
      const lacking = await world(s, env, "tool-back-refused-new", [BODY, SECRET]);
      const answer: Civicsmith = async (op, args) => {
        const answered = await lacking.at("operator")(op, args);
        assert.equal(op, "read_copy", "it is asked nothing more");
        return answered;
      };
      const ran = await putBack(lacking, folder, answer);
      assert.deepEqual(
        [ran.status, ran.keys],
        [
          1,
          [
            "kind.reduced",
            "lacks.sources",
            "lacks.giver_words",
            "lacks.cover_names",
            "lacks.waiting_files",
            "lacks.earlier_parts",
            "lacks.held_copies",
            "lacks.own_ties",
            "lacks.people_contacts",
            "lacks.standing_questions",
            "lacks.reminders",
            "lacks.security_tools",
            "left_out.private_leads",
            "misfit.table_unknown",
          ],
        ],
      );
      const earlier = await putBack(lacking, folder, async () => ({ ok: false, code: "kind_unread" }));
      assert.deepEqual(
        [earlier.status, earlier.keys],
        [1, [...ran.keys.slice(0, -1), "refused.kind_unread"]],
        "one that knows no copy of its kind never will, however often it is asked",
      );
      await emptied(s);
      const w = await world(s, env, "tool-back-refused-new");
      write(w, version("ITEM-0", 1));
      const taken = await putBack(w, folder);
      assert.deepEqual([taken.status, taken.keys.at(-1)], [2, "refused.copy_not_empty"]);
      assert.equal((await putBack(w, folder, w.at("a stranger"))).keys.at(-1), "refused.class_refused");
      assert.equal((await putBack(w, folder, null)).keys.at(-1), "program.unconnected");
      assert.equal((await putBack(w, new MemoryFolder())).status, 1, "a folder with no copy");
    },
});
