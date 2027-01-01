import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { type LegRole, type LegTarget, readLegTarget } from "@civicsmith/slice-basis";
import { cite, contentNamed } from "@civicsmith/slice-content";
import {
  circleThrough,
  type HeldLeg,
  type HeldQuestion,
  heldQuestion,
  type LegStood,
  legKeyOf,
  type Subject,
  targetsSeen,
} from "@civicsmith/slice-question-keeping";
import { occurrenceAt } from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import { BASIS_NAME } from "./declare.ts";
import { isOwedTo, standsForAll } from "./duties.ts";
import { type Earns, earnsOf, Look, stronger } from "./earns.ts";
import { FOR_THE_TEAM } from "./legs.ts";
import { compare, isNone, isUndoneTo, limitOf, type Now, namedBy, nowOf, type OccurrenceNow, reaches } from "./now.ts";
import { State } from "./state.ts";
import { accept, refuse } from "./values.ts";
import { readsAs } from "./walk.ts";

type On = Parameters<typeof C.judgeLeg>[2];
type Refusal<K extends string> = { readonly ok: false; readonly code: K } & OffendingItems;

/** A leg judged: what it rests on, what that earns, and how it stands, as `LegStood` keeps it. */
class Judged {
  readonly as: C.LegToJudge["as"];
  readonly target: LegTarget;
  readonly role: LegRole;
  readonly held: HeldLeg | null;
  readonly limited: boolean;
  readonly on: On;
  readonly earns: Earns;
  /** The occurrence as a refusal goes by it. */
  readonly refusing: OccurrenceNow;
  readonly stood: Omit<LegStood, "limited">;
  constructor(given: Omit<Judged, never>) {
    this.as = given.as;
    this.target = given.target;
    this.role = given.role;
    this.held = given.held;
    this.limited = given.limited;
    this.on = given.on;
    this.earns = given.earns;
    this.refusing = given.refusing;
    this.stood = given.stood;
  }
}
const judgedOf = (judged: C.LegJudged): Judged => {
  const given: object = judged;
  if (!(given instanceof Judged)) throw new TypeError("question-reading: the leg was not judged by judgeLeg");
  return given;
};

export const judgeLeg = (async (
  reading: C.QuestionReading,
  ctx: CallContext,
  on: On,
  leg: C.LegToJudge,
  limited: boolean,
): Promise<Outcome<C.LegJudged, C.TargetRefused, OffendingItems>> => {
  const state = State.of(reading);
  const look = new Look(state);
  let target: LegTarget;
  if (leg.as === "cited") {
    const read = await targetAsked(state, ctx, leg.rests);
    if (!read.ok) return read;
    target = read.value;
  } else target = leg.leg.target;
  const held = leg.as === "cited" ? null : leg.leg;
  const about: readonly Subject[] = "id" in on ? on.about.map((one) => one.subject) : on.about;
  const { limitedTo } = on;
  const startedBy = held?.stood?.startedBy ?? null;
  const earns = await earnsOf(look, target, { about, limitedTo }, startedBy);
  // Nobody is refused a duty that they see for an amount that they don't: that it is withheld is told by the letters.
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  const isTheirs = isNone(earns.occurrence) && (await isOwedTo(state, ctx, target));
  const refusing = isTheirs ? null : earns.occurrence;
  if (leg.as !== "standing") {
    const refused = refusalNow(state, ctx, {
      target,
      held,
      now: earns.now,
      occurrence: refusing,
      startedBy: earns.startedBy,
      limited,
      question: "id" in on ? on.id : null,
      limitedTo,
    });
    if (refused !== null) return refused;
  }
  const cited =
    earns.now.kind === "inquiry" && earns.now.question !== null
      ? await readsAs(look, earns.now.question, FOR_THE_TEAM)
      : null;
  const stands =
    target.kind === "occurrence"
      ? await standsForAll(state, target, limitedTo, earns.startedBy ?? startedBy)
      : undefined;
  const judged = new Judged({
    as: leg.as,
    target,
    role: leg.as === "cited" ? leg.role : leg.leg.role,
    held,
    limited,
    on,
    earns,
    refusing,
    stood: {
      startedBy: earns.startedBy,
      cited,
      through: earns.rows,
      compared: compare(state, target, earns.now, stands, held?.stood?.compared),
    },
  });
  return accept(judged as object as C.LegJudged);
}) as typeof C.judgeLeg;

export const citableStill: typeof C.citableStill = (reading, _tx, ctx, question, judged) => {
  const state = State.of(reading);
  const carried = "carried" in judged ? judged : null;
  const before = carried === null ? judgedOf(judged as C.LegJudged) : null;
  if (before?.as === "standing") throw new TypeError("question-reading: a leg that stands is written as it stood");
  const target = carried?.carried.target ?? (before as Judged).target;
  const role = carried?.carried.role ?? (before as Judged).role;
  const held = carried?.carried ?? (before as Judged).held;
  const known = before?.stood ?? carried?.carried.stood ?? null;
  const limitedTo = question !== null ? question.limitedTo : (before?.on.limitedTo ?? null);
  const now = nowOf(state, target, limitedTo);
  const refused = refusalNow(state, ctx, {
    target,
    held,
    now,
    occurrence: before?.refusing ?? null,
    startedBy: known?.startedBy ?? null,
    limited: (carried ?? (before as Judged)).limited,
    question: question?.id ?? null,
    limitedTo,
  });
  if (refused !== null) return refused as Refusal<C.LegUncitable>;
  const stood: LegStood = {
    limited: limitOf(state, target, known?.startedBy ?? null),
    startedBy: known?.startedBy ?? null,
    cited: known?.cited ?? null,
    through: known?.through ?? [],
    // What was known as the leg was judged stays what a later reading is compared with, so that a move between the two
    // is told. Of a leg nobody could wait for, only how an occurrence stood stays as it was.
    compared: before?.stood.compared ?? compare(state, target, now, undefined, known?.compared),
  };
  return accept({ leg: legKeyOf(target, role), target, role, stood });
};

// ---- what is asked for ----

/** The target a citation names: a place, which is made content first, or a target as it is given. */
// canon:yzbt2r — Content is made or found first, and the reference to it is written after, by its address
async function targetAsked(
  state: State,
  ctx: CallContext,
  rests: C.RestsAsked,
): Promise<Outcome<LegTarget, C.TargetRefused, OffendingItems>> {
  if ("document" in rests) {
    const made = await cite(state.given.contents, ctx, rests.document as Id<string>, rests.place);
    if (!made.ok) return placeRefused(made);
    return accept({ kind: "content", document: made.value.document, address: made.value.address });
  }
  const { target } = rests;
  // canon:gy0ky6 — A hypothesis, a lead, a theme and an opinion are never legs, each refused by name
  if (
    typeof target === "object" &&
    target !== null &&
    "relationship" in target &&
    (target as { readonly relationship: unknown }).relationship === "in_tension_with"
  )
    return refuse("leg_never", { facts: [{ name: "kind", code: "lead", owner: BASIS_NAME }] });
  const read = readLegTarget(target);
  if (!read.ok) {
    const facts: readonly RefusalFact[] = [
      ...(read.never === null ? [] : [{ name: "kind", code: read.never, owner: BASIS_NAME }]),
      ...(read.field === null ? [] : [{ name: "field", value: read.field }]),
    ];
    return refuse(read.code, facts.length === 0 ? {} : { facts });
  }
  const named = read.value;
  if (named.kind === "content") {
    const [piece = null] = contentNamed(state.given.contents, ctx, [named]);
    if (piece === null) return refuse("target_unknown");
    // A passage named by its address is newly cited as its place is, or not at all, and keeps the reading it is of.
    const again = await cite(state.given.contents, ctx, named.document, piece.place as unknown as JsonValue);
    if (!again.ok) return placeRefused(again);
  }
  if (named.kind === "occurrence") {
    // Its target doesn't name the event that started it, so its owner is asked in the call's own sight.
    const { obligation, occurrence } = named;
    const seen = await occurrenceAt(state.given.obligations, ctx, { obligation, occurrence, asOf: state.second() });
    if (!seen.ok) return refuse("target_unknown");
  }
  return accept(named);
}

/** Why a place is not cited, with what `slice/content` tells of it. */
const placeRefused = (
  refused: Extract<Awaited<ReturnType<typeof cite>>, { readonly ok: false }>,
): Refusal<C.TargetRefused> =>
  refused.code === "document_unknown" ? refuse("target_unknown") : { ...refused, code: refused.code };

// ---- whether a leg may rest there now ----

type Asked = {
  readonly target: LegTarget;
  /** The leg as it is held, where it is carried on. */
  readonly held: HeldLeg | null;
  readonly now: Now;
  readonly occurrence: OccurrenceNow;
  readonly startedBy: Id<string> | null;
  readonly limited: boolean;
  readonly question: HeldQuestion["id"] | null;
  readonly limitedTo: readonly Id<string>[] | null;
};
type Judgment = C.LegUncitable | Extract<C.TargetRefused, "document_not_in_use" | "text_waiting">;

/** Why a leg may not rest there now, or `null`. Of a carried leg the call may not see, the code alone is told. */
// canon:1zq178 — A retired object is not citable by any path
function refusalNow(state: State, ctx: CallContext, asked: Asked): Refusal<Judgment> | null {
  const { target, held } = asked;
  const stood = held?.stood ?? null;
  const [sight] = targetsSeen(state.given.held, ctx, [{ target, stood }]);
  const seen = sight === "seen";
  if (held === null && !seen) return refuse("target_unknown");
  const told = (code: Judgment, items: readonly Id<string>[] = []): Refusal<Judgment> => {
    if (!seen) return refuse(code);
    const facts = held === null ? {} : { facts: [{ name: "leg", value: String(held.leg) }] };
    return refuse(code, { ...(items.length === 0 ? {} : { items }), ...facts });
  };
  const why = notCitable(asked);
  if (why !== null) return told(why);
  // One that others derive still is cited anew by nobody to whom it is undone.
  if (held === null && isUndoneTo(state, ctx, target, asked.now)) return told("connection_underived");
  // canon:hhkkv6 — The basis is a directed acyclic graph, enforced at every write
  if (target.kind === "inquiry" && asked.question !== null) {
    const { question } = asked;
    const circle =
      target.inquiry === question ? [question, question] : circleThrough(state.given.held, question, target.inquiry);
    if (circle !== null)
      return told(
        "circle_found",
        circle.filter((one) => heldQuestion(state.given.held, ctx, one).ok),
      );
  }
  const limit = limitOf(state, target, asked.startedBy);
  if (reaches(limit, asked.limitedTo)) return null;
  if (limit === "purged") return told("target_unknown");
  if (target.kind === "inquiry") return told("rests_on_limited", [target.inquiry]);
  // canon:wtjztg — The evidence stays shared, with named exceptions
  return asked.limited ? null : told("target_limited", namedBy(target));
}

/** Why its owner has the thing in no state to be cited. */
// canon:qcd0r4 — Nothing the team has retired may be cited
function notCitable({ now, occurrence, held }: Asked): Judgment | null {
  switch (now.kind) {
    case "content":
      if (now.piece === null) return "target_unknown";
      if (now.piece.withdrawn) return "observation_withdrawn";
      if (held !== null) return null;
      return now.out !== null ? "document_not_in_use" : now.cleared ? "text_waiting" : null;
    case "inquiry":
      if (now.question === null) return "target_unknown";
      return now.question.state === "dismissed" || now.question.state === "divided" ? "target_retired" : null;
    // An edition replaced by a newer one is still cited; one the team stands behind no longer is not.
    case "published_case":
      if (now.found === null) return "target_unknown";
      return now.found.standing.withdrawn ? "target_retired" : null;
    // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
    case "imported_finding":
      return now.accepted?.inForce ? null : "acceptance_absent";
    case "standard":
      return now.text === null ? "target_unknown" : null;
    case "calculation":
      return now.computed === null ? "target_unknown" : null;
    case "occurrence":
      if (now.obligation === null || isNone(occurrence)) return "target_unknown";
      return now.obligation.withdrawn === null ? null : "target_retired";
    case "derived_connection":
      return now.derived === null ? "connection_underived" : null;
  }
}

// ---- the letters stated on it ----

const FINDINGS: readonly LegTarget["kind"][] = ["inquiry", "published_case", "imported_finding"];

export const lettersJudged: typeof C.lettersJudged = (judged, stated, hunch, note) => {
  const { target, earns } = judgedOf(judged);
  for (const axis of ["capture", "connection"] as const) {
    const letter = stated[axis];
    if (letter === null) continue;
    const refused = (code: C.LettersRefused, more: readonly RefusalFact[] = []) =>
      refuse(code, { facts: [{ name: "axis", code: axis, owner: BASIS_NAME }, ...more] });
    if (hunch) return refused("hunch_graded");
    if (axis === "capture" && FINDINGS.includes(target.kind)) return refused("letter_without_referent");
    if (axis === "capture" && letter === "D") return refused("letter_not_on_axis");
    if (axis === "connection" && letter === "D") {
      // canon:wpkmfe — A resolution at D exists only as a member's testimony with its author, date and stated basis
      if (note === null || note.trim() === "") return refused("bearing_unsaid");
      continue;
    }
    const earned = earns[axis].letter;
    if (earned === null || stronger(letter, earned))
      return refused("letter_unearned", [{ name: "earned", value: earned }]);
  }
  return accept(true);
};
