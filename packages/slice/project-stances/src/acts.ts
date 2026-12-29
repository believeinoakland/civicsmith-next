// The acts on a stance. Each reads and judges, waits for what must be waited for, judges again in the turn that writes,
// and in its transaction asks the gate and the last act once more, so that of two acts on one stance the second is
// `moved`. What becomes of the stance, and what an act is refused by where it stands, is the table's.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import type { DraftMark } from "@civicsmith/kernel-work";
import { type AppliedStatement, readFalsifier } from "@civicsmith/slice-basis";
import { type StatementRef, stampLens, statementInForce, workFinished } from "@civicsmith/slice-bias";
import {
  acceptOwnVersion,
  armCiting,
  judgeConclusionWords,
  type VersionStanding,
  versionStanding,
} from "@civicsmith/slice-citing";
import type { LegKey, Question } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { type ActBody, type FalsifierWritten, stanceOn, type VersionNamed, type Words, writeAct } from "./documents.ts";
import { clearFlag, flagOnStance } from "./flags.ts";
import { actingIn, eyesOf } from "./gate.ts";
import { lookAgainAt, shownStill } from "./look-again.ts";
import { ask } from "./needs-look.ts";
import { Reader } from "./reader.ts";
import { thingsSeen } from "./seen.ts";
import { listed } from "./shown.ts";
import { isAllShown, namesIn } from "./stamps.ts";
import { isSamePlace, isSameVersion, refusedFrom, type STANCE, type Stance } from "./stance-table.ts";
import type { State } from "./state.ts";
import { appliedShown, judgeEffect, readingUnder } from "./strength.ts";
import { accept, must, refuse, textOf } from "./values.ts";
import { TEXT_MAX } from "./words.ts";

type On = { readonly project: string; readonly question: string };
type OnLast = On & { readonly was: string };
type Judged = { readonly reader: Reader; readonly question: Question; readonly stance: Stance };
type Refused<C extends string> = { readonly ok: false; readonly code: C } & OffendingItems;
type Shown = { readonly stance: C.StanceListed };

const moved = (stance: Stance | null): Refused<"moved"> =>
  refuse("moved", { facts: [{ name: "act", value: stance?.last.act ?? null }] });

/** Who acts, and the question as they see it. A member who may act has joined, so nothing is kept from them for a
 *  source's sake. */
function questionOn(state: State, ctx: CallContext, args: On) {
  const acting = actingIn(state, ctx, args.project, "member");
  if (!acting.ok) return acting;
  const reader = new Reader(state, must(eyesOf(state, ctx, acting.value), "a reading by one who may act"));
  const question = reader.question(args.question);
  return question.told === null ? refuse("question_unknown") : accept({ reader, question: question.told });
}
/** The stance an act is on, as the member saw it last, and that the act may be done from where it stands. */
// canon:343836 — A write over a stale base is never silently applied
function judge<A extends Exclude<keyof typeof STANCE, "drawOn">>(state: State, ctx: CallContext, args: OnLast, act: A) {
  const on = questionOn(state, ctx, args);
  if (!on.ok) return on;
  const { reader, question } = on.value;
  const stance = stanceOn(state, reader.eyes.project, question.id);
  if (stance === null) return refuse("not_drawn_on");
  if (stance.last.act !== args.was) return moved(stance);
  const refused = refusedFrom(act, stance.state);
  return refused === null ? accept({ reader, question, stance }) : refuse(refused);
}

/** The acts after which the consumer looks at a stance anew: those that take a version, under which something may have
 *  moved before, and the one that closes what had. */
export const MAY_NEED_LOOK: ReadonlySet<ActBody["did"]> = new Set(["stood_on", "concluded", "looked_again"]);
/** Writes an act on a stance in its own transaction, the gate and the last act being asked again there, and clears the
 *  record's flag on it where the act answers that. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
function write(
  state: State,
  ctx: CallContext,
  { reader, question, stance }: Pick<Judged, "reader" | "question"> & { readonly stance: Stance | null },
  body: ActBody,
  { to, clearsFlag = false }: { readonly to?: C.StanceState; readonly clearsFlag?: boolean } = {},
) {
  const { project } = reader.eyes;
  type Code = Extract<ReturnType<typeof actingIn>, { readonly ok: false }>["code"] | "moved";
  return state.transact(ctx, project, (tx): Outcome<true, Code, OffendingItems> => {
    const acting = actingIn(state, ctx, project, "member");
    if (!acting.ok) return acting;
    const now = stanceOn(state, project, question.id);
    if ((now?.last.act ?? null) !== (stance?.last.act ?? null)) return moved(now);
    const on = { kind: "stance", bundle: stance?.bundle ?? null, question: question.id } as const;
    const written = writeAct(state, tx, ctx, project, on, body, to === undefined ? {} : { to });
    if (MAY_NEED_LOOK.has(body.did))
      ask(tx, project, { bundle: written.promoted.bundle as C.StanceId, question: question.id }, written.act.at);
    if (clearsFlag) clearFlag(state.record(project), tx, ctx, written);
    return accept(true);
  });
}

/** The stance as it stands after an act, read anew by the eyes that acted. The alarm is armed first, since
 *  `slice/inquiry` is to be told how the drawing stands now. */
async function after(state: State, { reader: before, question }: Pick<Judged, "reader" | "question">): Promise<Judged> {
  await arm(state.given.scheduler);
  const reader = new Reader(state, before.eyes);
  const stance = stanceOn(state, before.eyes.project, question.id);
  if (stance === null) throw new TypeError("project-stances: the stance just written is gone");
  return { reader, question: reader.question(question.id).told ?? question, stance };
}
const answered = async (state: State, on: Pick<Judged, "reader" | "question">): Promise<Shown> => {
  const { reader, stance, question } = await after(state, on);
  return { stance: await listed(reader, stance, question) };
};
const wording = (words: string, drafted: DraftMark | null = null): Words => ({ words, drafted });

// ---- drawing on a question, setting it aside, leaving it ----

// canon:37c2ek — A question can serve several projects, each with its own relationship to it
export async function drawOnRun(state: State, ctx: CallContext, args: On) {
  const on = questionOn(state, ctx, args);
  if (!on.ok) return on;
  const { reader, question } = on.value;
  const stance = stanceOn(state, reader.eyes.project, question.id);
  if (stance !== null && stance.state !== "left")
    return accept({ stance: await listed(reader, stance, question), already: true });
  if (question.state === "divided") return refuse("question_divided");
  if (question.state === "deferred" || question.state === "dismissed") return refuse("question_aside");
  const wrote = write(state, ctx, { reader, question, stance }, { did: "drawn_on" }, { to: "open" });
  // Nothing was waited for since the stance was read, so nobody drew on it meanwhile.
  if (!wrote.ok) {
    if (wrote.code === "moved") throw new TypeError("project-stances: a stance moved within one turn");
    return refuse(wrote.code);
  }
  return accept({ ...(await answered(state, on.value)), already: false });
}

// canon:9ms31w — Set a question aside (defer or dismiss) with a reason
// canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
export async function setStanceRun(
  state: State,
  ctx: CallContext,
  args: OnLast & { readonly to: Exclude<C.StanceState, "concluded">; readonly reason: string },
) {
  const judged = judge(state, ctx, args, "setStance");
  if (!judged.ok) return judged;
  if (judged.value.stance.state === args.to) return refuse("stance_unchanged");
  const why = textOf(args.reason, TEXT_MAX.reason, "reason");
  if (!why.ok) return why;
  const wrote = write(state, ctx, judged.value, { did: "set", to: args.to, why: wording(why.value) }, { to: args.to });
  return wrote.ok ? accept(await answered(state, judged.value)) : wrote;
}

// ---- standing on a version, and concluding ----

/** A version of a question as it stands for a project that would stand on it, whoever wrote it and whatever its
 *  state. */
function versionAsked(state: State, ctx: CallContext, question: Question, version: string) {
  const held = versionStanding(state.given.citing, ctx, question.id, version);
  // The question was read in this turn, so a version alone can be unknown.
  if (!held.ok) return refuse("version_unknown");
  const named: VersionNamed = { name: version, digest: held.value.digest };
  return accept({ held: held.value, named });
}

// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
export async function standOnRun(
  state: State,
  ctx: CallContext,
  args: OnLast & { readonly version: string | null; readonly reason: string },
) {
  const judged = judge(state, ctx, args, "standOn");
  if (!judged.ok) return judged;
  const { question, stance } = judged.value;
  if (question.state === "divided") return refuse("question_divided");
  let version: VersionNamed | null = null;
  if (args.version !== null) {
    const asked = versionAsked(state, ctx, question, args.version);
    if (!asked.ok) return asked;
    if (asked.value.held.state !== "accepted") return refuse("version_not_accepted");
    if (asked.value.held.unmarkedHunch) return refuse("hunch_uncleared");
    version = asked.value.named;
  }
  if (version === null ? stance.stands === null : isSameVersion(stance.stands, version))
    return refuse("stance_unchanged");
  const why = textOf(args.reason, TEXT_MAX.reason, "reason");
  if (!why.ok) return why;
  const wrote = write(state, ctx, judged.value, { did: "stood_on", version, why: wording(why.value) });
  return wrote.ok ? accept(await answered(state, judged.value)) : wrote;
}

/** What would overturn the conclusion, as it will be kept: stated, or its absence accepted by this member now. */
// canon:dj84ef — A conclusion's falsifier is accounted for: stated, or its absence stated
// canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
// canon:gwrwm8 — "No falsifier stated" is a first-class value that names who accepted the absence and when
function falsifierGiven(
  state: State,
  ctx: CallContext,
  { falsifier, falsifierDrafted }: Pick<ConcludeAsked, "falsifier" | "falsifierDrafted">,
): Outcome<
  FalsifierWritten,
  "falsifier_unaccounted" | "falsifier_malformed" | "text_malformed",
  Pick<OffendingItems, "facts">
> {
  const read = readFalsifier(
    "none" in falsifier ? { ...falsifier, acceptedBy: ctx.caller, acceptedAt: state.instant() } : falsifier,
  );
  if (!read.ok)
    return read.code === "falsifier_malformed"
      ? refuse(read.code, { facts: [{ name: "field", code: "falsifier" }] })
      : refuse("falsifier_unaccounted");
  if ("none" in read.value) return accept({ none: true, acceptedBy: ctx.caller, acceptedAt: read.value.acceptedAt });
  const stated = textOf(read.value.stated, TEXT_MAX.falsifier, "falsifier");
  return stated.ok ? accept({ stated: wording(stated.value, falsifierDrafted) }) : stated;
}

type ConcludeAsked = OnLast & {
  readonly version: string;
  readonly falsifier: { readonly stated: string } | { readonly none: true };
  readonly falsifierDrafted: DraftMark | null;
  readonly comment: C.Wording | null;
  readonly limited: boolean;
  readonly seen: string | null;
};
/** Whether a version can be concluded on, and the member's own that is yet to be accepted is accepted by this act. */
function versionConcluded(
  state: State,
  ctx: CallContext,
  question: Question,
  args: Pick<ConcludeAsked, "version" | "limited">,
  isToAccept: boolean,
) {
  const asked = versionAsked(state, ctx, question, args.version);
  if (!asked.ok) return asked;
  const { held } = asked.value;
  if (held.state !== "accepted" && !(held.by.by === "member" && held.by.member === ctx.caller))
    return refuse("version_not_accepted");
  if (held.claim === null) return refuse("claim_missing");
  if (held.legs === 0 && !held.withheld) return refuse("version_legless");
  if (held.state === "accepted") return held.unmarkedHunch ? refuse("hunch_uncleared") : asked;
  if (!isToAccept) return asked;
  const accepted = acceptOwnVersion(state.given.citing, null, ctx, question.id, args.version, args.limited);
  if (!accepted.ok) return accepted;
  const now: VersionStanding = accepted.value;
  return accept({ held: now, named: { name: args.version, digest: now.digest } });
}

/** Why no project concludes on a question, whatever its version: it was divided, or the package that opened it alone
 *  concludes it. `null` for any other. */
// canon:vg3drg — A contradiction inquiry is resolved by the question's own conclusion, never by one project's stance
const concludedNotHere = ({ state, concludedBy }: Question) =>
  state === "divided" ? refuse("question_divided") : concludedBy !== null ? refuse("concluded_elsewhere") : null;

/** Everything that can be refused is judged before the member's own version is accepted, which another package commits,
 *  and once more in the turn that writes, since what was shown is read in between. */
// canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
// canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
// canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
// canon:30aymh — The bar is never a gate on strength, a leg or concluding; it refuses mechanically at publication and an outward act
// canon:c02xkd — A member's own words never say whether an office or an official followed a rule
// canon:2k0v3e — A check that needs another scope's state reads it before the commit and records what it relied on
export async function concludeRun(state: State, ctx: CallContext, args: ConcludeAsked) {
  const { given } = state;
  const first = judge(state, ctx, args, "conclude");
  if (!first.ok) return first;
  const elsewhere = concludedNotHere(first.value.question);
  if (elsewhere !== null) return elsewhere;
  const before = versionConcluded(state, ctx, first.value.question, args, false);
  if (!before.ok) return before;
  // What nobody wrote can't have begun as a machine's draft.
  if ("none" in args.falsifier && args.falsifierDrafted !== null) return refuse("arguments_malformed");
  const falsifier = falsifierGiven(state, ctx, args);
  if (!falsifier.ok) return falsifier;
  const comment = args.comment === null ? null : textOf(args.comment.words, TEXT_MAX.reason, "comment");
  if (comment?.ok === false) return comment;
  const { reader, stance, question } = first.value;
  const { named } = before.value;
  const other = isSameVersion(stance.stands, named) ? null : named;
  const settled = await shownStill(reader, stance, question, args.seen, other);

  const again = judge(state, ctx, args, "conclude");
  if (!again.ok) return again;
  const elsewhereNow = concludedNotHere(again.value.question);
  if (elsewhereNow !== null) return elsewhereNow;
  const { id } = again.value.question;
  const worded = judgeConclusionWords(given.citing, ctx, id, args.version, {
    falsifier: "stated" in falsifier.value ? falsifier.value.stated.words : null,
    beside: comment === null ? [] : [comment.value],
  });
  if (!worded.ok) return worded;
  const version = versionConcluded(state, ctx, again.value.question, args, true);
  if (!version.ok) return version;
  const { project } = reader.eyes;
  const wrote = write(
    state,
    ctx,
    again.value,
    {
      did: "concluded",
      version: version.value.named,
      falsifier: falsifier.value,
      comment: args.comment === null || comment === null ? null : wording(comment.value, args.comment.drafted),
      lens: stampLens(given.bias, ctx, project),
      settled,
    },
    {
      to: "concluded",
      clearsFlag: flagOnStance(state, ctx, project, again.value.stance)?.isDoneWith(settled) === true,
    },
  );
  await armCiting(given.citing);
  if (!wrote.ok) return wrote;
  await workFinished(given.bias);
  // canon:ang3nk — Every finding in a case has at least one piece of evidence for it that counts
  const now = await after(state, again.value);
  const { support } = await readingUnder(now.reader, now.question.id, now.stance);
  return accept({ stance: await listed(now.reader, now.stance, now.question), support });
}

// canon:0cca4v — Withdraw a project's conclusion
// canon:cg8p4y — A question concluded on its own and by a project that later withdraws keeps its own conclusion
export async function withdrawConclusionRun(
  state: State,
  ctx: CallContext,
  args: OnLast & { readonly reason: string },
) {
  const judged = judge(state, ctx, args, "withdrawConclusion");
  if (!judged.ok) return judged;
  const why = textOf(args.reason, TEXT_MAX.reason, "reason");
  if (!why.ok) return why;
  const wrote = write(state, ctx, judged.value, { did: "withdrawn", why: wording(why.value) }, { to: "open" });
  return wrote.ok ? accept(await answered(state, judged.value)) : wrote;
}

/** The member's note closes what they were shown and nothing else: one cause more than that, the record's flag among
 *  them, and nothing is written. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
export async function lookedAgainRun(
  state: State,
  ctx: CallContext,
  args: OnLast & { readonly note: C.Wording; readonly seen: string },
) {
  const first = judge(state, ctx, args, "lookedAgain");
  if (!first.ok) return first;
  const note = textOf(args.note.words, TEXT_MAX.reason, "note");
  if (!note.ok) return note;
  const { reader, stance, question } = first.value;
  const { stamp } = await lookAgainAt(reader, stance, question);
  if (!isAllShown(stamp, args.seen)) return moved(stance);
  const settled = [...namesIn(stamp)];
  const { project } = reader.eyes;
  // An event may have come under the flag while the rest was read. One they aren't told of is no reason to refuse.
  const flag = flagOnStance(state, ctx, project, stance);
  if (flag?.open.some(({ name }) => !settled.includes(name)) === true) return moved(stance);
  const wrote = write(
    state,
    ctx,
    first.value,
    {
      did: "looked_again",
      note: wording(note.value, args.note.drafted),
      lens: stampLens(state.given.bias, ctx, project),
      settled,
    },
    { clearsFlag: flag?.isDoneWith(settled) === true },
  );
  if (!wrote.ok) return wrote;
  await workFinished(state.given.bias);
  return accept(await answered(state, first.value));
}

// ---- the project's lens on its own reading ----

/** The effects each kind of statement has: scrutiny asks more of what its source says before it bears load, so it lowers
 *  a letter or sets a leg aside; an inference statement refuses the inference it blocks; and a licence, and a pattern,
 *  which is cited like any other analysis, do nothing to a leg. */
// canon:rjh0x2 — How the lens meets evaluation
const isEffectOf = (
  { kind, effect: does }: { readonly kind: string; readonly effect: string | null },
  { did }: AppliedStatement["effect"],
): boolean =>
  kind === "scrutiny"
    ? did !== "inference_refused"
    : kind === "inference" && does === "blocks" && did === "inference_refused";

// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
export async function applyInProjectRun(
  state: State,
  ctx: CallContext,
  args: OnLast & {
    readonly leg: string | null;
    readonly statement: { readonly set: string; readonly statement: string };
    readonly effect: AppliedStatement["effect"] | null;
  },
) {
  const judged = judge(state, ctx, args, "applyInProject");
  if (!judged.ok) return judged;
  const { reader, stance } = judged.value;
  const { project } = reader.eyes;
  if (args.leg === null && stance.state !== "concluded") return refuse("not_concluded_here");
  const statement = args.statement as StatementRef;
  const applied = stance.applied.find((one) => isSamePlace(one, args));
  const leg = args.leg as LegKey | null;
  const { effect } = args;
  if (effect === null) {
    if (applied === undefined) return refuse("stance_unchanged");
    // One on a leg they may not see is told of by no answer, this refusal among them. One whose thing nobody can be told
    // of any more is withheld from all alike, so whoever still names it may take it off.
    if (thingsSeen(state as unknown as C.ProjectStances, ctx, applied.names).includes("withheld"))
      return refuse("stance_unchanged");
    const { names } = applied;
    const body = { did: "applied", statement, leg, names, effect, fingerprint: null } as const;
    const wrote = write(state, ctx, judged.value, body);
    if (!wrote.ok) return wrote;
  } else {
    const standing = statementInForce(state.given.bias, ctx, project, statement);
    if (standing.inForce !== true) return refuse("statement_not_in_force");
    if (!isEffectOf(standing.statement, effect)) return refuse("effect_malformed");
    const fits = await judgeEffect(reader, stance, args.leg, effect);
    if (!fits.ok) return fits.code === "leg_unknown" ? refuse(fits.code, legFact(args.leg)) : refuse(fits.code);
    // Read again, since what the leg has was waited for.
    const now = statementInForce(state.given.bias, ctx, project, statement);
    if (now.inForce !== true) return refuse("statement_not_in_force");
    // The same once more under a lens that moved since is another act, by which the project judges anew.
    if (applied?.fingerprint === now.fingerprint && isSameEffect(applied.effect, effect))
      return refuse("stance_unchanged");
    const names = fits.value;
    const body = { did: "applied", statement, leg, names, effect, fingerprint: now.fingerprint } as const;
    const wrote = write(state, ctx, judged.value, body);
    if (!wrote.ok) return wrote;
  }
  const now = await after(state, judged.value);
  const shown = await listed(now.reader, now.stance, now.question);
  return accept({ stance: shown, applied: appliedShown(now.reader, now.stance.applied) });
}
const legFact = (leg: string | null) => ({ facts: [{ name: "leg", value: leg }] });
const isSameEffect = (one: AppliedStatement["effect"] | null, other: AppliedStatement["effect"]): boolean =>
  one !== null &&
  one.did === other.did &&
  (one.did !== "lowered" || other.did !== "lowered" || (one.axis === other.axis && one.to === other.to));
