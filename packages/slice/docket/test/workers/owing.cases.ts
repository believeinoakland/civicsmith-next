import assert from "node:assert/strict";
import type { Item, ItemsRead } from "@civicsmith/kernel-notice";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, project, SECOND, TIPS, type World } from "@civicsmith/world";
import { placed, published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { concluded, draws } from "@civicsmith/world/slice-inquiry";
import { DOCKET_PACKAGE, docketOwes, type LateDisclosure, registerLateDisclosures } from "../../contract.ts";
import { producer } from "../../src/items.ts";
import { answerable, undisclosed } from "../../src/owed.ts";
import { addTo, State } from "../../src/state.ts";
import { PLACED } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { docketOf, world } from "./world.ts";

const OWNED = {
  projects: { [TIPS]: project(["ann", "bo"], ["cy"]), [DUES]: project(["ann"], ["dee"], { hidden: true }) },
};
const all = { case: null, after: null, limit: 50 } as const;
const claimOf = (question: string) => ({ claim: { question, version: "first" } });

async function aCase(w: World) {
  const paper = await bring(w, "The Board approved the lease.\n");
  const { question } = await concluded(w, "Was it put to a vote?", "It was not", paper.document as never);
  const about = { project: TIPS, question, papers: [paper] };
  return { ...(await published(w, about)), about, paper, state: State.of(docketOf(w)) };
}
/** A disclosure on the public docket, with the docket's own row of what it answers, as `placeEntry` leaves them. */
async function discloses(w: World, one: Awaited<ReturnType<typeof aCase>>, entry: number, answers: object) {
  await placed(w, one, { kind: "disclosure", shelf: "listed", says: "It rests on a disputed point.", captured: null });
  const at = one.state.instant();
  const row = { case_id: one.case, entry, place: "disclosure", signer: "ann", signed_at: at, at };
  const none = { filing: null, document: null, carried: null, drafted: null, refers: null, cause: null };
  const kept = { placing: `DPLC-${entry}`, asked_sha256: "0", sha256: "0", answers: JSON.stringify(answers) };
  one.state.transact(null, (tx) => accept(addTo(tx, PLACED, { ...row, ...none, ...kept })));
}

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
    const ref = { case: one.case, project: TIPS, edition: 1 };
    const fits = async (who: string, candidate: string | null) =>
      answerable(one.state, await w.as(who), ref, { finding: question, candidate });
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
    const unknown = { ok: false, code: "nothing_owed" };
    assert.deepEqual([await fits("bo", first), await fits("bo", "CTD-2026-aaaaaaaaaaaaaaaa")], [unknown, unknown]);
    assert.deepEqual(await fits("bo", null), { ok: true, value: { otherLimited: true } });
    assert.deepEqual(new Set((await owed("ann")).map(({ candidate }) => candidate)), new Set([first, second]));
    assert.deepEqual(await fits("ann", first), { ok: true, value: { otherLimited: true } });
    // Nobody but the owners is told, a member who joined the project among them.
    assert.deepEqual((await w.done("cy", docketOwes, all)).items, []);
    assert.equal(await w.refused("cy", docketOwes, { ...all, case: one.case }), "not_an_owner");
    assert.deepEqual(await w.items("cy", DOCKET_PACKAGE), []);

    // One entry answers all that were unseen as it was signed, for every owner; not one found after it.
    await w.pass(SECOND);
    await discloses(w, one, 1, { edition: 1, finding: question, candidate: null });
    assert.deepEqual([await owed("bo"), await owed("ann")], [[], []]);
    await w.pass(SECOND);
    const third = await hidden("Who signed it?", "The clerk signed after the vote");
    assert.equal((await owed("bo")).length, 1);
    assert.deepEqual(
      (await owed("ann")).map(({ candidate }) => candidate),
      [third],
    );
    await discloses(w, one, 2, { edition: 1, finding: question, candidate: third });
    assert.deepEqual([await owed("bo"), await owed("ann")], [[], []]);
    await placed(w, one, { kind: "take_back", shelf: "listed", entry: 1, reason: "It named the wrong finding." });
    assert.deepEqual(new Set((await owed("ann")).map(({ candidate }) => candidate)), new Set([first, second]));
  },

  "what could not be looked for is said, and each page goes on where the last ended": async (s, env) => {
    const w = world(s, env, OWNED);
    const one = await aCase(w);
    const { question } = one.about;
    assert.deepEqual((await w.done("ann", docketOwes, all)).untold, ["other_disclosures"]);
    const late = (key: string): LateDisclosure =>
      ({ key, code: "tie_undisclosed", values: {}, since: one.state.instant() }) as unknown as LateDisclosure;
    let given: readonly LateDisclosure[] | null = null;
    assert.ok(registerLateDisclosures(docketOf(w), async () => given).ok);
    assert.equal(registerLateDisclosures(docketOf(w), async () => []).ok, false);
    assert.deepEqual((await w.done("ann", docketOwes, all)).untold, ["other_disclosures"]);
    const ref = { case: one.case, project: TIPS, edition: 1 };
    const ann = await w.as("ann");
    assert.ok((await answerable(one.state, ann, ref, { late: "a tie" })).ok);

    given = [late("a tie"), late("a fund"), late("a gift")];
    const other = await concluded(w, "Who voted?", "The Board voted in May", one.paper.document);
    const candidate = await conflict(w, claimOf(question), claimOf(other.question));
    const second = await published(w, one.about, { of: one.case });
    assert.equal(second.edition, 2);
    await discloses(w, one, 1, { edition: 1, late: "a gift" });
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
