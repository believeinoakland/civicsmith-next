// Whether a conclusion is a finding against an office: when it is asked, what the member is shown, and the answer judged.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, RefusalFact } from "@civicsmith/kernel-ops";
import { type LegTarget, OFFICE_TEXT_MAX, readOfficeAnswer } from "@civicsmith/slice-basis";
import { type HeldLeg, heldQuestion } from "@civicsmith/slice-question-keeping";
import { entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { named, State, seenIn } from "./state.ts";
import { accept, refuse } from "./values.ts";
import { legsOf, versionNamed } from "./versions.ts";

export const registerOfficeFinder: typeof C.registerOfficeFinder = (citing, finder) => {
  const state = State.of(citing);
  if (state.offices !== null) return refuse("office_finder_registered");
  state.offices = finder;
  return accept(true);
};

/** Whether one leg has the question asked, by what it rests on. */
function askedBy(state: State, ctx: CallContext, target: LegTarget): boolean | null {
  switch (target.kind) {
    case "standard":
    case "occurrence":
      return true;
    case "content":
      return state.offices === null ? null : state.offices.didThere(ctx, target);
    default:
      return false;
  }
}
type Asking = { readonly asked: boolean | null; readonly bearing: readonly HeldLeg[]; readonly withheld: boolean };
/** Whether it is asked of a version's legs, by the table of the contract's section, with those that bear on it. */
// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
function askingOf(state: State, ctx: CallContext, legs: readonly HeldLeg[]): Asking {
  const seen = seenIn(state, ctx, legs);
  const each = seen.map((leg) => ({ leg, asked: askedBy(state, ctx, leg.target) }));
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
  const { office, duty, did, cause, effect } = answer;
  const restsOn: LegTarget[] = [];
  for (const key of new Set([...duty, ...did, ...(cause?.legs ?? []), ...(effect?.legs ?? [])])) {
    const leg = named(state, ctx, legs, key);
    if (!leg.ok) return refuse(leg.code, { facts: [{ name: "leg", value: key }] as readonly RefusalFact[] });
    restsOn.push(leg.value.target);
  }
  const held = entityOf(state.given.entities, ctx, office);
  return held.ok && held.value.kind === "office" ? accept({ answer, restsOn }) : refuse("not_an_office");
}
/** What a conclusion keeps where nobody was asked. */
export const unasked = (state: State, ctx: CallContext, legs: readonly HeldLeg[]) =>
  askingOf(state, ctx, legs).asked === false ? null : ("not_asked" as const);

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
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export async function againstRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.againstOffice>) {
  const legs = legsNamed(state, ctx, args.question, args.version);
  if (!legs.ok) return legs;
  const { asked, bearing, withheld } = askingOf(state, ctx, legs.value);
  const found = await Promise.all(
    bearing.map(async ({ leg, target }) => ({ leg, of: (await state.offices?.found(ctx, target)) ?? NOTHING })),
  );
  return accept({
    asked,
    offices: [...new Set<Id<"ENT">>(found.flatMap(({ of }) => of.offices))],
    legs: found.map(({ leg, of: { offices, rule, act, bears } }) => ({ leg, offices, rule, act, bears })),
    whole: !withheld && found.every(({ of }) => of.whole),
  });
}
