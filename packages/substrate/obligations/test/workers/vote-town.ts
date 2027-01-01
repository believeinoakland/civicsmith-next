// A town for the cases of what was matched to a duty that a vote set off: that vote, and another that may be joined into
// it; and how the duty stands to each reader.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import { datedFactOf, holdEvent, mergeEvents, partEvents } from "@civicsmith/substrate-time";
import { matchOccurrence, occurrenceAt } from "../../contract.ts";
import { captured, declared, entity, fields, heldFact, norm, PROJECT_B, page, world, wrote } from "./support.ts";

export const TAKEN_BACK = "It was not so.";
export const OVERDUE = "overdue";

/** A duty due by 2 March, three days before a vote of 5 March; that vote as two papers each tell of it, each limited to the
 *  project given, or to none: the one kept, and the one joined into it. Ann is in project A, Eve in project B, Ada sees all and Bo
 *  neither. What answers each of them says by which vote's key the occurrence is known, its state, and the reason of the
 *  match that governs or of its taking back. */
export async function town(s: DurableObjectState, keptIn: Id<string> | false, joinedIn: Id<string>) {
  const w = await world(s);
  const { ann, bo, ada } = w.ctx;
  const eve = { ...bo, sight: { projects: [PROJECT_B], skeleton: [], administers: false } } as CallContext;
  /** Sets the clock to a minute and a second after 16:00 on 10 March. */
  const at = (time: string) => w.clock.set(Date.parse(`2026-03-10T16:${time}Z`));
  at("00:00");
  const council = await entity(w, "body", "Selectboard");
  const vote = async (project: Id<string> | false) => {
    const attestation = { datedFact: await heldFact(w, "2026-03-05", project), passage: null };
    const given = { kind: "vote", status: "scheduled", attestation, where: null, concerns: [council], within: null };
    papers.push(datedFactOf(w.time, ada, attestation.datedFact)?.passage.document ?? "");
    return (await wrote(w, holdEvent, given, ada)).id;
  };
  const papers: string[] = [];
  const [kept, joined] = [await vote(keptIn), await vote(joinedIn)];
  const duty = await declared(
    w,
    fields(council, await norm(w), {
      source: { kind: "dependency", why: "the notice must precede the vote" },
      trigger: { kind: "event", eventKind: "vote", entity: council },
      due: { basis: "dependency", lead: 3, why: "posted three days before the vote" },
      exceptions: [{ words: "An emergency.", cites: page(captured(w)) }],
    }),
  );
  const keyOf = (vote: string) => occurrenceKeyOf(duty, "event", vote);
  const now = () => new Date(w.clock.now()).toISOString().replace(/\.\d+Z$/, "Z");
  const nameOf = (key: string) => (key === keyOf(kept) ? "kept" : key === keyOf(joined) ? "joined" : key);
  const matched = (ctx: CallContext, vote: string, met: object, reason: string) => {
    const call = { obligation: duty, occurrence: keyOf(vote), event: null, exception: null, payment: null };
    return wrote(w, matchOccurrence, { ...call, ...met, reason }, ctx);
  };
  return {
    ...{ w, ann, bo, eve, ada, at, vote, council, duty, kept, joined, papers, now, nameOf },
    /** Excuses it by the exception, which everybody sees who hears of the match at all. */
    excused: (ctx: CallContext, vote: string, reason: string) => matched(ctx, vote, { exception: 0 }, reason),
    met: (ctx: CallContext, vote: string, by: string, reason: string) => matched(ctx, vote, { event: by }, reason),
    takenBack: (ctx: CallContext, vote: string) => matched(ctx, vote, {}, TAKEN_BACK),
    join: (keep = kept, absorb = joined) => wrote(w, mergeEvents, { keep, absorb, reason: "They are one vote." }, ada),
    part: () => wrote(w, partEvents, { event: joined, theirs: [], reason: "They are two." }, ada),
    read: async (ctx: CallContext, vote: string = kept) => {
      const one = await occurrenceAt(w.obligations, ctx, { obligation: duty, occurrence: keyOf(vote), asOf: now() });
      if (!one.ok) return one.code;
      const { key, state, match, matchTakenBack } = one.value.occurrence;
      for (const { occurrence } of [match, matchTakenBack?.match].flatMap((said) => said ?? []))
        assert.equal(occurrence, key, "no match names another key");
      return [nameOf(key), state, match?.reason ?? matchTakenBack?.reason ?? null];
    },
  };
}
