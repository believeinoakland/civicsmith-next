import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { concludeCandidate, takeUpCandidate } from "@civicsmith/slice-contradiction";
import { readQuestion } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES, MINE, MINUTE, project, SECOND, TIPS } from "@civicsmith/world";
import { placed, published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { accepted, concluded, draws } from "@civicsmith/world/slice-inquiry";
import {
  docketOwes,
  type LateDisclosure,
  type ListingAsked,
  prepareEntry,
  registerLateDisclosures,
} from "../../contract.ts";
import { heardBy, undisclosed } from "../../src/owed.ts";
import { aCase, files, places, prepares, response } from "./signing.ts";
import { signingOf, world } from "./world.ts";

const newer = (of: string): ListingAsked => ({ place: "new_edition", case: of, newer: 2 });
const OWNED = {
  projects: { [TIPS]: project(["ann", "bo"], ["cy"]), [DUES]: project(["ann"], ["dee"], { hidden: true }) },
};
const all = { case: null, after: null, limit: 50 } as const;
const claimOf = (question: string) => ({ claim: { question, version: "first" } });

const disclosure = (of: string, answers: Extract<ListingAsked, { place: "disclosure" }>["answers"]): ListingAsked => ({
  place: "disclosure",
  case: of,
  edition: 1,
  says: "It rests on a disputed point.",
  drafted: null,
  document: null,
  answers,
});

export const Cases = casesObject({
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  "an owner who may not see a conflict's other side learns that there is one, and nothing of which or how many": async (
    s,
    env,
  ) => {
    const w = world(s, env, OWNED);
    const one = await aCase(w);
    const { question } = one.about;
    const hidden = async (words: string, claim: string) => {
      const other = await concluded(w, words, claim, one.paper.document);
      await draws(w, DUES, other.question, other);
      await w.pass(SECOND);
      return conflict(w, claimOf(question), { conclusion: { question: other.question, project: DUES } });
    };
    const owed = async (who: string) =>
      (await w.done(who, docketOwes, all)).items.flatMap((due) => (due.owes === "contradiction" ? [due] : []));
    const answers = (candidate: string | null) => disclosure(one.case, { finding: question, candidate });
    assert.deepEqual(await owed("bo"), []);

    const first = await hidden("Who voted?", "The Board voted in May");
    const [alone] = await owed("bo");
    const second = await hidden("When did it meet?", "It met and voted in June");
    const told = await owed("bo");
    assert.deepEqual(told, [alone]);
    assert.deepEqual([told[0]?.candidate, told[0]?.standing, told[0]?.otherLimited], [null, "unseen", false]);
    assert.ok(![first, second].some((id) => JSON.stringify(told).includes(id)));
    // Its id is refused as one that names nothing is.
    for (const candidate of [first, "CTD-2026-aaaaaaaaaaaaaaaa"])
      assert.equal(await w.refused("bo", prepareEntry, answers(candidate)), "nothing_owed");
    assert.equal((await prepares(w, answers(null), "bo")).told.otherLimited, true);
    assert.deepEqual(new Set((await owed("ann")).map(({ candidate }) => candidate)), new Set([first, second]));
    assert.equal((await prepares(w, answers(first))).told.otherLimited, true);
    // Nobody but the owners is told, a member who joined the project among them.
    assert.deepEqual((await w.done("cy", docketOwes, all)).items, []);
    assert.equal(await w.refused("cy", docketOwes, { ...all, case: one.case }), "not_an_owner");
  },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  "an entry that names no conflict answers those its signer could not see, for every owner, and none that they could":
    async (s, env) => {
      const mine = project(["ann"], ["bo"], { hidden: true });
      const w = world(s, env, { projects: { ...OWNED.projects, [MINE]: mine } });
      const one = await aCase(w);
      const { question } = one.about;
      const against = async (words: string, claim: string, project: string) => {
        const other = await concluded(w, words, claim, one.paper.document);
        await draws(w, project as never, other.question, other);
        await w.pass(SECOND);
        return conflict(w, claimOf(question), { conclusion: { question: other.question, project } } as never);
      };
      await against("Who voted?", "The Board voted in May", DUES);
      const seen = await against("When did it meet?", "It met and voted in June", MINE);
      await w.settle();
      const owed = async (who: string) =>
        (await w.done(who, docketOwes, all)).items.flatMap((due) =>
          due.owes === "contradiction" ? [[due.candidate, due.otherLimited]] : [],
        );
      assert.equal((await owed("bo")).length, 2);
      await w.pass(MINUTE);
      await places(w, disclosure(one.case, { finding: question, candidate: null }), "bo");
      assert.deepEqual([await owed("bo"), await owed("ann")], [[[seen, true]], [[seen, true]]]);
    },

  // canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
  "a lead held irreconcilable is owed from then, to an owner who may not see its other side too, and one entry answers it":
    async (s, env) => {
      const w = world(s, env, OWNED);
      const one = await aCase(w);
      const other = await bring(w, "The Board rejected the lease.\n");
      await limit(w, other.document, [DUES]);
      const sides = [one.paper, other].map(async ({ document }) => ({ passage: await passage(w, document, 0) }));
      const [ours, theirs] = await Promise.all(sides);
      await w.pass(MINUTE);
      const candidate = await conflict(w, ours as never, theirs as never);
      const owed = async () => (await w.done("bo", docketOwes, all)).items;
      await w.settle();
      assert.deepEqual(await owed(), []);

      const { question } = await w.done("ann", takeUpCandidate, {
        candidate,
        around: "a",
        words: "Which is so?",
        drafted: null,
        project: null,
        about: [],
        acknowledged: [],
        limited: true,
      });
      await w.settle();
      await accepted(w, question, "Both are well supported");
      const { seen } = await w.done("ann", readQuestion, { question });
      await w.pass(MINUTE);
      const since = w.clock.now();
      await w.done("ann", concludeCandidate, {
        question,
        seen,
        version: "first",
        falsifier: { none: true },
        drafted: null,
        turnedOut: { kind: "irreconcilable" },
      });
      await w.settle();
      const [due, ...more] = await owed();
      assert.ok(due?.owes === "contradiction" && more.length === 0);
      assert.deepEqual([due.candidate, due.standing, Date.parse(due.since) >= since], [null, "unseen", true]);
      await places(w, disclosure(one.case, { finding: one.about.question, candidate: null }), "bo");
      assert.deepEqual(await owed(), []);
    },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:8ghvb1 — Undetermined is a first-class answer
  "all that is owed is told, what could not be looked for too, and each page goes on where the last ended": async (
    s,
    env,
  ) => {
    const w = world(s, env, OWNED);
    const one = await aCase(w);
    const { question } = one.about;
    assert.deepEqual((await w.done("ann", docketOwes, all)).untold, ["other_disclosures"]);
    const late = (key: string): LateDisclosure =>
      ({ key, code: "tie_undisclosed", values: {}, since: at(w.clock.now()) }) as unknown as LateDisclosure;
    let given: readonly LateDisclosure[] | null = null;
    assert.ok(registerLateDisclosures(signingOf(w), async () => given).ok);
    assert.equal(registerLateDisclosures(signingOf(w), async () => []).ok, false);
    assert.deepEqual((await w.done("ann", docketOwes, all)).untold, ["other_disclosures"]);
    // What can't be told now refuses nothing.
    await prepares(w, disclosure(one.case, { late: "a tie" }));
    given = [late("a tie"), late("a fund"), late("a gift")];
    assert.equal(
      await w.refused("ann", prepareEntry, disclosure(one.case, { late: "a tie nobody gave" })),
      "nothing_owed",
    );

    const filing = await files(w, response(one.case), one.paper.document);
    // A reply from anyone else is an owner's to choose, and not owed.
    const neighbors = response(one.case, { from: { who: "other", name: "A neighbor" } });
    await files(w, neighbors, one.paper.document, "not_told");
    const other = await concluded(w, "Who voted?", "The Board voted in May", one.paper.document);
    const candidate = await conflict(w, claimOf(question), claimOf(other.question));
    const second = await published(w, one.about, { of: one.case });
    const { items, untold } = await w.done("ann", docketOwes, all);
    assert.deepEqual(untold, []);
    const lates = items.flatMap((due) => (due.owes === "late" ? [due.late.key] : []));
    assert.deepEqual([...lates].sort(), ["a fund", "a gift", "a tie"]);
    // The new edition doesn't disclose the conflict, and owes it.
    assert.deepEqual(
      items.map((due) => {
        if (due.owes === "filing") return due.filing;
        if (due.owes === "contradiction") return due.candidate;
        return due.owes === "late" ? due.late.key : due.newer;
      }),
      [filing, 2, candidate, ...lates],
    );
    const paged: unknown[] = [];
    for (let after: string | null = null; ; ) {
      const page: { items: readonly unknown[]; next: string | null } = await w.done("ann", docketOwes, {
        case: null,
        after,
        limit: 1,
      });
      paged.push(...page.items);
      if (page.next === null) break;
      after = page.next;
    }
    assert.deepEqual(paged, items);
    assert.equal(await w.refused("ann", docketOwes, { ...all, after: "0".repeat(56) }), "position_malformed");

    const owes = async () => (await w.done("ann", docketOwes, all)).items.map((due) => due.owes);
    const body = JSON.parse((await prepares(w, newer(one.case))).text).body;
    await placed(w, one, body);
    assert.ok(!(await owes()).includes("new_edition"));
    await placed(w, one, { kind: "take_back", shelf: "listed", entry: 1, reason: "It was listed early." });
    // An edition that is withdrawn owes no disclosure, but is quoted all the same.
    await placed(w, second, { kind: "withdrawal", shelf: "listed", reason: "We no longer stand behind it." });
    assert.deepEqual(await owes(), ["filing", "new_edition"]);
  },

  // No fixture publishes an edition that discloses a conflict, so what it says is given by hand.
  "what an edition disclosed is not owed, and what can't be told to be that is": async () => {
    const [before, signed, since, later] = [1, 2, 3, 4].map((month) => `2026-0${month}-01T00:00:00Z` as Instant) as [
      Instant,
      Instant,
      Instant,
      Instant,
    ];
    const change = (at: Instant, stands: boolean, readAt = at) => ({ at, readAt, obliges: true, stands });
    const reopened = [change(before, true), change(before, false), change(since, true)];
    const changes = new Map([
      ["seen", [change(before, true)]],
      ["hidden", [change(before, true), change(since, true)]],
      ["hidden too", [change(since, true)]],
      ["on another passage", [change(before, true)]],
      ["reopened", reopened],
      ["reopened, hidden", reopened],
      // Read from the start in a copy put back, the feed says only how it stands since.
      ["read late", [change(before, true, later), change(since, true, later)]],
    ]);
    const conflicting = (candidate: string, held: string, other: string | null) => ({
      candidate,
      held: { side: { words: held }, leg: null },
      ...(other === null
        ? { standing: "unseen" }
        : { standing: "in_tension", other: { words: other }, otherLimited: false }),
    });
    const [no, yes, may] = ["It was not", "It was", "The vote was in May"];
    const document = {
      contradictions: [
        { findings: ["lease"], standing: "in_tension", sides: [{ says: yes }, { says: no }] },
        { findings: ["lease"], standing: "not_shown", sides: [{ says: no }] },
        { findings: ["another"], standing: "not_shown", sides: [{ says: may }] },
      ],
    };
    const found = [
      conflicting("seen", no, yes),
      conflicting("hidden", no, null),
      conflicting("hidden too", no, null),
      conflicting("on another passage", may, null),
    ];
    const answered: Parameters<typeof undisclosed>[3][number][] = [];
    // It was published long after it was signed, when more had been found.
    const left = (some: readonly object[], signedAt: string = signed) =>
      undisclosed(
        { signed: { signedAt, publishedAt: later }, document } as never,
        { key: "lease", inquiry: "INQ-1" } as never,
        some as never,
        answered,
        heardBy((candidate) => changes.get(candidate) ?? []),
      ).map(({ candidate }) => String(candidate));
    assert.deepEqual(left(found), ["hidden too", "on another passage"]);

    // Everybody sees the other side of the one, and the edition says of none that it doesn't carry it.
    const seenByAll = { ...conflicting("reopened", no, "Nobody knows"), standing: "in_tension" };
    const hidden = conflicting("hidden", no, null);
    for (const all of [
      [seenByAll, hidden],
      [hidden, seenByAll],
    ])
      assert.deepEqual(left(all), ["reopened"]);
    const more = ["reopened, hidden", "read late"].map((name) => conflicting(name, no, null));
    assert.deepEqual(left([...more, hidden]), ["reopened, hidden", "read late"]);
    // Two that stood, of which the edition discloses one: which can't be told, whichever comes first.
    changes.set("another", [change(before, true)]);
    const another = conflicting("another", no, null);
    assert.deepEqual(
      [left([another, hidden]), left([hidden, another])],
      [
        ["another", "hidden"],
        ["hidden", "another"],
      ],
    );
    // Of an edition signed on a day alone, one that came on that day may have come after.
    changes.set("that day", [change("2026-02-01T10:00:00Z" as Instant, true)]);
    const day = signed.slice(0, 10);
    assert.deepEqual([left([hidden], day), left([conflicting("that day", no, null)], day)], [[], ["that day"]]);
    // An entry that names none answers those alone that it is known to be of.
    const unseen = ["another", "hidden", "on another passage"] as never;
    answered.push({ edition: 1, finding: "INQ-1", candidate: null, unseen });
    assert.deepEqual(left([another, hidden, ...more, ...found]), ["reopened, hidden", "read late", "hidden too"]);
  },
});
