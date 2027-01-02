// Removing for good what may not be held: the words kept with a credit, by the contribution and never by its member, and
// what was said of how a source knows. Each act leaves that it was done, and never what went.

import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type HoldAsking,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { draftHeld } from "@civicsmith/slice-case-drafts";
import { observationsNamed } from "@civicsmith/slice-content";
import type * as C from "../contract.ts";
import { heldAs } from "./consumer.ts";
import { type Named, stoodOf, whose } from "./credit.ts";
import { type Own, ownByAsk } from "./credits.ts";
import { doorFor } from "./door.ts";
import { CASE_PREPARATION_TEXT_MAX } from "./limits.ts";
import { seesMaterial } from "./reach.ts";
import { isSession, moved, positionIn, runIn, type State } from "./state.ts";
import { CREDIT, CREDIT_SHOWN, CREDIT_WORDS, EXPUNGED, KNOWS, KNOWS_WORDS } from "./tables.ts";
import { accept, json, refuse, refuseFor, textOf, textRefused, unique } from "./values.ts";

type Why = { readonly ground: ExpungeGround; readonly reason: string };
const REASON_MAX = CASE_PREPARATION_TEXT_MAX.reason;

/** Whether an act that removes for good says what it must: a ground that names what it needs, a kind of demand that is
 *  listed, and a reason that nothing need ever cut. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function whyOf(state: State, { ground, reason }: Why) {
  const isBlank = (words: string) => words.trim() === "";
  if (ground.ground === "court_order" && isBlank(ground.order)) return refuse("ground_incomplete");
  if (ground.ground === "lawful_demand") {
    if (isBlank(ground.demandKind) || isBlank(ground.demand)) return refuse("ground_incomplete");
    if (!state.given.demandKinds().includes(ground.demandKind)) return refuse("demand_kind_unlisted");
  }
  const words = textOf(reason, REASON_MAX);
  if (words === null) return textRefused("reason", reason, REASON_MAX);
  if (beginsWithAddress(words)) return refuseFor("text_malformed", { name: "field", code: "reason" });
  return accept<Why>({ ground, reason: words });
}
/** Asked of every removal alike, whether or not anything is held there, so that no answer tells that nobody chose. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const stoppedBy = ({ ground }: ExpungeGround, hold: HoldAnswer) =>
  ground !== "confidential" || hold.stands === false
    ? null
    : refuse(hold.stands === null ? "hold_unknown" : "hold_in_place");

/** One removal under way: what every part of it takes. */
type Removing = {
  readonly state: State;
  readonly tx: Transaction;
  readonly project: string;
  readonly why: Why;
  readonly by: Actor;
  readonly hold: HoldAnswer;
};
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function clear({ tx, project, why, by, hold }: Removing, table: TableDeclaration, act: number): void {
  const left = expunge(tx, table, { project, act }, why.ground, by, hold);
  if (!left.ok && left.code !== "nothing_to_expunge")
    throw new TypeError(`case-evidence: an expunging was refused (${left.code})`);
}
/** Keeps that something was removed: `place` as it was named, and by whom, unless that would tell whose it was. */
function mark(
  { state, tx, project, why, by, hold }: Removing,
  position: number,
  draft: string,
  place: object,
  isOwn: boolean,
): void {
  runIn(
    tx,
    sql`INSERT INTO ${EXPUNGED} (project, position, draft, place, ground, reason, by_actor, at, hold) VALUES (${project}, ${position}, ${draft}, ${json(place)}, ${why.ground.ground}, ${why.reason}, ${isOwn ? null : by}, ${state.instant()}, ${heldAs(hold)})`,
  );
}

/** Every reason and name kept with a contribution to a draft's case, and with the level the edition before showed of it:
 *  of one member, or, for `null`, of every member who has any. None of it is then in force until they choose again. */
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
function removeCredit(
  removing: Removing,
  here: C.DraftHere,
  { kind, thing, member }: Omit<Named, "member"> & { readonly member: Actor | null },
  isOwn: boolean,
  place: object,
): void {
  const { state, tx, project } = removing;
  const { draft, stands } = here;
  const chosen = runIn(
    tx,
    sql`SELECT act, member FROM ${CREDIT} WHERE project = ${project} AND draft = ${draft} AND kind = ${kind} AND thing = ${thing} AND (${member} IS NULL OR member = ${member})`,
  );
  const shownBy = (edition: number) =>
    stands.as === "new_case"
      ? []
      : runIn(
          tx,
          sql`SELECT act, member FROM ${CREDIT_SHOWN} WHERE project = ${project} AND case_id = ${stands.case} AND edition = ${edition} AND kind = ${kind} AND thing = ${thing} AND (${member} IS NULL OR member = ${member})`,
        );
  // What this draft's own edition showed, or, until it is out, what is kept from the one before.
  const own = stands.as === "published" ? shownBy(stands.edition) : [];
  const shown = own.length > 0 || stands.as === "new_case" ? own : shownBy(stands.edition - 1);
  const found = [...chosen, ...shown];
  for (const act of new Set(found.map((row) => Number(row.act)))) {
    clear(removing, CREDIT_WORDS, act);
    runIn(tx, sql`UPDATE ${CREDIT_SHOWN} SET gone = 1 WHERE project = ${project} AND act = ${act}`);
  }
  const did = { draft, did: "expunged", material: thing === "" ? null : thing } as const;
  const position = moved(state, tx, project, did);
  mark(removing, position, draft, place, isOwn);
  // One act of removal is one row for each member it took a level from.
  for (const [at, one] of unique(found.map((row) => String(row.member))).entries()) {
    const act = at === 0 ? position : moved(state, tx, project, did);
    runIn(
      tx,
      sql`INSERT INTO ${CREDIT} (project, act, draft, stood, kind, thing, member, level, gone, at) VALUES (${project}, ${act}, ${draft}, ${stoodOf(stands)}, ${kind}, ${thing}, ${one}, NULL, 1, ${state.instant()})`,
    );
  }
}

type Place = C.ExpungedPlace;
/** What a place names, for an owner; `null` where nothing is held there or the caller may not see it. That nobody chose a
 *  credit whose contribution they see is not told: it is answered as one removed. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
function placeIn(state: State, ctx: CallContext, project: string, place: Place) {
  const held = draftHeld(state.given.caseDrafts, project as Id<string>, place.draft);
  if (held === null) return null;
  const here: C.DraftHere = { project: held.project, draft: held.draft, stands: held.stands };
  if (place.at === "how_they_know") {
    if (!seesMaterial(state, ctx, place.material as Id<string>)) return null;
    const rows = state.rows(
      project,
      sql`SELECT k.act FROM ${KNOWS} k JOIN ${KNOWS_WORDS} w ON w.project = k.project AND w.act = k.act WHERE k.project = ${project} AND k.draft = ${place.draft} AND k.material = ${place.material}`,
    );
    return rows.length === 0
      ? null
      : { is: "knows" as const, here, material: place.material, acts: rows.map(({ act }) => Number(act)) };
  }
  const { for: of } = place;
  if (typeof of === "string") return { is: "credit" as const, here, of: { kind: of, thing: "", member: null } };
  if ("observation" in of)
    return observationsNamed(state.given.contents, ctx, [of.observation as Id<string>])[0] == null
      ? null
      : { is: "credit" as const, here, of: { kind: "observation" as const, thing: of.observation, member: null } };
  const word = whose(state, project, of.attested);
  return word === null || word.document === null || !seesMaterial(state, ctx, word.document as Id<string>)
    ? null
    : { is: "credit" as const, here, of: { kind: "attested" as const, thing: word.document, member: word.member } };
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export async function expungeRun(
  state: State,
  ctx: CallContext,
  args: { readonly project: string; readonly places: readonly Place[] } & Why,
) {
  const { project } = args;
  const judge = () => {
    if (!isSession(ctx)) return refuse("not_a_session");
    const position = positionIn(state, ctx, project);
    if (position === null) return refuse("project_unknown");
    if (position !== "owner") return refuse("not_an_owner");
    const why = whyOf(state, args);
    if (!why.ok) return why;
    const found = args.places.map((place) => ({ place, is: placeIn(state, ctx, project, place) }));
    const none = found.findIndex(({ is }) => is === null);
    if (none >= 0) return refuseFor("nothing_there", { name: "place", value: none });
    return accept({ why: why.value, found });
  };
  const first = judge();
  if (!first.ok) return first;
  // Rows of no bundle are asked of the whole of the project's store.
  const asking = { over: { form: "whole" }, ground: args.ground.ground } as const;
  return askHoldOf(state.store(project), asking, (hold) =>
    state.transact(ctx, project, (tx) => {
      const again = judge();
      if (!again.ok) return again;
      const { why, found } = again.value;
      const stopped = stoppedBy(why.ground, hold);
      if (stopped !== null) return stopped;
      const removing: Removing = { state, tx, project, why, by: ctx.caller, hold };
      for (const { place, is } of found) {
        if (is === null) continue;
        const { draft: _, ...named } = place;
        if (is.is === "credit") removeCredit(removing, is.here, is.of, false, named);
        else {
          for (const act of is.acts) {
            clear(removing, KNOWS_WORDS, act);
            runIn(tx, sql`UPDATE ${KNOWS} SET says = 'gone' WHERE project = ${project} AND act = ${act}`);
          }
          const did = { draft: is.here.draft, did: "expunged", material: is.material } as const;
          mark(removing, moved(state, tx, project, did), is.here.draft, named, false);
        }
      }
      return accept({ expunged: found.length });
    }),
  );
}

/** A contribution the caller names as theirs, by a draft: whether its case still carries it doesn't matter. */
function ownNamed(state: State, ctx: CallContext, on: Extract<C.MyContribution, { readonly draft: string }>) {
  const door = doorFor(state, ctx, on);
  if (!door.ok) return door;
  const { here, owner } = door.value;
  const own = (named: Named): Own => ({ here, named, for: "everything_else", joined: true, owner });
  if (typeof on.for === "string") {
    const kind = on.for;
    const [held] = state.rows(
      here.project,
      sql`SELECT 1 AS held FROM ${CREDIT} WHERE project = ${here.project} AND draft = ${here.draft} AND kind = ${kind} AND member = ${ctx.caller} AND gone = 0 LIMIT 1`,
    );
    return held === undefined ? refuse("nothing_there") : accept(own({ kind, thing: "", member: ctx.caller }));
  }
  if ("observation" in on.for) {
    const id = on.for.observation as Id<string>;
    const by = observationsNamed(state.given.contents, ctx, [id])[0]?.by ?? whose(state, here.project, id)?.member;
    return by === ctx.caller
      ? accept(own({ kind: "observation", thing: id, member: ctx.caller }))
      : refuse("not_your_contribution");
  }
  const word = whose(state, here.project, on.for.attested);
  return word !== null && word.document !== null && word.member === ctx.caller
    ? accept(own({ kind: "attested", thing: word.document, member: ctx.caller }))
    : refuse("not_your_contribution");
}

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export async function expungeOwnRun(state: State, ctx: CallContext, args: { readonly on: C.MyContribution } & Why) {
  const { on } = args;
  const judge = () => {
    if (!isSession(ctx)) return refuse("not_a_session");
    const own = "ask" in on ? ownByAsk(state, ctx, on.ask) : ownNamed(state, ctx, on);
    if (!own.ok) return own;
    const why = whyOf(state, args);
    return why.ok ? accept({ own: own.value, why: why.value }) : why;
  };
  const first = judge();
  if (!first.ok) return first;
  const { project } = first.value.own.here;
  // Whoever was asked about their own credit may see nothing else of the project, and a hold on it may not be told them.
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  const asking = (): HoldAsking => {
    const now = judge();
    const isInside = now.ok && now.value.own.joined;
    return { over: { form: "whole" }, ground: args.ground.ground, unseen: !isInside };
  };
  return askHoldOf(state.store(project), asking, (hold) =>
    state.transact(ctx, project, (tx) => {
      const again = judge();
      if (!again.ok) return again;
      const { own, why } = again.value;
      const stopped = stoppedBy(why.ground, hold);
      if (stopped !== null) return stopped;
      const { kind, thing } = own.named;
      const removing: Removing = { state, tx, project, why, by: ctx.caller, hold };
      removeCredit(removing, own.here, own.named, true, { at: "credit", for: { [kind]: thing } });
      return accept({ expunged: true } as const);
    }),
  );
}
