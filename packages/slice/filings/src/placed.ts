// The statements of Civicsmith's that a version places, and how each stands (the contract's head, "Civicsmith's statement
// in a text"). What it would state now, and what the action carries, `slice/filing-facts` says.

import type { Id } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { caseStating } from "@civicsmith/slice-action";
import type { PieceNamed } from "@civicsmith/slice-content";
import {
  carriedBy,
  isActWithdrawn,
  isCarriedTold,
  type NoneNow,
  ofKey,
  type RuleOf,
  type StatedNow,
  statedNow,
  statedTo,
} from "@civicsmith/slice-filing-facts";
import type * as C from "../contract.ts";
import type { Eyes } from "./eyes.ts";
import { fillsHeld, passageWords, type VersionHeld } from "./held.ts";
import type { VersionOf } from "./lines.ts";
import { sentNow } from "./standing.ts";
import type { State } from "./state.ts";
import { OUTGOING_STATEMENT } from "./tables.ts";
import { jsonOf } from "./values.ts";

/** The case that states a rule wasn't followed, where that is what is stated: `null` where none does, or none is needed.
 *  A page asks it several times, and the cases that name the rule are read to tell. */
// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
const caseOf = (state: State, now: StatedNow) =>
  now.reads === "not_followed"
    ? state.once(null, `case ${ofKey(now)}`, () => caseStating(state.given.actions, now, state.given.whole()))
    : null;

/** A statement as a version places it, with its words, `null` once they are removed. */
export type PlacedHeld = RuleOf & {
  readonly documents: readonly Id<string>[];
  readonly pieces: readonly PieceNamed[];
  readonly says: string | null;
};
export function placedIn(state: State, of: VersionHeld): readonly PlacedHeld[] {
  const rows = state.rows(
    sql`SELECT * FROM ${OUTGOING_STATEMENT} WHERE outgoing = ${of.text} AND version = ${of.version} ORDER BY place`,
  );
  if (rows.length === 0) return [];
  const fill = fillsHeld(state, of).find(({ blank }) => blank === "statement");
  const words = fill === undefined || fill.value === null ? [] : passageWords(state, of, fill);
  return rows.map((row, at) => ({
    ...({ determination: row.determination, norm: row.norm, portion: row.portion } as unknown as RuleOf),
    ...{ documents: jsonOf(row.documents), pieces: jsonOf(row.pieces), says: words[at] ?? null },
  }));
}
/** The documents that the statements a version places were worked out from, as it was written. */
export const placedFrom = (state: State, of: VersionHeld): readonly Id<string>[] =>
  placedIn(state, of).flatMap(({ documents }) => documents);
/** Whether a version has the blank filled, with a statement or with none. */
const isFilled = (state: State, of: VersionHeld): boolean =>
  fillsHeld(state, of).some(({ blank, value }) => blank === "statement" && value !== null);

/** The pieces that the statements a version places were worked out from: as they are now, while each would be given in the
 *  same words, since a passage may have been laid anew meanwhile; else as they were when it was placed. */
export const piecesPlaced = (state: State, of: VersionHeld): readonly PieceNamed[] =>
  placedIn(state, of).flatMap((one) => {
    const now = statedNow(state.facts, one);
    return "says" in now && now.says === one.says ? now.pieces : one.pieces;
  });

type Standing = {
  readonly placed: PlacedHeld;
  readonly now: StatedNow | NoneNow;
  /** `null` where its words are removed, so that nothing tells whether they would be the same. */
  readonly stands: C.StatementPlaced["stands"];
  /** Where it moved only since the action carries others than are placed: those that are on one side alone. */
  readonly others: readonly RuleOf[];
  readonly statedBy: C.StatementPlaced["statedBy"];
  /** Whether how it stands turns on a case that isn't published: one that is held, or that none is. One accepted of
   *  another team's is seen by every member. */
  readonly onHeld: boolean;
};
const isSent = (state: State, { text, version }: VersionOf): boolean =>
  sentNow(state, text.text)?.version === version.version;
/** The statements that the action carries and a version doesn't place, and those it places that the action carries no
 *  more. */
function othersThan(state: State, of: VersionOf, placed: readonly PlacedHeld[]): readonly RuleOf[] {
  const carried = carriedBy(state.facts, of.text.action);
  const [there, here] = [new Set(carried.map(ofKey)), new Set(placed.map(ofKey))];
  return [...carried.filter((one) => !here.has(ofKey(one))), ...placed.filter((one) => !there.has(ofKey(one)))];
}
/** How each statement that a version places stands (rule: Civicsmith's statement in a text). */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
// canon:eaw7h9 — Where Civicsmith's statement in a letter already sent has changed since, the letter's page shows both, and nobody has to write again
export function standingOf(state: State, of: VersionOf): readonly Standing[] {
  const placed = placedIn(state, of.version);
  if (placed.length === 0) return [];
  const sent = isSent(state, of);
  const others = sent ? [] : othersThan(state, of, placed);
  // One that reads otherwise than the action carries it moved by itself, and says nothing of those beside it.
  const turned = new Set(
    sent ? [] : carriedBy(state.facts, of.text.action).flatMap((one) => (one.stands === "stands" ? [] : [ofKey(one)])),
  );
  return placed.map((one): Standing => {
    const now = statedNow(state.facts, one);
    if (!("says" in now)) {
      const stands = now.none === "cure_withdrawn" ? now.none : "gone";
      return { placed: one, now, stands, others: [], statedBy: null, onHeld: false };
    }
    const statedBy = sent ? null : caseOf(state, now);
    const onHeld = !sent && now.reads === "not_followed" && (statedBy === null || "held" in statedBy);
    const of = { placed: one, now, others: [], statedBy, onHeld };
    if (one.says === null) return { ...of, stands: null };
    if (now.says !== one.says || turned.has(ofKey(one))) return { ...of, stands: "moved" };
    if (others.length > 0) return { ...of, stands: "moved", others };
    return { ...of, stands: onHeld && statedBy === null ? "no_case" : "stands" };
  });
}
/** Whether a call may be told how each placed statement stands: it sees all that it was worked out from, and all that it
 *  would be now; where it turns on a case that isn't published, takes part in the project, since to any other call a held
 *  case is as none; and, where it moved for others that the action carries, of those too. */
// canon:b3sx20 — A signed case document answers anybody; an unsigned one answers only those with standing in its project and a live grant
// canon:m3nb22 — A count is a disclosure
function toldOf(eyes: Eyes, all: readonly Standing[]): ReadonlySet<Standing> {
  return quietly(eyes, () => {
    const seen = new Set(all.filter((one) => isSeen(eyes, one)));
    const isOtherTold = (of: RuleOf) => {
      const mine = all.find(({ placed }) => ofKey(placed) === ofKey(of));
      return mine === undefined ? isCarriedTold(eyes.sight, of) : seen.has(mine);
    };
    return new Set([...seen].filter(({ others }) => others.every(isOtherTold)));
  });
}
function isSeen(eyes: Eyes, { placed, now, onHeld }: Standing): boolean {
  const { state, ctx } = eyes;
  if ((onHeld && !eyes.takesPart()) || isActWithdrawn(eyes.sight, placed.determination)) return false;
  const documents = [...placed.documents, ...("says" in now ? now.documents : [])];
  const mine = [placed.determination, ...documents].map((one) => eyes.sees(one) || eyes.went(one) !== null);
  if (!mine.every((one) => one)) return false;
  const told = statedTo(state.facts, ctx, placed);
  return "says" in told ? "says" in now && told.says === now.says : told.none !== "withheld";
}
/** The eyes' own answer, by which nothing is said to be withheld of what is only judged. */
function quietly<T>(eyes: Eyes, read: () => T): T {
  const before = eyes.withheld;
  const found = read();
  eyes.withheld = before;
  return found;
}
/** The statements a version places, as a call reads them. */
export function placedShown(eyes: Eyes, of: VersionOf): readonly C.StatementPlaced[] {
  const all = standingOf(eyes.state, of);
  const told = toldOf(eyes, all);
  return all.map((one): C.StatementPlaced => {
    const { determination, norm, portion, says, documents } = one.placed;
    const named = { determination, norm, portion, says };
    if (!told.has(one)) {
      eyes.withheld = true;
      return { ...named, stands: null, now: null, statedBy: null, from: [], withheld: true };
    }
    const now = "says" in one.now ? one.now.says : null;
    return { ...named, stands: one.stands, now, statedBy: one.statedBy, from: documents, withheld: false };
  });
}

const WITHHELD: RefusalFact = { name: "reason", code: "withheld" };
/** What of the statements of a version doesn't stand: none; or the facts of each, as far as a call is told; and `untold`,
 *  whether that anything doesn't stand, or whether it does, is kept from it. A version whose blank stands empty while the action carries a
 *  statement places none of what it must place whole. `ofHeldCase`: one of them turns on a held case of which the call, which
 *  takes no part in the project, is told nothing either way. */
export function notCurrent(
  eyes: Eyes,
  of: VersionOf,
): { readonly facts: readonly RefusalFact[]; readonly untold: boolean; readonly ofHeldCase: boolean } | null {
  const { state } = eyes;
  const all = standingOf(state, of);
  if (all.length === 0) {
    const others = isSent(state, of) || !isFilled(state, of.version) ? [] : othersThan(state, of, []);
    if (others.length === 0) return null;
    const untold = !others.every((one) => isCarriedTold(eyes.sight, one));
    return { facts: [untold ? WITHHELD : { name: "stands", code: "moved" }], untold, ofHeldCase: false };
  }
  const seen = toldOf(eyes, all);
  // Of one whose words are removed nothing is told but that: its blank stands open.
  // One that turns on a held case is told alike whether it stands or not to a call that isn't told of such a case.
  // So is one of an act whose event was withdrawn for the call, which learns by neither whether anything still holds it.
  const isKept = ({ onHeld, placed }: Standing) =>
    (onHeld && !eyes.takesPart()) || isActWithdrawn(eyes.sight, placed.determination);
  const fallen = all.filter((one) => (one.stands !== "stands" && one.stands !== null) || isKept(one));
  if (fallen.length === 0) return null;
  const told = fallen.filter((one) => seen.has(one));
  const facts = told.flatMap(({ stands, now }): readonly RefusalFact[] => [
    ...(stands === null ? [] : [{ name: "stands", code: stands } as const]),
    ...("none" in now ? [{ name: "reason", code: now.none } as const] : []),
  ]);
  const hidden: readonly RefusalFact[] = told.length < fallen.length ? [WITHHELD] : [];
  const each = [...facts, ...hidden].map((one) => [JSON.stringify(one), one] as const);
  const ofHeldCase = fallen.some(({ onHeld }) => onHeld && !eyes.takesPart());
  return { facts: [...new Map(each).values()], untold: told.length === 0, ofHeldCase };
}
/** Whether a statement of a version stands otherwise than as it was placed, as far as a call is told, or the event of its act
 *  was withdrawn for the call; of what may not be told nothing is said here. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const statementsMoved = (eyes: Eyes, of: VersionOf): boolean =>
  notCurrent(eyes, of)?.untold === false ||
  placedIn(eyes.state, of.version).some((one) => isActWithdrawn(eyes.sight, one.determination));
