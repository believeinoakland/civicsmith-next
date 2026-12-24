// Outcomes that wait for a case's next edition: carried there by a member, withdrawn, and marked once an edition states
// them. Nothing is published here.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import { type EditionRef, editionsOf, isPublished, publishedEdition } from "@civicsmith/slice-publication";
import { dateGiven } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { type Barred, consequenceActed, successActed } from "./acting.ts";
import { statementsOn } from "./consequences.ts";
import { cureActed } from "./cures.ts";
import { daysOf } from "./days.ts";
import { kept } from "./determining.ts";
import { consequenceHeld, cureHeld, determinationHeld, type Slot, successHeld } from "./held.ts";
import { DETERMINATIONS_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { Penned } from "./penned.ts";
import { cureStands } from "./shown.ts";
import { Eyes } from "./sight.ts";
import { unsettledBy } from "./standing.ts";
import { actRefused, DeterminationsState, positionRefused, runIn } from "./state.ts";
import { CARRIED } from "./tables.ts";
import { idOf, json } from "./values.ts";
import { act, keepAct, newAct } from "./write.ts";

type ActRefused = "arguments_malformed" | Barred | C.TextMalformed;
type Kind = "success" | "addressed" | "cure";

/** What an outcome is of now, `null` for one that is none to publish: its day, whether that is only the day a member
 *  said so, and what shows it. */
type OutcomeNow = Pick<C.OutcomeCarried, "on" | "onWhenSaid" | "shownBy">;

const isLive = (eyes: Eyes, determination: string): boolean => {
  const held = determinationHeld(eyes.state, determination);
  return held !== null && held.supersededBy === null && unsettledBy(eyes.state, held).length === 0;
};
// canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
function outcomeNow(eyes: Eyes, kind: Kind, id: string): OutcomeNow | null {
  const { state } = eyes;
  if (kind === "success") {
    const held = successHeld(state, id);
    return held === null || held.replacedBy !== null
      ? null
      : { on: held.says.on, onWhenSaid: false, shownBy: held.says.shownBy };
  }
  if (kind === "addressed") {
    const part = consequenceHeld(state, id);
    const [latest] = part === null ? [] : statementsOn(state, id);
    if (part === null || part.replacedBy !== null || latest?.addressed !== true || !isLive(eyes, part.determination))
      return null;
    return { on: latest.at.slice(0, 10), onWhenSaid: true, shownBy: latest.says.shownBy };
  }
  const cure = cureHeld(state, id);
  const by = cure === null ? null : determinationHeld(state, cure.curedBy);
  if (cure === null || by === null || !cureStands(eyes, cure) || !isLive(eyes, cure.breach)) return null;
  const event = eyes.event(by.event);
  const day = event === null ? null : daysOf(dateGiven(event));
  // canon:8ghvb1 — Undetermined is a first-class answer
  const isKnown = day !== null && day.from === day.to;
  return {
    on: isKnown ? day.from : cure.at.slice(0, 10),
    onWhenSaid: !isKnown,
    shownBy: by.says.shownBy.map((piece) => ({ piece })),
  };
}

function carriedShown(eyes: Eyes, row: Row): C.OutcomeCarried {
  const [kind, what] = [String(row.kind) as Kind, String(row.what)];
  const view = eyes.view(String(row.project));
  const now = outcomeNow(eyes, kind, what);
  const said = json<{ readonly says: Slot; readonly was: OutcomeNow }>(row.says);
  const { on, onWhenSaid, shownBy } = now ?? said.was;
  return {
    carried: String(row.carried) as C.DeterminationActId,
    case: idOf(row.in_case) as Id<"CASE">,
    what: { [kind]: what } as C.OutcomeCarried["what"],
    on,
    onWhenSaid,
    says: view.written(said.says),
    shownBy: view.evidence(shownBy),
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    holds: now !== null,
  };
}

type Acted = { readonly kind: Kind; readonly id: string; readonly project: string; readonly bundle: string };
/** The outcome named, where the member may act on it. */
function outcomeActed(
  eyes: Eyes,
  what: C.OutcomeCarriedAsked,
): Judged<Acted, Barred | C.SuccessUnknown | C.ConsequenceUnknown | C.CureUnknown> {
  if ("success" in what) {
    const held = successActed(eyes, what.success);
    return held.ok
      ? accept({ kind: "success", id: held.value.id, project: held.value.project, bundle: held.value.id })
      : held;
  }
  if ("addressed" in what) {
    const held = consequenceActed(eyes, what.addressed);
    return held.ok
      ? accept({ kind: "addressed", id: held.value.id, project: held.value.project, bundle: held.value.id })
      : held;
  }
  const held = cureActed(eyes, what.cure);
  if (!held.ok) return held;
  const { id, breach } = held.value;
  return accept({ kind: "cure", id, project: String(determinationHeld(eyes.state, breach)?.project), bundle: breach });
}

/** The project that published a case, `null` for a case not published. */
function publishedBy(state: DeterminationsState, id: string): string | null {
  const { publication } = state.given;
  const newest = editionsOf(publication, id as Id<"CASE">).at(-1);
  const read =
    newest === undefined ? null : publishedEdition(publication, { case: id as Id<"CASE">, edition: newest.edition });
  return read?.ok === true ? read.value.project : null;
}

export async function carryRun(
  state: DeterminationsState,
  ctx: CallContext,
  args: { readonly what: C.OutcomeCarriedAsked; readonly case: string; readonly says: C.Wording },
): Answer<
  { readonly carried: C.OutcomeCarried },
  | ActRefused
  | C.SuccessUnknown
  | C.ConsequenceUnknown
  | C.CureUnknown
  | "case_unknown"
  | C.NothingToCarry
  | C.AlreadyCarried
> {
  const done = await act(state, ctx, (tx) => {
    const eyes = new Eyes(state, ctx);
    const acted = outcomeActed(eyes, args.what);
    if (!acted.ok) return acted;
    const { kind, id, project, bundle } = acted.value;
    if (publishedBy(state, args.case) !== project) return refuseOf("case_unknown", [args.case]);
    const now = outcomeNow(eyes, kind, id);
    if (now === null) return refuse("nothing_to_carry");
    const waiting = state.row(
      sql`SELECT carried FROM ${CARRIED} WHERE in_case = ${args.case} AND kind = ${kind} AND what = ${id} AND state = 'waiting'`,
    );
    if (waiting !== null) return refuseOf("already_carried", [String(waiting.carried)]);
    const penned = new Penned(newAct(state));
    const says = penned.take("says", args.says, DETERMINATIONS_TEXT_MAX.statement);
    if (!says.ok) return says;
    // What it was when it was carried is kept, for the day it holds no longer and is shown as that.
    const held = kept({ says: says.value, was: now });
    runIn(
      tx,
      sql`INSERT INTO ${CARRIED} (carried, project, bundle, in_case, kind, what, by_actor, at, says, state) VALUES (${penned.act}, ${project}, ${bundle}, ${args.case}, ${kind}, ${id}, ${ctx.caller}, ${state.instant()}, ${held}, 'waiting')`,
    );
    keepAct(state, tx, ctx, { bundle, project }, "outcome_carried", penned);
    return accept(penned.act);
  });
  if (!done.ok) return done;
  const row = state.row(sql`SELECT * FROM ${CARRIED} WHERE carried = ${done.value}`);
  if (row === null) throw new TypeError("determinations: an outcome just carried is not held");
  return accept({ carried: carriedShown(new Eyes(state, ctx), row) });
}

export async function withdrawRun(
  state: DeterminationsState,
  ctx: CallContext,
  { carried }: { readonly carried: string },
): Answer<{ readonly withdrawn: true }, ActRefused | C.CarriedUnknown> {
  return act(state, ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const row = state.row(sql`SELECT * FROM ${CARRIED} WHERE carried = ${carried} AND state = 'waiting'`);
    if (row === null || new Eyes(state, ctx).sees(String(row.project)) === null)
      return refuseOf("carried_unknown", [carried]);
    const position = positionRefused(state, ctx, String(row.project));
    if (position !== null) return refuse(position);
    runIn(tx, sql`UPDATE ${CARRIED} SET state = 'withdrawn' WHERE carried = ${carried}`);
    return accept({ withdrawn: true });
  });
}

export async function carriedRun(
  state: DeterminationsState,
  ctx: CallContext,
  args: { readonly case: string },
): Answer<{ readonly carried: readonly C.OutcomeCarried[] }, "case_unknown"> {
  if (publishedBy(state, args.case) === null) return refuseOf("case_unknown", [args.case]);
  const eyes = new Eyes(state, ctx);
  const carried = state
    .rows(sql`SELECT * FROM ${CARRIED} WHERE in_case = ${args.case} AND state = 'waiting' ORDER BY n`)
    .filter((row) => eyes.sees(String(row.project)) !== null)
    .map((row) => carriedShown(eyes, row));
  return accept({ carried });
}

export function outcomesPublished(
  determinations: C.Determinations,
  project: Id<string>,
  carried: readonly C.DeterminationActId[],
  as: EditionRef,
): Outcome<true, C.CarriedUnknown | "edition_unknown"> {
  const state = DeterminationsState.of(determinations);
  if (!isPublished(state.given.publication, as)) return refuse("edition_unknown");
  return state.transact(null, (tx) => {
    for (const one of carried) {
      const [row] = runIn(
        tx,
        sql`SELECT * FROM ${CARRIED} WHERE carried = ${one} AND project = ${project} AND in_case = ${as.case}`,
      );
      if (row === undefined) return refuse("carried_unknown");
      // One an edition states already keeps that edition, whichever states it again.
      if (row.state !== "published")
        runIn(tx, sql`UPDATE ${CARRIED} SET state = 'published', edition = ${as.edition} WHERE carried = ${one}`);
    }
    return accept(true);
  });
}
