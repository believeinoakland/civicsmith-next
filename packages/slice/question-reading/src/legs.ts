// A leg read whole, under the context that sees the record: the facts the grading method is given of it, and what became
// of what it names. Who may see it is told in `show.ts`, once.
import { type Audience } from "@civicsmith/intake-inbox";
import { isShownGenuine, restsOf } from "@civicsmith/intake-sources";
import { type Id, parseId } from "@civicsmith/kernel-grammar";
import type { Bound, CreditLevel, LegFacts, LegTarget, WithheldAs } from "@civicsmith/slice-basis";
import { OBSERVATION_ID, observationsNamed, type PieceNamed } from "@civicsmith/slice-content";
import type { HeldLeg, HeldQuestion, Subject } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import { type Earns, earnsOf, type Look } from "./earns.ts";
import { isNone, type Now, type Raised, raisedOn, weightOf } from "./now.ts";
import { calculationFrom } from "./origins.ts";
import { must } from "./values.ts";

/** For whom a reading is made, and how the author of a passage is credited in it. */
export type For = {
  readonly audience: Audience;
  readonly credits: readonly { readonly piece: PieceNamed; readonly level: CreditLevel }[];
};
export const FOR_THE_TEAM: For = Object.freeze({ audience: "team", credits: Object.freeze([]) });

export type LegRead = {
  readonly held: HeldLeg;
  readonly earns: Earns;
  /** What `slice/basis` grades it by. Which other legs are independent evidence beside it is told of a whole basis
   *  alone (`walk`), and there only where a letter can turn on it. */
  readonly facts: LegFacts;
  readonly conditions: readonly Raised[];
};

/** What of a leg read is enough to tell what it comes from. */
export type LegTraced = Pick<LegRead, "held"> & {
  readonly earns: Pick<Earns, "now" | "rows" | "startedBy" | "amountsPlaced">;
  readonly facts: Pick<LegFacts, "inherits">;
};

/** Reads a leg: what it earns, what became of what it names, and so the facts it is graded by. */
export async function readLeg(
  look: Look,
  held: HeldLeg,
  on: { readonly about: readonly Subject[]; readonly limitedTo: HeldQuestion["limitedTo"] },
  asked: For,
): Promise<LegRead> {
  const earns = await earnsOf(look, held.target, on, held.stood?.startedBy ?? null);
  const conditions = raisedOn(look.state, held, earns.now);
  return { held, earns, facts: factsOf(look, held, earns, asked), conditions };
}

function factsOf(look: Look, held: HeldLeg, earns: Earns, asked: For): LegFacts {
  const { target, role, ground, hunch } = held;
  const counts = countsFor(target, earns.now, earns.occurrence);
  const withheld = asked.audience === "public" ? withheldAs(look, target, earns) : { as: null, told: true };
  const bounds = ownBounds(held, earns, counts);
  // Where the case may rest on a source it withholds and nobody can tell, no letter is claimed for it.
  // canon:8ghvb1 — Undetermined is a first-class answer
  const untold: readonly Bound[] =
    withheld.told || bounds.capture.length === 0 ? [] : [{ kind: "input", letter: null }];
  return {
    kind: target.kind,
    role,
    ground,
    hunch,
    own: { ...bounds, capture: [...bounds.capture, ...untold] },
    testimony: earns.testimony && counts !== "nothing",
    inherits: inheritsFrom(earns.now),
    credit: creditOf(target, withheld.as, asked),
    sourceWithheld: withheld.as,
    independentOf: [],
    applied: held.applied.map((one) => ({ statement: one.statement.statement, effect: one.effect })),
  };
}

/** What how the thing stands now takes from what the leg counts for, whether or not it stood so when it was written. */
function countsFor(target: LegTarget, now: Now, occurrence: Earns["occurrence"]): ReturnType<typeof weightOf> {
  const all = standsAs(now, occurrence).map((what) => weightOf(target.kind, what));
  return (["nothing", "undetermined", "stated"] as const).find((weight) => all.includes(weight)) ?? "none";
}
/** The conditions that take something from what a leg counts for, as the thing stands now. */
function standsAs(now: Now, occurrence: Earns["occurrence"]): readonly C.LegConditionCode[] {
  switch (now.kind) {
    case "content":
      if (now.piece === null) return ["gone"];
      return [
        ...(now.piece.withdrawn ? ["account_withdrawn" as const] : []),
        ...(now.out ? ["out_of_use" as const] : []),
      ];
    case "imported_finding":
      if (now.accepted === null) return ["gone"];
      return now.accepted.inForce ? [] : ["acceptance_ended"];
    case "standard":
      return now.text === null ? ["gone"] : [];
    case "calculation":
      return now.computed === null ? ["gone"] : [];
    case "occurrence":
      if (now.obligation === null || isNone(occurrence)) return ["gone"];
      return now.obligation.withdrawn === null ? [] : ["obligation_withdrawn"];
    case "derived_connection":
      return now.derived === null ? ["underived"] : [];
    default:
      return [];
  }
}

/** The bounds of the letters a leg has of its own: the record's, and the letter stated beside them. A D stated on
 *  connection where the record earns nothing there, or can't tell, is the leg's one bound, on the member's word. Any
 *  other letter only lowers what the record earns, and counts for nothing where the record earns nothing any longer. */
// canon:x1cjnm — A member's letter, where a rule allows one, is bounded by a ceiling the record computes
// canon:55n1ah — Grade D rests on a person's word alone
function ownBounds(held: HeldLeg, earns: Earns, counts: ReturnType<typeof weightOf>): LegFacts["own"] {
  if (held.hunch) return { capture: earns.capture.bounds, connection: earns.connection.bounds };
  if (counts === "nothing") return { capture: [], connection: [] };
  // What a finding is worth comes from beneath, so of one no longer read there is no bound to leave untold.
  if (counts === "undetermined" && inheritsFrom(earns.now) === null) {
    const untold: readonly Bound[] = [{ kind: "edge", letter: null }];
    const connected = earns.connection.bounds.length > 0 || held.stated.connection !== undefined;
    return {
      capture: held.target.kind === "derived_connection" ? [] : [{ kind: "held_text", letter: null }],
      connection: connected ? untold : [],
    };
  }
  const beside = (axis: "capture" | "connection"): readonly Bound[] => {
    const letter = held.stated[axis];
    const { state, bounds } = earns[axis];
    if (letter === undefined) return bounds;
    const stated: Bound = { kind: "stated", letter };
    if (axis === "connection" && letter === "D" && state !== "earned") return [stated];
    return state === "none" ? [] : [...bounds, stated];
  };
  return { capture: beside("capture"), connection: beside("connection") };
}

// canon:656z9m — A finding that rests on another finding or a published case inherits that strength as one leg
export function inheritsFrom(now: Now): LegFacts["inherits"] {
  switch (now.kind) {
    case "inquiry":
      return now.question === null ? { from: "unread" } : { from: "finding", finding: now.question.id };
    case "published_case":
      return now.found === null ? { from: "unread" } : { from: "edition", strength: now.found.strength };
    case "imported_finding":
      return now.accepted?.inForce ? { from: "edition", strength: now.accepted.strength } : { from: "unread" };
    default:
      return null;
  }
}

/** What a leg is taken from where its source may not be named in public. Of several, the first of `document`,
 *  `shown_genuine` and `account` that any of them is. A member's account has no source but whom it relays. `told`:
 *  whether the record can tell that it is no worse. */
// canon:0ntazy — A confidential source's grade in a published case cannot equal a named source's
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
type Withheld = { readonly as: WithheldAs | null; readonly told: boolean };
function withheldAs(look: Look, target: LegTarget, earns: Earns): Withheld {
  const { given, whole } = look.state;
  if (earns.relaysUnnamed) return { as: "account", told: true };
  const under = documentsUnder(look, target, earns);
  let as: WithheldAs | null = null;
  let told = under.whole;
  for (const document of under.documents) {
    if (parseId(OBSERVATION_ID, document).ok) {
      const [account = null] = observationsNamed(given.contents, whole, [document]);
      told &&= account !== null;
      if (account?.relays === "unnamed") as ??= "account";
      continue;
    }
    const rests = restsOf(given.sources, whole, document, "public");
    if (rests.ok && (rests.value === "no_source" || rests.value === "named")) continue;
    if (!rests.ok || !must(isShownGenuine(given.sources, whole, document), "a document just read"))
      return { as: "document", told: true };
    as = "shown_genuine";
  }
  return { as, told };
}
/** The documents that what a leg names is taken from: a passage's own, those a law or an occurrence stands in,
 *  the amounts that the latter is judged by among them, and those that a calculation's inputs were taken from; and whether
 *  they are all of them. */
function documentsUnder(
  look: Look,
  target: LegTarget,
  earns: Earns,
): { readonly documents: readonly Id<string>[]; readonly whole: boolean } {
  if (target.kind === "calculation") {
    const { documents, spoken } = calculationFrom(look.state, target.calculation);
    return { documents, whole: spoken === null };
  }
  if (target.kind === "content")
    return { documents: parseId(OBSERVATION_ID, target.document).ok ? [] : [target.document], whole: true };
  const isText = target.kind === "standard" || target.kind === "occurrence";
  return { documents: isText ? earns.rows.filter((row) => row !== earns.startedBy) : [], whole: earns.amountsPlaced };
}

/** The level at which whoever stands behind a leg is credited. Where a source is withheld and nobody vouches for them,
 *  the team's word is all there is; what shows a document genuine stands behind one that is shown so, and no level but
 *  a name is given of it. */
// canon:2s39kf — The attribution level decides how the member's testimony counts, and the answer never names the member
function creditOf(target: LegTarget, withheld: WithheldAs | null, asked: For): CreditLevel | null {
  const chosen =
    target.kind === "content"
      ? asked.credits.find((one) => one.piece.document === target.document && one.piece.address === target.address)
      : undefined;
  if (withheld === "shown_genuine") return chosen?.level === "name" ? "name" : null;
  return chosen?.level ?? (withheld === null ? null : "team");
}
