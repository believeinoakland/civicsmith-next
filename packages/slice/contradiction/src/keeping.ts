// What a member did on a candidate, kept in the transaction of `slice/contradiction-acts`. Whether the act may be made
// was judged there; which act before it gives way is read here from the rows, by `WAYS`, and never given.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import {
  type ActedOn,
  type Candidate,
  candidateSeen,
  isUndoable,
  type Said,
  type Standing,
  standingOf,
} from "./candidate.ts";
import { isOld } from "./given-way.ts";
import { TEXT_MAX } from "./limits.ts";
import { accept, type Judged, refuse, textOrLeft, textRead } from "./outcome.ts";
import { asideOn, recommendedOn } from "./recommendations.ts";
import { isPlural, isTeams } from "./sides.ts";
import { Eyes } from "./sight.ts";
import { ContradictionState, runIn } from "./state.ts";
import { TAKEN } from "./tables.ts";
import { WAYS } from "./ways.ts";
import { openToAll, type Wrote, writeAct } from "./write.ts";

const defect = (why: string): never => {
  throw new TypeError(`contradiction: ${why}`);
};

/** The act that gives way to one kept now, `null` for none; or a defect, where a candidate that stands so has no way for
 *  such an act. */
// canon:y69pab — A candidate is append-only
function givesWay({ one, standing }: ActedOn, did: C.ActToKeep["did"] | "taken_up"): string | null {
  const way = WAYS[did];
  const { state, weight, taken, decided, acts } = standing;
  const isMade = way.made === "anywhere" || (way.made === "by_question") === (taken !== null);
  const isDutys = !way.makesDuty || (isTeams(one.a) && isTeams(one.b));
  if (!isMade || !isDutys || !way.from.includes(state) || !way.weights.includes(weight))
    return defect(`${did} was kept on a candidate that is ${state}, a ${weight}`);
  if (way.undoes === null) return null;
  if (way.undoes === "decision") return decided?.act ?? null;
  const latest = acts.find((each) => isUndoable(each) && !each.undone);
  return latest?.act ?? defect(`${did} was kept on a candidate where nothing stands to be taken back`);
}

type Keeping = {
  /** What it is kept as: a difference that a question concluded and something doesn't show is only said. */
  readonly did: C.ActToKeep["did"];
  readonly said?: Said;
  readonly wrote: Wrote | null;
  readonly shownBy?: ReadonlyMap<C.Respect, readonly C.Evidence[]>;
  readonly asOf?: Instant | undefined;
  readonly question?: C.TakenUpAs["question"];
  readonly recommendation?: string;
};
const wrote = (words: Judged<string | null, C.TextMalformed>, more: Partial<Keeping> = {}) =>
  words.ok ? accept({ wrote: { words: words.value }, ...more }) : words;

/** What is said beside each side, read as it is kept. */
function besideRead(said: C.Difference["said"]): Judged<C.Difference["said"], C.TextMalformed> {
  const a = textOrLeft("said.a", said.a, TEXT_MAX.said);
  if (!a.ok) return a;
  const b = textOrLeft("said.b", said.b, TEXT_MAX.said);
  return b.ok ? accept({ a: a.value, b: b.value }) : b;
}

/** A difference, with what was recommended when it was said, what a respect was taken from though it had been set aside
 *  among it, and what shows each respect. */
// canon:k5fkfs — Accepting a recommendation is an attributed act that names the proposal accepted
function differRead(
  { eyes, one }: ActedOn,
  { respects, said, asOf }: C.DifferenceToKeep,
  words: string | null,
): Judged<Omit<Keeping, "did">, C.TextMalformed> {
  const beside = besideRead(said);
  if (!beside.ok) return beside;
  const open = recommendedOn(eyes, one);
  const aside = asideOn(eyes, one).filter(({ proposal, taken }) => {
    return taken === undefined && respects.some(({ accepted }) => accepted === proposal);
  });
  const offered: readonly C.RecommendationShown[] = [...open, ...aside];
  for (const { respect, accepted } of respects)
    if (
      accepted !== null &&
      !offered.some((held) => held.proposal === accepted && held.respects.some((each) => each.respect === respect))
    )
      defect("a respect was taken from a recommendation that is neither open nor set aside on the candidate");
  return accept({
    said: {
      respects: respects.map(({ respect, accepted }) => ({ respect, accepted })),
      recommended: offered.map(({ proposal }) => proposal),
    },
    wrote: { words, ...beside.value },
    asOf,
    shownBy: new Map(respects.map(({ respect, shownBy }) => [respect, shownBy])),
  });
}

/** What a question concluded that the conflict was. */
// canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
function concludedRead(
  on: ActedOn,
  { question, turnedOut: turned }: Extract<C.ActToKeep, { readonly did: "resolved_by_question" }>,
): Judged<Keeping, C.TextMalformed> {
  // It may be another than the one that decides: a candidate taken up again has several, and each keeps its conclusion.
  const isOfIt = on.eyes.state.row(
    sql`SELECT 1 FROM ${TAKEN} WHERE candidate = ${on.one.id} AND question = ${question}`,
  );
  if (isOfIt === null || on.eyes.question(question)?.state !== "concluded")
    defect("a candidate was resolved by a question that did not conclude it");
  const did = "resolved_by_question";
  const none: Wrote = { words: null };
  switch (turned.kind) {
    case "differ": {
      const read = differRead(on, turned, null);
      if (!read.ok) return read;
      // Between two projects' conclusions naming the difference is enough.
      // canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
      const isOpen = !isPlural(on.one.a, on.one.b) && turned.respects.some(({ shownBy }) => shownBy.length === 0);
      const said = { ...read.value.said, turnedOut: turned.kind };
      return accept({ ...read.value, did: isOpen ? "said_to_differ" : did, said, question });
    }
    case "two_opinions": {
      const beside = besideRead(turned.said);
      if (!beside.ok) return beside;
      return accept({ did, question, said: { turnedOut: turned.kind }, wrote: { words: null, ...beside.value } });
    }
    case "corrected": {
      const reason = textRead("reason", turned.reason ?? "", TEXT_MAX.reason);
      if (!reason.ok) return reason;
      const said = { turnedOut: turned.kind, wrong: turned.wrong, error: turned.error };
      return accept({ did, question, said, wrote: { words: reason.value } });
    }
    case "obligation_against_act":
      return accept({ did, question, said: { turnedOut: turned.kind, obligation: turned.obligation }, wrote: none });
    case "conflict_of_norms":
      return accept({
        did,
        question,
        said: { turnedOut: turned.kind, reconciledBy: turned.reconciledBy },
        wrote: none,
      });
    default:
      return accept({ did, question, said: { turnedOut: turned.kind }, wrote: none });
  }
}

function keepingOf(on: ActedOn, act: C.ActToKeep): Judged<Keeping, C.TextMalformed> {
  const { did } = act;
  const read = ((): Judged<Omit<Keeping, "did"> & { readonly did?: Keeping["did"] }, C.TextMalformed> => {
    switch (act.did) {
      case "said_to_conflict":
      case "no_difference_found":
      case "reopened":
        return wrote(textRead("reason", act.words, TEXT_MAX.reason));
      case "one_said_wrong":
        return wrote(textRead("reason", act.words, TEXT_MAX.reason), { said: { wrong: act.wrong } });
      case "dismissed":
        return wrote(textOrLeft("words", act.words, TEXT_MAX.reason), { said: { as: act.as } });
      case "recommendation_set_aside":
        if (!recommendedOn(on.eyes, on.one).some(({ proposal }) => proposal === act.recommendation))
          defect("a recommendation was set aside that is not open on the candidate");
        return wrote(textOrLeft("reason", act.words, TEXT_MAX.reason), { recommendation: act.recommendation });
      case "said_to_differ": {
        const words = textOrLeft("words", act.words, TEXT_MAX.explanation);
        return words.ok ? differRead(on, act, words.value) : words;
      }
      case "resolved_by_question":
        return concludedRead(on, act);
    }
  })();
  return read.ok ? accept({ did, ...read.value }) : read;
}

/** The candidate a member's act is kept on, as they see it. */
function actedOn(state: ContradictionState, ctx: CallContext, id: string): Judged<ActedOn, C.CandidateUnknown> {
  const eyes = new Eyes(state, ctx);
  const one: Candidate | null = candidateSeen(eyes, id);
  if (one === null) return refuse("candidate_unknown");
  const standing: Standing = standingOf(eyes, one);
  return accept({ eyes, one, standing });
}

// canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function keepAct(
  acting: C.CandidatesHold,
  open: Transaction,
  ctx: CallContext,
  candidate: C.CandidateId,
  act: C.ActToKeep,
): ReturnType<typeof C.keepAct> {
  const state = ContradictionState.holding(acting);
  const tx = state.join(open);
  const on = actedOn(state, ctx, candidate);
  if (!on.ok) return on;
  const undoes = givesWay(on.value, act.did);
  const keeping = keepingOf(on.value, act);
  if (!keeping.ok) return keeping;
  const { shownBy = new Map(), asOf } = keeping.value;
  const { whole } = on.value.eyes;
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  if ([...shownBy.values()].flat().some((one) => isOld(whole, candidate, one, asOf))) return refuse("evidence_gone");
  const kept = writeAct(state, tx, ctx, on.value.one.id, { ...keeping.value, undoes });
  openToAll(tx, on.value.one);
  return accept(kept);
}

// canon:m71rfn — A candidate a member takes up becomes an inquiry, with every obligation of a conclusion
export function takenUpAs(
  acting: C.CandidatesHold,
  open: Transaction,
  ctx: CallContext,
  candidate: C.CandidateId,
  { question, legs }: C.TakenUpAs,
): ReturnType<typeof C.takenUpAs> {
  const state = ContradictionState.holding(acting);
  const tx = state.join(open);
  const on = actedOn(state, ctx, candidate);
  if (!on.ok) return on;
  const { one } = on.value;
  givesWay(on.value, "taken_up");
  runIn(
    tx,
    sql`INSERT INTO ${TAKEN} (candidate, question, by_actor, at, leg_a, leg_b) VALUES (${one.id}, ${question}, ${ctx.caller}, ${state.instant()}, ${legs.a}, ${legs.b})`,
  );
  writeAct(state, tx, ctx, one.id, { did: "taken_up", question });
  openToAll(tx, one);
  return accept(true);
}
