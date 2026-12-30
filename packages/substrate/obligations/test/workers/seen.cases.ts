// What a duty comes to is told to each by what they may see: the match, limited afterwards too; the day and the status of
// the event that set it off; the calculation that met it; and what its source says beside it.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  attest,
  chooseGoverning,
  type DatedFactId,
  holdEvent,
  recordDatedFacts,
  setStatus,
} from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeLimits,
  liveDeadlines,
  type MeasuredEvidence,
  matchOccurrence,
  type ObligationId,
  occurrenceAt,
  overdueNoticed,
  type Transition,
  transitionsFor,
} from "../../contract.ts";
import {
  at,
  captured,
  day,
  declared,
  entity,
  event,
  fields,
  firePass,
  heldFact,
  inForceNorm,
  limitedSince,
  norm,
  PROJECT_A,
  page,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const changesOf = async (w: World, obligation: ObligationId, ctx: CallContext): Promise<readonly Transition[]> => {
  const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
  return value(await transitionsFor(w.obligations, ctx, asked)).items;
};

/** What a duty's changes say to Ann, who is in project A, and to Bo, who is in none, each with how often it was noticed. */
async function told(w: World, obligation: ObligationId): Promise<readonly [string, number, string, number]> {
  const by = async (ctx: CallContext) => {
    const { items } = value(overdueNoticed(w.obligations, ctx, null, 500));
    const states = (await changesOf(w, obligation, ctx)).map((one) => one.state).join(" ");
    return [states, items.filter((one) => one.obligation === obligation).length] as const;
  };
  return [...(await by(w.ctx.ann)), ...(await by(w.ctx.bo))];
}

const pass = async (w: World, instant: string): Promise<void> => {
  at(w, instant);
  await firePass(w);
};

const rowsHeld = (s: DurableObjectState): number => {
  const [table] = s.storage.sql
    .exec(`SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%obligations%transition'`)
    .toArray();
  if (table === undefined) assert.fail("no table of transitions is held");
  return Number(s.storage.sql.exec(`SELECT count(*) AS held FROM "${table.name}"`).one().held);
};

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "whoever sees no more what a duty was matched to reads no state twice, nor of a cause between": async (s) => {
    const w = await world(s);
    at(w, "2026-03-01T16:00:00Z");
    const clerk = await entity(w);
    const n = await norm(w);
    const [before, after, across] = [
      await declared(w, fields(clerk, n)),
      await declared(w, fields(clerk, n)),
      await declared(w, fields(clerk, n)),
    ];
    const documents: string[] = [];
    /** An event that an open document tells of. */
    const openly = async (on: string): Promise<string> => {
      const document = captured(w);
      const requestedBy = captured(w, false, [document]);
      documents.push(requestedBy, document);
      const facts = [{ passage: page(document), kind: "meeting", value: on, method: "a member's reading", grade: "B" }];
      const [fact] = await wrote(w, recordDatedFacts, { document, requestedBy, facts });
      const attestation = { datedFact: fact?.id as DatedFactId, passage: null };
      const over = { kind: "communication", status: "scheduled", where: null, concerns: [], within: null };
      return (await wrote(w, holdEvent, { ...over, attestation })).id;
    };
    const matching = async (obligation: ObligationId, event: string | null) => {
      const occurrence = (await changesOf(w, obligation, w.ctx.ann))[0]?.occurrence;
      const call = { obligation, occurrence, event, exception: null, payment: null, reason: "As I read it." };
      await wrote(w, matchOccurrence, call);
    };
    await firePass(w);
    const inTime = await openly("2026-02-20");
    await matching(before, inTime);
    await matching(across, inTime);
    await pass(w, "2026-03-01T17:00:00Z");
    await matching(before, null);
    await pass(w, "2026-03-01T18:00:00Z");
    at(w, "2026-03-04T15:00:00Z");
    await matching(across, null);
    await pass(w, "2026-03-04T16:00:00Z");
    await matching(after, await openly("2026-03-03"));
    await pass(w, "2026-03-04T17:00:00Z");
    await matching(after, null);
    await pass(w, "2026-03-04T18:00:00Z");
    const last = (await changesOf(w, after, w.ctx.ann)).at(-1);
    assert.ok(last);
    assert.deepEqual(changeLimits(w.obligations, w.ctx.scheduler, last).limitedTo, []);
    const late = "pending overdue met_late overdue";
    assert.deepEqual(await told(w, after), [late, 2, late, 2]);

    limitedSince(w, documents);
    const each = async () => [await told(w, before), await told(w, after), await told(w, across)];
    const expected = [
      ["pending met pending overdue", 1, "pending overdue", 1],
      [late, 2, "pending overdue", 1],
      ["pending met overdue", 1, "pending overdue", 1],
    ];
    assert.deepEqual(await each(), expected);
    const causes = async (ctx: CallContext) => (await changesOf(w, across, ctx)).map((one) => one.cause);
    assert.deepEqual(
      [await causes(w.ctx.ann), await causes(w.ctx.bo)],
      [
        ["first_derived", "matched", "source_changed"],
        ["first_derived", "due_passed"],
      ],
    );
    const { limitedTo } = changeLimits(w.obligations, w.ctx.scheduler, last);
    assert.ok(limitedTo.length > 0 && limitedTo.every((one) => one.includes(PROJECT_A)), JSON.stringify(limitedTo));
    const held = rowsHeld(s);
    await pass(w, "2026-03-04T19:00:00Z");
    assert.deepEqual([await each(), rowsHeld(s)], [expected, held], "a pass more adds nothing");
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "each is told of a duty by the day and the status that they see of the event that set it off": async (s) => {
    const w = await world(s);
    at(w, "2026-03-01T16:00:00Z");
    const n = await norm(w);
    const dutyOf = async (by = n): Promise<readonly [string, ObligationId]> => {
      const clerk = await entity(w);
      const trigger = { kind: "event", eventKind: "communication", entity: clerk };
      return [clerk, await declared(w, fields(clerk, by, { trigger }))];
    };
    const [clerk, moved] = await dutyOf();
    const [other, off] = await dutyOf();
    const order = await inForceNorm(w, { kind: "policy", citation: "Policy 9" });
    const [third, undated] = await dutyOf(order);
    // All see that it was on 2 February; a letter of Ann's project says that it was on the 20th, and is the one gone by.
    const { id: heard, attestations } = await event(w, "communication", "2026-02-02", [clerk]);
    const governedBy = async (attestation: Record<string, unknown>) =>
      new Set<string>((await wrote(w, attest, { event: heard, attestation })).attestations.map(({ id }) => id));
    const byLetter = await governedBy({ datedFact: await heldFact(w, "2026-02-20", true), passage: null });
    const chosen = async (now: ReadonlySet<string>, then: ReadonlySet<string>) => {
      const governing = [...now].find((one) => !then.has(one));
      await wrote(w, chooseGoverning, { event: heard, attestation: governing, reason: "It tells the day." });
    };
    await chosen(byLetter, new Set(attestations.map(({ id }) => id)));
    // Another was called off, as such a letter alone says.
    const canceled = (await event(w, "communication", "2026-02-02", [other])).id;
    const letter = { datedFact: await heldFact(w, "2026-02-01", true), passage: null };
    await wrote(w, setStatus, { event: canceled, status: "canceled", attestation: letter });
    // The third has no day, and its rule gave way to one that Ann's project alone holds.
    await event(w, "communication", null, [third]);
    await norm(w, { kind: "policy", citation: "Policy 9 as amended", supersedes: order.id }, true);
    await firePass(w);
    await pass(w, "2026-03-01T17:00:00Z");
    await pass(w, "2026-03-04T16:00:00Z");
    // The one without a day is live too, with no day to tell.
    const live = (ctx: CallContext) => value(liveDeadlines(w.obligations)(ctx)).length;
    assert.deepEqual(
      [await told(w, moved), await told(w, off), await told(w, undated), live(w.ctx.ann), live(w.ctx.bo)],
      [
        ["pending", 0, "pending overdue", 1],
        ["discharged", 0, "pending overdue", 1],
        ["undetermined", 0, "undetermined", 0],
        2,
        3,
      ],
    );
    const held = rowsHeld(s);
    await pass(w, "2026-03-04T17:00:00Z");
    assert.equal(rowsHeld(s), held, "a pass more adds nothing");
    // Then it is told to all.
    await chosen(await governedBy({ testimony: { basis: "I was there.", date: "2026-02-20" } }), byLetter);
    await pass(w, "2026-03-04T18:00:00Z");
    assert.deepEqual(await told(w, moved), ["pending", 0, "pending overdue pending", 1]);
    await pass(w, "2026-03-22T16:00:00Z");
    assert.deepEqual(await told(w, moved), ["pending overdue", 1, "pending overdue pending overdue", 2]);
  },

  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:m3nb22 — A count is a disclosure
  "each is told of a duty by the calculations that they see, and none meets it but by the duty's own rule": async (
    s,
  ) => {
    const w = await world(s);
    at(w, "2026-03-01T16:00:00Z");
    const clerk = await entity(w);
    const n = await norm(w);
    const names = ["hidden", "stale", "limited", "gone", "bare", "notMet", "two"] as const;
    const duties = new Map<string, ObligationId>();
    for (const name of names) duties.set(name, await declared(w, fields(clerk, n)));
    const dutyOf = (name: string) => duties.get(name) as ObligationId;
    await firePass(w);
    const keys = new Map<string, string>();
    for (const name of names) keys.set((await changesOf(w, dutyOf(name), w.ctx.ann))[0]?.occurrence as string, name);
    let isLater = false;
    let staled: "in A" | "for all" | "no more" = "in A";
    w.fakes.evidence = ({ sight: { projects } }, key): readonly MeasuredEvidence[] => {
      const isInA = projects === "all" || projects.includes(PROJECT_A);
      const name = keys.get(key) ?? "";
      const one: MeasuredEvidence = {
        calculation: `CALC-${name}` as MeasuredEvidence["calculation"],
        when: day("2026-02-20") as MeasuredEvidence["when"],
        grade: { scale: "capture", letter: "B" },
        current: true,
        meets: name === "bare" ? null : name !== "notMet",
      };
      switch (name) {
        case "hidden":
          return isInA ? [one] : [];
        // A table of project A's took the place of what it was worked out from, and then an open one did too.
        case "stale": {
          if (!isLater) return [one];
          const stands = staled !== "no more";
          const theirs = isInA ? [{ by: "SUP-hidden", stands }] : [];
          const open = { by: projects === "all" ? null : "SUP-open", stands };
          const stalings = [...theirs, ...(staled === "in A" ? [] : [open])];
          return [{ ...one, current: !stalings.some((by) => by.stands), ...(stalings.length > 0 ? { stalings } : {}) }];
        }
        // The one made first says a later day.
        case "two":
          return [{ ...one, when: day("2026-03-03") as MeasuredEvidence["when"] }, one];
        case "limited":
          return isInA || !isLater ? [one] : [];
        // Only project A saw it, and it is stale to everybody who does.
        case "gone":
          return isInA ? [isLater ? { ...one, current: false, stalings: [{ by: null, stands: true }] } : one] : [];
        default:
          return [one];
      }
    };
    const readAt = async (name: string, ctx: CallContext, asOf: string) => {
      const occurrence = [...keys].find(([, one]) => one === name)?.[0] as string;
      return value(await occurrenceAt(w.obligations, ctx, { obligation: dutyOf(name), occurrence, asOf })).occurrence;
    };
    const figureAt = async (asOf: string) => {
      const { state, reason, met, evidence } = await readAt("bare", w.ctx.bo, asOf);
      return [state, reason, met, evidence.map(({ calculation }) => calculation)];
    };
    const all = async () =>
      Object.fromEntries(await Promise.all(names.map(async (one) => [one, await told(w, dutyOf(one))])));
    await pass(w, "2026-03-01T17:00:00Z");
    const [met, pending] = [
      ["pending met", 0],
      ["pending", 0],
    ] as const;
    assert.deepEqual(await all(), {
      hidden: [...met, ...pending],
      stale: [...met, ...met],
      limited: [...met, ...met],
      gone: [...met, ...pending],
      bare: [...pending, ...pending],
      notMet: [...pending, ...pending],
      two: [...met, ...met],
    });
    // The figure is told beside it all the while, and it is undetermined by it only once it was due.
    assert.deepEqual(await figureAt("2026-03-01T17:00:00Z"), ["pending", null, null, ["CALC-bare"]]);
    isLater = true;
    await pass(w, "2026-03-04T16:00:00Z");
    // Where two come to one state by two causes, the second is recorded a second later.
    await pass(w, "2026-03-04T16:00:01Z");
    const overdue = ["pending overdue", 1] as const;
    const expected = {
      hidden: [...met, ...overdue],
      stale: ["pending met overdue", 1, ...met],
      limited: [...met, ...overdue],
      gone: ["pending met overdue", 1, ...overdue],
      bare: ["pending undetermined", 0, "pending undetermined", 0],
      notMet: [...overdue, ...overdue],
      two: [...met, ...met],
    };
    assert.deepEqual(await all(), expected);
    const undetermined = ["undetermined", "measure_not_judged", null, ["CALC-bare"]];
    assert.deepEqual(await figureAt("2026-03-04T16:00:00Z"), undetermined);
    const held = rowsHeld(s);
    await pass(w, "2026-03-04T17:00:00Z");
    assert.deepEqual([await all(), rowsHeld(s)], [expected, held], "a pass more adds nothing");
    // Stale to all now, it is so to Bo from now, and nothing says that it was to somebody before.
    staled = "for all";
    await pass(w, "2026-03-04T18:00:00Z");
    const late = ["pending met overdue", 1] as const;
    assert.deepEqual(await told(w, dutyOf("stale")), [...late, ...late]);
    const lastOf = async (ctx: CallContext) => (await changesOf(w, dutyOf("stale"), ctx)).at(-1)?.asOf;
    assert.deepEqual(
      [await lastOf(w.ctx.ann), await lastOf(w.ctx.bo)],
      ["2026-03-04T16:00:00Z", "2026-03-04T18:00:00Z"],
    );
    // That it is stale is told to who reads the duty, and never by what, whose id may name what they can't see.
    const { evidence } = await readAt("stale", w.ctx.bo, "2026-03-04T18:00:00Z");
    assert.deepEqual(
      evidence.map(({ current, ...one }) => [current, "stalings" in one]),
      [[false, false]],
    );
    // Stale to nobody any more, it takes from neither what they were told.
    staled = "no more";
    await pass(w, "2026-03-04T19:00:00Z");
    const back = ["pending met overdue met", 1] as const;
    assert.deepEqual(await told(w, dutyOf("stale")), [...back, ...back]);
  },
});
