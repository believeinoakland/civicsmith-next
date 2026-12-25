// The states of a draft, walked act by act: what each does to its words, the evidence in its copy and its readers' links,
// in one commit; and what the package that gives the copy is answered and tells.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { deleteEdition, newCase, publish, seal } from "./editions.ts";
import { actor, id, leftOut, MINE, MINUTE, says, TIPS, value, type World, world } from "./support.ts";

const PAPER = id("INFO-2026-aaaaaaaaaaaaaaaa");
const published = async (w: World, of?: Id<"CASE">, title = "The harbor lease") =>
  publish(w, { project: TIPS, question: await w.question("Was the lease put to a vote?"), papers: [PAPER] }, of, {
    title,
  });
/** What stands of a draft, for a row of the table: whether evidence stands, how many links are live, how many versions are
 *  kept, and its words. */
const standing = async (w: World, draft: string) => {
  const { items } = await w.done("bo", C.keptVersions, { project: TIPS, draft, after: null, limit: 50 });
  const { parts, readers } = await w.shown(draft);
  const words = Object.fromEntries(Object.entries(parts).map(([part, { words: its }]) => [part, its]));
  return { drawn: w.copies.drawn.has(draft), links: readers, kept: items.length, words };
};
/** Runs an act and answers what the keeper of copies was asked in it, in order, and of a draft that stood how. */
const askedIn = async (w: World, act: () => unknown) => {
  const before = w.copies.asked.length;
  await act();
  return w.copies.asked.slice(before).map(({ what, stands }) => `${what} ${stands}`);
};

export const Cases = casesObject({
  // canon:fef1ad — The outside reviewer
  // canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "each act does to the words, the evidence, the links and the versions what the table of a draft's states says":
    async (state, env) => {
      const w = await world(state, env);
      w.here.hold = true;
      const { case: of } = await published(w);
      let draft = "";
      const redrawn = ["takeAway new_case", "evidence new_case"];
      const begun = await askedIn(w, async () => {
        draft = await w.start({ title: "The lease" });
      });
      assert.deepEqual(begun, redrawn);
      const { words, ...first } = await standing(w, draft);
      assert.deepEqual([first, words.title], [{ drawn: true, links: 0, kept: 0 }, "The lease"]);

      // Words written: the links stay, and the part written over is kept.
      w.link(draft);
      assert.deepEqual(await askedIn(w, () => w.write(draft, { title: "The harbor lease" })), redrawn);
      assert.deepEqual({ ...(await standing(w, draft)), words: null }, { drawn: true, links: 1, kept: 1, words: null });
      const sentence = says("It was leased.", { as: "fact" }) as never;
      const proposal = { project: TIPS, draft, is: "account", framing: "in_time", sentences: [sentence] };
      const made = await w.done("run", C.proposeDrafting, { request: null, proposal } as never);
      const over = w.held(draft).parts.account.stamp;
      const taking = { project: TIPS, proposal: String(made.proposal), taken: { uptake: "as_proposed" }, over };
      assert.deepEqual(await askedIn(w, () => w.done("bo", C.takeUpDrafting, taking as never)), redrawn);

      // Named: nothing of the copy moves, and a draft that loses its name is kept whole.
      const [ours, as] = [w.held(draft), { case: newCase(w), edition: 1 }];
      assert.deepEqual(await askedIn(w, async () => value(await w.name(draft, as))), []);
      assert.deepEqual([w.held(draft).change, (await standing(w, draft)).kept], [ours.change, 1]);
      const beside = await w.start({ title: "Another" });
      value(await w.name(beside, as));
      assert.deepEqual((await standing(w, draft)).kept, 3);
      value(await w.name(draft, as));

      // Moved to another case: asked of the draft as it stood, and drawn for the one it now is for.
      await w.write(draft, { title: "The lease again" });
      const before = await standing(w, draft);
      const move = { project: TIPS, draft, case: of, from: { as: "new_case" } } as const;
      const moving = await askedIn(w, () => w.done("ann", C.setDraftCase, move));
      assert.deepEqual(moving, ["endLinks new_case", "takeAway new_case", "evidence next_edition"]);
      const after = await standing(w, draft);
      assert.deepEqual([after.words, after.links, after.drawn], [before.words, 0, true]);
      // The title and the account as they stood: the account at the stamp it was kept at already.
      assert.equal(after.kept, before.kept + 1);
      assert.equal(C.draftNaming(w.caseDrafts, TIPS, draft as C.CaseDraftId), null);
      assert.deepEqual(await askedIn(w, () => w.done("ann", C.setDraftCase, move)), ["ask next_edition"]);

      // Set aside and taken up: the evidence stays for members, and no link comes back.
      w.link(draft);
      const at = { project: TIPS, draft };
      assert.deepEqual(await askedIn(w, () => w.done("ann", C.setDraftAside, at)), ["endLinks next_edition"]);
      assert.deepEqual(await askedIn(w, () => w.done("bo", C.takeUpDraft, at)), []);
      assert.deepEqual(await standing(w, draft), after);

      // Published: its words are fixed, the evidence stays, and one beside it is for the edition after.
      const second = { case: of, edition: 2 };
      const late = await w.start({ case: of });
      value(await w.name(draft, second));
      w.link(draft);
      await published(w, of);
      const closing = () => value(C.draftWasPublished(w.caseDrafts, TIPS, draft as C.CaseDraftId, second));
      assert.deepEqual(await askedIn(w, closing), ["endLinks published"]);
      assert.deepEqual(await askedIn(w, closing), []);
      assert.deepEqual(await standing(w, draft), after);
      assert.deepEqual(w.held(late).stands, { as: "next_edition", case: of, edition: 3 });

      // Words taken out: the caller takes the evidence away, and is not asked to from here; a version goes with its part.
      assert.deepEqual(await askedIn(w, () => w.takeOut(draft, [{ at: "part", part: "title" }])), []);
      const { kept, words: left } = await standing(w, draft);
      assert.deepEqual([left.title, kept < after.kept], [null, true]);
      // The hold ends: what no hold covers goes, and nothing else moves.
      w.here.hold = false;
      const { change } = w.held(draft);
      assert.deepEqual(await askedIn(w, () => C.draftHoldReleased(w.caseDrafts, TIPS)), []);
      assert.deepEqual([(await standing(w, draft)).kept, w.held(draft).change], [0, change]);
    },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "an act and what its copy loses are one commit: a throw of the keeper undoes the act, but for a drawing after it":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of } = await published(w);
      const draft = await w.start({ title: "The lease" });
      w.link(draft);
      const at = { project: TIPS, draft };
      const [title] = await w.puts(draft, { title: "Another" });
      const write = () => w.done("ann", C.writeDraft, { ...at, parts: title === undefined ? [] : [title] });
      const move = () => w.done("ann", C.setDraftCase, { ...at, case: of, from: { as: "new_case" } });
      const before = [w.held(draft), await w.done("bo", C.drafts, { project: TIPS, after: null, limit: 10 })];
      for (const [fails, act] of [
        ["takeAway", () => w.start()],
        ["takeAway", write],
        ["takeAway", move],
        ["endLinks", move],
        ["endLinks", () => w.done("ann", C.setDraftAside, at)],
      ] as const) {
        w.copies.fails = fails;
        await assert.rejects(act);
        w.copies.fails = null;
        // The stand-in keeps no rows, so what it noted as ended is put back by hand.
        for (const link of w.copies.links) link.ended = null;
        const list = await w.done("bo", C.drafts, { project: TIPS, after: null, limit: 10 });
        assert.deepEqual([w.held(draft), list], before);
      }
      w.copies.fails = "evidence";
      assert.equal((await write()).drawn, false);
      assert.equal((await w.shown(draft)).title, "Another");
    },

  "the keeper is asked what a member sees and which comments stand before an act writes anything": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "The lease" });
    w.copies.comments.add(`${draft} comment-1`);
    const cites = [{ to: "material", document: "INFO-1", capture: null }];
    const parts = await w.puts(draft, { title: "Another", account: [says("So.", { cites })], comments: ["comment-1"] });
    const stood: unknown[] = [];
    w.copies.asking = () => stood.push(w.held(draft).parts.title.words);
    await w.done("bo", C.writeDraft, { project: TIPS, draft, parts });
    assert.ok(stood.length >= 2 && stood.every((title) => title === "The lease"), JSON.stringify(stood));
    assert.equal(w.held(draft).parts.title.words, "Another");
  },

  "until there is a keeper of copies no draft is begun or read, and there is one": async (state, env) => {
    const w = await world(state, env, { keeper: false });
    const list = { project: TIPS, after: null, limit: 10 };
    await assert.rejects(() => w.start({ title: "The lease" }));
    assert.deepEqual((await w.done("bo", C.drafts, list)).items, []);
    assert.deepEqual(C.registerCopyKeeper(w.caseDrafts, w.keeper), { ok: true, value: true });
    assert.deepEqual(C.registerCopyKeeper(w.caseDrafts, w.keeper), { ok: false, code: "copy_keeper_registered" });
    await w.start({ title: "The lease" });
    assert.equal((await w.done("bo", C.drafts, list)).items.length, 1);
  },

  // canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a draft is given whole to who has joined its project, and is none to anybody else": async (state, env) => {
    const w = await world(state, env);
    const hidden = await w.question("Who tipped us?", MINE);
    const draft = await w.start({}, "ann");
    await w.write(draft, { findings: [{ role: "relied_on", question: hidden }] }, "ann");
    const reached = async (
      who: "ann" | "bo" | "run" | "cy" | "eve" | "stranger",
      project: string | null,
      of: unknown,
    ) => {
      const found = C.draftReached(w.caseDrafts, await w.as(who), project, of);
      return found.ok ? found.value : found.code;
    };
    const whole = w.held(draft);
    assert.equal(whole.parts.findings.words?.[0]?.question, hidden);
    assert.deepEqual(await reached("ann", null, draft), { ...whole, owner: true });
    for (const who of ["bo", "run"] as const)
      assert.deepEqual(await reached(who, TIPS, draft), { ...whole, owner: false });
    for (const who of ["cy", "eve", "stranger"] as const)
      for (const project of [TIPS, null]) assert.equal(await reached(who, project, draft), "draft_unknown");
    assert.equal(await reached("ann", MINE, draft), "draft_unknown");
    assert.equal(await reached("ann", TIPS, { draft }), "draft_unknown");
    assert.equal(C.draftHeld(w.caseDrafts, MINE, draft), null);
  },

  // canon:cs1yvh — A draft is bound to its case only by the publisher's named act
  "a draft named for an edition, set aside and then published from is published for good, and set aside no more":
    async (state, env) => {
      const w = await world(state, env);
      const as = { case: newCase(w), edition: 1 };
      const draft = await w.start({ title: "The lease" });
      value(await w.name(draft, as));
      await w.done("ann", C.setDraftAside, { project: TIPS, draft });
      await published(w, as.case);
      assert.deepEqual([w.held(draft).stands.as, w.held(draft).aside], ["published", false]);
      assert.equal(await w.refused("bo", C.takeUpDraft, { project: TIPS, draft }), "draft_not_aside");
    },

  // canon:vsvryq — A review copy's date is the date of its last change of any kind
  // canon:8rgn3f — A review copy's author does not move with its date
  "what joins a copy dates it and puts the draft first, and evidence drawn over the last change leaves what that was":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start();
      await w.write(draft, { left_out: leftOut("All of it.") });
      await w.start();
      const through = w.link(draft);
      const last = async () => {
        const [first] = (await w.done("bo", C.drafts, { project: TIPS, after: null, limit: 1 })).items;
        w.clock.advance(MINUTE);
        return first?.draft === draft ? [first.lastChange.what, first.lastChange.by, first.author] : null;
      };
      const [bo, dee] = [actor("bo"), actor("dee")];
      assert.equal(await last(), null);
      w.joined(draft, { what: "comment", by: dee, through: null });
      assert.deepEqual(await last(), ["comment", { member: "dee" }, "bo"]);
      w.joined(draft, { what: "acknowledgment", by: dee, through });
      const byReader = { recipient: "Rosa Lind", recordedBy: "dee" };
      assert.deepEqual(await last(), ["acknowledgment", byReader, "bo"]);
      const { change, lastChange } = w.held(draft);
      w.joined(draft, { what: "evidence", by: bo, over: change });
      const now = w.held(draft);
      assert.deepEqual([now.lastChange.what, now.lastChange.by], ["acknowledgment", byReader]);
      assert.ok(now.lastChange.at > lastChange.at && now.change !== change);
      // Over a change that is the last no more, or as an act by itself, it is the change.
      w.joined(draft, { what: "evidence", by: bo, over: change });
      assert.deepEqual(await last(), ["evidence", { member: "bo" }, "bo"]);
      w.joined(draft, { what: "evidence", by: dee, over: null });
      assert.deepEqual(await last(), ["evidence", { member: "dee" }, "bo"]);
    },

  // canon:9gnsh8 — Whoever would build on an edition from which a document was removed is told so, and encouraged to rely on the next edition
  "a draft of a next edition says what was taken since from the edition before it, and why": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const [draft, first] = [await w.start({ case: of }), await w.start()];
    const before = async (one: string) => (await w.shown(one)).before;
    assert.equal(await before(draft), null);
    await seal(w, of, [{ part: "field", edition: 1, at: "title" }]);
    const taken = await before(draft);
    assert.ok(taken !== null && "by" in taken);
    assert.deepEqual([taken.by.map(({ is }) => is), taken.conclusions, taken.next], [["ordered"], "unchanged", null]);
    assert.equal(await before(first), null);
    const { case: gone } = await published(w, undefined, "The dues");
    const after = await w.start({ case: gone });
    await deleteEdition(w, gone);
    const whole = await before(after);
    assert.ok(whole !== null && "deleted" in whole);
    assert.deepEqual([whole.deleted.ground, whole.deleted.reason], ["court_order", "A judge ordered it deleted."]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a draft that cites a document, as it stands, in a version kept or in what is proposed, rests on it outside its project":
    async (state, env) => {
      const w = await world(state, env);
      const [cites, names, none] = [await w.start(), await w.start(), await w.start()];
      const [open, decided] = [await w.start(), await w.start()];
      const sentence = says("It says so.", { cites: [{ to: "material", document: "INFO-1", capture: null }] });
      await w.write(cites, { account: [sentence] });
      await w.write(names, { people: [{ key: null, name: "Ana Ruiz", basis: "act", cites: sentence.cites }] });
      const proposed = async (draft: string) => {
        const proposal = { is: "account", project: TIPS, draft, framing: "in_time", sentences: [sentence] };
        return (await w.done("run", C.proposeDrafting, { request: null, proposal } as never)).proposal;
      };
      await proposed(open);
      const aside = await proposed(decided);
      await w.done("bo", C.setDraftingAside, { project: TIPS, proposal: aside, reason: null } as never);
      const reader = C.draftsResting(w.caseDrafts);
      const resting = (document = "INFO-1", within = MINE) =>
        [...(reader([document as never], [within], [MINE, TIPS]) ?? [])].map(String).sort();
      const all = [cites, names, open, decided].map(String).sort();
      assert.deepEqual([resting(), all.includes(none)], [all, false]);
      assert.deepEqual([resting("INFO-1", TIPS), resting("INFO-2")], [[], []]);
      // So does one that cites it no longer, while a version kept of it does, though the hold on it was released.
      w.here.hold = true;
      await w.write(cites, { account: null });
      await w.write(names, { people: null });
      w.here.hold = false;
      assert.deepEqual(resting(), all);
      C.draftHoldReleased(w.caseDrafts, TIPS);
      assert.deepEqual(resting(), [open, decided].map(String).sort());
    },
});
