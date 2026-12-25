// The facts a member records beside a norm: portions, forces per provision, known-through records, and their withdrawal; each fact's id held to a call only while the call may
// see what it rests on.
import assert from "node:assert/strict";
import { recordedAtIn } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { append, bindPackage, declareTable, openStore, parseStoreName, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareNorm,
  holdPortion,
  NORMS_PACKAGE,
  recordForce,
  recordKnownThrough,
  withdrawFact,
} from "../../contract.ts";
import { FACT, NORM, PORTION, TABLES } from "../../src/tables.ts";
import {
  act,
  actor,
  captured,
  declaration,
  norm,
  PROJECT_A,
  page,
  portion,
  readOf,
  refusedTelling,
  refusedWith,
  released,
  testClock,
  toldPart,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

const DAY = 86_400_000;

export const Cases = casesObject({
  // canon:fgppdq — A portion's passage must be part of the norm's held text
  // canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
  "a portion is a path with its passage and its requirements, each within the norm's held text": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const n = await wrote(w, declareNorm, declaration([page(doc, 0), page(doc, 1)]));
    const held = await wrote(w, holdPortion, {
      norm: n.id,
      path: " 12(a) ",
      passage: page(doc, 0),
      requires: [page(doc, 1)],
    });
    assert.match(held.id, /^NRF-/);
    assert.equal(held.path, "12(a)");
    assert.deepEqual(held.requires, [page(doc, 1)]);
    refusedWith(
      await act(w, holdPortion, { norm: n.id, path: "12(a)", passage: page(doc, 0), requires: [] }),
      "portion_held",
    );
    // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
    refusedTelling(
      await act(w, holdPortion, { norm: n.id, path: "12(b)", passage: page(doc, 5), requires: [] }),
      "portion_not_in_text",
      [toldPart("field", "passage")],
    );
    const requires = [page(doc, 1), page(doc, 7)];
    refusedTelling(
      await act(w, holdPortion, { norm: n.id, path: "12(b)", passage: page(doc, 0), requires }),
      "portion_not_in_text",
      [toldPart("field", "requirement"), { name: "number", value: 2 }],
    );
    const read = await readOf(w, n.id);
    assert.deepEqual(read.portions, [held]);
  },

  "holding a portion is refused for a member who is not one, an unknown norm, an unseen passage, an entry with no text":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const n = await norm(w, {}, doc);
      const cited = await wrote(w, declareNorm, declaration([], { held: { state: "cited", citedBy: whole(doc) } }));
      const args = { norm: n.id, path: "1", passage: whole(doc), requires: [] };
      refusedWith(await act(w, holdPortion, args, w.ctx.sessionless), "not_a_member");
      refusedWith(await act(w, holdPortion, { ...args, norm: "STD-2026-9999" }), "norm_unknown");
      refusedWith(await act(w, holdPortion, { ...args, passage: whole(hidden) }, w.ctx.bo), "passage_unknown");
      refusedWith(await act(w, holdPortion, { ...args, norm: cited.id }), "text_not_held");
      refusedWith(await act(w, holdPortion, { ...args, path: "   " }), "arguments_malformed");
      refusedWith(await act(w, holdPortion, { ...args, passage: { document: doc } }), "arguments_malformed");
    },

  // canon:kmy17w — Force is held per provision, never as one flag for a whole document
  // canon:knmvac — A force is recorded only on a norm whose text is held, citing a passage of that text
  // canon:kz2nzc — A provision holds at most one confirmed force, withdrawn with a reason before a new one
  // canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
  "a provision's force is confirmed citing its own words; a second waits for the first's withdrawal": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const n = await norm(w, {}, doc);
    await portion(w, n, "12(a)");
    const args = {
      norm: n.id,
      path: "12(a)",
      force: "requires",
      cites: whole(doc),
      detail: null,
      reason: "Its words say shall.",
    };
    const force = await wrote(w, recordForce, args);
    assert.equal(force.force, "requires");
    assert.equal(force.withdrawn, null);
    assert.equal(force.by, "ann");
    refusedWith(await act(w, recordForce, { ...args, force: "allows" }), "force_held");
    const withdrawn = await wrote(w, withdrawFact, { fact: force.id, reason: "Read the wrong subsection." });
    assert.equal(withdrawn.withdrawn.reason, "Read the wrong subsection.");
    refusedWith(await act(w, withdrawFact, { fact: force.id, reason: "Again." }), "fact_withdrawn");
    const again = await wrote(w, recordForce, { ...args, force: "allows" });
    const read = await readOf(w, n.id);
    assert.deepEqual(
      read.forces.map((one) => [one.id, one.force, one.withdrawn?.reason ?? null]),
      [
        [force.id, "requires", "Read the wrong subsection."],
        [again.id, "allows", null],
      ],
    );
  },

  "a force is refused on each of its grounds": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const other = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const n = await norm(w, {}, doc);
    await portion(w, n, "1");
    const cited = await wrote(w, declareNorm, declaration([], { held: { state: "cited", citedBy: whole(doc) } }));
    const args = { norm: n.id, path: "1", force: "requires", cites: whole(doc), detail: null, reason: "Shall." };
    refusedWith(await act(w, recordForce, args, w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, recordForce, { ...args, reason: " " }), "text_malformed");
    refusedWith(await act(w, recordForce, { ...args, norm: "STD-2026-9999" }), "norm_unknown");
    refusedWith(await act(w, recordForce, { ...args, cites: whole(hidden) }, w.ctx.bo), "passage_unknown");
    refusedWith(await act(w, recordForce, { ...args, norm: cited.id }), "text_not_held");
    refusedWith(await act(w, recordForce, { ...args, path: "2" }), "portion_unknown");
    refusedTelling(await act(w, recordForce, { ...args, cites: whole(other) }), "portion_not_in_text", [
      toldPart("within", "whole_text"),
    ]);
    refusedWith(await act(w, recordForce, { ...args, force: "suggests" }), "force_unknown");
    refusedWith(await act(w, recordForce, { ...args, detail: { holder: "x" } }), "detail_not_taken");
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
    await portion(w, policy, "3");
    const kept = await wrote(w, recordForce, {
      ...args,
      norm: policy.id,
      path: "3",
      force: "discretionary",
      detail: { holder: "Harbour Master" },
    });
    assert.deepEqual(kept.detail, { holder: "Harbour Master" });
  },

  // canon:rv52ck — A provision's force is taken from its own words and cited, and the machine never raises it
  // canon:fgppdq — A portion's passage must be part of the norm's held text
  "a force cites its own provision's words, never another's": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const law = await wrote(w, declareNorm, declaration([page(doc, 0), page(doc, 1)], { kind: "statute" }));
    await portion(w, law, "1");
    const force = { norm: law.id, path: "1", force: "requires", detail: null, reason: "It says shall." };
    refusedTelling(await act(w, recordForce, { ...force, cites: page(doc, 1) }), "portion_not_in_text", [
      toldPart("within", "portion_passage"),
    ]);
    assert.equal((await wrote(w, recordForce, { ...force, cites: page(doc, 0) })).path, "1");
  },

  // canon:zpzwpr — A member may record that a held version is known to be in force through a date
  // canon:p49erd — A known-through date is no later than its source's latest retrieval day, except a member's upload, answered as stated
  "a known-through date is no later than the source's latest retrieval day; an upload's is answered as stated": async (
    s,
  ) => {
    const w = await world(s);
    const n = await norm(w);
    const fetched = captured(w, { receivedAt: Date.UTC(2026, 5, 10, 15) });
    const args = {
      norm: n.id,
      through: "2026-06-10",
      source: whole(fetched),
      reason: "Checked the codifier that day.",
    };
    const known = await wrote(w, recordKnownThrough, args);
    assert.equal(known.as, "retrieved");
    refusedWith(await act(w, recordKnownThrough, { ...args, through: "2026-06-11" }), "through_past_retrieval");
    const upload = captured(w);
    const stated = await wrote(w, recordKnownThrough, { ...args, through: "2026-12-01", source: whole(upload) });
    assert.equal(stated.as, "stated");
    const days = async () => (await readOf(w, n.id)).knownThrough;
    assert.deepEqual(await days(), [stated, known]);
    await wrote(w, withdrawFact, { fact: known.id, reason: "The wrong page." });
    assert.deepEqual(
      (await days()).map((one) => [one.id, one.withdrawn?.reason ?? null]),
      [
        [stated.id, null],
        [known.id, "The wrong page."],
      ],
    );
    const cited = await wrote(w, declareNorm, declaration([], { held: { state: "cited", citedBy: whole(upload) } }));
    refusedWith(await act(w, recordKnownThrough, { ...args, norm: cited.id }), "text_not_held");
    refusedWith(await act(w, recordKnownThrough, { ...args, through: "June" }), "date_malformed");
    refusedWith(await act(w, recordKnownThrough, { ...args, reason: "" }), "text_malformed");
    refusedWith(await act(w, recordKnownThrough, { ...args, source: null }), "arguments_malformed");
    refusedWith(await act(w, recordKnownThrough, { ...args, norm: "STD-2026-9999" }), "norm_unknown");
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    refusedWith(await act(w, recordKnownThrough, { ...args, source: whole(hidden) }, w.ctx.bo), "passage_unknown");
    refusedWith(await act(w, recordKnownThrough, args, w.ctx.sessionless), "not_a_member");
    void DAY;
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
  "a portion, force or known-through record resting on a hidden project's material is refused on a team-wide norm":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const n = await released(w, [whole(doc), whole(hidden)], {}, (r) =>
        wrote(w, holdPortion, { norm: r.id, path: "9", passage: whole(hidden), requires: [] }),
      );
      const hold = { norm: n.id, path: "1", passage: whole(doc), requires: [] };
      refusedWith(await act(w, holdPortion, { ...hold, passage: whole(hidden) }), "restriction_refused");
      refusedWith(await act(w, holdPortion, { ...hold, requires: [whole(hidden)] }), "restriction_refused");
      await wrote(w, holdPortion, hold);
      const force = { norm: n.id, path: "9", force: "mandatory", cites: whole(hidden), detail: null, reason: "Shall." };
      refusedWith(await act(w, recordForce, force), "restriction_refused");
      await wrote(w, recordForce, { ...force, path: "1", cites: whole(doc) });
      const known = { norm: n.id, through: "2026-01-10", source: whole(hidden), reason: "Checked the order." };
      refusedWith(await act(w, recordKnownThrough, known), "restriction_refused");
      const law = await norm(w, {}, doc);
      refusedWith(await act(w, recordKnownThrough, { ...known, norm: law.id }), "restriction_refused");
      await wrote(w, recordKnownThrough, { ...known, norm: law.id, source: whole(doc) });
      const kept = await norm(w, { kind: "policy", citation: "HSO 5/21", restrictedTo: [PROJECT_A] }, hidden);
      await wrote(w, holdPortion, { norm: kept.id, path: "1", passage: whole(hidden), requires: [] });
      await wrote(w, recordForce, { ...force, norm: kept.id, path: "1" });
      await wrote(w, recordKnownThrough, { ...known, norm: kept.id });
    },

  "a withdrawal is refused for a fact unknown or unseen, a portion, a blank reason, and a caller not a member": async (
    s,
  ) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const n = await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, hidden);
    await portion(w, n, "1");
    const portionId = (await readOf(w, n.id)).portions[0]?.id;
    const force = { norm: n.id, path: "1", force: "requires", cites: whole(hidden), detail: null, reason: "Shall." };
    const held = await wrote(w, recordForce, force);
    refusedWith(await act(w, withdrawFact, { fact: held.id, reason: "x" }, w.ctx.bo), "fact_unknown");
    refusedWith(await act(w, withdrawFact, { fact: "NRF-nothing", reason: "x" }), "fact_unknown");
    refusedWith(await act(w, withdrawFact, { fact: portionId, reason: "x" }), "fact_unknown");
    refusedWith(await act(w, withdrawFact, { fact: held.id, reason: "" }), "text_malformed");
    refusedWith(await act(w, withdrawFact, { fact: held.id, reason: "x" }, w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, withdrawFact, { fact: held.id }), "arguments_malformed");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a fact's id is held to a call only while the call may see the document its passage lies in": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    let open = { id: "" };
    let fenced = { id: "" };
    const n = await released(w, [whole(doc), whole(hidden)], {}, async (r) => {
      open = await wrote(w, holdPortion, { norm: r.id, path: "1", passage: whole(doc), requires: [] });
      fenced = await wrote(w, holdPortion, { norm: r.id, path: "2", passage: whole(hidden), requires: [] });
    });
    const seen = (id: string, who: "ann" | "bo") => heldAndVisible(w.intake.hold, w.ctx[who], id as Id<string>).ok;
    assert.equal(seen(open.id, "bo"), true);
    assert.equal(seen(fenced.id, "ann"), true);
    assert.equal(seen(fenced.id, "bo"), false);
    assert.deepEqual(
      (await readOf(w, n.id, w.ctx.bo)).portions.map((one) => one.id),
      [open.id],
    );
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a portion held before who held it was kept is read on, its holder and instant not stated": async (s) => {
    // The table as its first step made it.
    const first = value(
      declareTable({
        name: "portion",
        mode: "append-only",
        key: ["id"],
        purge: "clear",
        exportClass: "exported",
        bundleColumn: null,
        migrations: [
          {
            step: 1,
            statements: (t) => [
              sql`CREATE TABLE ${t} (id TEXT NOT NULL, norm TEXT NOT NULL, path TEXT NOT NULL, passage TEXT NOT NULL, requires TEXT NOT NULL)`,
              sql`CREATE UNIQUE INDEX ${t}_by_path ON ${t} (norm, path)`,
            ],
          },
        ],
      }),
    );
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const store = value(openStore(s.storage, value(parseStoreName("ellery-team")), testClock(), randomness));
    // The norm table as its first step made it too, so this release adds to it what is held of a proposal's project.
    const norms = value(
      declareTable({
        name: "norm",
        mode: "append-only",
        key: ["id"],
        purge: "clear",
        exportClass: "exported",
        bundleColumn: null,
        migrations: NORM.migrations.slice(0, 1),
      }),
    );
    const tables = TABLES.map((one) => (one === PORTION ? first : one === NORM ? norms : one));
    const own = value(bindPackage(store, { ...NORMS_PACKAGE, tables }));
    const passage = page("DOC-2026-0001", 1);
    const [id, on] = ["NRF-2026-9001", `STD-2026-${"a".repeat(16)}`];
    const attribution = { producedBy: { component: NORMS_PACKAGE.name, version: "0.0.9" }, actor: actor("bo") };
    value(
      transact(own, attribution, (tx) => {
        value(append(tx, FACT, { id, kind: "portion", norm: on }));
        return append(tx, first, { id, norm: on, path: "1", passage: JSON.stringify(passage), requires: "[]" });
      }),
    );
    // The same store under this release, its document and norm made with the ids the row names: the norm's is drawn
    // of zeros, which draw the letter "a".
    let zeros = false;
    const w = await world(s, { draws: (bytes) => (zeros ? bytes.fill(0) : crypto.getRandomValues(bytes)) });
    const doc = captured(w);
    assert.equal(doc, passage.document);
    zeros = true;
    const n = await norm(w, {}, doc);
    zeros = false;
    assert.equal(n.id, on);
    const later = { norm: n.id, path: "2", passage: page(doc, 2), requires: [] };
    await wrote(w, holdPortion, later);
    assert.deepEqual(
      (await readOf(w, n.id)).portions.map((one) => [one.path, one.passage, one.by]),
      [
        ["1", passage, null],
        ["2", page(doc, 2), "ann"],
      ],
    );
    // No one can be named as who recorded the earlier one's passage, so none is.
    const ask = { document: doc, extents: [page(doc, 1).extent as never, page(doc, 2).extent as never], limit: 5 };
    assert.deepEqual(
      value(recordedAtIn(w.reader, w.ctx.ann, NORMS_PACKAGE.name, ask)).items.map((one) => one.extent),
      [page(doc, 2).extent],
    );
  },
});
