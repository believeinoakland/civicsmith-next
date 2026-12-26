// A question's own conclusion, outside any project.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { PackageName, Transaction } from "@civicsmith/kernel-store";
import { type Falsifier, readFalsifier } from "@civicsmith/slice-basis";
import { stampLens } from "@civicsmith/slice-bias";
import { type ConclusionMade, type HeldQuestion, type LegKey, textJudged } from "@civicsmith/slice-question-keeping";
import { conclusionRead, type LegJudged } from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { acceptingRefused, judgeCarried, owedFrom, placeCarried } from "./accounts.ts";
import type { ArgsOf } from "./declare.ts";
import { answerJudged, unasked } from "./offices.ts";
import { course, type State } from "./state.ts";
import { accept, refuse } from "./values.ts";
import { versionNamed } from "./versions.ts";

/** What is given to conclude. A package that concludes its own question may leave out what was answered of an office. */
export type Concluding = Omit<ArgsOf<typeof C.concludeQuestion>, "question" | "seen" | "againstOffice"> &
  Partial<Pick<ArgsOf<typeof C.concludeQuestion>, "againstOffice">>;

/** What `writeHeld` refuses of a conclusion that its member is told by the same code. */
export const CONCLUDING_PASSES = {
  question_aside: "question_aside",
  conclusion_stands: "conclusion_stands",
  person_unacknowledged: "person_unacknowledged",
} as const;

/** What would overturn a conclusion, or that its author says that nothing is stated, as a document holds it. Who
 *  accepted the absence is whoever concludes, and is never taken from what was sent. */
// canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
// canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
function falsifierJudged(ctx: CallContext, given: unknown, at: Instant) {
  const isAbsence = typeof given === "object" && given !== null && "none" in given && given.none === true;
  if (isAbsence)
    return Object.keys(given).length === 1
      ? accept<Falsifier>({ none: true, acceptedBy: ctx.caller, acceptedAt: at })
      : refuse("falsifier_malformed");
  const read = readFalsifier(given);
  if (!read.ok)
    return read.code === "falsifier_unattributed" ? refuse("falsifier_unaccounted") : { ...read, code: read.code };
  if (!("stated" in read.value)) return refuse("falsifier_unaccounted");
  const stated = textJudged(read.value.stated, "falsifier");
  return stated.ok ? accept<Falsifier>({ stated: stated.value }) : stated;
}

/** A conclusion judged by all but how the version's legs may rest there now; `legs` are those to be judged as cited
 *  now, none where the version was accepted before. `owner` is the package that concludes, `null` for the member's own
 *  act: a question that is one's to conclude is the other's never. */
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
// canon:bs97ph — A conclusion requires a claim and at least one leg
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
function planned(
  state: State,
  ctx: CallContext,
  before: HeldQuestion,
  { version: name, falsifier, againstOffice }: Concluding,
  owner: PackageName | null,
) {
  if (before.concludedBy !== owner) return refuse("concluded_elsewhere");
  // Told before anything of the version: what else stands in the way can't be mended while it is set aside.
  if (before.aside !== null) return refuse("question_aside");
  const found = versionNamed(state, ctx, before, name);
  if (found === null) return refuse("version_unknown");
  if ("suggested" in found) return refuse("version_not_accepted");
  const version = found.held;
  const isOwn = version.by.by === "member" && version.by.member === ctx.caller;
  if (version.state !== "accepted" && !isOwn) return refuse("version_not_accepted");
  const { claim } = version;
  if (claim === null) return refuse("claim_missing");
  if (version.legs.length === 0) return refuse("version_legless");
  const unmarked = acceptingRefused(state, ctx, before, version);
  if (unmarked !== null) return unmarked;
  const accounted = falsifierJudged(ctx, falsifier, state.instant());
  if (!accounted.ok) return accounted;
  const answered = againstOffice === undefined ? null : answerJudged(state, ctx, version.legs, againstOffice);
  if (answered?.ok === false) return answered;
  const office = answered === null ? unasked(state, ctx, version.legs) : answered.value.answer;
  const legs = version.state === "accepted" ? [] : version.legs;
  return accept({ version, claim, falsifier: accounted.value, office, legs });
}

/** Judges a conclusion before the transaction, and with it the legs that are cited anew by it. */
export async function concludingJudged(
  state: State,
  ctx: CallContext,
  before: HeldQuestion,
  asked: Concluding,
  owner: PackageName | null,
) {
  const plan = planned(state, ctx, before, asked, owner);
  return plan.ok ? judgeCarried(state, ctx, before, plan.value.legs, asked.limited ?? false) : plan;
}
/** What concluding writes, judged again within the transaction; with no legs judged before, it judges them at once. The
 *  version concluded on is accepted, and a question nobody had asked is asked, by the act itself. */
// canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
// canon:ys7v6q — A question's own conclusion outside any project is made under the team's adopted statements alone
export function concludingWrites(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  before: HeldQuestion,
  asked: Concluding,
  owner: PackageName | null,
  judged: ReadonlyMap<LegKey, LegJudged>,
) {
  const plan = planned(state, ctx, before, asked, owner);
  if (!plan.ok) return plan;
  const { version, claim, falsifier, office, legs } = plan.value;
  const placed = placeCarried(state, tx, ctx, before, legs, judged, asked.limited ?? false);
  if (!placed.ok) return placed;
  const conclusion: ConclusionMade = {
    version: version.name,
    digest: version.digest,
    claim,
    falsifier,
    // A mark with no text under it would say that a machine drafted nothing.
    drafted: "stated" in falsifier ? asked.drafted : null,
    againstOffice: office,
    applied: [],
    lens: stampLens(state.given.bias, ctx, null),
    by: ctx.caller,
    at: state.instant(),
    adopted: true,
  };
  return accept({
    next: { state: "concluded" as const, conclusion },
    did: "concluded" as const,
    said: { version: version.name },
    acknowledged: asked.acknowledged ?? [],
    also: () => owedFrom(state, tx, before, version, version.legs),
    more: null,
  });
}

export async function concludeRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.concludeQuestion>) {
  const { question, seen, ...asked } = args;
  const wrote = await course(
    state,
    ctx,
    { question, seen },
    {
      judge: (before) => concludingJudged(state, ctx, before, asked, null),
      write: (tx, before, judged) => concludingWrites(state, tx, ctx, before, asked, null, judged),
      passes: CONCLUDING_PASSES,
    },
  );
  if (!wrote.ok) return wrote;
  const { after } = wrote.value;
  return accept({
    question: after.id,
    seen: after.seen,
    conclusion: await conclusionRead(state.given.reading, ctx, after),
  });
}
