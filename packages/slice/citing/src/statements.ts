// Statements of bias: which bear on what a question rests on, and one recorded with a leg or with the question's own
// conclusion.
import { extentCovers, readExtent } from "@civicsmith/found-passages";
import type { AsData } from "@civicsmith/intake-file-safety";
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  bearingOn,
  type LensStatement,
  type StatementBearing,
  type StatementRef,
  statementInForce,
} from "@civicsmith/slice-bias";
import {
  type AppliedHere,
  type HeldBasis,
  type HeldLeg,
  type HeldQuestion,
  heldQuestion,
  type LegKey,
} from "@civicsmith/slice-question-keeping";
import { basisRead, legRead } from "@civicsmith/slice-question-reading";
import { ENTITY_ID, type EntityId, referencesIn } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { basisNamed } from "./parts.ts";
import { passageOf, pieceOf } from "./passages.ts";
import { course, named, type State, seenIn } from "./state.ts";
import { accept, refuse } from "./values.ts";

type Applying = ArgsOf<typeof C.applyStatement>;
type Effect = AppliedHere["effect"];

/** Whether an effect is one that a statement has: a statement that asks more of a source lowers a letter or sets the
 *  leg aside; one that blocks an inference refuses the one the leg makes; a licence and a pattern weaken nothing. */
// canon:rjh0x2 — How the lens meets evaluation
const isEffectOf = ({ kind, effect: inference }: LensStatement, { did }: Effect): boolean =>
  kind === "scrutiny" ? did !== "inference_refused" : inference === "blocks" && did === "inference_refused";

const isSame = (one: StatementRef, other: { readonly set: string; readonly statement: string }): boolean =>
  one.set === other.set && one.statement === other.statement;

/** The letter that a leg, or with `null` the basis of a conclusion, has on an axis with no statement recorded with it
 *  counted, which is what one more may not raise; `null` where it has none there or none can be told. Of several the
 *  strictest applies, so that one which asks less than another raises nothing. */
// canon:cr56x4 — Strictest wins where statements conflict and no named override resolves them
async function letterUnweighed(
  state: State,
  ctx: CallContext,
  question: HeldQuestion,
  leg: HeldLeg | null,
  { effect }: Applying,
) {
  if (effect?.did !== "lowered") return null;
  if (leg === null) {
    const version = question.versions.find((one) => one.name === question.conclusion?.version);
    if (version === undefined) return null;
    return (await basisRead(state.given.reading, ctx, question, version)).strength.axes[effect.axis].letter;
  }
  const without = (one: HeldLeg) => (one === leg ? { ...one, applied: [] } : one);
  const basis: HeldBasis = { ...question.live, legs: question.live.legs.map(without) };
  const { strength } = await basisRead(state.given.reading, ctx, question, basisOnly(basis));
  const reads = strength.axes[effect.axis].legs.find((one) => one.leg === leg.leg);
  return reads?.state === "counted" ? reads.letter : null;
}
/** A basis that nobody has written, as `basisRead` takes one. */
const basisOnly = (basis: HeldBasis) => ({ ...basis, claim: null, proposal: "" }) as Parameters<typeof basisRead>[3];

/** The projects whose lens a question's legs are read under, the one it was asked in first; `null` is the team's. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
const lensesOf = ({ limitedTo, askedIn }: HeldQuestion): readonly (Id<string> | null)[] =>
  limitedTo === null
    ? [null]
    : [...limitedTo].sort((one, other) => Number(other === askedIn) - Number(one === askedIn));

export async function applyRun(state: State, ctx: CallContext, args: Applying) {
  const { question, effect } = args;
  // The ids are the caller's words until a lens is found to hold them.
  const statement = args.statement as StatementRef;
  /** What the statement is applied to, with what is recorded there now. */
  const on = (before: HeldQuestion) => {
    if (args.leg !== null) {
      const leg = named(state, ctx, before.live.legs, args.leg);
      return leg.ok ? accept({ leg: leg.value, applied: leg.value.applied }) : leg;
    }
    return before.conclusion === null
      ? refuse("not_concluded")
      : accept({ leg: null, applied: before.conclusion.applied });
  };
  /** The statement as it is to be recorded; `null` where it is to come off, which one in force no longer does too. */
  const recorded = (before: HeldQuestion, leg: HeldLeg | null): Outcome<AppliedHere | null, Judged> => {
    if (effect === null) return accept(null);
    // canon:ys7v6q — A question's own conclusion outside any project is made under the team's adopted statements alone
    const lenses = leg === null ? [null] : lensesOf(before);
    for (const project of lenses) {
      const standing = statementInForce(state.given.bias, ctx, project, statement);
      if (standing.inForce !== true) continue;
      if (!isEffectOf(standing.statement, effect)) return refuse("effect_malformed");
      const { fingerprint } = standing;
      return accept({ statement, effect, project, fingerprint, by: ctx.caller, at: state.instant() });
    }
    return refuse("statement_not_in_force");
  };
  type Judged = "statement_not_in_force" | "effect_malformed";
  const wrote = await course(
    state,
    ctx,
    { question },
    {
      judge: async (before) => {
        const found = on(before);
        if (!found.ok) return found;
        const applied = recorded(before, found.value.leg);
        if (!applied.ok) return applied;
        const letter = await letterUnweighed(state, ctx, before, found.value.leg, args);
        const isRaised = effect?.did === "lowered" && letter !== null && effect.to < letter;
        return isRaised ? refuse("effect_malformed") : accept(null);
      },
      write: (_tx, before) => {
        const found = on(before);
        if (!found.ok) return found;
        const { leg, applied } = found.value;
        const now = recorded(before, leg);
        if (!now.ok) return now;
        const others = applied.filter((one) => !isSame(one.statement, statement));
        // Nothing is written, since whatever rests on the question would hear of a change that is none.
        if (now.value === null && others.length === applied.length) return refuse("nothing_applied");
        const all = now.value === null ? others : [...others, now.value];
        const act = { did: "statement_applied", said: { on: leg }, more: null } as const;
        if (leg !== null) {
          // As grouping does, it changes one thing of the leg, which stays whoever's it is.
          const legs = before.live.legs.map((one) => (one === leg ? { ...one, applied: all } : one));
          return accept({ next: { live: { ...before.live, legs } }, ...act });
        }
        const { conclusion } = before;
        return accept({ next: { conclusion: conclusion === null ? null : { ...conclusion, applied: all } }, ...act });
      },
    },
  );
  if (!wrote.ok && wrote.code !== "nothing_applied") return { ...wrote, code: wrote.code };
  const now = wrote.ok ? accept(wrote.value.after) : heldQuestion(state.given.held, ctx, question);
  if (!now.ok) return now;
  const after = now.value;
  const leg = args.leg === null ? undefined : after.live.legs.find((one) => one.leg === args.leg);
  return accept({
    question: after.id,
    leg: leg === undefined ? null : await legRead(state.given.reading, ctx, after, null, leg.leg),
  });
}

// ---- which bear on what the legs rest on ----

/** The most entities the lens is asked about at once. */
const SUBJECTS_AT_ONCE = 500;

/** The entities that what a leg rests on is attributed to: those a passage's own mentions name; those another question,
 *  or a finding of this team's published case, is about; and the ends of a connection. `null` where none can be asked:
 *  of a law, a calculation, an occurrence, a member's own account and another team's finding none is held, and a passage or a question may be
 *  one that can't be read now. */
// canon:rjh0x2 — How the lens meets evaluation
// canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
function attributed(state: State, ctx: CallContext, leg: HeldLeg): readonly EntityId[] | null {
  const aboutOf = (question: string) => {
    const held = heldQuestion(state.given.held, ctx, question);
    if (!held.ok) return null;
    return held.value.about.flatMap(({ subject, seen }) => (seen && "entity" in subject ? [subject.entity] : []));
  };
  const { target } = leg;
  if (target.kind === "inquiry") return aboutOf(target.inquiry);
  if (target.kind === "published_case") return aboutOf(target.finding);
  if (target.kind === "derived_connection")
    return [target.from, target.to].flatMap((end) => {
      const entity = parseId(ENTITY_ID, end);
      return entity.ok ? [entity.value] : [];
    });
  const passage = passageOf(leg);
  const piece = passage.ok ? pieceOf(state, ctx, passage.value) : null;
  if (piece === null) return null;
  return referencesIn(state.given.entities, ctx, piece.document).flatMap((one) => {
    if (!("entity" in one) || one.stale !== undefined) return [];
    const place = readExtent(one.reference.passage.extent);
    return place.ok && extentCovers(piece.place, place.extent) ? [one.entity] : [];
  });
}

/** A leg, and the statements that bear on it, `null` where that can't be told. */
type Bearing = { readonly leg: LegKey; readonly bearing: readonly AsData<StatementBearing>[] | null };

export async function bearingRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.statementsBearing>) {
  const question = heldQuestion(state.given.held, ctx, args.question);
  if (!question.ok) return question;
  const basis = basisNamed(state, ctx, question.value, args.version);
  if (!basis.ok) return basis;
  const legs = seenIn(state, ctx, basis.value).map((leg) => ({ leg: leg.leg, subjects: attributed(state, ctx, leg) }));
  const subjects = [...new Set(legs.flatMap((one) => one.subjects ?? []))];
  const found: StatementBearing[] = [];
  let from = 0;
  // It is asked once at least, since the lens has its fingerprint whether or not anything bears on a leg.
  for (;;) {
    const some = subjects.slice(from, from + SUBJECTS_AT_ONCE);
    const bearing = bearingOn(state.given.bias, ctx, args.project as Id<string> | null, some);
    if (!bearing.ok) {
      if (bearing.code === "subjects_over") throw new TypeError("citing: the lens was asked of too many at once");
      return refuse("lens_untold");
    }
    if (bearing.value === null) return accept(null);
    found.push(...bearing.value.bearing);
    from += SUBJECTS_AT_ONCE;
    if (from < subjects.length) continue;
    return accept({
      fingerprint: bearing.value.fingerprint,
      // canon:rmtb4v — Silence is earned, and only a member re-points a reference
      legs: legs.map(
        ({ leg, subjects: of }): Bearing => ({
          leg,
          bearing:
            of === null ? null : (found.filter(({ subject }) => of.includes(subject)) as unknown as Bearing["bearing"]),
        }),
      ),
    });
  }
}
