// What is suggested against a finding of a case and not connected to its question: something exploring found that cuts
// against; a suggested version of the same claim with a leg that does; and an AI's other answer, of which an owner says
// whether it speaks against the claim. The contract's two rules say what counts; `judged` alone judges it, `suggestedOn`
// gathers it, and the three reads tell each its own part.
import { documentFacts } from "@civicsmith/intake-capture";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { SetAside } from "@civicsmith/kernel-work";
import type { LegTarget } from "@civicsmith/slice-basis";
import { type HeldLeg, type HeldQuestion, heldQuestion } from "@civicsmith/slice-question-keeping";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { claiming, keepSaid, type Said, saidOn } from "./said.ts";
import { actRefused, State } from "./state.ts";
import { isConnected, legsHeld, questionSuggestedFor, type Suggested, suggestedEver } from "./suggested.ts";
import { accept, refuse } from "./values.ts";

type Against = Omit<C.WholeSuggestion, "aside"> & {
  readonly aside: SetAside | null;
  /** Whether it is another answer than the finding's, and whether it was taken up. */
  readonly isElse: boolean;
  readonly isTaken: boolean;
};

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

/** What an AI had read as it suggested an account; a member's own was read by none. */
const UNREAD = { read: [], cut: false } as const;
type Rests = ReturnType<C.ProposalsReadReader>[number];

/** Every account ever suggested for a question of which a call sees all that it rests on, with what its AI had read. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function accountsOn(state: State, ctx: CallContext, question: HeldQuestion) {
  // What a hold alone keeps of one that was removed counts no more than one that is gone.
  const suggested = suggestedEver(state, ctx, question).filter(({ isLeft }) => isLeft !== true);
  const machines = suggested.filter(({ machine }) => machine).map(({ proposal }) => proposal);
  // `null` of one that rests on what the call may not see, though no leg names it: its claim and notes may tell of it.
  const had = new Map<string, Rests>(
    state.given.proposalsRead(ctx, machines).map((one, at) => [String(machines[at]), one]),
  );
  const gone = documentsGone(state, documentsIn(suggested.flatMap(({ legs }) => legs)));
  return suggested.flatMap((one) => {
    const rests = one.machine ? had.get(one.proposal) : UNREAD;
    return rests == null || documentsIn(one.legs).some((document) => gone.has(document)) ? [] : [{ one, rests }];
  });
}

/** What the judging of a finding's suggestions takes: its question; its claim, `null` where it has none; what was said in
 *  the case's project of that claim; and the legs that the question holds on that claim, since what speaks for or
 *  against another claim decides nothing of this one. */
type Judging = {
  readonly question: HeldQuestion;
  readonly claim: string | null;
  readonly said: readonly Said[];
  readonly held: readonly HeldLeg[];
};
function judgingOf(state: State, ctx: CallContext, project: string, question: HeldQuestion, version: string): Judging {
  const alike = claiming(question, version);
  return {
    question,
    claim: question.versions.find(({ name }) => name === version)?.claim ?? null,
    said: saidOn(state, ctx, question.id).filter((one) => one.project === project && alike.has(one.version)),
    held: legsHeld({ ...question, versions: question.versions.filter(({ name }) => alike.has(name)) }),
  };
}

/** How a suggested version stands to a finding's claim, by the contract's two rules: whether it is another answer; which
 *  of its legs are connected, and whether all is that has to be; whether it was taken up; the project's last word on it;
 *  and whether it `counts`, against the claim or as one of which nobody has said.
 *
 *  What cuts against another answer says nothing of the finding's claim, so by its legs alone a version is judged only
 *  where it claims the same, or is a member's that claims nothing, since of that one nobody is asked; and to connect
 *  another answer is to hold what supports it as cutting against. */
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
function judged({ question, claim, said, held }: Judging, one: Suggested) {
  const isElse = one.claim === null ? one.machine : one.claim !== claim;
  const word = said.findLast(({ proposal }) => proposal === one.proposal) ?? null;
  const connected = one.legs.map(({ role, target }) => isConnected(held, isElse ? "cuts_against" : role, target));
  const matter = connected.filter((_, at) => one.legs[at]?.role === (isElse ? "supports" : "cuts_against"));
  const isDone = matter.every((is) => is) && (matter.length > 0 || !isElse);
  if (!isElse) {
    const isTaken = one.taken !== null;
    return { isElse, connected, isDone, isTaken, word, counts: !isTaken && !isDone };
  }
  // Taken up without what it said cuts against, it still stands on its question, but nobody is asked about it any more.
  const isTaken = one.taken !== null || question.versions.some(({ suggested }) => suggested?.proposal === one.proposal);
  return { isElse, connected, isDone, isTaken, word, counts: one.machine && !isDone && (word?.against ?? !isTaken) };
}

/** What counts on a finding for a call, oldest first: open, set aside, or said to speak against the claim and taken up. */
function suggestedOn(state: State, ctx: CallContext, judging: Judging): readonly Against[] {
  const { question, held } = judging;
  // What a member connected as support alone was never judged to speak against the claim. A connection stands between two
  // things, and is a leg on neither.
  const against = new Set(
    held.flatMap(({ target, role }) =>
      role !== "cuts_against" || target.kind === "derived_connection" ? [] : idsOf(target).names.map(String),
    ),
  );
  const versions = accountsOn(state, ctx, question).flatMap(({ one, rests }): Against | readonly [] => {
    const { isElse, connected, word, isTaken, counts } = judged(judging, one);
    if (!counts) return [];
    const { proposal, claim, machine, at, aside, legs } = one;
    return {
      from: "suggested_version",
      id: proposal,
      ...{ claim, machine, at, aside, isElse, isTaken, against: !isElse || word !== null },
      legs: legs.map(({ target, role, note }, place) => ({
        opens: idsOf(target).opens,
        place: target.kind === "content" ? target.address : null,
        role,
        note,
        connected: connected[place] === true,
      })),
      names: [...new Set([...legs.flatMap(({ target }) => idsOf(target).names), ...rests.read])],
      cut: rests.cut,
    };
  });
  const finds = state.given
    .finds(ctx, [question.id])
    .filter(({ found }) => !against.has(found))
    .map(
      ({ find, found, how, read, cut, at, aside }): Against => ({
        from: "exploring",
        id: find,
        ...{ claim: null, machine: true, at, aside, cut, isElse: false, isTaken: false, against: true },
        legs: [{ opens: found, place: null, role: "cuts_against", note: how, connected: false }],
        names: [...new Set([found, ...read])],
      }),
    );
  return [...versions, ...finds].sort(
    (one, other) => Date.parse(one.at) - Date.parse(other.at) || (one.id < other.id ? -1 : 1),
  );
}
/** Whether an AI suggested it and an owner has still to decide on it: to say whether it speaks against the claim, or to
 *  connect it or set it aside. */
const isUndecided = ({ machine, aside, against, isTaken }: Against): boolean =>
  !isTaken && (!against || (machine && aside === null));

/** Each finding whose question the call sees, once, in the order given, with what counts on it. */
function eachSeen(state: State, ctx: CallContext, project: string, findings: readonly C.FindingAsked[]) {
  const asked = new Map(findings.map((one) => [JSON.stringify([one.question, one.version]), one]));
  return [...asked.values()].flatMap(({ question: id, version }) => {
    const question = heldQuestion(state.given.held, ctx, id);
    if (!question.ok) return [];
    const all = suggestedOn(state, ctx, judgingOf(state, ctx, project, question.value, version));
    return [
      {
        question: question.value.id,
        all: all.filter(({ isTaken }) => !isTaken),
        takenUp: all.filter(({ isTaken }) => isTaken),
      },
    ];
  });
}

/** The most open ones that are answered of a finding, in either list. */
const OPEN_MAX = 200;
const listOf = <T>(all: readonly T[]) => ({ items: all.slice(0, OPEN_MAX), more: all.length > OPEN_MAX });
// canon:m3nb22 — A count is a disclosure
export async function suggestedAgainstRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.suggestedAgainst>) {
  return accept(
    eachSeen(state, ctx, args.project, args.findings).map(({ question, all }): C.SuggestedAgainst => {
      const undecided = all.filter(isUndecided);
      const { items, more } = listOf(
        undecided
          .filter(({ isElse }) => !isElse)
          .flatMap(({ from, id, claim, at, cut, legs }) =>
            legs
              .filter(({ role, connected }) => role === "cuts_against" && !connected)
              .map(({ opens, place, note }) => ({ from, id, opens, place, claim, note, at, cut })),
          ),
      );
      const aside = (from: C.AgainstFrom) =>
        all.filter((one) => one.aside !== null && one.against && one.from === from).length;
      return {
        question,
        open: items,
        more,
        setAside: { suggested_version: aside("suggested_version"), exploring: aside("exploring") },
        others: listOf(
          undecided
            .filter(({ isElse }) => isElse)
            .map(({ id, claim, at, cut, against, ...one }) => ({
              id,
              claim,
              at,
              cut,
              aside: one.aside !== null,
              against,
            })),
        ),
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
const wholeOf = ({ aside, isTaken: _taken, isElse: _else, ...one }: Against): C.WholeSuggestion => ({
  ...one,
  aside: aside === null ? null : { at: aside.at, reason: aside.reason },
});
export const suggestionsAgainst: typeof C.suggestionsAgainst = (citing, ctx, project, findings) =>
  eachSeen(State.of(citing), ctx, project, findings).map(({ question, all, takenUp: taken }) => {
    const suggestions = all.filter((one) => one.aside !== null || isUndecided(one)).map(wholeOf);
    const takenUp = taken.map(wholeOf);
    // One of which nobody has said changes nothing in the case until somebody does, so it ends no owner's agreement.
    const said = suggestions.filter(({ against }) => against);
    return {
      question,
      ...{ suggestions, takenUp },
      mark: sha256(JSON.stringify([question, said.map(marked), takenUp.map(marked)])),
    };
  });

// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
export const undecidedAgainst: typeof C.undecidedAgainst = (citing, ctx, project, findings) =>
  eachSeen(State.of(citing), ctx, project, findings).some(({ all }) => all.some(isUndecided));

/** Why a member may not speak for a project: its owners decide what its case says. */
// canon:9vkpjy — Every act on a project checks the actor's own position
function ownerRefused(state: State, ctx: CallContext, project: string) {
  const position = state.given.position(ctx, project as Id<string>);
  if (position === null) return "project_absent";
  if (position === "uninvited") return "not_a_participant";
  if (position === "invited") return "not_joined";
  return position === "owner" ? null : "not_an_owner";
}

export async function sayWhetherRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.sayWhetherAgainst>) {
  const { project, version, proposal, against, instead = false } = args;
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx) ?? ownerRefused(state, ctx, project);
    if (refused !== null) return refuse(refused);
    const of = questionSuggestedFor(state, proposal);
    const question = of === null ? null : heldQuestion(state.given.held, ctx, of);
    if (!question?.ok) return refuse("suggestion_unknown");
    const found = accountsOn(state, ctx, question.value).find(({ one }) => one.proposal === proposal);
    if (found === undefined) return refuse("suggestion_unknown");
    if (!question.value.versions.some(({ name }) => name === version)) {
      // Of one taken up that is kept for another project's word nothing is told.
      return refuse(found.one.taken === null ? "version_unknown" : "suggestion_unknown");
    }
    const judging = judgingOf(state, ctx, project, question.value, version);
    const { isElse, isTaken, word, isDone } = judged(judging, found.one);
    if (isTaken && word === null) return refuse("suggestion_unknown");
    if (!isElse || isDone || !found.one.machine) return refuse("not_another_answer");
    if (word !== null && word.against !== against && !instead) return refuse("said_otherwise");
    if (word?.against === against) {
      const { proposal: _of, ...holds } = word;
      return accept(holds);
    }
    const said = { project: project as Id<string>, version, against, by: ctx.caller, at: state.instant() };
    keepSaid(tx, question.value.id, { ...said, proposal });
    return accept(said);
  });
}
