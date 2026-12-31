// Accounts of the support the assistant suggests: asked for, received, listed while no member has decided, taken up, and
// set aside.
import { readExtent } from "@civicsmith/found-passages";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import {
  askForWork,
  type DraftMark,
  judgeUptake,
  newDraftId,
  newProposalId,
  type Proposed,
  type SettingAside,
  type Uptake,
  type WorkProposalId,
} from "@civicsmith/kernel-work";
import {
  armQuestions,
  countWork,
  type HeldLeg,
  type HeldQuestion,
  heldQuestion,
  hunchOwed,
  limitWhenMade,
  textJudged,
  writeHeld,
} from "@civicsmith/slice-question-keeping";
import {
  citableStill,
  judgeLeg,
  type LegJudged,
  type LettersStated,
  type RestsAsked,
} from "@civicsmith/slice-question-reading";
import type * as C from "../contract.ts";
import { markCarried, saidJudged, versionMade, versionNow, versionRefused } from "./accounts.ts";
import { documentsGone, documentsIn } from "./against.ts";
import { carry, type Placed } from "./carry.ts";
import { type ArgsOf, LEGS_MAX, VERSION_WORK, VERSIONS_MAX } from "./declare.ts";
import { isRegrouped } from "./forms.ts";
import { sameThing } from "./legs.ts";
import { actRefused, course, isEarlier, owe, type State } from "./state.ts";
import { SUGGESTION } from "./states.ts";
import {
  authorOf,
  isFewerSee,
  keepSuggested,
  leavesAgainst,
  lineOf,
  openAfter,
  type Suggested,
  setSuggestedAside,
  suggestedBy,
  suggestedFor,
  takeSuggested,
} from "./suggested.ts";
import { accept, atPlace, must, refuse, refuseOver } from "./values.ts";
import { isShortOf } from "./versions.ts";

const NO_LETTERS: LettersStated = { capture: null, connection: null };

/** A leg to be judged as a member's is, and its note as a document holds it. */
type LegAsked = {
  readonly rests: RestsAsked;
  readonly role: HeldLeg["role"];
  readonly limited: boolean;
  readonly note: string | null;
};

/** The account a proposal would come to, but for what its legs rest on: judged before the act waits and again as it is
 *  written. */
function accountJudged(question: HeldQuestion, asked: Omit<C.VersionProposal, "question">, isMachine = false) {
  const { derivedFrom, name, legs } = asked;
  if (derivedFrom !== null && !question.versions.some((one) => one.name === derivedFrom))
    return refuseOver("version_unknown", "version", derivedFrom);
  const refused = versionRefused(question, name);
  if (refused !== null) return refused;
  const said = saidJudged(asked.description, asked.claim);
  if (!said.ok) return said;
  if (legs.length === 0) return refuse("version_legless");
  if (legs.length > LEGS_MAX) return refuseOver("legs_over", "bound", LEGS_MAX);
  const judged: LegAsked[] = [];
  for (const [place, leg] of legs.entries()) {
    // A machine may give none, though it is asked for one.
    const isNone = leg.note === null || (isMachine && leg.note === "");
    const note = isNone ? accept(null) : textJudged(leg.note ?? "", "note");
    if (!note.ok) return atPlace(note, place);
    judged.push({ ...leg, note: note.value });
  }
  return accept({ ...said.value, name, derivedFrom, legs: judged });
}
/** Judges each leg as one cited now, before the transaction. */
async function legsJudged(state: State, ctx: CallContext, question: HeldQuestion, legs: readonly LegAsked[]) {
  const judged: LegJudged[] = [];
  for (const [place, { rests, role, limited }] of legs.entries()) {
    const one = await judgeLeg(state.given.reading, ctx, question, { as: "cited", rests, role }, limited);
    if (!one.ok) return atPlace(one, place);
    judged.push(one.value);
  }
  return accept(judged);
}
/** Judges them again in the transaction, and answers what each rests on; the same leg may not be there twice. */
function legsPlaced(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  question: HeldQuestion,
  judged: readonly LegJudged[],
) {
  const placed: Placed[] = [];
  for (const [place, leg] of judged.entries()) {
    const one = citableStill(state.given.reading, tx, ctx, question, leg);
    if (!one.ok) return atPlace(one, place);
    if (placed.some((other) => other.leg === one.value.leg)) return refuseOver("leg_held", "place", place);
    placed.push(one.value);
  }
  return accept(placed);
}

// ---- asking, and receiving ----

export async function askRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.askForVersions>) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const question = heldQuestion(state.given.held, ctx, args.question);
  if (!question.ok) return question;
  const { id, state: stands } = question.value;
  if (isEarlier(state, id)) return refuse("question_earlier");
  if (stands === "divided") return refuse("question_divided");
  const asked = await askForWork(state.given.work, ctx, VERSION_WORK, { question: id }, id);
  return asked.ok ? accept({ request: asked.value.request }) : refuse(asked.code as string as ForeignCode);
}

/** An account with each place that its legs rest on as it was read: the form a person reads is the place's own, never
 *  words of whoever sent it. One that can't be read stays as it is, to be refused as its leg is judged. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
const placed = (sent: C.VersionProposal): C.VersionProposal => ({
  ...sent,
  legs: sent.legs.map((leg) => {
    if (!("place" in leg.rests) || leg.rests.place === null) return leg;
    const read = readExtent(leg.rests.place);
    return read.ok ? { ...leg, rests: { ...leg.rests, place: read.extent as unknown as JsonValue } } : leg;
  }),
});

export async function suggestRun(
  state: State,
  ctx: CallContext,
  { request, proposal: given }: Proposed<C.VersionProposal>,
) {
  const sent = placed(given);
  const judged = () => {
    const question = heldQuestion(state.given.held, ctx, sent.question);
    if (!question.ok) return question;
    if (question.value.state === "divided") return refuse("question_divided");
    const account = accountJudged(question.value, sent, ctx.class === "assistant");
    if (!account.ok) return account;
    const open = suggestedFor(state, ctx, question.value).filter((one) => one.aside === null);
    // canon:m3nb22 — A count is a disclosure
    if (open.length >= VERSIONS_MAX) return refuseOver("versions_over", "bound", VERSIONS_MAX);
    return accept({ question: question.value, account: account.value });
  };
  const seen = heldQuestion(state.given.held, ctx, sent.question);
  if (!seen.ok) return seen;
  if (isEarlier(state, seen.value.id)) return refuse("question_earlier");
  const first = judged();
  if (!first.ok) return first;
  const legs = await legsJudged(state, ctx, first.value.question, first.value.account.legs);
  if (!legs.ok) return legs;
  return state.transact(ctx, (tx) => {
    const now = judged();
    if (!now.ok) return now;
    const { question, account } = now.value;
    const placed = legsPlaced(state, tx, ctx, question, legs.value);
    if (!placed.ok) return placed;
    const at = state.instant();
    const proposal = newProposalId(state.given.work);
    // What a member proposes themselves is no machine's draft.
    const machine = ctx.class === "assistant";
    const drafted: DraftMark | null = machine ? { draft: newDraftId(state.given.randomness), edited: false } : null;
    const author = authorOf({ machine, by: ctx.caller });
    const over = ctx.run?.context.kind === "project" ? ctx.run.context.item : null;
    keepSuggested(tx, {
      ...account,
      ...{ proposal, question: question.id, request, run: ctx.run?.id ?? null, over, drafted, sent, at },
      // As a question surfaced there would be, once and for good: what its project comes to be later changes nothing here.
      isHeldTo: over !== null && limitWhenMade(state.given.held, over, true) !== null,
      by: ctx.caller,
      machine,
      legs: placed.value.map((one, place) => {
        const note = account.legs[place]?.note ?? null;
        const given = { by: ctx.caller, at, owed: hunchOwed(question, one.target), placed: one, drafted, author };
        return carry("taken_up", carry("cited", null, { ...given, stated: NO_LETTERS, hunch: false, note }), given);
      }),
    });
    // What a member proposes is work of theirs, for which the question stays once an AI's words for it go.
    if (!machine) countWork(state.given.writing, tx, question.id);
    return accept({ proposal });
  });
}

export async function openRun(
  state: State,
  ctx: CallContext,
  { aside: isAside = false, about = null, ...asked }: ArgsOf<typeof C.openSuggestedVersions>,
) {
  const args = { ...asked, aside: isAside, about };
  if (args.question !== null) {
    const question = heldQuestion(state.given.held, ctx, args.question);
    if (!question.ok) return question;
  }
  const open = [];
  for (const one of openAfter(state, ctx, args)) {
    const { proposal: id, request, sent: proposal, by, machine, at, aside, taken } = one;
    // Once a document that one set aside names is expunged, nobody can take it up, nor is it told.
    if (aside !== null && documentsGone(state, documentsIn(one.legs)).size > 0) continue;
    const decided = { ...(aside !== null && { aside }), ...(taken !== null && { taken }) };
    open.push({ id, request, proposal, by, machine, at, ...decided });
    if (open.length === args.limit) break;
  }
  return accept(open);
}

// ---- taking one up ----

/** An account that the call sees and a member may still decide on so, by `SUGGESTION`. */
function undecided(state: State, ctx: CallContext, proposal: string, as: "taken" | "set_aside") {
  const found = suggestedBy(state, ctx, proposal);
  return found === null || !(as in SUGGESTION[found.one.aside === null ? "suggested" : "set_aside"])
    ? refuse("suggestion_unknown")
    : accept(found);
}

/** The mark on a text a member carries on: the machine's words stay marked as its draft, whichever way they were taken
 *  up, and what a member made of them as that draft edited. Their own words have none. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
function draftOf(
  one: Suggested,
  uptake: Uptake<C.VersionProposal>["uptake"],
  texts: readonly (string | null)[],
  were: readonly (string | null)[],
): DraftMark | null {
  if (one.drafted === null) return null;
  if (texts.every((text, i) => text === were[i])) return one.drafted;
  const isPartly = texts.some((text, i) => text !== null && text === were[i]);
  return isPartly || (uptake === "edited" && were.some((text) => text !== null))
    ? { ...one.drafted, edited: true }
    : null;
}

/** The note that the one of a leg taken up is to be compared with: the same words wherever the account has them; else
 *  what it says of the same thing; else of a passage of the same document that no leg taken up names, since that one was
 *  narrowed or moved. */
function noteWas(
  { legs }: Suggested,
  { target }: Placed,
  note: string | null,
  taken: readonly Placed[],
): string | null {
  const same = legs.find((one) => one.note === note);
  if (same !== undefined) return same.note;
  const onSame = legs.find((one) => sameThing(one, target));
  if (onSame !== undefined) return onSame.note;
  const moved = legs.find(
    (one) =>
      one.note !== null &&
      one.target.kind === "content" &&
      target.kind === "content" &&
      one.target.document === target.document &&
      !taken.some((other) => sameThing(one, other.target)),
  );
  return moved?.note ?? null;
}

/** Takes an account up. `reason` is `null` for the act that opens it to nobody new, and else why it is opened. */
async function takeUp(
  state: State,
  ctx: CallContext,
  { proposal, taken }: ArgsOf<typeof C.acceptSuggestedVersion>,
  reason: string | null,
) {
  const uptake = must(judgeUptake(VERSION_WORK, taken), "taking up what vouches for nothing");
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const found = undecided(state, ctx, proposal, "taken");
  if (!found.ok) return found;
  // An account is of the question it was suggested for, whoever words it.
  const { sent, question: of } = found.value.one;
  if (uptake.uptake !== "as_proposed" && ![of, sent.question].includes(uptake.content.question))
    return refuse("arguments_malformed");

  const judged = (before: HeldQuestion) => {
    const now = undecided(state, ctx, proposal, "taken");
    if (!now.ok) return now;
    const { one } = now.value;
    const isOpening = isFewerSee(one, before);
    if (isOpening && reason === null) return refuse("opens_to_team");
    if (!isOpening && reason !== null) return refuse("not_limited");
    const why = reason === null ? accept(null) : textJudged(reason, "reason");
    if (!why.ok) return why;
    // What was proposed is taken by the legs it was judged to have, each passage marked already.
    const proposed = one.legs.map((leg, place) => ({
      ...{ rests: { target: leg.target }, role: leg.role, note: leg.note },
      limited: one.sent.legs[place]?.limited === true,
    }));
    const { derivedFrom, name, description, claim } = one;
    const asked =
      uptake.uptake === "as_proposed" ? { derivedFrom, name, description, claim, legs: proposed } : uptake.content;
    const account = accountJudged(before, asked);
    return account.ok ? accept({ one, account: account.value, reason: why.value }) : account;
  };
  const wrote = await course(
    state,
    ctx,
    { question: found.value.question.id },
    {
      judge: async (before) => {
        const first = judged(before);
        return first.ok ? legsJudged(state, ctx, before, first.value.account.legs) : first;
      },
      write: (tx, before, ready) => {
        const now = judged(before);
        if (!now.ok) return now;
        const { one, account, reason: why } = now.value;
        const placed = legsPlaced(state, tx, ctx, before, ready);
        if (!placed.ok) return placed;
        const at = state.instant();
        const isAsProposed = uptake.uptake === "as_proposed";
        const legs = placed.value.map((leg, place) => {
          const note = account.legs[place]?.note ?? null;
          const given = { by: ctx.caller, at, owed: hunchOwed(before, leg.target), placed: leg };
          const drafted = draftOf(one, uptake.uptake, [note], [noteWas(one, leg, note, placed.value)]);
          const cited = { ...given, stated: NO_LETTERS, hunch: given.owed, note, drafted };
          const own = carry("cited", null, cited);
          return isAsProposed ? carry("taken_up", own, { ...given, drafted, author: authorOf(one) }) : own;
        });
        const { name, description, claim, derivedFrom } = account;
        const origin = before.versions.find((version) => version.name === derivedFrom);
        // A member's account says why it groups its legs otherwise, and what it is says why it differs; one proposed
        // groups nothing.
        // canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
        const isOtherwise = !isAsProposed && origin !== undefined && isRegrouped(before.id, origin.legs, legs);
        const version = versionMade({
          ...{ name, description, claim, derivedFrom, at, legs, grounds: [], state: "accepted" as const },
          by: isAsProposed ? authorOf(one) : { by: "member", member: ctx.caller },
          regrouped: isOtherwise ? { by: ctx.caller, at, why: description } : null,
          drafted:
            draftOf(one, uptake.uptake, [description, claim], [one.description, one.claim]) ??
            (origin === undefined ? null : markCarried(origin, account)),
          moved: { by: ctx.caller, at, reason: null },
          legLeftBehind: isShortOf(before, derivedFrom),
          suggested: { proposal, run: one.run, over: one.over, uptake: uptake.uptake },
        });
        return accept({
          next: { versions: [...before.versions, version] },
          did: "suggestion_taken_up",
          said: { version: name, reason: why },
          also: () => {
            // Taken up without what it said cuts against, it stands as it stood, until that is decided on too.
            if (!leavesAgainst(before, legs, one)) takeSuggested(tx, proposal as WorkProposalId, ctx.caller, at);
            for (const leg of legs) owe(tx, before.id, leg.target, at);
          },
          more: name,
        });
      },
      passes: { question_over: "versions_over" },
    },
  );
  if (!wrote.ok) {
    const { code } = wrote;
    // It was seen as the act began, so what is not seen now is the suggestion.
    if (code === "question_unknown") return refuse("suggestion_unknown");
    if (code === "question_over") throw new TypeError("citing: no room for a version was told as no room for words");
    return { ...wrote, code };
  }
  const { after, more } = wrote.value;
  return accept({ question: after.id, version: versionNow(state, ctx, after, more) });
}

export async function acceptRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.acceptSuggestedVersion>) {
  const taken = await takeUp(state, ctx, args, null);
  if (taken.ok) return taken;
  if (taken.code === "not_limited") throw new TypeError("citing: an account was asked to be opened by no one");
  return { ...taken, code: taken.code };
}
export async function acceptForTeamRun(state: State, ctx: CallContext, args: ArgsOf<typeof C.acceptSuggestedForTeam>) {
  const { reason, ...acceptance } = args;
  const taken = await takeUp(state, ctx, acceptance, reason);
  if (taken.ok) return taken;
  if (taken.code === "opens_to_team") throw new TypeError("citing: an account was opened with no reason");
  return { ...taken, code: taken.code };
}

// ---- setting one aside ----

export async function setAsideRun(state: State, ctx: CallContext, { proposal, reason }: SettingAside) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const done = state.transact(ctx, (tx) => {
    const found = undecided(state, ctx, proposal, "set_aside");
    if (!found.ok) return found;
    const { one, question } = found.value;
    // The history says that it was set aside and not why: the reason may quote what was proposed, and stands with the
    // account, which is shown to whoever sees all that it names.
    const suggestion = { ...lineOf(state, one), stands: true };
    const said = { suggestion };
    const act = { did: "suggestion_set_aside", said, acknowledged: [] } as const;
    const written = writeHeld(state.given.writing, tx, ctx, question, {}, act);
    if (!written.ok) {
      if (written.code === "question_earlier") return refuse("question_earlier");
      throw new TypeError(`citing: a suggestion's setting aside was refused (${written.code})`);
    }
    const aside = { proposal, by: ctx.caller, at: state.instant(), reason };
    setSuggestedAside(tx, aside);
    return accept(aside);
  });
  if (done.ok) await armQuestions(state.given.held);
  return done;
}
