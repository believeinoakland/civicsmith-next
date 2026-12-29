// What is suggested against a question's claim and not connected to it: a suggested version with a leg that cuts against,
// or something exploring found that does. The contract's rule of that name says what counts; `againstOf` alone judges it,
// and the three reads tell each its own part.
import { documentFacts } from "@civicsmith/intake-capture";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { SetAside } from "@civicsmith/kernel-work";
import type { LegTarget } from "@civicsmith/slice-basis";
import { type HeldQuestion, heldQuestion } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { sameThing } from "./legs.ts";
import { State } from "./state.ts";
import { suggestedFor } from "./suggested.ts";
import { accept } from "./values.ts";

type Against = Omit<C.WholeSuggestion, "aside"> & { readonly aside: SetAside | null };

/** The thing the page of what a leg names opens by, and the ids of all that it names. */
function idsOf(target: LegTarget): { readonly opens: Id<string>; readonly names: readonly Id<string>[] } {
  const one = (opens: Id<string>, ...more: readonly Id<string>[]) => ({ opens, names: [opens, ...more] });
  switch (target.kind) {
    case "content":
      return one(target.document);
    case "inquiry":
      return one(target.inquiry);
    case "published_case":
      return one(target.case, target.finding);
    case "imported_finding":
      return one(target.imported);
    case "standard":
      return one(target.norm);
    case "calculation":
      return one(target.calculation);
    case "occurrence":
      return one(target.obligation);
    case "derived_connection":
      return one(target.from, target.to);
  }
}

/** Of these ids of documents, those held no longer, as once they are expunged. */
export function documentsGone(state: State, documents: readonly Id<string>[]): ReadonlySet<string> {
  const ids = [...new Set(documents)];
  const gone = new Set<string>();
  for (let at = 0; at < ids.length; at += 200) {
    const page = ids.slice(at, at + 200);
    documentFacts(state.given.capturing, page).forEach((facts, i) => {
      if (facts === null) gone.add(String(page[i]));
    });
  }
  return gone;
}
/** The documents whose passages legs cite. */
export const documentsIn = (legs: readonly { readonly target: LegTarget }[]): readonly Id<string>[] =>
  legs.flatMap(({ target }) => (target.kind === "content" ? [target.document] : []));

/** What is suggested against a question that a call sees, open or set aside, oldest first. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function againstOf(state: State, ctx: CallContext, question: HeldQuestion): readonly Against[] {
  const held = [question.live, ...question.versions]
    .flatMap(({ legs }) => legs)
    .concat(question.withdrawn.map(({ leg }) => leg));
  // What a member connected as support alone was never judged to speak against the claim. A connection stands between two
  // things, and is a leg on neither.
  const against = new Set(
    held.flatMap(({ target, role }) =>
      role !== "cuts_against" || target.kind === "derived_connection" ? [] : idsOf(target).names.map(String),
    ),
  );
  const suggested = suggestedFor(state, ctx, question.id).filter((one) =>
    one.legs.some((leg) => leg.role === "cuts_against"),
  );
  const gone = documentsGone(state, documentsIn(suggested.flatMap(({ legs }) => legs)));
  const versions = suggested
    .filter(({ legs }) => !documentsIn(legs).some((document) => gone.has(document)))
    .map(
      ({ proposal, claim, machine, at, aside, legs }): Against => ({
        from: "suggested_version",
        id: proposal,
        ...{ claim, machine, at, aside },
        legs: legs.map(({ target, role, note }) => ({
          opens: idsOf(target).opens,
          place: target.kind === "content" ? target.address : null,
          role,
          note,
          connected: held.some((leg) => leg.role === role && sameThing(leg, target)),
        })),
        names: [...new Set(legs.flatMap(({ target }) => idsOf(target).names))],
        cut: false,
      }),
    );
  const finds = state.given.finds(ctx, [question.id]).map(
    ({ find, found, how, read, cut, at, aside }): Against => ({
      from: "exploring",
      id: find,
      ...{ claim: null, machine: true, at, aside, cut },
      legs: [{ opens: found, place: null, role: "cuts_against", note: how, connected: against.has(found) }],
      names: [...new Set([found, ...read])],
    }),
  );
  return [...versions, ...finds]
    .filter(({ legs }) => legs.some(({ role, connected }) => role === "cuts_against" && !connected))
    .sort((one, other) => Date.parse(one.at) - Date.parse(other.at) || (one.id < other.id ? -1 : 1));
}
/** Whether an AI suggested it and no member has decided on it. */
const isUndecided = ({ machine, aside }: Against): boolean => machine && aside === null;

/** Each question named that the call sees, once, in the order given, with what is suggested against it. */
function eachSeen(state: State, ctx: CallContext, questions: readonly string[]) {
  return [...new Set(questions)].flatMap((id) => {
    const question = heldQuestion(state.given.held, ctx, id);
    return question.ok ? [{ question: question.value.id, all: againstOf(state, ctx, question.value) }] : [];
  });
}

/** The most open ones that are answered of a question. */
const OPEN_MAX = 200;
// canon:m3nb22 — A count is a disclosure
export async function suggestedAgainstRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.suggestedAgainst>) {
  return accept(
    eachSeen(state, ctx, args.questions).map(({ question, all }): C.SuggestedAgainst => {
      const open = all
        .filter(isUndecided)
        .flatMap(({ from, id, claim, at, cut, legs }) =>
          legs
            .filter(({ role, connected }) => role === "cuts_against" && !connected)
            .map(({ opens, place, note }) => ({ from, id, opens, place, claim, note, at, cut })),
        );
      const aside = (from: C.AgainstFrom) => all.filter((one) => one.aside !== null && one.from === from).length;
      return {
        question,
        open: open.slice(0, OPEN_MAX),
        more: open.length > OPEN_MAX,
        setAside: { suggested_version: aside("suggested_version"), exploring: aside("exploring") },
      };
    }),
  );
}

/** What a mark is made of. What a suggestion says is never written anew: it goes, or is told no more, and its id, its
 *  instants and what is missing tell of every change. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
const marked = ({ id, aside, legs, names, cut }: C.WholeSuggestion) => [
  id,
  aside === null ? null : [aside.at, aside.reason === null],
  legs.map(({ opens, note, connected }) => [opens, note === null, connected]),
  names.toSorted(),
  cut,
];
export const suggestionsAgainst: typeof C.suggestionsAgainst = (citing, ctx, questions) =>
  eachSeen(State.of(citing), ctx, questions).map(({ question, all }) => {
    const suggestions = all
      .filter((one) => one.aside !== null || isUndecided(one))
      .map(
        ({ aside, ...one }): C.WholeSuggestion => ({
          ...one,
          aside: aside === null ? null : { at: aside.at, reason: aside.reason },
        }),
      );
    return { question, suggestions, mark: sha256(JSON.stringify([question, suggestions.map(marked)])) };
  });

// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export const undecidedAgainst: typeof C.undecidedAgainst = (citing, ctx, questions) =>
  eachSeen(State.of(citing), ctx, questions).some(({ all }) => all.some(isUndecided));
