// Removing for good an AI's words beside the options adopted from them, once something that their run had read went,
// or once the option's own words were expunged; and what so went though a hold stood.
//
// | An AI's words beside an option | What moves them |
// |---|---|
// | told, as far as the caller may be | the option's words are expunged (`expunge.ts`) -> left behind |
// | left behind, told to nobody | at once by the act itself; where that was stopped, by the consumer -> gone, under a hold into a locked copy. Where the holds can't be read, or none judges locks and a hold stands that the ground waits for, the consumer tries again a day later |
// | either | something that their run had read is expunged (`forgetsProposed`) -> gone |
import { type Instant, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import { despiteHoldWithWords, forgetsWords } from "@civicsmith/kernel-passages";
import { type Actor, askHold, type ExpungeGround, expunge, sql } from "@civicsmith/kernel-store";
import { type FreeWords, type Uptake, withoutFreeWords } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { PROPOSED } from "./options.ts";
import type { OriginHeld, Said } from "./rows.ts";
import { keep, runIn, State } from "./state.ts";
import { ACT, OPTION, WORDS } from "./tables.ts";
import { accept, must } from "./values.ts";

/** How one that a member changed was taken up, as `kernel/work` judges it: its words are gone wherever they didn't leave
 *  them as they were. */
const changed = (
  { whole, beside }: FreeWords,
  proposed: JsonValue,
  uptake: "edited" | "own_words",
  left: readonly string[],
): Uptake<JsonValue> => ({
  uptake,
  content: withoutFreeWords(
    { whole: [], beside: [...whole, ...beside].filter((place) => !left.includes(place)) },
    proposed,
  ),
});

/** By an option's origin alone, which travels with a copy, and not by what the package above holds of the proposal. What a
 *  member took as proposed is all theirs. One left alone, the option's own words expunged while a hold kept it, goes whole. */
// canon:2fvj3r — Expunging
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const forgetsProposed: typeof C.forgetsProposed = (plans, free) =>
  forgetsWords({
    store: State.of(plans).given.store,
    producedBy: PRODUCED_BY,
    forget: (tx, { by, from }, rows) => {
      for (const { origin: told, beside, ...row } of runIn(
        tx,
        sql`SELECT w.*, o.origin, EXISTS (SELECT 1 FROM ${WORDS} x WHERE x.act = o.act AND x.slot <> ${PROPOSED}) AS beside FROM ${OPTION} o JOIN ${ACT} a ON a.act = o.act JOIN ${WORDS} w ON w.act = o.act AND w.slot = ${PROPOSED} WHERE json_extract(o.origin, '$.machine') = 1 AND json_extract(o.origin, '$.run') = ${by} AND coalesce(json_extract(o.origin, '$.at'), a.at) >= ${from}`,
      )) {
        const origin = JSON.parse(String(told)) as OriginHeld;
        if (origin.from === "member" || origin.uptake === "as_proposed") continue;
        const held = JSON.parse(String(row.words)) as JsonValue;
        const left =
          Number(beside) === 0
            ? null
            : withoutFreeWords(free, held, changed(free, held, origin.uptake, origin.left ?? []));
        const key = { act: String(row.act), slot: PROPOSED };
        if (left === null) rows.take(WORDS, key);
        else if (left !== held) rows.put(WORDS, key, row, { words: JSON.stringify(left) });
      }
    },
  });

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const proposedWordsExpungedUnderHold: typeof C.proposedWordsExpungedUnderHold = (plans, after, limit) =>
  despiteHoldWithWords(State.of(plans).given.store, PACKAGE_NAME, [], [WORDS], after, limit);

// ---- left behind by an expunging ----

/** When a hold last kept what is left behind, and how long after that it is tried again, since nothing tells here that a
 *  hold ended. */
const TRIED = "left behind tried";
const AGAIN = 24 * 60 * 60 * 1000;
/** Which acts' words are to go now, on what ground and in whose name; by none, each as the act said that left it. */
type Taking = { readonly acts: readonly string[]; readonly ground: ExpungeGround; readonly by: Actor };

/** The AI's words that stand alone under an act whose own words were expunged, with the ground and the member of that.
 *  What a hold may keep comes last. */
const leftBehind = (state: State, most: number) =>
  state
    .rows(
      sql`SELECT w.act, a.detail, a.by_actor, a.at FROM ${ACT} a JOIN ${WORDS} w ON w.act = json_extract(a.detail, '$.act') AND w.slot = ${PROPOSED} WHERE a.did = 'expunged' AND NOT EXISTS (SELECT 1 FROM ${WORDS} x WHERE x.act = w.act AND x.slot <> ${PROPOSED}) ORDER BY json_extract(a.detail, '$.ground.ground') = 'confidential', a.write_order LIMIT ${most}`,
    )
    .map((row) => ({
      act: String(row.act),
      ground: (JSON.parse(String(row.detail)) as Said["expunged"]).ground,
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
    }));

/** When what is left behind is tried next, `null` where nothing is. What no hold keeps, left by a stop, goes at once. One
 *  past is answered as it was and never as now, so that the scheduler holds a run that comes to nothing. */
// canon:gcrkad — A consumer whose wake does not advance and is already past is held
export function leftDue(state: State): Instant | null {
  const [first] = leftBehind(state, 1);
  if (first === undefined) return null;
  const tried = first.ground.ground === "confidential" ? state.kept(TRIED) : null;
  return tried === null ? first.at : instantAt(Date.parse(tried) + AGAIN, "millisecond");
}

/** Removes what is left behind, or notes when a hold in the team kept it. The history says nothing more: that the words
 *  went stands there, and another line would tell whoever isn't told an AI's words that these had still stood. What goes
 *  though a hold stands is told to who placed it by `proposedWordsExpungedUnderHold`. Answers how many it went through. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function takeLeft(state: State, taking: Taking | number): Promise<number> {
  return askHold(state.given.store, { form: "whole" }, (hold) =>
    must(
      state.transact(null, (tx) => {
        const going =
          typeof taking === "number"
            ? leftBehind(state, taking)
            : leftBehind(state, -1).flatMap(({ act }) => (taking.acts.includes(act) ? [{ ...taking, act }] : []));
        let isKept = false;
        for (const { act, ground, by } of going) {
          const gone = expunge(tx, WORDS, { act, slot: PROPOSED }, ground, by, hold);
          if (gone.ok) continue;
          if (gone.code !== "hold_in_place" && gone.code !== "hold_unknown")
            throw new TypeError(`plans: a removal of an AI's words was refused (${gone.code})`);
          isKept = true;
        }
        if (isKept) keep(tx, TRIED, state.instant());
        return accept(going.length);
      }),
      "what an expunging left behind",
    ),
  );
}
