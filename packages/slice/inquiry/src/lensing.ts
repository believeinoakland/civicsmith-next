// Bias statements on a question: which bear on what its legs rest on, and one recorded with a leg or with the claim of
// its own conclusion. A shared question holds the team's alone.
import { extentRelation, readExtent } from "@civicsmith/found-passages";
import type { AsData } from "@civicsmith/intake-file-safety";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { AppliedStatement, Leg } from "@civicsmith/slice-basis";
import {
  bearingOn,
  type LensFingerprint,
  type LensStatement,
  type StatementBearing,
  statementInForce,
} from "@civicsmith/slice-bias";
import { contentNamed } from "@civicsmith/slice-content";
import { ENTITIES_PACKAGE, type EntityId, mentionsOf } from "@civicsmith/substrate-entities";
import { normOf } from "@civicsmith/substrate-norms";
import { obligationOf } from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import { type ActRefused, type Answer, act, actedOn } from "./acting.ts";
import { resolveChain } from "./chain.ts";
import { isReadable, legNow, liveLeg } from "./citing.ts";
import { dayNow } from "./days.ts";
import { accept, refuse } from "./outcome.ts";
import { basisOf, legKey, NO_MARKS, type Question, questionOf, statementName } from "./question.ts";
import { Look, legShown } from "./shown.ts";
import { Eyes, startedBy } from "./sight.ts";
import { type InquiryState, sees } from "./state.ts";
import { plain } from "./values.ts";
import { keepAct, tell, writeQuestion } from "./write.ts";

/** Whose lens a question's legs are read under: the team's, or its project's where it is limited to one. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
const lensOf = (question: Question): Id<string> | null => question.view.restrictedTo?.[0] ?? null;

/** Whether an effect is one a statement of its kind has: scrutiny lowers a letter or sets a leg aside, and an inference
 *  blocked refuses it. A licence and a pattern do nothing to a leg. */
// canon:rjh0x2 — How the lens meets evaluation
function hasEffect({ kind, effect }: LensStatement, { did }: AppliedStatement["effect"]): boolean {
  if (kind === "scrutiny") return did === "lowered" || did === "excluded";
  return kind === "inference" && effect === "blocks" && did === "inference_refused";
}

const LETTERS = "ABCD";
/** Whether lowering a letter to the one named would raise what the leg earned. */
// canon:cr56x4 — Strictest wins where statements conflict and no named override resolves them
async function raises(state: InquiryState, question: Question, leg: Leg, effect: AppliedStatement["effect"]) {
  if (effect.did !== "lowered") return false;
  if (effect.axis === "testimony") return effect.to !== "D";
  const look = new Look(await resolveChain(state, question, null), state.given.whole());
  const at = look.finding(question.id).legs.findIndex((one) => one.key === legKey(leg));
  if (at === -1) return false;
  const shown = legShown(look, question.id, at);
  // A leg on a finding has that finding's letter, beside whatever is stated on it.
  const letters = [shown[effect.axis].letter, shown.inherits?.strength[effect.axis].letter ?? null];
  return letters.some((letter) => letter !== null && LETTERS.indexOf(effect.to) < LETTERS.indexOf(letter));
}

// canon:ys7v6q — A question's own conclusion outside any project is made under the team's adopted statements alone
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export async function applyRun(
  state: InquiryState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly leg: string | null;
    readonly statement: { readonly set: string; readonly statement: string };
    readonly effect: AppliedStatement["effect"] | null;
  },
): Answer<
  C.QuestionWritten & { readonly leg: C.LegShown | null },
  ActRefused | C.QuestionDivided | C.LegUnknown | C.NotConcluded | C.StatementNotInForce | C.EffectMalformed
> {
  const { effect, leg: key } = args;
  const first = actedOn(state, ctx, args.question);
  if (!first.ok) return first;
  const found = key === null ? null : liveLeg(state, ctx, first.value, key);
  if (found !== null && !found.ok) return found;
  const isRaise = found !== null && effect !== null && (await raises(state, first.value, found.value, effect));
  const done = await act(state, ctx, args.question, (tx, question) => {
    if (question.state === "divided") return refuse("question_divided");
    const { extras, live } = question;
    const leg = key === null ? null : liveLeg(state, ctx, question, key);
    if (leg !== null && !leg.ok) return leg;
    const { conclusion } = extras;
    if (leg === null && (question.state !== "concluded" || conclusion === null)) return refuse("not_concluded");
    const statement = args.statement as unknown as C.AppliedHere["statement"];
    const before = key === null ? (conclusion?.applied ?? []) : (extras.legs[key]?.applied ?? []);
    const rest = before.filter((one) => statementName(one.statement) !== statementName(statement));
    let applied = rest;
    if (effect !== null) {
      const project = key === null ? null : lensOf(question);
      const standing = statementInForce(state.given.bias, ctx, project, statement);
      if (standing.inForce !== true) return refuse("statement_not_in_force");
      if (isRaise || !hasEffect(standing.statement, effect)) return refuse("effect_malformed");
      const { fingerprint } = standing;
      applied = [...rest, { statement, effect, project, fingerprint, by: ctx.caller, at: state.instant() }];
    } else if (rest.length === before.length) return accept(question.id);
    const next =
      key === null
        ? { ...question, extras: { ...extras, conclusion: conclusion === null ? null : { ...conclusion, applied } } }
        : {
            ...question,
            live: {
              ...live,
              legs: live.legs.map((one) =>
                legKey(one) === key
                  ? {
                      ...one,
                      applied: applied.map((a) => ({ statement: statementName(a.statement), effect: a.effect })),
                    }
                  : one,
              ),
            },
            extras: {
              ...extras,
              legs: { ...extras.legs, [key]: { ...(extras.legs[key] ?? NO_MARKS), applied } },
            },
          };
    const made = writeQuestion(state, tx, ctx, question, next);
    if (!made.ok) return refuse("effect_malformed");
    keepAct(state, tx, ctx, question.id, { did: "statement_applied", leg: leg?.value ?? null });
    tell(state, tx, question.id, key === null ? "conclusion" : "basis");
    return accept(question.id);
  });
  if (!done.ok) return done;
  return accept({
    question: done.value,
    leg: key === null ? null : await legNow(state, ctx, done.value, null, key),
  });
}

/** The entities the evidence of a leg is attributed to: those a passage's own references resolve to, and those the
 *  thing named is of. */
function entitiesOf(state: InquiryState, ctx: CallContext, leg: Leg): readonly EntityId[] {
  const { given } = state;
  const { target } = leg;
  switch (target.kind) {
    case "content": {
      const [piece = null] = contentNamed(given.contents, ctx, [target]);
      if (piece === null) return [];
      const read = neighbours(given.dimensions, ctx, ENTITIES_PACKAGE.name, {
        node: target.document,
        kinds: null,
        at: null,
        after: null,
        limit: 1000,
      });
      const all = read.ok ? [...new Set(read.value.items.map((one) => one.to as string as EntityId))] : [];
      if (piece.place.kind === "document") return all;
      return all.filter((entity) => {
        const mentions = mentionsOf(given.entities, ctx, target.document as never, entity, 500, "now");
        return (
          mentions.ok &&
          mentions.value.mentions.some(({ reference }) => {
            const place = readExtent(reference.passage.extent);
            return place.ok && ["same", "narrower"].includes(extentRelation(piece.place, place.extent));
          })
        );
      });
    }
    case "inquiry":
      return (questionOf(state, ctx, target.inquiry)?.extras.about ?? []).flatMap(({ subject }) =>
        "entity" in subject ? [subject.entity] : [],
      );
    case "standard": {
      const norm = normOf(given.norms, ctx, target.norm);
      return norm.ok && "entity" in norm.value.issuer ? [norm.value.issuer.entity] : [];
    }
    case "occurrence": {
      const duty = obligationOf(given.obligations, ctx, target.obligation, dayNow(state));
      if (!duty.ok) return [];
      const { obligor, obligee, actingFor } = duty.value.fields;
      return [obligor, obligee, actingFor].filter((one) => one !== null);
    }
    case "derived_connection":
      return [target.from, target.to].filter((id) => id.startsWith("ENT-")) as string[] as EntityId[];
    default:
      return [];
  }
}

export async function bearingRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string; readonly version: string | null; readonly project: string | null },
): Answer<
  {
    readonly fingerprint: LensFingerprint;
    readonly legs: readonly { readonly leg: C.LegKey; readonly bearing: readonly AsData<StatementBearing>[] }[];
  } | null,
  C.QuestionUnknown | C.VersionUnknown | C.LensUntold
> {
  const question = questionOf(state, ctx, args.question);
  if (question === null) return refuse("question_unknown");
  if (!isReadable(question, args.version)) return refuse("version_unknown");
  const project = args.project !== null && sees(ctx, args.project) ? (args.project as Id<string>) : null;
  const eyes = new Eyes(state, ctx);
  const legs: { readonly leg: C.LegKey; readonly bearing: readonly AsData<StatementBearing>[] }[] = [];
  let fingerprint: LensFingerprint | null = null;
  const basis = basisOf(question, args.version);
  const event = startedBy(state, question.id);
  for (const leg of basis?.legs ?? []) {
    if (!eyes.seesTarget(leg.target, event(args.version, legKey(leg)))) continue;
    const read = bearingOn(state.given.bias, ctx, project, entitiesOf(state, ctx, leg).slice(0, 500));
    if (!read.ok) return refuse("lens_untold");
    if (read.value === null) return accept(null);
    fingerprint = read.value.fingerprint;
    legs.push({ leg: legKey(leg), bearing: read.value.bearing.map((one) => plain<AsData<StatementBearing>>(one)) });
  }
  if (fingerprint === null) {
    const read = bearingOn(state.given.bias, ctx, project, []);
    if (!read.ok) return refuse("lens_untold");
    if (read.value === null) return accept(null);
    fingerprint = read.value.fingerprint;
  }
  return accept({ fingerprint, legs });
}
