// What a draft stands for: moved to another case, set aside, begun from a published one, and closed by the edition
// published from it.
import assert from "node:assert/strict";
import { needs } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "./both.ts";
import { type About, newCase, publish } from "./editions.ts";
import { type CallerName, id, LEAVES, leftOut, SECOND, says, TIPS, value, type World, world } from "./support.ts";

const PAPER = id("INFO-2026-aaaaaaaaaaaaaaaa");
const about = async (w: World): Promise<About> => ({
  project: TIPS,
  question: await w.question("Was the lease put to a vote?"),
  papers: [PAPER],
});
const PAGE = { after: null, limit: 10 };
const NEW = { as: "new_case" } as const;
/** The two packages whose acts are on a draft. */
const OWNERS = [C.CASE_DRAFTS_PACKAGE.name, C.REVIEW_COPIES_PACKAGE.name];

export const Cases = casesObject({
  // canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
  // canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
  "moving a draft ends its links and its readings for good, though it is moved back": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await publish(w, await about(w));
    const draft = await w.start();
    await w.write(draft, { left_out: leftOut("We left out the minutes.") });
    const link = await w.link(draft);
    const statement = (await w.shown(draft)).parts.left_out.stamp;
    const before = await w.send(link, { is: "acknowledgment", statement, words: "I read it." });
    const late = await w.send(link, { is: "acknowledgment", statement, words: "I read it again." });
    await w.record(before);
    await w.done("dee", C.acknowledgeStatement, { project: TIPS, draft, statement, words: "I read it too." });
    assert.equal((await w.copy(draft)).readings.read.length, 2);

    w.clock.advance(SECOND);
    const move = { project: TIPS, draft, case: of, from: NEW };
    const next = { as: "next_edition", case: of, edition: 2 } as const;
    // While a link is live only an owner may, since it ends the link.
    assert.equal(await w.refused("bo", C.setDraftCase, move), "not_an_owner");
    assert.equal(await w.refused("ann", C.setDraftCase, { ...move, from: next }), "draft_moved");
    const elsewhere = "CASE-2026-zzzzzzzzzzzzzzzz";
    assert.equal(await w.refused("ann", C.setDraftCase, { ...move, case: elsewhere }), "case_unknown");
    const moved = await w.done("ann", C.setDraftCase, move);
    assert.deepEqual(moved, { draft, stands: next, grantsEnded: 1, drawn: true });
    assert.equal((await w.shown(draft)).lastChange.what, "case");
    assert.equal(await w.refused("stranger", C.openReviewCopy, link), "link_unknown");
    const again = await w.done("ann", C.setDraftCase, move);
    assert.deepEqual([again.stands, again.grantsEnded], [next, 0]);

    const back = await w.done("bo", C.setDraftCase, { project: TIPS, draft, case: null, from: next });
    assert.deepEqual([back.stands, back.grantsEnded], [NEW, 0]);
    assert.equal(await w.refused("stranger", C.openReviewCopy, link), "link_unknown");
    const { readings, copy } = await w.copy(draft);
    assert.deepEqual([readings.writer, readings.read], ["bo", []]);
    assert.notEqual(copy.statement?.stamp, statement);
    assert.deepEqual(
      copy.statement?.sentences.map(({ text }) => text),
      ["We left out the minutes."],
    );
    assert.deepEqual(await w.record(late), { draft, comment: null, counts: false });
    assert.deepEqual((await w.copy(draft)).readings.read, []);
    const { items } = await w.done("bo", C.grants, { project: TIPS, draft, after: null, limit: 10 });
    assert.deepEqual(
      [items[0]?.ended?.how, items[0]?.ended && "by" in items[0].ended && items[0].ended.by],
      ["draft_moved", "ann"],
    );
  },

  "a draft set aside is kept with its links ended, refuses what would change it, and is taken up as it was": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start();
    await w.write(draft, { title: "The lease", left_out: leftOut("All of it.") });
    const link = await w.link(draft);
    const at = { project: TIPS, draft };
    const parts = await w.puts(draft, { title: "Another" });
    const statement = (await w.shown(draft)).parts.left_out.stamp;
    assert.equal(await w.refused("bo", C.takeUpDraft, at), "draft_not_aside");
    assert.equal(await w.refused("bo", C.setDraftAside, at), "not_an_owner");
    assert.deepEqual(await w.done("ann", C.setDraftAside, at), { draft, grantsEnded: 1 });
    assert.equal(await w.refused("stranger", C.openReviewCopy, link), "link_unknown");
    assert.equal((await w.shown(draft)).aside, true);
    assert.equal((await w.copy(draft)).copy.words.title, "The lease");
    const asked = { ...at, is: "flags" } as const;
    const sentence = says("It was leased.", { as: "fact" }) as never;
    const proposal = { ...at, is: "account", framing: "in_time", sentences: [sentence] } as const;
    for (const refused of [
      w.refused("bo", C.writeDraft, { ...at, parts }),
      w.refused("bo", C.setDraftCase, { ...at, case: null, from: NEW }),
      w.refused("bo", C.drawCopy, at),
      w.refused("bo", C.setDraftAside, at),
      w.refused("ann", C.grantReview, { ...at, recipient: "Rosa Lind", lastDay: null }),
      w.refused("dee", C.commentOnDraft, { ...at, on: null, text: "So." }),
      w.refused("dee", C.acknowledgeStatement, { ...at, statement, words: "I read it." }),
      w.refused("bo", C.askForDrafting, asked),
      w.refused("run", C.proposeDrafting, { request: null, proposal }),
    ])
      assert.equal(await refused, "draft_aside");
    const named = await w.name(draft, { case: newCase(w), edition: 1 });
    assert.equal(named.ok ? "" : named.code, "draft_aside");
    await w.done("bo", C.takeUpDraft, at);
    assert.equal(await w.refused("stranger", C.openReviewCopy, link), "link_unknown");
    assert.equal(await w.refused("bo", C.writeDraft, { ...at, parts }), "accepted");
  },

  // canon:cs1yvh — A draft is bound to its case only by the publisher's named act
  "a draft is closed by the edition published from it, and another's links for that edition end with it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const it = await about(w);
    const { case: of } = await publish(w, it);
    const [draft, beside] = [await w.start({ case: of }), await w.start({ case: of })];
    await w.write(draft, { left_out: leftOut("We left out the minutes.") });
    const [mine, theirs] = [await w.link(draft), await w.link(beside)];
    const second = { case: of, edition: 2 };
    const parts = await w.puts(draft, { title: "Another" });
    value(await w.name(draft, second));
    assert.equal(await w.refused("stranger", C.openReviewCopy, mine), "accepted");
    await publish(w, it, of);

    // The edition closes both from its own commit, before this package is told of it.
    for (const told of [false, true]) {
      if (told) {
        assert.deepEqual(C.draftWasPublished(w.caseDrafts, TIPS, draft as C.CaseDraftId, second), {
          ok: true,
          value: true,
        });
        assert.deepEqual(C.draftWasPublished(w.caseDrafts, TIPS, draft as C.CaseDraftId, second), {
          ok: true,
          value: true,
        });
      }
      const { stands } = await w.shown(draft);
      assert.deepEqual(stands, { as: "published", ...second });
      assert.deepEqual((await w.shown(beside)).stands, { as: "next_edition", case: of, edition: 3 });
      for (const link of [mine, theirs])
        assert.equal(await w.refused("stranger", C.openReviewCopy, link), "link_unknown");
      const at = { project: TIPS, draft };
      const statement = (await w.shown(draft)).parts.left_out.stamp;
      for (const refused of [
        w.refused("bo", C.writeDraft, { ...at, parts }),
        w.refused("bo", C.setDraftCase, { ...at, case: null, from: stands }),
        w.refused("bo", C.drawCopy, at),
        w.refused("bo", C.setDraftAside, at),
        w.refused("ann", C.grantReview, { ...at, recipient: "Rosa Lind", lastDay: null }),
        w.refused("dee", C.commentOnDraft, { ...at, on: null, text: "So." }),
        w.refused("dee", C.acknowledgeStatement, { ...at, statement, words: "I read it." }),
        w.refused("bo", C.askForDrafting, { ...at, is: "flags" }),
      ])
        assert.equal(await refused, "draft_published");
      const { copy } = await w.copy(draft);
      assert.deepEqual([copy.edition, copy.drawn.drawn], [second, true]);
      for (const one of [draft, beside]) {
        const { items } = await w.done("bo", C.grants, { project: TIPS, draft: one, after: null, limit: 10 });
        assert.equal(items[0]?.ended?.how, "edition_published");
      }
    }
    // A link made for the edition after is another, and that one is live.
    assert.equal(await w.refused("stranger", C.openReviewCopy, await w.link(beside)), "accepted");
    const exported = { project: TIPS, draft, credit: null, told: LEAVES };
    assert.equal(await w.refused("bo", C.exportReviewCopy, exported), "accepted");
  },

  // canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
  "what each act on a draft, a link or a thing sent needs is published for whoever asks": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    const link = await w.link(draft);
    const item = await w.send(link, { is: "comment", on: null, text: "So." });
    const of = async (who: CallerName, kind: string, on: string) => {
      const answered = await needs(w.above, await w.as(who), { kind: kind as never, id: id(on) });
      const mine = answered.filter(({ op }) => OWNERS.includes(op.owner));
      return Object.fromEntries(mine.map(({ op, refusals }) => [op.name, refusals.map((one) => String(one.code))]));
    };
    const free = { write_case_draft: [], grant_review: ["not_an_owner"], comment_on_case_draft: [] };
    const some = (all: Record<string, readonly string[]>) =>
      Object.fromEntries(Object.keys(free).map((name) => [name, all[name]]));
    assert.deepEqual(some(await of("bo", "case_draft", draft)), free);
    assert.ok(Object.values(await of("cy", "case_draft", draft)).every(([code]) => code === "draft_unknown"));
    await w.done("ann", C.setDraftAside, { project: TIPS, draft });
    w.here.idle.add("bo");
    assert.deepEqual(some(await of("bo", "case_draft", draft)), {
      write_case_draft: ["capability_missing", "draft_aside"],
      grant_review: ["not_an_owner", "draft_aside"],
      comment_on_case_draft: ["draft_aside"],
    });
    assert.deepEqual(await of("bo", "review_grant", link.grant), { revoke_review: ["not_an_owner"] });
    assert.deepEqual(await of("ann", "review_grant", link.grant), { revoke_review: [] });
    assert.deepEqual(await of("cy", "review_grant", link.grant), { revoke_review: ["grant_unknown"] });
    assert.deepEqual(await of("bo", "inbox_item", item), { record_review_reading: ["capability_missing"] });
    assert.deepEqual(await of("cy", "inbox_item", item), { record_review_reading: ["reading_unknown"] });
    assert.deepEqual(await of("dee", "inbox_item", item), { record_review_reading: [] });
    await w.discard(item);
    assert.deepEqual(await of("dee", "inbox_item", item), { record_review_reading: ["reading_gone"] });
  },

  // canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
  "what every act on a draft needs is what the act is refused for as the draft stands": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    const at = { project: TIPS, draft };
    /** Every act on a draft, with arguments that nothing refuses. */
    const acts = async (): Promise<Readonly<Record<string, (who: CallerName) => Promise<string>>>> => {
      const { parts, stands } = await w.shown(draft);
      const statement = parts.left_out.stamp;
      const title = (who: CallerName) => w.puts(draft, { title: "The lease" }, who);
      const from = stands;
      const ground = { ground: "unlawful_to_hold" } as const;
      const [said] = (await w.done("dee", C.commentsOnDraft, { ...at, ...PAGE })).items;
      const places = [{ at: "comment", comment: String(said?.comment) }] as const;
      return {
        write_case_draft: async (who) => w.refused(who, C.writeDraft, { ...at, parts: await title(who) }),
        set_draft_case: (who) => w.refused(who, C.setDraftCase, { ...at, case: null, from }),
        draw_review_copy: (who) => w.refused(who, C.drawCopy, at),
        set_case_draft_aside: (who) => w.refused(who, C.setDraftAside, at),
        take_up_case_draft: (who) => w.refused(who, C.takeUpDraft, at),
        grant_review: (who) => w.refused(who, C.grantReview, { ...at, recipient: "Rosa Lind", lastDay: null }),
        comment_on_case_draft: (who) => w.refused(who, C.commentOnDraft, { ...at, on: null, text: "So." }),
        acknowledge_statement: (who) =>
          w.refused(who, C.acknowledgeStatement, { ...at, statement, words: "I read it." }),
        ask_for_drafting: (who) => w.refused(who, C.askForDrafting, { ...at, is: "flags" }),
        expunge_from_case_draft: (who) =>
          w.refused(who, C.expungeFromDraft, { ...at, places, ground, reason: "Nobody may hold it." }),
      };
    };
    const needsOf = async (who: CallerName) => {
      const answered = await needs(w.above, await w.as(who), { kind: "case_draft" as never, id: id(draft) });
      const mine = answered.filter(({ op }) => OWNERS.includes(op.owner));
      return Object.fromEntries(mine.map(({ op, refusals }) => [String(op.name), refusals.map(({ code }) => code)]));
    };
    /** Holds what is published to what each act answers, and answers the first refusal of those that have one. An act
     *  that would be taken is made only where it is among those named, since it changes the draft for the rest. */
    const held = async (who: CallerName, ...made: readonly string[]) => {
      const [published, calls] = [await needsOf(who), await acts()];
      assert.deepEqual(Object.keys(published).sort(), Object.keys(calls).sort());
      const refused: Record<string, string> = {};
      for (const [name, act] of Object.entries(calls)) {
        const [first] = published[name] ?? [];
        if (first === undefined) continue;
        refused[name] = String(first);
        assert.equal(await act(who), first, name);
      }
      for (const name of made) {
        assert.deepEqual(published[name], [], name);
        assert.equal(await calls[name]?.(who), "accepted", name);
      }
      return refused;
    };
    await w.done("dee", C.commentOnDraft, { ...at, on: null, text: "Her name is Vera Holt." });
    const notAside = { take_up_case_draft: "draft_not_aside" };
    const nobodys = { ...notAside, grant_review: "not_an_owner", acknowledge_statement: "statement_missing" };
    assert.deepEqual(await held("bo", "write_case_draft", "set_draft_case", "ask_for_drafting"), nobodys);
    await w.write(draft, { left_out: leftOut("We left out the minutes.") });
    await w.link(draft);
    const ends = { set_draft_case: "not_an_owner", set_case_draft_aside: "not_an_owner", grant_review: "not_an_owner" };
    assert.deepEqual(await held("bo"), { ...notAside, ...ends, acknowledge_statement: "own_statement" });
    assert.deepEqual(await held("dee", "acknowledge_statement"), { ...notAside, ...ends });
    for (let n = 1; n < C.DRAFT_LIMITS.liveGrants; n += 1) await w.link(draft, `Reader ${n}`);
    assert.deepEqual(await held("ann"), { ...notAside, grant_review: "too_many" });
    await w.done("ann", C.setDraftAside, at);
    const aside = await held("ann", "take_up_case_draft");
    assert.equal("take_up_case_draft" in aside || "expunge_from_case_draft" in aside, false);
    assert.deepEqual([Object.keys(aside).length, new Set(Object.values(aside))], [8, new Set(["draft_aside"])]);
  },

  // canon:mgt8j7 — A second person's check of the statement is disclosed, never enforced
  // canon:8rjp59 — Where no draft holds the published sentence, the publisher is named as its writer
  // canon:q976zz — A recipient's reading is never withheld as the writer's; with the writer undetermined, every participant's is withheld and counted
  // canon:zphd5r — An unknown writer or case is stated as undetermined and counted, never as "nobody"
  "who wrote and who read what was left out is told by the draft named, and else by the words": async (state, env) => {
    const w = await world(state, env);
    const as = { case: newCase(w), edition: 1 };
    const facts = async (named: string | null, text = "We left out the minutes.", what = "The minutes") => {
      const { sentences, exclusions } = leftOut(text, what);
      const statement = { sentences, exclusions } as never;
      const by = named === null ? null : { draft: named as C.CaseDraftId, as };
      return C.statementFacts(w.reviewCopies, { project: TIPS, statement, named: by, publisher: "ann" as never });
    };
    const none = { writer: 0, publisher: 0, undetermined: 0 };
    const publishing = { by: "ann", from: "publishing" };
    assert.deepEqual(await facts(null), { writer: publishing, read: [], leftOut: none, draft: null });
    const words = { left_out: leftOut("We left out the minutes.", "The minutes") };
    const [draft, other] = [await w.start(), await w.start()];
    await w.write(draft, words);
    const statement = (await w.shown(draft)).parts.left_out.stamp;
    const acknowledge = (who: "ann" | "dee", one: string, at: string) =>
      w.done(who, C.acknowledgeStatement, { project: TIPS, draft: one, statement: at, words: "I read it." });
    const [{ at: atDee }] = [await acknowledge("dee", draft, statement), await acknowledge("ann", draft, statement)];
    const link = await w.link(draft);
    await w.record(await w.send(link, { is: "acknowledgment", statement, words: "I read it from outside." }));
    const wrote = { by: "bo", from: "draft" };
    // With none named, words bind no reading to a case.
    assert.deepEqual(await facts(null), {
      writer: wrote,
      read: [],
      leftOut: { ...none, undetermined: 3 },
      draft: null,
    });
    const naming = value(await w.name(draft, as));
    const read = (await facts(draft)).read;
    assert.deepEqual(await facts(draft), {
      writer: wrote,
      read: [
        { by: { member: "dee" }, at: atDee },
        { by: { recipient: "Rosa Lind", grant: link.grant }, at: read[1]?.at },
      ],
      leftOut: { ...none, publisher: 1 },
      draft: naming,
    });
    assert.deepEqual((await facts(other)).draft, null);
    // The same words written by another in another draft leave the writer undetermined where none is named.
    await w.write(other, words, "dee");
    assert.deepEqual((await facts(null)).writer, { undetermined: true });
    assert.deepEqual((await facts(draft)).writer, wrote);
    // Words the named draft does not hold are read by nobody it can tell of.
    const changed = await facts(draft, "We left out nothing.");
    assert.deepEqual(changed, { writer: publishing, read: [], leftOut: none, draft: naming });
    await w.write(draft, { left_out: leftOut("We left out more.", "The minutes") });
    await w.write(draft, words);
    assert.deepEqual((await facts(draft)).read, []);
  },
});
