// Taking words out of a draft for good, within the expunging of the package that gives its copy; and that what a purge or
// a start does is what the contract says.
import assert from "node:assert/strict";
import { exportTombstones, nameExporter, parseStoreName, purge } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { newCase, publish } from "./editions.ts";
import { DUES, id, leftOut, says, TIPS, value, world } from "./support.ts";

/** Holds that no row of the package has a word. */
function noWordOf(state: DurableObjectState, word: string): void {
  const { sql } = state.storage;
  for (const { name } of sql.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%case_drafts%'"))
    assert.equal(JSON.stringify(sql.exec(`SELECT * FROM "${name}"`).toArray()).includes(word), false, String(name));
}

export const Cases = casesObject({
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  "a part goes only once a case was published from the draft, and nothing of it is begun again": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "The harbor lease" });
    const scope = "It covers one lease.";
    await w.write(draft, { scope: [says(scope, { as: "own_reason" })], left_out: leftOut("We left out Vera Holt.") });
    const part = (name: C.DraftPart) => w.takeOut(draft, [{ at: "part", part: name }]);
    assert.deepEqual(await part("scope"), { code: "changed_first", place: 0 });
    const as = { case: newCase(w), edition: 1 };
    value(await w.name(draft, as));
    const question = await w.question("Was it put to a vote?");
    await publish(w, { project: TIPS, question, papers: [id("INFO-2026-aaaaaaaaaaaaaaaa")] }, as.case);
    value(C.draftWasPublished(w.caseDrafts, TIPS, draft as C.CaseDraftId, as));
    const { stamp } = (await w.shown(draft)).parts.scope;
    const { change } = w.held(draft);
    assert.equal(await part("scope"), "gone");
    const { parts, lastChange } = await w.shown(draft);
    assert.deepEqual([parts.scope.words, parts.scope.removed?.by, parts.scope.by], [null, "bo", "bo"]);
    assert.deepEqual([lastChange.what, w.held(draft).change > change], ["words", true]);
    assert.notEqual(parts.scope.stamp, stamp);
    const nothing = { code: "nothing_there", place: 0 };
    assert.deepEqual([await part("scope"), await part("account")], [nothing, nothing]);
    const exporter = value(nameExporter(w.store, C.CASE_DRAFTS_PACKAGE.name));
    const left = value(exportTombstones(exporter, "project", 0, 100)).tombstones;
    assert.deepEqual(
      left.map((one) => [String(one.table), one.project, one.by]),
      [["part_words", TIPS, "bo"]],
    );
    // A refusal of one place undoes what went before it.
    const [title, account] = (["title", "account"] as const).map((one) => ({ at: "part", part: one }) as const);
    assert.deepEqual(await w.takeOut(draft, title && account ? [title, account] : []), { ...nothing, place: 1 });
    assert.equal((await w.shown(draft)).title, "The harbor lease");
    const next = await w.start({ case: as.case });
    assert.equal((await w.shown(next)).parts.scope.words, null);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "the flags on an account go with it, open and decided, and no word of why is left": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    await w.write(draft, { account: [says("Vera Holt signed it."), says("It was leased.")] });
    const flag = async (sentence: number) => {
      const over = (await w.shown(draft)).parts.account.stamp;
      const flags = [{ sentence, why: "Nothing shows that Vera Holt did." }];
      const proposal = { project: TIPS, draft, is: "flags", over, flags };
      return (await w.done("run", C.proposeDrafting, { request: null, proposal } as never)).proposal;
    };
    const aside = { project: TIPS, proposal: await flag(0), reason: "Vera Holt did sign." };
    await w.done("bo", C.setDraftingAside, aside as never);
    await flag(0);
    await flag(1);
    const open = () => w.done("bo", C.openDraftings, { project: TIPS, request: null, after: null, limit: 10 });
    assert.equal((await open()).length, 2);
    const as = { case: newCase(w), edition: 1 };
    value(await w.name(draft, as));
    const question = await w.question("Was it put to a vote?");
    await publish(w, { project: TIPS, question, papers: [id("INFO-2026-aaaaaaaaaaaaaaaa")] }, as.case);
    value(C.draftWasPublished(w.caseDrafts, TIPS, draft as C.CaseDraftId, as));
    assert.equal(await w.takeOut(draft, [{ at: "part", part: "account" }]), "gone");
    assert.deepEqual(await open(), []);
    noWordOf(state, "Vera Holt");
  },

  "a proposal goes whole, open or decided, and only for who sees all it names": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    const cites = [{ to: "calculation", calculation: "CALC-SECRET" }];
    const sentences = [says("Vera Holt added it up.", { as: "fact", cites })];
    const proposal = { project: TIPS, draft, is: "account", framing: "in_time", sentences };
    const held = async () =>
      String((await w.done("run", C.proposeDrafting, { request: null, proposal } as never)).proposal);
    const [open, decided] = [await held(), await held()];
    const takeOut = (one: string) => w.takeOut(draft, [{ at: "proposal", proposal: one }]);
    const nothing = { code: "nothing_there", place: 0 };
    await w.done("bo", C.setDraftingAside, { project: TIPS, proposal: decided, reason: "Vera Holt again." } as never);
    w.copies.hidden.add("CALC-SECRET");
    for (const one of [open, decided]) assert.deepEqual(await takeOut(one), nothing);
    w.copies.hidden.clear();
    for (const one of [open, decided]) assert.deepEqual([await takeOut(one), await takeOut(one)], ["gone", nothing]);
    const asked = { project: TIPS, request: null, after: null, limit: 10 };
    assert.deepEqual(await w.done("bo", C.openDraftings, asked), []);
    assert.deepEqual(await w.done("bo", C.openDraftings, { ...asked, aside: true }), []);
    noWordOf(state, "Vera Holt");
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "the proposals that name something since gone go, open and decided, though nobody is shown one": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start();
    const held = async (text: string, ...calculations: readonly string[]) => {
      const cites = calculations.map((calculation) => ({ to: "calculation", calculation }));
      const sentences = [says(text, { as: "fact", cites })];
      const proposal = { project: TIPS, draft, is: "account", framing: "in_time", sentences };
      return String((await w.done("run", C.proposeDrafting, { request: null, proposal } as never)).proposal);
    };
    const decided = await held("Vera Holt added it up.", "CALC-GONE");
    await w.done("bo", C.setDraftingAside, { project: TIPS, proposal: decided, reason: "Vera Holt again." } as never);
    await held("Vera Holt added it twice.", "CALC-GONE", "CALC-HELD");
    const hidden = await held("Rosa Lind added it too.", "CALC-GONE", "CALC-SECRET");
    const seen = await held("Rosa Lind added this.", "CALC-HELD");
    const sweep = () => w.takeOut(draft, [{ at: "proposals_of_gone" }]);
    const nothing = { code: "nothing_there", place: 0 };
    // What is hidden from the member alone, or can't be told, is not gone.
    w.copies.hidden.add("CALC-SECRET");
    assert.deepEqual(await sweep(), nothing);
    w.copies.gone.add("CALC-GONE");
    w.copies.canTell = false;
    assert.deepEqual(await sweep(), nothing);
    w.copies.canTell = true;
    assert.deepEqual(await w.takeOut(draft, [{ at: "proposal", proposal: decided }]), nothing);
    assert.deepEqual([await sweep(), await sweep()], ["gone", nothing]);
    noWordOf(state, "Vera Holt");
    // The one that names a hidden thing too is there for whoever may see that.
    w.copies.hidden.clear();
    assert.deepEqual([await sweep(), await sweep()], ["gone", nothing]);
    assert.deepEqual(await w.takeOut(draft, [{ at: "proposal", proposal: hidden }]), nothing);
    const asked = { project: TIPS, request: null, after: null, limit: 10 };
    assert.deepEqual(
      (await w.done("bo", C.openDraftings, asked)).map((one) => String(one.id)),
      [seen],
    );
  },

  "a purge of one project leaves no draft of it, and every other project's": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "The harbor lease" });
    const other = (await w.done("cy", C.startDraft, { project: DUES, case: null, title: "The dues" })).draft;
    const name = value(parseStoreName("oakland-team"));
    value(await purge(w.store, name, { form: "bundle", bundle: TIPS }));
    assert.equal(await w.refused("bo", C.readDraft, { project: TIPS, draft }), "draft_unknown");
    assert.equal((await w.done("cy", C.readDraft, { project: DUES, draft: other })).title, "The dues");
    await w.settle();
  },

  "it does not start where a package it registers with refuses, and says which": async (state, env) => {
    const w = await world(state, env);
    const again = C.startCaseDrafts(w.draftsStart);
    assert.deepEqual(again, {
      ok: false,
      code: "registration_refused",
      package: "kernel/scheduler",
      packageCode: "registry_closed",
    });
  },
});
