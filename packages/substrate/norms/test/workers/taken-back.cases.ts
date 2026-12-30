// Whether a norm was in force once a later vote reversed or amended the one that enacted it: not known from the first day
// on which that may have been, naming it; what makes no doubt of it; and that nobody learns of a vote they may not see.
import assert from "node:assert/strict";
import { relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type InForceAsk,
  inForce,
  inForceTurns,
  type Norm,
  normHeld,
  normsIn,
  overridesAt,
  registerTextsRead,
  roleKinds,
  takenBack,
  versionInForce,
  writeOverride,
  writeRelation,
} from "../../contract.ts";
import {
  act,
  captured,
  event,
  hiddenEvent,
  norm,
  on,
  page,
  portion,
  stated,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

/** A policy in force from 2020 through 2030, enacted by a vote. */
async function enacted(w: World, citation: string, over: Record<string, unknown> = {}, day = "2019-12-01") {
  const doc = captured(w);
  const vote = await event(w, day, "vote");
  const period = { start: on("2020-01-01", page(doc, 0)), end: on("2030-12-31", page(doc, 0)) };
  const basis = { enactment: { event: vote.id } };
  return { vote, policy: await norm(w, { kind: "policy", citation, period, basis, ...over }, doc) };
}
/** Records by testimony that an event did something to another, and answers the relation. */
const relates = async (w: World, from: string, to: string, kind = "reverses") =>
  wrote(w, relateEvents, { from, to, kind, attestation: { testimony: { basis: "The minutes say so.", date: null } } });

type Over = Partial<Pick<InForceAsk, "path" | "uncounted">>;
/** What a norm answers on a day: the answer with the event that took it back, or null. */
const told = (w: World, { id }: Norm, date: string, over: Over = {}, ctx = w.ctx.ann) => {
  const { answer, reason } = value(inForce(w.norms, ctx, { norm: id, path: null, date, ...over }));
  return [answer, "takenBackBy" in reason ? reason.takenBackBy : null];
};
const ended = (w: World, { id }: Norm, date: string, uncounted: ReadonlySet<string> = new Set()) =>
  value(versionInForce(w.norms, w.ctx.ann, { norm: id, date, uncounted })).ended;
const HELD = ["in_force", null];

export const Cases = casesObject({
  // canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  // canon:cjj2j1 — Relations between events are a closed, cited list, with no generic "related"
  "a norm is not known to be in force, or to have ended, from the first day on which a later vote may have reversed or amended the one that enacted it or at which it starts":
    async (s) => {
      const w = await world(s);
      const [before, from, after] = ["2024-05-31", "2024-06-01", "2031-01-01"];
      const june = { value: "2024-06", precision: "edtf", zone: "America/Halifax" } as const;
      const cases = [
        ["reverses", "HSO 4/21", false],
        ["amends", "HSO 5/21", false],
        ["reverses", "HSO 6/21", true],
      ] as const;
      for (const [kind, citation, isStart] of cases) {
        const first = await event(w, "2020-01-01", "vote");
        const doc = captured(w);
        const end = on("2030-12-31", page(doc, 0));
        const starts = { period: { start: { stated: true, event: first.id }, end }, basis: null };
        const { vote, policy } = await enacted(w, citation, isStart ? starts : {});
        await portion(w, policy, "1");
        assert.deepEqual([told(w, policy, from), ended(w, policy, from)], [HELD, "no"], citation);

        const later = await event(w, june, "vote");
        const relation = await relates(w, later.id, isStart ? first.id : vote.id, kind);
        const open = ["undetermined", later.id];
        for (const path of [null, "1"] as const)
          assert.deepEqual(
            [before, from, after].map((date) => told(w, policy, date, { path: path as never })),
            [HELD, open, ["not_in_force", null]],
            `${citation} ${path}`,
          );
        assert.deepEqual(
          [before, from, after].map((date) => ended(w, policy, date)),
          ["no", "not_known", "yes"],
          citation,
        );
        const ask = { norm: policy.id, path: null };
        assert.ok(value(inForceTurns(w.norms, w.ctx.ann, ask)).days.includes(from), citation);
        const undoing = { relation: relation.id, event: later.id, documents: [], next: null, from };
        assert.deepEqual(takenBack(w.norms, w.ctx.ann, policy.id), [undoing], citation);
      }
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a later vote that only answered it, or was canceled, leaves no doubt; one put off leaves any day open": async (
    s,
  ) => {
    const w = await world(s);
    const { vote, policy } = await enacted(w, "HSO 4/21");
    const later = await event(w, "2024-06-01", "vote");
    await relates(w, later.id, vote.id, "answers");
    assert.deepEqual(told(w, policy, "2024-06-01"), HELD);
    await relates(w, later.id, vote.id);
    assert.deepEqual(told(w, policy, "2020-02-01"), HELD);
    await stated(w, later.id, "postponed");
    assert.deepEqual(told(w, policy, "2020-02-01"), ["undetermined", later.id]);
    await stated(w, later.id, "canceled");
    assert.deepEqual(told(w, policy, "2024-06-01"), HELD);
    // It is told of still, for whoever keeps the answer: one who doesn't see that it was canceled reads otherwise.
    assert.deepEqual(
      takenBack(w.norms, w.ctx.ann, policy.id).map(({ event: by, from, isCanceled }) => [by, from, isCanceled]),
      [[later.id, null, true]],
    );
    const theirs = { uncounted: new Set([later.id]) };
    assert.deepEqual(told(w, policy, "2024-06-01", theirs)[0], "undetermined", "what tells of that counts for nothing");
  },

  // canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
  // canon:8ghvb1 — Undetermined is a first-class answer
  "the vote that enacted the next version leaves the one before to what that version tells, but where it counts for nothing; and so does what else the asker leaves out":
    async (s) => {
      const w = await world(s);
      const { vote, policy: old } = await enacted(w, "HSO 4/21");
      const doc = captured(w);
      const period = { start: on("2024-03-01", page(doc, 0)), end: on("2030-12-31", page(doc, 0)) };
      const { vote: second, policy: next } = await enacted(w, "HSO 4/24", { supersedes: old.id, period }, "2023-12-01");
      const { id: relation } = await relates(w, second.id, vote.id, "amends");
      const [before, from] = ["2023-11-30", "2023-12-01"];
      const over2 = (n: Norm, uncounted: readonly string[]) =>
        [before, from].map((date) => told(w, n, date, { uncounted: new Set(uncounted) }));
      const open = ["undetermined", second.id];
      assert.deepEqual(over2(old, []), [HELD, HELD]);
      assert.deepEqual(over2(old, [next.id]), [HELD, open]);
      assert.deepEqual(over2(old, [next.id, second.id]), [open, open], "its letter tells of it, and no day");
      assert.deepEqual(over2(old, [next.id, relation]), [HELD, HELD]);
      assert.deepEqual(
        takenBack(w.norms, w.ctx.ann, old.id).map((one) => one.next),
        [next.id],
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "whoever may not see the later vote reads the norm as though there were none, in every read": async (s) => {
    const w = await world(s);
    const { vote, policy } = await enacted(w, "HSO 4/21");
    const later = await hiddenEvent(w, "2024-06-01");
    await relates(w, later.id, vote.id);
    const { ann, bo } = w.ctx;
    const day = "2024-06-01";
    assert.deepEqual(
      [ann, bo].map((ctx) => told(w, policy, day, {}, ctx)),
      [["undetermined", later.id], HELD],
    );
    assert.deepEqual(takenBack(w.norms, bo, policy.id), []);
    const turns = (ctx: typeof ann) => value(inForceTurns(w.norms, ctx, { norm: policy.id, path: null })).days;
    assert.deepEqual([turns(ann).includes(day), turns(bo).includes(day)], [true, false]);
    const filters = { kind: "policy", instrument: null, path: null, citation: null, at: day, after: null, limit: 10 };
    const listed = async (ctx: typeof ann) => value(await act(w, normsIn, filters, ctx)).items.map(({ id }) => id);
    assert.deepEqual([await listed(ann), await listed(bo)], [[], [policy.id]]);
  },

  // canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  "what ended a norm no longer ends it for certain once a later vote reversed the one at which it ended, or that enacted the law which repealed it":
    async (s) => {
      const w = await world(s);
      const { vote, policy: repealing } = await enacted(w, "Harbour notice 1", { kind: "ordinance" });
      const textOf = ({ held }: Norm) =>
        (held.state === "text" ? held.text[0] : undefined) ?? assert.fail("it holds text");
      const kind = roleKinds(w.norms).repeals ?? assert.fail("the laws have the role");
      const other = await norm(w, { citation: "Harbour notice 5" });
      const repealed = async (by: Norm, { id }: Norm, effective: Parameters<typeof writeRelation>[2]["effective"]) =>
        value(
          await writeRelation(w.layers.law, w.ctx.ann, {
            ...{ kind, from: { norm: by.id, path: null }, to: { norm: id, path: null }, effective },
            ...{ cites: textOf(by), detail: null, reason: "It says so.", proposal: null },
          }),
        );
      const [withdrawn, last] = [await event(w, "2025-06-01", "vote"), await event(w, "2025-05-31", "vote")];
      const doc = captured(w);
      const until = { start: on("2010-01-01", page(doc, 0)), end: { stated: true, event: last.id } };
      const [byLaw, byVote, byItself] = [
        (await enacted(w, "Harbour notice 2", { kind: "ordinance" })).policy,
        (await enacted(w, "Harbour notice 3", { kind: "ordinance" })).policy,
        await norm(w, { citation: "Harbour notice 4", period: until }, doc),
      ];
      await repealed(repealing, byLaw, { date: "2025-06-01" });
      const { id: repeal } = await repealed(other, byVote, { event: withdrawn.id });
      const days = ["2025-05-31", "2025-06-01", "2025-08-31", "2025-09-01"];
      const over = (one: Norm, uncounted: readonly string[] = []) =>
        days.map((date) => [
          ...told(w, one, date, { uncounted: new Set(uncounted) }),
          ended(w, one, date, new Set(uncounted)),
        ]);
      const [is, gone] = [
        [...HELD, "no"],
        ["not_in_force", null, "yes"],
      ];
      for (const one of [byLaw, byVote, byItself]) assert.deepEqual(over(one), [is, gone, gone, gone], one.citation);

      for (const [one, ending] of [
        [byLaw, vote],
        [byVote, withdrawn],
        [byItself, last],
      ] as const) {
        const later = await event(w, "2025-09-01", "vote");
        const { id: relation } = await relates(w, later.id, ending.id);
        assert.deepEqual(over(one), [is, gone, gone, ["undetermined", later.id, "not_known"]], one.citation);
        assert.deepEqual(over(one, [relation]), [is, gone, gone, gone], one.citation);
        assert.ok(value(inForceTurns(w.norms, w.ctx.ann, { norm: one.id, path: null })).days.includes("2025-09-01"));
        const undoing = { relation, event: later.id, documents: [], next: null, from: "2025-09-01" };
        assert.deepEqual(takenBack(w.norms, w.ctx.ann, one.id), [undoing], one.citation);
        if (one === byVote) assert.ok(takenBack(w.norms, w.ctx.ann, repeal).some(({ event: by }) => by === later.id));
      }
    },

  // canon:3nfd2b — Norms that share an instrument key are its versions
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a norm that had ended is over still where the vote that took its end back enacted a later version of it, from when that one tells; the next version of the law that repealed it tells nothing":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const between = (start: string, end: object) => ({ period: { start: on(start, page(doc, 0)), end } });
      const at = ({ id }: { readonly id: string }) => ({ stated: true, event: id });
      const by = ({ id }: { readonly id: string }) => ({ basis: { enactment: { event: id } } });
      const late = on("2030-12-31", page(doc, 0));
      const GONE = ["not_in_force", null];

      // The vote on the second version is amended by the one that enacted the third: the second stood until then.
      const [second, third] = [await event(w, "2023-12-01", "vote"), await event(w, "2025-12-01", "vote")];
      const { policy: one } = await enacted(w, "HSO 1/20", between("2020-01-01", at(second)));
      const over1 = (date: string, uncounted: readonly string[]) =>
        told(w, one, date, { uncounted: new Set(uncounted) });
      const { policy: two } = await enacted(w, "HSO 1/23", {
        ...between("2023-12-01", late),
        ...by(second),
        supersedes: one.id,
      });
      await relates(w, third.id, second.id, "amends");
      assert.deepEqual(told(w, one, "2025-12-01"), ["undetermined", third.id]);
      await enacted(w, "HSO 1/25", { ...between("2026-03-01", late), ...by(third), supersedes: two.id });
      assert.deepEqual(told(w, one, "2025-12-01"), GONE);
      // Without the second, the third tells of the first only once it has started.
      assert.deepEqual(
        ["2025-12-01", "2026-03-01"].map((date) => over1(date, [two.id])),
        [["undetermined", third.id], GONE],
      );

      // The vote by which it ended is reversed by the one that enacted it anew, from a later day.
      const [ending, back] = [await event(w, "2024-06-01", "vote"), await event(w, "2025-01-01", "vote")];
      const { policy: old } = await enacted(w, "HSO 2/20", between("2020-01-01", at(ending)));
      await relates(w, back.id, ending.id);
      await enacted(w, "HSO 2/25", { ...between("2025-03-01", late), ...by(back), supersedes: old.id });
      assert.deepEqual(
        ["2024-12-31", "2025-01-01", "2025-02-28", "2025-03-01"].map((date) => told(w, old, date)),
        [GONE, ["undetermined", back.id], ["undetermined", back.id], GONE],
      );
      // Once a third vote reversed that one, nothing tells what it left of the old one; but where that one took nothing back.
      const again = await event(w, "2025-09-01", "vote");
      await relates(w, again.id, back.id);
      const [{ relation } = assert.fail("none is told")] = takenBack(w.norms, w.ctx.ann, { endOf: old.id });
      assert.deepEqual(
        ["2025-08-31", "2025-09-01"].map((date) => told(w, old, date)),
        [GONE, ["undetermined", again.id]],
      );
      assert.deepEqual(told(w, old, "2025-09-01", { uncounted: new Set([relation]) }), GONE);

      const { vote, policy: repealing } = await enacted(w, "Harbour notice 6", { kind: "ordinance" });
      const { policy: law } = await enacted(w, "Harbour notice 7", { kind: "ordinance" });
      value(
        await writeRelation(w.layers.law, w.ctx.ann, {
          kind: roleKinds(w.norms).repeals ?? assert.fail("the laws have the role"),
          ...{ from: { norm: repealing.id, path: null }, to: { norm: law.id, path: null } },
          cites: (repealing.held.state === "text" ? repealing.held.text[0] : undefined) ?? assert.fail("it holds text"),
          ...{ effective: { date: "2024-06-01" }, detail: null, reason: "It says so.", proposal: null },
        }),
      );
      const over = { kind: "ordinance", supersedes: repealing.id };
      const { vote: anew } = await enacted(w, "Harbour notice 8", over, "2025-01-01");
      await relates(w, anew.id, vote.id);
      assert.deepEqual(
        ["2024-12-31", "2025-01-01"].map((date) => told(w, law, date)),
        [GONE, ["undetermined", anew.id]],
      );
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "where no call asks, a policy has ended only where everybody who sees it sees an end, and stands again only where all see that taken back":
    async (s) => {
      const w: World = await world(s, {
        before: (norms) =>
          value(
            registerTextsRead(norms, {
              ...{ whole: () => w.ctx.scheduler, randomness: { fill: (bytes) => crypto.getRandomValues(bytes) } },
              ...{ readingOf: () => null, wordsOf: () => null, isAllText: () => false },
            }),
          ),
      });
      const start = on("2020-01-01", page(captured(w), 0));
      const endsAt = async (citation: string, { id }: { readonly id: string }) =>
        norm(w, { kind: "policy", citation, period: { start, end: { stated: true, event: id } } });
      const over = ({ id }: Norm) => normHeld(w.norms, id, "2026-01-01")?.ended;
      assert.equal(over(await endsAt("HSO 1/20", await hiddenEvent(w, "2025-06-01"))), false, "one paper alone tells");
      const vote = await event(w, "2025-06-01", "vote");
      const old = await endsAt("HSO 2/20", vote);
      assert.equal(over(old), true);
      await relates(w, (await hiddenEvent(w, "2025-09-01")).id, vote.id);
      assert.equal(over(old), true, "one paper alone tells that it was reversed");
      await relates(w, (await event(w, "2025-10-01", "vote")).id, vote.id);
      assert.equal(over(old), false);
    },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "an override that ended at a vote may displace again once a later vote reversed that one": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const period = { start: on("2020-01-01", page(doc, 0)), end: on("2030-12-31", page(doc, 0)) };
    const target = await norm(w, { period }, doc);
    await portion(w, target, "2");
    const { policy } = await enacted(w, "HSO 4/21");
    await portion(w, policy, "1");
    const until = await event(w, "2024-03-01", "vote");
    const cites = policy.held.state === "text" ? policy.held.text[0] : undefined;
    value(
      await writeOverride(w.layers.policies, w.ctx.ann, {
        ...{ by: { norm: policy.id, path: "1" as never }, target: { norm: target.id, path: "2" as never } },
        ...{ until: { event: until.id }, cites: cites ?? whole(doc), reason: "The order displaces it till the vote." },
      }),
    );
    const later = await event(w, "2024-06-01", "vote");
    const { id: relation } = await relates(w, later.id, until.id);
    const over = (uncounted: readonly string[]) =>
      ["2024-02-29", "2024-03-01", "2024-05-31", "2024-06-01"].map(
        (date) => told(w, target, date, { path: "2" as never, uncounted: new Set(uncounted) })[0],
      );
    assert.deepEqual(over([]), ["overridden", "in_force", "in_force", "undetermined"]);
    assert.deepEqual(over([relation]), ["overridden", "in_force", "in_force", "in_force"]);
  },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "a policy whose vote was taken back isn't known to override, but where that counts for nothing": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const period = { start: on("2020-01-01", page(doc, 0)), end: on("2030-12-31", page(doc, 0)) };
    const target = await norm(w, { period }, doc);
    await portion(w, target, "2");
    const { vote, policy } = await enacted(w, "HSO 4/21");
    await portion(w, policy, "1");
    const cites = policy.held.state === "text" ? policy.held.text[0] : undefined;
    const reason = "The order displaces it.";
    value(
      await writeOverride(w.layers.policies, w.ctx.ann, {
        by: { norm: policy.id, path: "1" as never },
        target: { norm: target.id, path: "2" as never },
        until: { revision: true },
        cites: cites ?? whole(doc),
        reason,
      }),
    );
    const later = await event(w, "2024-06-01", "vote");
    const { id: relation } = await relates(w, later.id, vote.id);
    const path = "2" as never;
    const over2 = (date: string, uncounted: ReadonlySet<string> = new Set()) => [
      told(w, target, date, { path, uncounted })[0],
      ...value(overridesAt(w.norms, w.ctx.ann, { norm: target.id, path, date, uncounted })).map(({ own }) => own),
    ];
    assert.deepEqual(over2("2024-05-31"), ["overridden", "in_force"]);
    assert.deepEqual(over2("2024-06-01"), ["undetermined", "undetermined"]);
    assert.deepEqual(over2("2024-06-01", new Set([relation])), ["overridden", "in_force"]);
  },
});
