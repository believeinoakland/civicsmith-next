import assert from "node:assert/strict";
import { expungeDocument, registerSentLetters, removePassage } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { purge } from "@civicsmith/kernel-store";
import { flagCandidate, sayOneIsWrong } from "@civicsmith/slice-contradiction-acts";
import { type EditionRef, publicDocketRebuild } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, TIPS, value } from "@civicsmith/world-docket";
import { type About, publish, published } from "@civicsmith/world-docket/cases";
import {
  docketOwes,
  placeEntry,
  prepareEntry,
  registerLateDisclosures,
  settleCaseNumbers,
  undisclosedOf,
  withdrawEditions,
} from "../../contract.ts";
import {
  stated as claimed,
  codesTold,
  heldIrreconcilable,
  inConflict,
  placed,
  prepared,
  preparedAndSigned,
  standing,
  stoppedAt,
  told,
} from "./support.ts";
import { type World, world } from "./world.ts";

const HOUR = 3_600_000;

/** Publishes a case that states a conflict on its finding, in the same words as often as asked, acknowledged now. */
const publishedStating = (w: World, finding: Awaited<ReturnType<World["claimed"]>>, other: string, times = 1) => {
  const at = new Date(w.clock.now()).toISOString().replace(/\.\d+Z/, "Z");
  const sides = [finding.claim, other].map((says) => ({ at: { to: "finding", finding: "lease" }, says }));
  const acknowledged = { by: { level: "team" }, at };
  const stated = { findings: ["lease"], acknowledged, publisherSays: null, standing: "in_tension", sides };
  w.clock.advance(HOUR);
  const over = () => ({ contradictions: Array.from({ length: times }, () => stated) }) as never;
  return publish(w, { project: TIPS, findings: [finding], over });
};
const undisclosedNow = async (w: World, edition: EditionRef, question: string) =>
  (await undisclosedOf(w.signing, edition, question as never, null)).conflicts.map((one) => [
    one.candidate,
    one.mayBeDisclosed,
  ]);
const owes = async (w: World, of: string | null, by: "bo" | "ann" = "bo") =>
  w.done(by, docketOwes, { case: of, after: null, limit: 50 });
const disclosing = (of: string, answers: { finding: string; candidate: string | null } | { late: string }) =>
  ({
    place: "disclosure",
    case: of,
    edition: 1,
    says: "Another of our claims is in conflict with this one.",
    drafted: null,
    document: null,
    answers,
  }) as const;
const back = (of: string, entry: number) =>
  ({ place: "take_back", case: of, entry, reason: "It named the wrong claim." }) as const;

export const Cases = casesObject({
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a newer edition and a late disclosure are owed until an entry answers them, and again once that is taken back":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of, finding } = await published(w);
      assert.deepEqual(await owes(w, of), { items: [], next: null, untold: ["other_disclosures"] });
      assert.deepEqual(await codesTold(w, "bo"), [], "that nobody is there to tell is nothing an owner can mend");
      const since = w.today();
      const late = { key: "gap", code: "gap_found" as ForeignCode, values: { gap: 1 }, since: `${since}T00:00:00Z` };
      value(registerLateDisclosures(w.signing, async () => [late as never]));
      assert.deepEqual(
        registerLateDisclosures(w.signing, async () => null),
        {
          ok: false,
          code: "late_disclosures_registered",
        },
      );
      await publish(w, { project: TIPS, findings: [finding] }, of);
      const both = await owes(w, null);
      assert.deepEqual(
        both.items.map((one) => one.owes),
        ["new_edition", "late"],
      );
      assert.deepEqual(both.untold, []);
      const first = await w.done("bo", docketOwes, { case: null, after: null, limit: 1 });
      const second = await w.done("bo", docketOwes, { case: null, after: first.next, limit: 1 });
      assert.deepEqual([...first.items, ...second.items], both.items, "page by page the same");
      assert.equal(second.next, null);
      assert.deepEqual(await codesTold(w, "bo"), ["edition_owed", "late_disclosure"]);
      assert.deepEqual(await codesTold(w, "ann"), [], "nobody but an owner is told");
      assert.equal(await w.refused("ann", docketOwes, { case: of, after: null, limit: 5 }), "not_an_owner");
      assert.equal(await w.refused("bo", docketOwes, { case: of, after: "x", limit: 5 }), "position_malformed");

      await placed(w, { place: "new_edition", case: of, newer: 2 });
      await placed(w, { ...disclosing(of, { late: "gap" }), edition: 2 });
      assert.deepEqual((await owes(w, of)).items, []);
      assert.equal(
        await w.refused("bo", prepareEntry, { ...disclosing(of, { late: "gap" }), edition: 2 }),
        "nothing_owed",
      );
      w.clock.advance(HOUR);
      await placed(w, back(of, 1));
      await placed(w, back(of, 2));
      const again = await owes(w, of);
      assert.deepEqual(
        again.items.map((one) => one.owes),
        ["new_edition", "late"],
      );
      assert.ok(again.items.every((one) => one.since >= new Date(w.clock.now() - HOUR / 2).toISOString()));
    },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  "a conflict found after publication is owed until an entry discloses it": async (state, env) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    w.clock.advance(HOUR);
    const { candidate } = await inConflict(w, finding.question, "The lease was put to a vote");
    const { question } = finding;
    const { items, untold } = await owes(w, of);
    assert.deepEqual(untold, ["other_disclosures"]);
    const [owed] = items;
    assert.ok(owed?.owes === "contradiction");
    const { since, ...rest } = owed;
    assert.deepEqual(rest, {
      owes: "contradiction",
      case: of,
      edition: 1,
      finding: question,
      candidate,
      standing: "in_tension",
      otherLimited: false,
      readInPart: false,
      mayBeDisclosed: false,
    });
    assert.ok(Math.abs(Date.parse(since) - w.clock.now()) < HOUR / 2, "since it was found, not since the case");
    assert.deepEqual(await codesTold(w, "bo"), ["contradiction_found"]);

    const answering = disclosing(of, { finding: question, candidate });
    assert.equal((await prepared(w, answering)).told.otherLimited, false);
    await placed(w, answering);
    assert.deepEqual((await owes(w, of)).items, []);
    await placed(w, back(of, 1));
    assert.equal((await owes(w, of)).items.length, 1);
  },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:m3nb22 — A count is a disclosure
  "conflicts whose other side the owner may not see are owed as one, and one entry answers them all": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    await inConflict(w, finding.question, "The lease was put to a vote", MINE);
    await inConflict(w, finding.question, "The lease was never approved", MINE);
    const { items } = await owes(w, of);
    assert.deepEqual(
      items.map((one) => one.owes === "contradiction" && [one.candidate, one.standing, one.otherLimited]),
      [[null, "unseen", false]],
    );
    const answering = disclosing(of, { finding: finding.question, candidate: null });
    assert.equal((await prepared(w, answering)).told.otherLimited, true);
    await placed(w, answering);
    assert.deepEqual((await owes(w, of)).items, []);
    const third = await inConflict(w, finding.question, "The lease went to another board", MINE);
    assert.equal((await owes(w, of)).items.length, 1, "one found since is owed anew");
    const named = disclosing(of, { finding: finding.question, candidate: third.candidate });
    assert.equal(await w.refused("bo", prepareEntry, named), "nothing_owed", "and is never confirmed by its id");
  },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  "a disclosure of the edition counts for the conflict it states, and one of the finding's own side alone only for one that stood as it was signed":
    async (state, env) => {
      const w = await world(state, env);
      w.here.owners.set(TIPS, ["bo", "ann"]);
      const claim = "The lease was approved without a vote";
      const finding = await w.claimed("lease", claim, "The Board approved the lease of pier one.\n");
      const seen = await inConflict(w, finding.question, "The lease was put to a vote");
      const hidden = await inConflict(w, finding.question, "The lease was never approved", MINE);
      const [own, says] = [{ to: "finding", finding: "lease" } as const, claim];
      const by = { level: "team" } as const;
      const at = new Date(w.clock.now()).toISOString().replace(/\.\d+Z/, "Z");
      const stated = { findings: ["lease"], acknowledged: { by, at }, publisherSays: null };
      const about = (contradictions: readonly unknown[]): About => ({
        project: TIPS,
        findings: [finding],
        over: () => ({ contradictions }) as never,
      });
      const notShown = { ...stated, standing: "not_shown", sides: [{ at: own, says }] };
      const shown = {
        ...stated,
        standing: "in_tension",
        sides: [
          { at: own, says },
          { at: own, says: "The lease was put to a vote" },
        ],
      };
      w.clock.advance(HOUR);
      const whole = await publish(w, about([shown, notShown]));
      const part = await publish(w, about([notShown]));
      await w.settle();
      const open = async ({ case: of }: typeof whole) => {
        const { items } = await w.done("ann", docketOwes, { case: of, after: null, limit: 50 });
        assert.ok(items.every((one) => one.owes === "contradiction" && one.mayBeDisclosed === (of === part.case)));
        return items.map((one) => one.owes === "contradiction" && one.candidate);
      };
      assert.deepEqual(await open(whole), [], "both are disclosed");
      assert.deepEqual(
        (await open(part)).sort(),
        [seen.candidate, hidden.candidate].sort(),
        "of which of the two it is nobody can tell",
      );
      w.clock.advance(HOUR);
      const since = await inConflict(w, finding.question, "The lease went to another board", MINE);
      assert.deepEqual(await open(whole), [since.candidate], "one found after the signing was not disclosed by it");
    },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  "a conflict an edition states with both its sides is owed to nobody, an owner who may not see the other among them":
    async (state, env) => {
      const w = await world(state, env);
      w.here.owners.set(TIPS, ["bo", "ann"]);
      const claim = "The lease was approved without a vote";
      const finding = await w.claimed("lease", claim, "The Board approved the lease of pier one.\n");
      const other = "The lease was never approved";
      await inConflict(w, finding.question, other, MINE);
      const at = new Date(w.clock.now()).toISOString().replace(/\.\d+Z/, "Z");
      const own = { to: "finding", finding: "lease" } as const;
      const stated = {
        findings: ["lease"],
        acknowledged: { by: { level: "team" }, at },
        publisherSays: null,
        standing: "in_tension",
        sides: [
          { at: own, says: claim },
          { at: own, says: other },
        ],
      };
      w.clock.advance(HOUR);
      const over = () => ({ contradictions: [stated] }) as never;
      const { case: of } = await publish(w, { project: TIPS, findings: [finding], over });
      for (const by of ["ann", "bo"] as const) assert.deepEqual((await owes(w, of, by)).items, [], by);
      const since = await inConflict(w, finding.question, "The lease went to another board", MINE);
      assert.equal((await owes(w, of)).items.length, 1);
      const { conflicts, whole: isWhole } = await undisclosedOf(
        w.signing,
        { case: of, edition: 1 },
        finding.question as never,
        null,
      );
      assert.deepEqual([conflicts.map((one) => one.candidate), isWhole], [[since.candidate], true]);
    },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a conflict held irreconcilable that an edition states is disclosed still once a letter's passage, its side, went":
    async (state, env) => {
      const w = await world(state, env);
      const { withholding } = w.gives;
      const body = "The Board approved the lease of pier one.\n\nYours.\n";
      const letter = await w.read(body);
      const source = await w.read("The minutes say what was approved.\n");
      value(registerSentLetters(withholding, (document) => document === letter));
      const finding = await w.claimed("lease", "The lease was approved without a vote", body, {
        document: letter,
        para: 0,
      });
      const [paper] = finding.papers;
      assert.ok(paper);
      const other = "The lease was never approved";
      const a = { passage: { document: letter as never, address: paper.address } };
      const reason = "Both can't be so.";
      const { candidate } = await w.done("ann", flagCandidate, { a, b: { claim: await claimed(w, other) }, reason });
      await heldIrreconcilable(w, candidate);
      const at = new Date(w.clock.now()).toISOString().replace(/\.\d+Z/, "Z");
      const stated = {
        findings: ["lease"],
        acknowledged: { by: { level: "team" }, at },
        publisherSays: null,
        standing: "held_irreconcilable",
        sides: [
          { at: { to: "leg", finding: "lease", leg: 0 }, says: paper.quoted },
          { at: { to: "finding", finding: "lease" }, says: other },
        ],
      };
      w.clock.advance(HOUR);
      const over = () => ({ contradictions: [stated] }) as never;
      const edition = await publish(w, { project: TIPS, findings: [finding], over });
      await w.settle();
      assert.deepEqual(await undisclosedNow(w, edition, finding.question), []);

      w.clock.advance(HOUR);
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document: source, ground, reason: "It may not be held." });
      const words = [{ of: source }, "\n\nYours.\n"];
      value(await removePassage(withholding, await w.as("scheduler"), { document: letter as never, words }));
      assert.deepEqual(await undisclosedNow(w, edition, finding.question), []);
      await w.settle();
      assert.deepEqual(await undisclosedNow(w, edition, finding.question), []);
      assert.deepEqual((await owes(w, edition.case)).items, []);
    },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  "a conflict that an edition states by its own side alone is disclosed still once another that it states whole was settled, whoever asks":
    async (state, env) => {
      const w = await world(state, env);
      w.here.owners.set(TIPS, ["bo", "ann"]);
      const claim = "The lease was approved without a vote";
      const finding = await w.claimed("lease", claim, "The Board approved the lease of pier one.\n");
      const settled = "The lease was put to a vote";
      const { candidate } = await inConflict(w, finding.question, settled, MINE);
      await inConflict(w, finding.question, "The lease was never approved", MINE);
      const own = { to: "finding", finding: "lease" } as const;
      const at = new Date(w.clock.now()).toISOString().replace(/\.\d+Z/, "Z");
      const stated = { findings: ["lease"], acknowledged: { by: { level: "team" }, at }, publisherSays: null };
      const contradictions = [
        {
          ...stated,
          standing: "in_tension",
          sides: [
            { at: own, says: claim },
            { at: own, says: settled },
          ],
        },
        { ...stated, standing: "not_shown", sides: [{ at: own, says: claim }] },
      ];
      w.clock.advance(HOUR);
      const over = () => ({ contradictions }) as never;
      const { case: of } = await publish(w, { project: TIPS, findings: [finding], over });
      w.clock.advance(HOUR);
      await w.done("ann", sayOneIsWrong, { candidate, wrong: "b", reason: "The minutes show no vote." });
      await w.settle();
      for (const by of ["ann", "bo"] as const) assert.deepEqual((await owes(w, of, by)).items, [], by);
      const edition = { case: of, edition: 1 };
      const { conflicts, whole: isWhole } = await undisclosedOf(w.signing, edition, finding.question as never, null);
      assert.deepEqual([conflicts, isWhole], [[], true]);
    },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a conflict that an edition may disclose, or another in the very same words, is told, and that it can't be told apart":
    async (state, env) => {
      const w = await world(state, env);
      const claim = "The lease was approved without a vote";
      const other = "The lease was put to a vote";
      const board = await w.claimed("board", claim, "The Board approved it, and took no vote.\n");
      const finding = await w.claimed("lease", claim, "The Board approved the lease of pier one.\n");
      const settled = await inConflict(w, finding.question, other);
      const open = await inConflict(w, finding.question, other);
      const at = new Date(w.clock.now()).toISOString().replace(/\.\d+Z/, "Z");
      const stated = { findings: ["lease"], acknowledged: { by: { level: "team" }, at }, publisherSays: null };
      const own = { at: { to: "finding", finding: "lease" }, says: claim };
      const whole = { ...stated, standing: "in_tension", sides: [own, { ...own, says: other }] };
      const ofTheLeg = { at: { to: "leg", finding: "lease", leg: 1 }, says: claim };
      w.clock.advance(HOUR);
      const publishing = (contradictions: readonly unknown[]) =>
        publish(w, {
          project: TIPS,
          findings: [{ ...finding, on: ["board"] }, board],
          over: () => ({ contradictions }) as never,
        });
      const once = await publishing([whole]);
      const both = await publishing([whole, whole]);
      const elsewhere = await publishing([{ ...stated, standing: "not_shown", sides: [ofTheLeg] }]);
      const byDay = await publishing([{ ...whole, acknowledged: { ...stated.acknowledged, at: at.slice(0, 10) } }]);
      await w.done("ann", sayOneIsWrong, { candidate: settled.candidate, wrong: "b", reason: "No vote was held." });
      w.clock.advance(HOUR);
      const since = await inConflict(w, finding.question, other);
      const undisclosed = async ({ case: of }: typeof once) => {
        const page = await undisclosedOf(w.signing, { case: of, edition: 1 }, finding.question as never, null);
        return new Map(page.conflicts.map((one) => [String(one.candidate), one.mayBeDisclosed]));
      };
      const [first, later] = [open.candidate, since.candidate];
      const either = new Map([
        [first, true],
        [later, false],
      ]);
      assert.deepEqual(await undisclosed(once), either, "it may be the settled one, and never one found since");
      assert.deepEqual(await undisclosed(byDay), either, "nor where the day alone of the acknowledgement is known");
      assert.deepEqual(await undisclosed(both), new Map([[later, false]]), "each has a disclosure of its own");
      const surely = new Map([
        [first, false],
        [later, false],
      ]);
      assert.deepEqual(await undisclosed(elsewhere), surely, "what is cited is a claim it rests on, in the same words");
      const said = (await told(w, "bo")).filter((one) => one.subject.id === once.case).map((one) => one.summary.code);
      assert.deepEqual(said.sort(), ["contradiction_found", "contradiction_unsure"]);
    },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a conflict that an edition may disclose is told where another was purged before it was read of, and not by one acknowledged since":
    async (state, env) => {
      const w = await world(state, env);
      const other = "The lease was put to a vote";
      const finding = await w.claimed("lease", "The lease was approved without a vote", "The Board approved it.\n");
      const { candidate } = await inConflict(w, finding.question, other);
      const publishing = () => publishedStating(w, finding, other);
      const undisclosed = (edition: EditionRef) => undisclosedNow(w, edition, finding.question);
      const before = await publishing();
      w.clock.advance(HOUR);
      const b = { claim: await claimed(w, "The Board never met") };
      const a = { claim: { question: finding.question, version: "first" } };
      // Nothing fires between the raising and the purge, so nobody here read of it.
      const unread = await w.done("ann", flagCandidate, { a, b, reason: "Both can't be so." });
      const meanwhile = await publishing();
      assert.deepEqual(await undisclosed(meanwhile), [[unread.candidate, false]]);
      value(await purge(w.store, "oakland-team" as never, { form: "bundle", bundle: b.claim.question } as never));
      assert.deepEqual(await undisclosed(meanwhile), [[candidate, true]], "from the moment it is gone");
      await w.settle();
      w.clock.advance(HOUR);
      const since = await publishing();
      assert.deepEqual(await undisclosed(meanwhile), [[candidate, true]]);
      assert.deepEqual([await undisclosed(before), await undisclosed(since)], [[], []], "it stood at neither");
    },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:m3nb22 — A count is a disclosure
  "a conflict that was purged leaves none unsure once it is gone, nor one that is of another finding or obliged nobody":
    async (state, env) => {
      const w = await world(state, env);
      const other = "The lease was put to a vote";
      const finding = await w.claimed("lease", "The lease was approved without a vote", "The Board approved it.\n");
      const undisclosed = (edition: EditionRef) => undisclosedNow(w, edition, finding.question);
      const cleared = async (bundle: string) => {
        value(await purge(w.store, "oakland-team" as never, { form: "bundle", bundle } as never));
        await w.settle();
      };
      await inConflict(w, finding.question, other);
      const read = await inConflict(w, finding.question, other);
      const both = await publishedStating(w, finding, other, 2);
      // What was done on it last went unread, and it had been read of before.
      await w.done("ann", sayOneIsWrong, { candidate: read.candidate, wrong: "b", reason: "No vote was held." });
      await cleared((read.other as { claim: { question: string } }).claim.question);
      w.clock.advance(HOUR);

      const [sold, unsold] = [
        await claimed(w, "Pier two was sold", MINE),
        await claimed(w, "Pier two was not sold", MINE),
      ];
      const reason = "Both can't be so.";
      await w.done("ann", flagCandidate, { a: { claim: sold }, b: { claim: unsold }, reason });
      const roll = "The roll shows no vote at all.\n";
      const { document, address } = await w.paper(await w.read(roll), roll);
      const lead = { passage: { document, address } };
      const a = { claim: { question: finding.question, version: "first" } };
      await w.done("ann", flagCandidate, { a, b: lead, reason });
      const since = await publishedStating(w, finding, other);
      const owes = async () => (await w.done("bo", docketOwes, { case: since.case, after: null, limit: 50 })).items;
      const owed = await owes();
      await cleared(unsold.question);
      await cleared(lead.passage.document);
      assert.deepEqual(await undisclosed(both), [], "it had a disclosure of its own");
      assert.deepEqual([await undisclosed(since), await owes()], [[], owed]);
    },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  "of two conflicts in the very same words, the one whose other side the edition cites is disclosed, and the other told":
    async (state, env) => {
      const w = await world(state, env);
      const other = "The lease was put to a vote";
      const board = await w.claimed("board", other, "The Board says that it voted.\n");
      const clerk = await w.claimed("clerk", other, "The clerk says that they voted.\n");
      const finding = await w.claimed(
        "lease",
        "The lease was approved without a vote",
        "The Board approved the lease.\n",
      );
      const against = async ({ question }: typeof board) => {
        const sides = {
          a: { claim: { question: finding.question, version: "first" } },
          b: { claim: { question, version: "first" } },
        };
        return (await w.done("ann", flagCandidate, { ...sides, reason: "Both can't be so." })).candidate;
      };
      const ofBoard = await against(board);
      await against(clerk);
      await w.settle();
      const at = new Date(w.clock.now()).toISOString().replace(/\.\d+Z/, "Z");
      const stated = {
        findings: ["lease"],
        acknowledged: { by: { level: "team" }, at },
        publisherSays: null,
        standing: "in_tension",
        sides: [
          { at: { to: "finding", finding: "lease" }, says: finding.claim },
          { at: { to: "finding", finding: "clerk" }, says: other },
        ],
      };
      w.clock.advance(HOUR);
      const over = () => ({ contradictions: [stated] }) as never;
      const findings = [finding, board, clerk] as const;
      const edition = await publish(w, { project: TIPS, findings, over });
      const { conflicts } = await undisclosedOf(w.signing, edition, finding.question as never, null);
      assert.deepEqual(
        conflicts.map((one) => [one.candidate, one.mayBeDisclosed]),
        [[ofBoard, false]],
      );
    },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  "whether the edition may disclose a conflict never tells an owner what a side they may not see says": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.owners.set(TIPS, ["bo", "ann"]);
    const claim = "The lease was approved without a vote";
    const finding = await w.claimed("lease", claim, "The Board approved the lease of pier one.\n");
    const other = "The lease was put to a vote";
    const seen = await inConflict(w, finding.question, other);
    const hidden = await inConflict(w, finding.question, "The lease was never approved", MINE);
    const at = new Date(w.clock.now()).toISOString().replace(/\.\d+Z/, "Z");
    const own = { to: "finding", finding: "lease" } as const;
    const stated = {
      findings: ["lease"],
      acknowledged: { by: { level: "team" }, at },
      publisherSays: null,
      standing: "in_tension",
      sides: [
        { at: own, says: claim },
        { at: own, says: other },
      ],
    };
    w.clock.advance(HOUR);
    const over = () => ({ contradictions: [stated] }) as never;
    const { case: of } = await publish(w, { project: TIPS, findings: [finding], over });
    const told = async (by: "ann" | "bo") =>
      (await owes(w, of, by)).items.map((one) => one.owes === "contradiction" && [one.candidate, one.mayBeDisclosed]);
    assert.deepEqual(await told("ann"), [[hidden.candidate, false]], "who sees both sees which was stated");
    // The same answer as where the hidden side says the very words the edition states.
    assert.deepEqual(await told("bo"), [
      [seen.candidate, true],
      [null, true],
    ]);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "of a case whose newest edition a copy put back lacks, what it would have to disclose is said not to be looked for":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of, finding } = await published(w);
      await inConflict(w, finding.question, "The lease was put to a vote");
      publicDocketRebuild(w.publicDocket).rebuild(null);
      await w.done("bo", settleCaseNumbers, {
        case: of,
        project: TIPS,
        edition: { number: 2, sha256: sha256("the second edition") },
        entry: null,
        why: "The old address shows it.",
      });
      assert.deepEqual(await owes(w, of), { items: [], next: null, untold: ["contradictions", "other_disclosures"] });
      assert.deepEqual(await codesTold(w, "bo"), ["not_looked_for"]);
    },

  // canon:4b2epr — A withdrawal is an owner's signed docket entry, naming one edition or all, with a published reason
  "a withdrawal of every edition that a newer one stopped leads to its own act, and is the same once signed over all":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of, finding } = await published(w);
      const withdrawing = (through: number) =>
        ({ place: "withdrawal", case: of, editions: { through }, reason: "The minutes were misread." }) as const;
      await stoppedAt(w, 2, withdrawEditions, await preparedAndSigned(w, withdrawing(1)));
      await publish(w, { project: TIPS, findings: [finding] }, of);
      await w.pass(HOUR);
      const again = (await told(w, "bo")).filter((one) => one.summary.code === "sign_again");
      assert.deepEqual(
        again.map((one) => one.options.map(({ op }) => op.name)),
        [["withdraw_editions"]],
      );
      await w.done("bo", withdrawEditions, await preparedAndSigned(w, withdrawing(2)));
      assert.deepEqual(await codesTold(w, "bo"), ["edition_owed"]);
    },

  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "whoever signed an entry that stopped, and the owners, are asked to sign it again until the same is public": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const granting = {
      place: "standing_granted",
      case: of,
      edition: 1,
      holder: "Tenants' Union",
      reason: "Asked.",
    } as const;
    const withdrawal = { place: "withdrawal", case: of, editions: 1, reason: "The minutes were misread." } as const;
    const listing = { ...granting, edition: 1 };
    const [one, other] = [await preparedAndSigned(w, listing), await preparedAndSigned(w, withdrawal)];
    await stoppedAt(w, 2, placeEntry, one);
    await w.done("bo", withdrawEditions, other);
    assert.deepEqual((await standing(w, of))[1]?.slice(1, 3), ["standing_granted", "stopped"]);
    const [item, ...more] = await told(w, "bo");
    assert.equal(more.length, 0, "a withdrawn case owes nothing");
    assert.deepEqual(item?.summary, {
      code: "sign_again",
      values: { entry: 1, place: "standing_granted", why: "entry_stale" },
    });
    assert.deepEqual(item?.addressed, [
      { to: "member", member: "bo" },
      { to: "owners", project: TIPS },
    ]);
    assert.deepEqual(await codesTold(w, "cy"), []);
    await placed(w, { ...listing, reason: "They asked again." });
    assert.deepEqual(await codesTold(w, "bo"), []);
  },
});
