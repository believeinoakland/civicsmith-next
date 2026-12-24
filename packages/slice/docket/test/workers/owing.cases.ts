import assert from "node:assert/strict";
import type { Item, ItemsRead } from "@civicsmith/kernel-notice";
import { publishedEdition } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, project, SECOND, TIPS, value, type World } from "@civicsmith/world";
import { placed, published } from "@civicsmith/world/editions";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { concluded, draws } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import {
  DOCKET_PACKAGE,
  docketOwes,
  type LateDisclosure,
  type ListingAsked,
  prepareEntry,
  registerLateDisclosures,
} from "../../contract.ts";
import { producer } from "../../src/items.ts";
import { undisclosed } from "../../src/owed.ts";
import { aCase, itemsOf, places, signs } from "./signing.ts";
import { docketOf, world } from "./world.ts";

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
const takesBack = (w: World, of: string, entry: number) =>
  places(w, { place: "take_back", case: of, entry, reason: "It named the wrong finding." });

export const Cases = casesObject({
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
    const fits = (who: string, candidate: string | null) => w.refused(who, prepareEntry, answers(candidate));
    assert.deepEqual(await owed("bo"), []);

    const first = await hidden("Who voted?", "The Board voted in May");
    const [alone] = await owed("bo");
    const second = await hidden("When did it meet?", "It met and voted in June");
    const told = await owed("bo");
    assert.deepEqual(told, [alone]);
    assert.deepEqual([told[0]?.candidate, told[0]?.standing, told[0]?.otherLimited], [null, "unseen", false]);
    const items = await w.items("bo", DOCKET_PACKAGE);
    assert.equal(items.length, 1);
    assert.ok(![first, second].some((id) => JSON.stringify([told, items]).includes(id)));
    // Its id is refused as one that names nothing is.
    for (const candidate of [first, "CTD-2026-aaaaaaaaaaaaaaaa"])
      assert.equal(await fits("bo", candidate), "nothing_owed");
    assert.equal((await signs(w, answers(null), "bo")).prepared.told.otherLimited, true);
    assert.deepEqual(new Set((await owed("ann")).map(({ candidate }) => candidate)), new Set([first, second]));
    assert.equal((await signs(w, answers(first))).prepared.told.otherLimited, true);
    // Nobody but the owners is told, a member who joined the project among them.
    assert.deepEqual((await w.done("cy", docketOwes, all)).items, []);
    assert.equal(await w.refused("cy", docketOwes, { ...all, case: one.case }), "not_an_owner");
    assert.deepEqual(await w.items("cy", DOCKET_PACKAGE), []);

    // One entry answers all that were unseen as it was signed, for every owner; not one found after it.
    await w.pass(SECOND);
    await places(w, answers(null), "bo");
    assert.deepEqual([await owed("bo"), await owed("ann")], [[], []]);
    await w.pass(SECOND);
    const third = await hidden("Who signed it?", "The clerk signed after the vote");
    assert.equal((await owed("bo")).length, 1);
    assert.deepEqual(
      (await owed("ann")).map(({ candidate }) => candidate),
      [third],
    );
    await places(w, answers(third));
    assert.deepEqual([await owed("bo"), await owed("ann")], [[], []]);
    assert.deepEqual([await fits("bo", null), await fits("ann", third)], ["nothing_owed", "nothing_owed"]);
    await takesBack(w, one.case, 1);
    assert.deepEqual(new Set((await owed("ann")).map(({ candidate }) => candidate)), new Set([first, second]));
    await takesBack(w, one.case, 2);
    assert.deepEqual(new Set((await owed("ann")).map(({ candidate }) => candidate)), new Set([first, second, third]));
  },

  "what could not be looked for is said, and each page goes on where the last ended": async (s, env) => {
    const w = world(s, env, OWNED);
    const one = await aCase(w);
    const { question } = one.about;
    assert.deepEqual((await w.done("ann", docketOwes, all)).untold, ["other_disclosures"]);
    const unread = async (who: string) =>
      (await itemsOf(w, who, "docket-2")).map(({ summary, raised }) => [summary.code, summary.values, raised.at]);
    // While nobody is registered to tell, no owner is asked for what they can't do.
    assert.deepEqual(await unread("ann"), []);
    const late = (key: string): LateDisclosure =>
      ({ key, code: "tie_undisclosed", values: {}, since: one.state.instant() }) as unknown as LateDisclosure;
    let given: readonly LateDisclosure[] | null = null;
    assert.ok(registerLateDisclosures(docketOf(w), async () => given).ok);
    assert.equal(registerLateDisclosures(docketOf(w), async () => []).ok, false);
    assert.deepEqual((await w.done("ann", docketOwes, all)).untold, ["other_disclosures"]);
    const { publishedAt } = value(publishedEdition(publicationOf(w), { case: one.case as never, edition: 1 }));
    const values = { edition: 1, contradictions: false, other_disclosures: true };
    const said = [["not_looked_for", values, publishedAt]];
    assert.deepEqual([await unread("ann"), await unread("bo"), await unread("cy")], [said, said, []]);
    const ann = await w.as("ann");
    // What can't be told now refuses nothing.
    await signs(w, disclosure(one.case, { late: "a tie" }));

    given = [late("a tie"), late("a fund"), late("a gift")];
    const lates = async () => (await w.done("ann", docketOwes, all)).items.filter(({ owes }) => owes === "late").length;
    assert.equal(await lates(), 3);
    assert.equal(
      await w.refused("ann", prepareEntry, disclosure(one.case, { late: "a tie nobody gave" })),
      "nothing_owed",
    );
    const gift = disclosure(one.case, { late: "a gift" });
    await places(w, gift);
    assert.deepEqual([await lates(), await w.refused("ann", prepareEntry, gift)], [2, "nothing_owed"]);
    await takesBack(w, one.case, 1);
    assert.equal(await lates(), 3);
    await places(w, gift);
    const other = await concluded(w, "Who voted?", "The Board voted in May", one.paper.document);
    const candidate = await conflict(w, claimOf(question), claimOf(other.question));
    const second = await published(w, one.about, { of: one.case });
    assert.equal(second.edition, 2);
    const { items, untold } = await w.done("ann", docketOwes, all);
    assert.deepEqual(untold, []);
    // The new edition doesn't disclose the conflict, and owes it.
    assert.deepEqual(
      items.map((due) =>
        due.owes === "late" ? due.late.key : due.owes === "contradiction" ? due.candidate : due.owes,
      ),
      ["new_edition", candidate, ...items.flatMap((due) => (due.owes === "late" ? [due.late.key] : []))],
    );
    assert.equal(items.length, 4);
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
    const told: Item[] = [];
    for (let after: string | null = null; ; ) {
      const page: Awaited<ReturnType<ItemsRead>> = await producer(one.state).read(ann, after, 1);
      assert.ok(page.ok);
      told.push(...page.value.items);
      if (page.value.next === null) break;
      after = page.value.next;
    }
    assert.deepEqual(
      told.map(({ summary }) => summary.code),
      ["edition_owed", "contradiction_found", "late_disclosure", "late_disclosure"],
    );
    // An edition that is withdrawn owes no disclosure, but is quoted all the same.
    await placed(w, second, { kind: "withdrawal", shelf: "listed", reason: "We no longer stand behind it." });
    assert.deepEqual(
      (await w.done("ann", docketOwes, all)).items.map(({ owes }) => owes),
      ["new_edition"],
    );
  },

  // No fixture publishes an edition that discloses a conflict, so what it says is given by hand.
  "what an edition disclosed is not owed, and what can't be told to be that is": async () => {
    const [before, signed, since] = ["2026-01-01T00:00:00Z", "2026-02-01T00:00:00Z", "2026-03-01T00:00:00Z"];
    const heard = new Map([
      ["seen", before],
      ["hidden", before],
      ["hidden too", since],
      ["on another passage", before],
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
    const left = undisclosed(
      { edition: { publishedAt: signed }, document } as never,
      { key: "lease", inquiry: "INQ-1" } as never,
      found as never,
      [],
      (candidate) => (heard.get(candidate) ?? null) as never,
    );
    assert.deepEqual(
      left.map(({ candidate }) => candidate),
      ["hidden too", "on another passage"],
    );
  },
});
