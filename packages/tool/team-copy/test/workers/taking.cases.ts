// Taking an export into a folder, and checking one: whole, broken off, while work goes on, and damaged.
import assert from "node:assert/strict";
import { canonicalJson } from "@civicsmith/kernel-grammar";
import { askHold, expunge, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { Civicsmith } from "../../contract.ts";
import {
  AS_ANN,
  BODY,
  fill,
  MemoryFolder,
  program,
  TAKE,
  text,
  VERSION,
  value,
  version,
  type World,
  world,
  write,
} from "./support.ts";

const LACKS = [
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
];
const TAKEN = [
  ...LACKS,
  "program.begun",
  "kind.reduced",
  "program.took",
  "program.completed",
  "verdict.verified",
  "program.fingerprint",
  "left_out.private_leads",
];
const VERSIONS = "rows/corpus/slice-probe/version/0.json";

const take = (
  w: World,
  folder: MemoryFolder,
  civicsmith: Civicsmith = w.at("operator"),
  more: readonly string[] = [],
) => program([...TAKE, ...more], folder, civicsmith, w.own);
const check = (w: World, folder: MemoryFolder, ...more: readonly string[]) =>
  program(["check", "copy", ...more], folder, null, w.own);

/** A Civicsmith whose calls a case watches: `before` is run before each. */
const watched =
  (civicsmith: Civicsmith, before: (op: string, args: { readonly [name: string]: unknown }) => unknown) =>
  async (...[op, args]: Parameters<Civicsmith>) => {
    await before(op, args as { readonly [name: string]: unknown });
    return civicsmith(op, args);
  };

const fingerprintIn = (lines: readonly string[]): string =>
  lines.find((line) => line.startsWith("program.fingerprint"))?.split("|")[3] ?? "";

export const Cases = casesObject({
  // canon:cvdzrd — A full export of the working record needs the root of trust
  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "a record is taken whole into a folder, checked and sealed, and the folder checks again by itself": async (
    s,
    env,
  ) => {
    const w = await world(s, env, "tool-whole");
    const letter = await fill(w);
    const folder = new MemoryFolder();
    const ran = await take(w, folder);
    assert.deepEqual([ran.status, ran.keys], [0, TAKEN]);
    assert.equal(folder.text(`files/captured/${letter.slice(0, 2)}/${letter}`), "The letter, as captured.");
    assert.deepEqual(folder.names("removed/").length, 5, "each scope's markers, though none was left");
    assert.ok(![...folder.files.keys()].some((name) => folder.text(name).includes("Dana")), "what never leaves");
    const fingerprint = fingerprintIn(ran.lines);
    const known = await check(w, folder, "--fingerprint", fingerprint);
    assert.deepEqual(
      [known.status, known.keys],
      [0, ["verdict.verified", "program.fingerprint", "kind.reduced", ...LACKS, "left_out.private_leads"]],
    );
    // canon:k0cnxx — A team can leave
    for (const [leftOut, line] of [
      [undefined, "left_out.unstated"],
      [[{ owner: "@civicsmith/slice-probe", what: "something_more" }], "program.other"],
    ] as const) {
      const old = new MemoryFolder();
      for (const [name, bytes] of folder.files) old.files.set(name, bytes);
      const { leftOut: _, ...manifest } = JSON.parse(folder.text("manifest.json"));
      const made = canonicalJson(leftOut === undefined ? manifest : { ...manifest, leftOut });
      old.files.set("manifest.json", new TextEncoder().encode(made));
      const ran = await check(w, old);
      assert.deepEqual([ran.status, ran.keys.at(-1)], [0, line], "a copy of another release is read, and says so");
    }
    const unknown = await check(w, folder);
    assert.deepEqual([unknown.status, unknown.keys.includes("unchecked.fingerprint_unknown")], [0, true]);
    const other = await check(w, folder, "--fingerprint", "0".repeat(64));
    assert.deepEqual([other.status, other.keys[1]], [1, "found.manifest_altered"]);
    const again = await take(w, folder);
    assert.deepEqual(
      [again.status, again.keys],
      [
        0,
        ["program.goes_on", "kind.reduced", ...TAKEN.slice(LACKS.length + 3, -1), ...LACKS, "left_out.private_leads"],
      ],
      "its kind is said again, and nothing is taken twice",
    );
    assert.equal(fingerprintIn(again.lines), fingerprint);
  },

  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  "broken off at any call, it goes on from where it stopped when it is run again": async (s, env) => {
    const w = await world(s, env, "tool-broken");
    await fill(w);
    const folder = new MemoryFolder();
    let runs = 0;
    for (let status = 2; status !== 0; runs += 1) {
      assert.ok(runs < 100, "it never ends");
      // What is asked again on every run, before anything is had, is four calls at most, but for how far it is.
      let left = 5;
      const breaking: Civicsmith = async (op, args) =>
        op === "export_progress" || left-- > 0 ? w.at("operator")(op, args) : { ok: false, code: "unreachable" };
      const ran = await take(w, folder, breaking);
      status = ran.status;
      if (status !== 0) assert.deepEqual([status, ran.keys.at(-1)], [2, "refused.unreachable"]);
    }
    assert.ok(runs > 3);
    assert.equal((await check(w, folder)).status, 0);
  },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "what work tears while the export is taken is found by the check, and taken again alone": async (s, env) => {
    const w = await world(s, env, "tool-torn");
    await fill(w);
    const folder = new MemoryFolder();
    let isTorn = false;
    const finishing = watched(w.at("operator"), (op) => {
      if (op !== "make_export_manifest" || isTorn) return;
      isTorn = true;
      write(w, text("Draft two."), version("ITEM-3", 1, null, "Draft two."), version("ITEM-3", 2));
    });
    const added = await take(w, folder, finishing);
    assert.deepEqual([added.status, added.keys.includes("program.taking_again")], [0, false], "nothing is torn by it");
    const apart = added.lines.filter((line) => line.startsWith("remark.table_apart "));
    assert.equal(apart.length, 2, "the two tables written in as the copy was finished are named");
    const torn = new MemoryFolder();
    let taken = 0;
    // The versions are read before the texts, so a text gone between the two is one the copy names and lacks.
    const tearing = watched(w.at("operator"), (op, args) => {
      if (op !== "take_export_page" || args.table !== "body" || taken++ > 0) return;
      write(w, sql`UPDATE ${VERSION} SET body = NULL`, sql`DELETE FROM ${BODY}`);
    });
    // A Civicsmith of the release before doesn't tell that a table was written in since it was taken.
    const untelling: Civicsmith = async (op, args) => {
      const answer = await tearing(op, args);
      if (op !== "export_progress" || !answer.ok) return answer;
      const { tables, ...told } = answer.value as { readonly tables: readonly object[] };
      return { ok: true, value: { ...told, tables: tables.map((one) => ({ ...one, written: undefined })) } as never };
    };
    const mended = await take(w, torn, untelling);
    assert.deepEqual([mended.status, mended.keys.includes("program.taking_again")], [0, true]);
    assert.equal(taken, 2);
    assert.equal((await check(w, torn)).status, 0);
    // One that tells has the tables stand together before any check.
    const together = new MemoryFolder();
    let isDone = false;
    const working = watched(w.at("operator"), (op, args) => {
      if (op !== "take_export_page" || args.table !== "body" || isDone) return;
      isDone = true;
      write(w, text("Draft three."), version("ITEM-4", 1, null, "Draft three."));
    });
    const whole = await take(w, together, working);
    assert.deepEqual([whole.status, whole.keys.includes("program.taking_again")], [0, true]);
    assert.ok(whole.keys.includes("verdict.verified"));
    assert.ok(together.text(VERSIONS).includes("ITEM-4"));
  },

  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  "what is expunged while the export is taken is destroyed in the folder too, and a marker stands for it": async (
    s,
    env,
  ) => {
    const w = await world(s, env, "tool-expunged");
    const letter = await fill(w);
    const folder = new MemoryFolder();
    const remove = (item: string) =>
      askHold(w.probe, { form: "whole" }, (hold) =>
        value(
          transact(w.probe, AS_ANN, (tx) =>
            expunge(tx, VERSION, { item }, { ground: "unlawful_to_hold" }, AS_ANN.actor, hold),
          ),
        ),
      );
    let isGone = false;
    const removing = watched(w.at("operator"), async (op) => {
      if (op !== "make_export_manifest" || isGone) return;
      isGone = true;
      await remove("ITEM-1");
    });
    const ran = await take(w, folder, removing);
    assert.equal(ran.status, 0);
    assert.ok(ran.lines.some((line) => line.startsWith(`program.destroyed captured ${letter}`)));
    assert.deepEqual(folder.names("files/"), []);
    assert.ok(!folder.text(VERSIONS).includes("ITEM-1"));
    assert.ok(folder.text("removed/corpus/0.json").includes("ITEM-1"));
    await remove("ITEM-2");
    const since = await take(w, folder);
    assert.deepEqual([since.status, since.keys.at(-1)], [2, "program.outdated"], "a copy completed is only told of");
    assert.equal((await check(w, folder)).status, 0);
  },

  "a page or a file lost or damaged in the folder is found, and had again while the export stands": async (s, env) => {
    const w = await world(s, env, "tool-damaged");
    const letter = await fill(w);
    const folder = new MemoryFolder();
    await take(w, folder);
    const file = `files/captured/${letter.slice(0, 2)}/${letter}`;
    folder.put(file, "The letter, as altered..");
    folder.put(VERSIONS, `${folder.text(VERSIONS)} `);
    const found = await check(w, folder);
    assert.equal(found.status, 1);
    for (const key of ["found.page_altered", "found.file_altered"]) assert.ok(found.keys.includes(key), key);
    assert.equal((await take(w, folder)).status, 0);
    folder.files.delete(file);
    folder.files.delete(VERSIONS);
    assert.equal((await take(w, folder)).status, 0);
    assert.equal((await check(w, folder)).status, 0);
    folder.fails = "read";
    assert.deepEqual((await check(w, folder)).keys, ["program.copy_unreadable"]);
  },

  // canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
  "a rendering is taken part by part beside the copy": async (s, env) => {
    const w = await world(s, env, "tool-rendered");
    await fill(w);
    const folder = new MemoryFolder();
    const rendering: Civicsmith = async (op, args) => {
      if (op !== "take_export_rendering") return w.at("operator")(op, args);
      const { after, format } = args as { readonly after: string | null; readonly format: string };
      const written = { body: `${format} after ${after}`, after: after === null ? "one" : null };
      return { ok: true, value: { written, by: "operator", at: "" } };
    };
    const ran = await take(w, folder, rendering, ["--render", "popolo", "--render", "ocds"]);
    assert.equal(ran.status, 0);
    assert.deepEqual(folder.names("renderings/"), [
      "renderings/ocds/0.json",
      "renderings/ocds/1.json",
      "renderings/popolo/0.json",
      "renderings/popolo/1.json",
    ]);
    assert.equal(folder.text("renderings/popolo/1.json"), "popolo after one");
  },

  "a record that never stands still long enough is given up, and says nothing of the copy": async (s, env) => {
    const w = await world(s, env, "tool-restless");
    await fill(w);
    const restless: Civicsmith = async (op, args) =>
      op === "make_export_manifest" ? { ok: false, code: "export_incomplete" } : w.at("operator")(op, args);
    const ran = await take(w, new MemoryFolder(), restless);
    assert.deepEqual([ran.status, ran.keys.at(-1)], [2, "program.restless"]);
  },

  "what it cannot go on from ends it with why, and nothing a Civicsmith answers reaches the folder's names or the screen unseen":
    async (s, env) => {
      const w = await world(s, env, "tool-ends");
      await fill(w);
      const ends = async (key: string, folder: MemoryFolder | null, civicsmith: Civicsmith | null, args = TAKE) => {
        const ran = await program(args, folder, civicsmith, w.own);
        assert.deepEqual([ran.status, ran.keys.at(-1)], [2, key], ran.lines.join("\n"));
        return ran;
      };
      const operator = w.at("operator");
      for (const args of [
        [],
        ["take"],
        ["take", "copy"],
        ["take", "--from", "x"],
        [...TAKE, "--render"],
        [...TAKE, "--render", "pdf"],
        [...TAKE, "--reason", "twice"],
        [...TAKE, "--token", "secret"],
        ["check", "copy", "--fingerprint", "short"],
        ["put-back", "copy", "--to", "https://harbor.example"],
        ["constructor", "copy"],
      ])
        await ends("program.usage", new MemoryFolder(), operator, args);
      await ends("program.folder_unopened", null, operator);
      await ends("program.unconnected", new MemoryFolder(), null);
      await ends("refused.class_refused", new MemoryFolder(), w.at("a stranger"));
      const full = new MemoryFolder();
      full.fails = "write";
      await ends("program.folder_unwritten", full, operator);
      const others = new MemoryFolder();
      others.put("taking.json", JSON.stringify({ from: "https://elsewhere.example", export: "EXPT-1" }));
      await ends("program.folder_other", others, operator);
      others.put("taking.json", "null");
      await ends("program.folder_other", others, operator);
      others.put("taking.json", JSON.stringify({ from: "https://harbor.example", export: "EXPT-1" }));
      await ends("refused.export_unknown", others, operator);
      const answers =
        (told: unknown): Civicsmith =>
        async () => ({ ok: true, value: told as never });
      for (const told of [null, "text", {}, { written: null }, { written: { export: 7, ends: "x" } }])
        await ends("refused.unreachable", new MemoryFolder(), answers(told));
      const refusing =
        (code: string): Civicsmith =>
        async () => ({ ok: false, code });
      const odd = await ends("refused.other", new MemoryFolder(), refusing("\u001b[2J"));
      assert.ok(!odd.lines.join().includes("\u001b"));
      assert.ok(
        (await ends("refused.other", new MemoryFolder(), refusing("odd_code"))).lines.at(-1)?.includes("|odd_code|"),
      );
      const climbing: Civicsmith = async (op, args) => {
        const answered = await operator(op, args);
        if (op !== "export_progress" || !answered.ok) return answered;
        const progress = answered.value as { readonly tables: readonly object[] };
        return { ok: true, value: { ...progress, tables: [{ ...progress.tables[0], table: "../../up" }] } as never };
      };
      await ends("refused.unreachable", new MemoryFolder(), climbing);
    },
});
