// Versions the assistant suggests: held apart from the question's document until a member takes one up, which writes it
// there, or sets it aside, which is final.
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import {
  type Acceptance,
  askForWork,
  newDraftId,
  newProposalId,
  type OpenProposal,
  type OpenProposalsAsked,
  type ProposalHeld,
  type ProposalSetAside,
  type Proposed,
  type SettingAside,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type { Author, BasisVersion, Leg, VersionNameRefused } from "@civicsmith/slice-basis";
import type * as C from "../contract.ts";
import { type ActRefused, type Answer, act, actedOn, type Judged } from "./acting.ts";
import { runHeld } from "./asking.ts";
import { isHunchHere, standingNow } from "./citing.ts";
import { VERSION_WORK } from "./declare.ts";
import { into, judgeTarget, movedSince } from "./judge.ts";
import { INQUIRY_PAGE_MAX, LEGS_MAX, TEXT_MAX, VERSIONS_MAX } from "./limits.ts";
import { accept, recode, refuse } from "./outcome.ts";
import {
  byMember,
  HELD,
  type LegMarks,
  legKey,
  type Question,
  questionOf,
  type VersionHeld,
  versionOf,
} from "./question.ts";
import { parseProposal } from "./shapes.ts";
import { actRefused, type InquiryState, runIn } from "./state.ts";
import type { Stood } from "./stood.ts";
import { SUGGESTED_IN, SUGGESTION } from "./tables.ts";
import { json, lineOf, lineOrNull, plain, textOrNull } from "./values.ts";
import {
  addVersion,
  isNameFree,
  listed,
  type Suggested,
  seesSuggestion,
  suggestedOf,
  suggestionsOf,
} from "./versions.ts";
import { keepAct, stoodKey } from "./write.ts";

type LegProposed = { readonly leg: Leg; readonly limited: boolean; readonly stood: Stood };
type ProposalCodes =
  | C.QuestionDivided
  | C.VersionUnknown
  | VersionNameRefused
  | C.VersionLegless
  | C.TargetRefused
  | C.LegHeld
  | C.LegsOver
  | C.TextMalformed;

/** Judges a version proposed, each leg as a member's is, and answers it with the legs read. `knows` says whether what a
 *  leg names may be limited where the question is not: the assistant's word only marks it, for the member who cites it
 *  by taking the version up. */
// canon:g2e3qw — A machine authors no division, no grouping and no leg role
async function judged(
  state: InquiryState,
  ctx: CallContext,
  question: Question,
  proposed: C.VersionProposal,
  by: Author,
): Promise<Judged<{ readonly proposed: C.VersionProposal; readonly legs: readonly LegProposed[] }, ProposalCodes>> {
  if (question.state === "divided") return refuse("question_divided");
  const { derivedFrom, name } = proposed;
  if (derivedFrom !== null && versionOf(question, derivedFrom) === null) return refuse("version_unknown");
  if (!isNameFree(question, name)) return refuse("version_name_refused");
  const description = lineOf(proposed.description, TEXT_MAX.description);
  const claim = lineOrNull(proposed.claim, TEXT_MAX.claim);
  if (description === null || claim === undefined) return refuse("text_malformed");
  if (proposed.legs.length === 0) return refuse("version_legless");
  if (proposed.legs.length > LEGS_MAX) return refuse("legs_over");
  const legs: LegProposed[] = [];
  const at = state.instant();
  for (const { rests, role, note, limited } of proposed.legs) {
    const said = lineOrNull(note, TEXT_MAX.note);
    if (said === undefined) return refuse("text_malformed");
    const target = await judgeTarget(state, ctx, into(state, question), rests, limited);
    if (!target.ok) return target;
    const leg: Leg = {
      target: target.value.target,
      role,
      ground: null,
      stated: {},
      hunch: isHunchHere(question, target.value.target) && by.by === "member",
      applied: [],
      note: said,
      by,
      at,
    };
    if (legs.some((one) => legKey(one.leg) === legKey(leg))) return refuse("leg_held");
    legs.push({ leg, limited: target.value.limited, stood: await standingNow(state, question, leg) });
  }
  return accept({ proposed: { ...proposed, description, claim }, legs });
}

// canon:bce683 — A machine may only add a suggested version
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function suggestRun(
  state: InquiryState,
  ctx: CallContext,
  args: Proposed<C.VersionProposal>,
): Answer<ProposalHeld, C.QuestionUnknown | C.VersionsOver | ProposalCodes> {
  const question = questionOf(state, ctx, args.proposal.question);
  if (question === null) return refuse("question_unknown");
  const machine = ctx.class !== "interface";
  const by: Author = machine ? { by: "machine" } : byMember(ctx);
  const read = await judged(state, ctx, question, args.proposal, by);
  if (!read.ok) return read;
  const undecided = suggestionsOf(state, ctx, question.id).filter((one) => one.row.decided_at === null);
  if (undecided.length >= VERSIONS_MAX) return refuse("versions_over");
  const { run, project, limitedTo } = runHeld(state, ctx);
  const proposal = newProposalId(state.given.work);
  const [proposed, legs] = [canonicalJson(plain(read.value.proposed)), canonicalJson(plain(read.value.legs))];
  if (proposed.length + legs.length > PROPOSED_MOST) return refuse("legs_over");
  state.write(ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${SUGGESTION} (proposal, question, request, proposed, legs, by_actor, machine, run, fenced, at) VALUES (${proposal}, ${question.id}, ${args.request}, ${proposed}, ${legs}, ${ctx.caller}, ${machine ? 1 : 0}, ${run}, ${limitedTo === null ? 0 : 1}, ${state.instant()})`,
    );
    if (project !== null)
      runIn(
        tx,
        sql`INSERT INTO ${SUGGESTED_IN} (question, proposal, project) VALUES (${question.id}, ${proposal}, ${project})`,
      );
  });
  return accept({ proposal });
}
/** The longest a proposal is kept, in characters, within what one row holds whatever they are. */
const PROPOSED_MOST = 450_000;

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askRun(
  state: InquiryState,
  ctx: CallContext,
  args: { readonly question: string },
): Answer<{ readonly request: string }, ActRefused | C.QuestionDivided | ForeignCode> {
  const question = actedOn(state, ctx, args.question);
  if (!question.ok) return question;
  if (question.value.state === "divided") return refuse("question_divided");
  const { id } = question.value;
  const asked = await askForWork(state.given.work, ctx, VERSION_WORK, { question: id }, id);
  return asked.ok ? accept({ request: asked.value.request }) : refuse(asked.code as ForeignCode);
}

export async function openProposalsRun(
  state: InquiryState,
  ctx: CallContext,
  args: OpenProposalsAsked,
): Answer<readonly OpenProposal<C.VersionProposal>[], never> {
  const after = args.after === null ? null : state.row(sql`SELECT n FROM ${SUGGESTION} WHERE proposal = ${args.after}`);
  const from = Number(after?.n ?? 0);
  const found: OpenProposal<C.VersionProposal>[] = [];
  const rows = state.rows(
    sql`SELECT * FROM ${SUGGESTION} WHERE uptake IS NULL AND decided_at IS NULL AND n > ${from} AND (${args.request} IS NULL OR request = ${args.request}) ORDER BY n`,
  );
  for (const row of rows) {
    if (found.length === Math.min(args.limit, INQUIRY_PAGE_MAX)) break;
    if (questionOf(state, ctx, row.question) === null || !seesSuggestion(state, ctx, suggestedOf(row))) continue;
    found.push({
      id: String(row.proposal) as WorkProposalId,
      request: textOrNull<WorkRequestId>(row.request),
      proposal: json<C.VersionProposal>(row.proposed),
      by: String(row.by_actor) as OpenProposal<C.VersionProposal>["by"],
      machine: Number(row.machine) === 1,
      at: String(row.at) as OpenProposal<C.VersionProposal>["at"],
    });
  }
  return accept(found);
}

/** A suggestion still to be decided that the call may see whole, with its question. */
function undecided(
  state: InquiryState,
  ctx: CallContext,
  proposal: string,
): { readonly suggested: Suggested; readonly question: Question } | null {
  const row = state.row(
    sql`SELECT * FROM ${SUGGESTION} WHERE proposal = ${proposal} AND uptake IS NULL AND decided_at IS NULL`,
  );
  const question = row === null ? null : questionOf(state, ctx, row.question);
  if (row === null || question === null) return null;
  const suggested = suggestedOf(row);
  return seesSuggestion(state, ctx, suggested) ? { suggested, question } : null;
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:w82k0g — A machine-proposed row is part of a finding only when a member cites it
export async function acceptRun(
  state: InquiryState,
  ctx: CallContext,
  args: Acceptance<C.VersionProposal>,
): Answer<
  C.QuestionWritten & { readonly version: C.VersionListed },
  Exclude<ActRefused, "question_unknown"> | "arguments_malformed" | C.SuggestionUnknown | C.VersionsOver | ProposalCodes
> {
  const may = actRefused(state, ctx);
  if (may !== null) return refuse(may);
  const found = undecided(state, ctx, args.proposal);
  if (found === null) return refuse("suggestion_unknown");
  const { question, suggested } = found;
  const { taken } = args;
  const isAsProposed = taken.uptake === "as_proposed";
  const content = isAsProposed ? json<C.VersionProposal>(suggested.row.proposed) : taken.content;
  if (!parseProposal(content) || content.question !== question.id) return refuse("arguments_malformed");
  const by: Author = isAsProposed ? suggested.version.by : byMember(ctx);
  const read = await judged(state, ctx, question, content, by);
  if (!read.ok) return read;
  const { proposed, legs } = read.value;
  const at = state.instant();
  const composed = (now: Question): BasisVersion => ({
    name: proposed.name,
    description: proposed.description,
    claim: proposed.claim,
    derivedFrom: proposed.derivedFrom,
    // One on what the question holds as a hunch, or withdrew as one never cleared, is written as a hunch.
    legs: legs.map(({ leg }) => ({ ...leg, hunch: isHunchHere(now, leg.target) })),
    grounds: [],
    by,
    at: isAsProposed ? suggested.version.at : at,
    regrouped: null,
  });
  const drafts = draftsOf(state, suggested, taken.uptake, proposed, legs);
  const proposal = String(suggested.row.proposal) as WorkProposalId;
  const done = await act(state, ctx, question.id, (tx, now) => {
    if (undecided(state, ctx, args.proposal) === null) return refuse("suggestion_unknown");
    if (now.state === "divided") return refuse("question_divided");
    const version = composed(now);
    if (!isNameFree(now, version.name)) return refuse("version_name_refused");
    if (version.derivedFrom !== null && versionOf(now, version.derivedFrom) === null) return refuse("version_unknown");
    // The member cites knowingly what the version they take up marks as limited, and nothing else.
    // canon:wtjztg — The evidence stays shared, with named exceptions
    for (const [place, leg] of version.legs.entries()) {
      const isKnown = proposed.legs[place]?.limited === true;
      const again = movedSince(state, ctx, into(state, now), leg.target, isKnown);
      if (!again.ok) return again;
    }
    const held = {
      ...HELD,
      ...drafts,
      state: "accepted" as const,
      moved: { by: ctx.caller, at, reason: null },
      suggested: {
        proposal,
        run: textOrNull(suggested.row.run) as NonNullable<C.VersionListed["suggested"]>["run"],
        uptake: taken.uptake,
        taker: ctx.caller,
      },
    };
    const stood = new Map(legs.map((one) => [stoodKey(version.name, legKey(one.leg)), one.stood]));
    const made = addVersion(state, tx, ctx, now, { version, held, stood });
    if (!made.ok) return made;
    const uptake = canonicalJson(plain<JsonValue>(taken));
    runIn(
      tx,
      sql`UPDATE ${SUGGESTION} SET uptake = ${uptake}, version = ${version.name}, decided_by = ${ctx.caller}, decided_at = ${at} WHERE proposal = ${proposal}`,
    );
    keepAct(state, tx, ctx, question.id, { did: "suggestion_taken_up", version: version.name, proposal });
    return accept({ question: question.id, version: listed(state, ctx, made.value, version) });
  });
  if (done.ok) return done;
  return done.code === "question_unknown" ? refuse("suggestion_unknown") : recode(done, done.code);
}

/** The marks of a machine's draft on what a member takes up of its suggestion: each note it wrote, and its account of
 *  itself, so that they stay marked wherever a member carries them on. Words of the member's own carry none. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
function draftsOf(
  state: InquiryState,
  { row, version }: Suggested,
  uptake: Acceptance<C.VersionProposal>["taken"]["uptake"],
  taken: C.VersionProposal,
  legs: readonly LegProposed[],
): Pick<VersionHeld, "drafted" | "legs"> {
  if (Number(row.machine) !== 1 || uptake === "own_words") return { drafted: null, legs: {} };
  const draft = newDraftId(state.given.randomness);
  const wrote = new Map(version.legs.map((leg) => [legKey(leg), leg.note]));
  const marks = legs.flatMap(({ leg }): [string, LegMarks][] => {
    const note = wrote.get(legKey(leg)) ?? null;
    if (note === null || leg.note === null) return [];
    return [[legKey(leg), { drafted: { draft, edited: leg.note !== note }, applied: [] }]];
  });
  const edited = taken.description !== version.description || taken.claim !== version.claim;
  return { drafted: { draft, edited }, legs: Object.fromEntries(marks) };
}

export async function setAsideRun(
  state: InquiryState,
  ctx: CallContext,
  args: SettingAside,
): Answer<ProposalSetAside, Exclude<ActRefused, "question_unknown"> | C.SuggestionUnknown> {
  return state.transact(ctx, (tx) => {
    const may = actRefused(state, ctx);
    if (may !== null) return refuse(may);
    const found = undecided(state, ctx, args.proposal);
    if (found === null) return refuse("suggestion_unknown");
    const at = state.instant();
    const { proposal } = args;
    runIn(
      tx,
      sql`UPDATE ${SUGGESTION} SET decided_by = ${ctx.caller}, decided_at = ${at}, reason = ${args.reason} WHERE proposal = ${proposal}`,
    );
    const { question } = found;
    keepAct(state, tx, ctx, question.id, { did: "suggestion_set_aside", version: null, reason: args.reason, proposal });
    return accept({ proposal, by: ctx.caller, at, reason: args.reason });
  });
}
