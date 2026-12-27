// Whether a conclusion is a finding against an office: when it is asked, what the member is shown, and the answer judged.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusalFact } from "@civicsmith/kernel-ops";
import { type LegTarget, OFFICE_TEXT_MAX, readOfficeAnswer } from "@civicsmith/slice-basis";
import { type HeldLeg, heldQuestion } from "@civicsmith/slice-question-keeping";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { named, refuseLeg, State, seenIn } from "./state.ts";
import { accept, refuse } from "./values.ts";
import { legsOf, versionNamed } from "./versions.ts";

export const registerOfficeFinder: typeof C.registerOfficeFinder = (citing, finder) => {
  const state = State.of(citing);
  if (state.offices !== null) return refuse("office_finder_registered");
  state.offices = finder;
  return accept(true);
};

/** The most questions beneath a version that are read for what bears on an office, and the most words that one leg brings
 *  of each side from them. */
const BENEATH_MAX = 100;
const BESIDE_MAX = 50;

/** Of each question beneath a version whether its conclusion bears on an office, as far as it was read. */
type Beneath = Map<string, boolean | null>;
/** The legs that a question beneath was concluded on; `null` where that can't be told: the call may not see it, or it has
 *  no conclusion of its own, though a project may have concluded it. */
function legsBeneath(state: State, ctx: CallContext, id: string): readonly HeldLeg[] | null {
  const question = heldQuestion(state.given.held, ctx, id);
  if (!question.ok || question.value.conclusion === null) return null;
  const found = versionNamed(state, ctx, question.value, question.value.conclusion.version);
  return found === null ? null : legsOf(question.value, found);
}
function askedBeneath(state: State, ctx: CallContext, id: string, beneath: Beneath): boolean | null {
  const known = beneath.get(id);
  if (known !== undefined) return known;
  if (beneath.size >= BENEATH_MAX) return null;
  // Until it is read, a question that comes back to itself adds nothing to itself.
  beneath.set(id, false);
  const legs = legsBeneath(state, ctx, id);
  const asked = legs === null ? null : askingOf(state, ctx, legs, beneath).asked;
  beneath.set(id, asked);
  return asked;
}
/** Whether one leg has the question asked, by what it rests on. */
function askedBy(state: State, ctx: CallContext, target: LegTarget, beneath: Beneath): boolean | null {
  switch (target.kind) {
    case "standard":
    case "occurrence":
      return true;
    case "content":
      return state.offices === null ? null : state.offices.bearsThere(ctx, target);
    case "inquiry":
      return askedBeneath(state, ctx, target.inquiry, beneath);
    // What a calculation, a connection or a finding published elsewhere rests on isn't read here.
    default:
      return null;
  }
}
type Asking = { readonly asked: boolean | null; readonly bearing: readonly HeldLeg[]; readonly withheld: boolean };
/** Whether it is asked of a version's legs, by the table of the contract's section, with those that bear on it. */
// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
function askingOf(state: State, ctx: CallContext, legs: readonly HeldLeg[], beneath: Beneath = new Map()): Asking {
  const seen = seenIn(state, ctx, legs);
  const each = seen.map((leg) => ({ leg, asked: askedBy(state, ctx, leg.target, beneath) }));
  const withheld = seen.length < legs.length;
  const isAsked = (answer: boolean | null): boolean => each.some(({ asked }) => asked === answer);
  return {
    asked: isAsked(true) ? true : withheld || isAsked(null) ? null : false,
    bearing: each.flatMap(({ leg, asked }) => (asked === false ? [] : [leg])),
    withheld,
  };
}

/** The answer a conclusion is to keep, judged against the version's legs; `restsOn` is what the legs it names rest on. */
// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
// canon:wbsmnh — A finding against an office names what the office is measured against
// canon:9bf6xc — A finding against an office never rests on a rule that didn't apply to what the office did
export function answerJudged(state: State, ctx: CallContext, legs: readonly HeldLeg[], given: unknown) {
  if (given === null)
    return askingOf(state, ctx, legs).asked === false
      ? accept({ answer: null, restsOn: [] as readonly LegTarget[] })
      : refuse("office_answer_missing");
  const read = readOfficeAnswer(given);
  if (!read.ok) {
    const { part, size } = read;
    const facts: readonly RefusalFact[] = [
      ...(part === null ? [] : [{ name: "part", code: part }]),
      ...(size === null
        ? []
        : [
            { name: "size", value: size },
            { name: "bound", value: OFFICE_TEXT_MAX },
          ]),
    ];
    return read.code === "office_answer_missing" ? refuse(read.code) : refuse(read.code, { facts });
  }
  const answer = read.value;
  if (!answer.against) return accept({ answer, restsOn: [] as readonly LegTarget[] });
  const { office, duty, applied, did, cause, effect } = answer;
  const restsOn: LegTarget[] = [];
  for (const key of new Set([...duty, ...did, ...(cause?.legs ?? []), ...(effect?.legs ?? [])])) {
    const leg = named(state, ctx, legs, key);
    if (!leg.ok) return refuse(leg.code, { facts: [{ name: "leg", value: key }] as readonly RefusalFact[] });
    restsOn.push(leg.value.target);
  }
  if (!isOffice(state, ctx, office)) return refuse("not_an_office");
  // canon:jkdhqp — Otherwise a policy, a commitment included, or a standard is a benchmark, labeled "not binding on" the body
  const benchmark = legs.find(({ leg, target }) => duty.includes(leg) && !mayBind(state, ctx, target, office));
  if (benchmark !== undefined) return refuseLeg(state, ctx, "office_duty_benchmark", benchmark);
  if (duty.length === 0 || !applied) return refuse("office_duty_unnamed");
  return accept({ answer, restsOn });
}
/** Whether what a leg rests on may be what an office had to do: by the finder, and of a question that has a conclusion of
 *  its own by the legs of each version of it that was accepted, so that what doesn't bind the office isn't taken by way
 *  of a question. A project may have concluded it on another of them than it was itself, which isn't told here. What
 *  can't be told is never a no. */
// canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
function mayBind(
  state: State,
  ctx: CallContext,
  target: LegTarget,
  office: EntityId,
  told: Set<string> = new Set(),
): boolean {
  if (state.offices === null) return true;
  if (target.kind !== "inquiry") return state.offices.mayBind(ctx, target, office);
  if (told.has(target.inquiry)) return false;
  if (told.size >= BENEATH_MAX) return true;
  told.add(target.inquiry);
  const question = heldQuestion(state.given.held, ctx, target.inquiry);
  if (!question.ok || question.value.conclusion === null) return true;
  const accepted = question.value.versions.filter((version) => version.state === "accepted");
  const legs = accepted.flatMap((version) => version.legs);
  if (seenIn(state, ctx, legs).length < legs.length) return true;
  return legs.some((leg) => mayBind(state, ctx, leg.target, office, told));
}
/** Whether an entity may be the office of a finding: by the finder, and by its kind alone until there is one. */
// canon:hq9mq7 — The obligor is an office or a body: a public body, or a body acting for one
function isOffice(state: State, ctx: CallContext, id: EntityId): boolean {
  if (state.offices !== null) return state.offices.isOffice(ctx, id);
  const held = entityOf(state.given.entities, ctx, id);
  return held.ok && held.value.kind === "office";
}

/** The legs of a version named from outside. */
function legsNamed(state: State, ctx: CallContext, id: string, version: string) {
  const question = heldQuestion(state.given.held, ctx, id);
  if (!question.ok) return question;
  const found = versionNamed(state, ctx, question.value, version);
  return found === null ? refuse("version_unknown") : accept(legsOf(question.value, found));
}
export const judgeOfficeAnswer: typeof C.judgeOfficeAnswer = (citing, ctx, question, version, given) => {
  const state = State.of(citing);
  const legs = legsNamed(state, ctx, question, version);
  return legs.ok ? answerJudged(state, ctx, legs.value, given) : legs;
};
export const officeAsked: typeof C.officeAsked = (citing, ctx, question, version) => {
  const state = State.of(citing);
  const legs = legsNamed(state, ctx, question, version);
  return legs.ok ? accept(askingOf(state, ctx, legs.value).asked) : legs;
};

const NOTHING: C.OfficeFound = { offices: [], rule: [], act: [], bears: [], whole: false };
/** What several looks found, together: none twice, and at most so many words of each side. */
function together(looks: readonly C.OfficeFound[]): C.OfficeFound {
  const side = (of: "rule" | "act" | "bears") => [
    ...new Map(looks.flatMap((look) => look[of].map((one) => [JSON.stringify(one), one] as const))).values(),
  ];
  const sides = { rule: side("rule"), act: side("act"), bears: side("bears") };
  const cut = (words: readonly C.OfficeWords[]) => words.slice(0, BESIDE_MAX);
  return {
    offices: [...new Set(looks.flatMap(({ offices }) => offices))],
    ...{ rule: cut(sides.rule), act: cut(sides.act), bears: cut(sides.bears) },
    whole: looks.every(({ whole }) => whole) && Object.values(sides).every(({ length }) => length <= BESIDE_MAX),
  };
}
/** What is found of what a leg rests on; of a question's conclusion, what is found of the legs that it stands on, each
 *  question beneath told once. */
async function foundOf(state: State, ctx: CallContext, target: LegTarget, told: Set<string>): Promise<C.OfficeFound> {
  if (target.kind !== "inquiry") return (await state.offices?.found(ctx, target)) ?? NOTHING;
  if (told.has(target.inquiry)) return together([]);
  if (told.size >= BENEATH_MAX) return NOTHING;
  told.add(target.inquiry);
  const legs = legsBeneath(state, ctx, target.inquiry);
  if (legs === null) return NOTHING;
  const { bearing, withheld } = askingOf(state, ctx, legs);
  const looks: C.OfficeFound[] = [];
  for (const leg of bearing) looks.push(await foundOf(state, ctx, leg.target, told));
  const found = together(looks);
  return { ...found, whole: found.whole && !withheld };
}
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export async function againstRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.againstOffice>) {
  const legs = legsNamed(state, ctx, args.question, args.version);
  if (!legs.ok) return legs;
  const { asked, bearing, withheld } = askingOf(state, ctx, legs.value);
  const found = await Promise.all(
    bearing.map(async ({ leg, target }) => ({ leg, of: await foundOf(state, ctx, target, new Set()) })),
  );
  return accept({
    asked,
    offices: [...new Set<Id<"ENT">>(found.flatMap(({ of }) => of.offices))],
    legs: found.map(({ leg, of: { offices, rule, act, bears } }) => ({ leg, offices, rule, act, bears })),
    whole: !withheld && found.every(({ of }) => of.whole),
  });
}
