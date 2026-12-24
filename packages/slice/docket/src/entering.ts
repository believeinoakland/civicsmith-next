// Filing to the team's record, and the acts on a filing.
import { arrivalsOf, heldDocuments } from "@civicsmith/intake-capture";
import { type FileItemCode, fileItem, type InboxId, itemRecorded } from "@civicsmith/intake-sources";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { isStated } from "./declare.ts";
import { submissionOf } from "./door.ts";
import {
  actOn,
  callerOf,
  cameWith,
  copiesOf,
  filedAlready,
  filedAs,
  fileIn,
  filingSeen,
  filingsOfItem,
  filingsPaged,
  historyOf,
  isOwedKind,
  isSettled,
  isWithdrawn,
  owes,
  pressureOf,
  type Seen,
  sawOf,
  seenAs,
  seenOf,
  shownOf,
  standsOf,
  statedJudged,
} from "./filing.ts";
import { caseOf } from "./record.ts";
import { actRefused, isSession, ownerRefused, owns, type Run, State } from "./state.ts";
import { CLAIM } from "./tables.ts";
import { accept, refuse } from "./values.ts";

type States = C.FilingStated;
type FileRefused = C.StatedRefused | C.FiledAlready | "not_a_session" | "capability_missing";

// ---- filing ----

/** Judges and files, in the open transaction. */
function fileHere(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  states: States,
  { document, item }: { readonly document: Id<string> | null; readonly item: InboxId | null },
): Outcome<C.Filed, FileRefused, OffendingItems> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const on = { document, own: null };
  const judged = statedJudged(state, ctx, states, on);
  if (!judged.ok) return judged;
  const came = item === null ? cameWith(state, ctx, { document, states: judged.value.states }) : null;
  const already = filedAlready(state, ctx, judged.value.states, on, { item, came });
  if (already !== null) return refuse("filed_already", { items: [already] });
  const found = item === null ? foundBy(state, document) : "sent";
  const given = { ...judged.value, document, item, came, suggestion: null, found };
  return accept(filedAs(state, fileIn(state, tx, ctx, given)));
}
/** `watch` where the arrival itself proves it: it was fetched with no member behind it. */
function foundBy(state: State, document: Id<string> | null): C.FoundBy {
  const first = document === null ? undefined : arrivalsOf(state.given.capturing, document)[0];
  return first?.came === "fetched" && first.by === null ? "watch" : "member";
}

export const fileToDocketRun: Run<typeof C.fileToDocket> = async (state, ctx, { states, rests }) =>
  rests !== null && "item" in rests
    ? fileSent(state, ctx, states as States, rests)
    : state.transact(ctx, (tx) =>
        fileHere(state, tx, ctx, states as States, {
          document: (rests?.document ?? null) as Id<string> | null,
          item: null,
        }),
      );

export const fileFor: typeof C.fileFor = (docket, tx, ctx, states, document) => {
  if (!isStated(states)) throw new TypeError("docket: a package states a filing in another shape");
  const state = State.of(docket);
  return fileHere(state, state.join(tx), ctx, states, { document, item: null });
};

const NOT_MADE: Partial<
  Record<FileItemCode, "not_a_session" | "capability_missing" | C.SubmissionUnknown | C.SubmissionStanding>
> = {
  not_a_session: "not_a_session",
  capability_missing: "capability_missing",
  item_unknown: "submission_unknown",
  item_standing: "submission_standing",
  file_not_waiting: "submission_standing",
};

/** Files what somebody sent: its document is made first, in the inbox's own commit; then it is filed here; and then the
 *  inbox is told. Stopped between any two, the same call goes on from there, since the inbox answers the document it
 *  made, and a filing names its item. */
// canon:5mwm51 — Recovery from interruption, and overlapping runs
async function fileSent(
  state: State,
  ctx: CallContext,
  states: States,
  { item, stated }: Extract<C.FilingRests, { item: string }>,
): ReturnType<typeof fileToDocketRun> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const sent = await submissionOf(state, ctx, item);
  if (sent === null) return refuse("submission_unknown");
  if (state.inbox === null) throw new TypeError("docket: its kinds of inbox item are not bound");
  const claims = sent.as !== "other";
  const hold = claims ? state.inbox.response : state.inbox.submission;
  /** What became of the item here: the filing it is, or the document that one taken back has left it. */
  const judged = () => {
    const [last] = filingsOfItem(state, sent.item);
    if (last !== undefined && last.ended?.did !== "taken_back")
      return seenOf(state, ctx, [last]).length === 0
        ? refuse("submission_unknown")
        : accept({ filed: last.filing, document: null });
    const isSetAside = state.rows(sql`SELECT 1 FROM ${CLAIM} WHERE item = ${sent.item}`).length > 0;
    if (isSetAside || (last === undefined && !sent.waits)) return refuse("submission_standing");
    if (states.case !== sent.case || states.edition !== sent.edition) return refuse("submission_other");
    const isTheirs = states.kind === "response" && states.from.who !== "other";
    const project = caseOf(state, sent.case)?.project;
    if (claims && !isTheirs && (project === undefined || !owns(state, ctx.caller, project)))
      return refuse("owner_decides");
    return accept({ filed: null, document: last?.filedOn ?? null });
  };

  const first = judged();
  if (!first.ok) return first;
  let { document } = first.value as { document: Id<string> | null };
  if (first.value.filed === null && document === null) {
    // What can be judged is, before a document is made that nothing would rest on.
    const sound = statedJudged(state, ctx, states, { document: null, own: null, isComing: true });
    if (!sound.ok) return sound;
    const purpose = { question: null, project: null };
    const made = await fileItem(hold, ctx, sent.item, { ...stated, purpose, limitedTo: null });
    if (!made.ok) {
      const code = NOT_MADE[made.code];
      if (code === undefined) throw new TypeError(`docket: what was sent can't be made a document (${made.code})`);
      return refuse(code);
    }
    document = made.value.document;
  }
  const done = state.transact(ctx, (tx) => {
    const now = judged();
    if (!now.ok) return now;
    return now.value.filed === null
      ? fileHere(state, tx, ctx, states, { document, item: sent.item })
      : accept(filedAs(state, now.value.filed));
  });
  // The same thing sent twice: nobody could discard the second any more. One that claims standing waits for an owner.
  if (done.ok || (done.code === "filed_already" && !claims)) itemRecorded(hold, ctx, sent.item);
  return done;
}

// ---- reading ----

export const filingsRun: Run<typeof C.filings> = async (state, ctx, asked) => {
  if (asked.case !== null && caseOf(state, asked.case) === null) return refuse("case_unknown");
  const page = filingsPaged(state, ctx, asked);
  if (!page.ok) return page;
  const copies = await copiesOf(state, ctx, page.value.items);
  return accept({ ...page.value, items: page.value.items.map((one) => shownOf(state, ctx, one, copies)) });
};

export const readFilingRun: Run<typeof C.readFiling> = async (state, ctx, { filing }) => {
  const one = filingSeen(state, ctx, filing);
  if (one === null) return refuse("filing_unknown");
  const copies = await copiesOf(state, ctx, [one]);
  return accept({ ...shownOf(state, ctx, one, copies), history: historyOf(state, ctx, one) });
};

// ---- acts on a filing ----

/** Why an act can't be made on a filing as it stands now. */
const movedOrSettled = (state: State, one: Seen, seen: string): C.FilingMoved | C.FilingSettled | null => {
  if (seenAs(one) !== seen) return "filing_moved";
  return isSettled(standsOf(state, one)) ? "filing_settled" : null;
};

/** Whether a document may take the place of a filing's: a redacted copy of it, or of the one it was filed on, which a
 *  first copy that covered too little was made from. Whether its kind admits one is `statedJudged`'s to say. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
function copyRefused(
  state: State,
  ctx: CallContext,
  one: Seen,
  copy: string,
): C.CopyNotFitting | "document_unknown" | null {
  if (one.document === null) return "copy_not_fitting";
  const held = heldDocuments(state.given.capturing, ctx, [copy as Id<string>])[0] ?? null;
  if (held === null) return "document_unknown";
  // How the copy came still tells its original once that is no longer held.
  const from =
    held.redactedFrom ??
    arrivalsOf(state.given.capturing, held.document).find(({ came }) => came === "redacted")?.from ??
    null;
  const isIts = from !== null && (from === one.document || (from === one.filedOn && sawOf(state, ctx, from)));
  return isIts ? null : "copy_not_fitting";
}

/** The statement with the filing in place of which its own stands, where the caller was not told that it names one. */
function linkKept(state: State, ctx: CallContext, states: States, { states: before }: Seen): States {
  if (states.kind !== "response" || states.inPlaceOf !== null || before?.kind !== "response") return states;
  const { inPlaceOf } = before;
  return inPlaceOf === null || filingSeen(state, ctx, inPlaceOf) !== null ? states : { ...states, inPlaceOf };
}
/** The statement with the mark of a machine's draft that its words began as, whatever the member said of them. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
function markKept(states: States, before: States | null): States {
  type Drafted = { readonly words: string; readonly drafted: DraftMark | null };
  const mark = (now: Drafted, { words, drafted }: Drafted): DraftMark | null => {
    // Another draft has taken its place.
    if (drafted === null || (now.drafted !== null && now.drafted.draft !== drafted.draft)) return now.drafted;
    return { draft: drafted.draft, edited: drafted.edited || now.drafted?.edited === true || now.words !== words };
  };
  if (states.kind === "reaction" && before?.kind === "reaction") {
    if (states.summary === null || before.summary === null) return states;
    return { ...states, summary: { ...states.summary, drafted: mark(states.summary, before.summary) } };
  }
  if ("says" in states && before !== null && "says" in before) {
    const { says: words, drafted } = states;
    return { ...states, drafted: mark({ words, drafted }, { words: before.says, drafted: before.drafted }) };
  }
  return states;
}

export const restateFilingRun: Run<typeof C.restateFiling> = async (state, ctx, asked) =>
  state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const one = filingSeen(state, ctx, asked.filing);
    if (one === null) return refuse("filing_unknown");
    const stands = movedOrSettled(state, one, asked.seen);
    if (stands !== null) return refuse(stands);
    const states = asked.states as States;
    if (states.case !== one.case || states.kind !== one.kind) return refuse("kind_fixed");
    const unfit = asked.copy === null ? null : copyRefused(state, ctx, one, asked.copy);
    if (unfit !== null) return refuse(unfit);
    if (one.item !== null && states.edition !== one.kept.edition) return refuse("submission_other");
    const staysOwed = isOwedKind(states.kind, "from" in states ? states.from.who : null);
    if (owes(state, one) && !staysOwed && !owns(state, ctx.caller, one.project)) return refuse("owner_decides");
    const on = { document: asked.copy === null ? one.document : (asked.copy as Id<string>), own: one };
    const judged = statedJudged(state, ctx, linkKept(state, ctx, states, one), on);
    if (!judged.ok) return judged;
    const kept = markKept(judged.value.states, one.states);
    const reason = state.words(asked.why, "reason");
    if (reason === null) return refuse("text_malformed");
    const already = filedAlready(state, ctx, judged.value.states, on, one);
    if (already !== null) return refuse("filed_already", { items: [already] });
    const { document } = on;
    actOn(state, tx, one, callerOf(ctx), { did: "restated", states: kept, document, reason });
    return accept(filedAs(state, one.filing));
  });

export const takeBackFilingRun: Run<typeof C.takeBackFiling> = async (state, ctx, asked) =>
  state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const one = filingSeen(state, ctx, asked.filing);
    if (one === null) return refuse("filing_unknown");
    if (!owns(state, ctx.caller, one.project)) {
      if (one.by !== ctx.caller) return refuse("not_the_filer");
      if (owes(state, one)) return refuse("owner_decides");
    }
    const stands = movedOrSettled(state, one, asked.seen);
    if (stands !== null) return refuse(stands);
    const reason = state.words(asked.reason, "reason");
    if (reason === null) return refuse("text_malformed");
    actOn(state, tx, one, callerOf(ctx), { did: "taken_back", reason });
    return accept(filedAs(state, one.filing));
  });

/** Whether a filing may be declined for that. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
function mayDecline(state: State, ctx: CallContext, one: Seen, because: C.DeclinedFor): boolean {
  const { kind, kept, states } = one;
  if (because === "withdrawn") return isWithdrawn(state, ctx, one);
  if (kind === "court_order") return false;
  if (states === null || because === "expunged") return states === null && because === "expunged";
  if (because === "redacted") return "from" in states;
  return because === "nothing_to_disclose" ? kind === "disclosure" : !isOwedKind(kind, kept.who);
}

export const declineFilingRun: Run<typeof C.declineFiling> = async (state, ctx, asked) =>
  state.transact(ctx, (tx) => {
    if (!isSession(ctx)) return refuse("not_a_session");
    const one = filingSeen(state, ctx, asked.filing);
    if (one === null) return refuse("filing_unknown");
    const refused = ownerRefused(state, ctx, one.project);
    if (refused !== null) return refuse(refused);
    const stands = movedOrSettled(state, one, asked.seen);
    if (stands !== null) return refuse(stands);
    if (standsOf(state, one).is === "record_only") return refuse("filing_settled");
    if (!mayDecline(state, ctx, one, asked.because))
      return refuse(isOwedKind(one.kind, one.kept.who) ? "must_be_listed" : "arguments_malformed");
    const reason = state.words(asked.reason, "reason");
    if (reason === null) return refuse("text_malformed");
    actOn(state, tx, one, callerOf(ctx), { did: "declined", because: asked.because, reason });
    return accept(filedAs(state, one.filing));
  });

// canon:2ch1t7 — Pressure is evidence
export const markPressureRun: Run<typeof C.markPressure> = async (state, ctx, asked) =>
  state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const one = filingSeen(state, ctx, asked.filing);
    if (one === null) return refuse("filing_unknown");
    const note = state.words(asked.note, "note");
    if (note === null) return refuse("text_malformed");
    const { filing } = one;
    // With no mark on it there is none to take off.
    if (asked.pressure === null && pressureOf(state, ctx, one) === null) return accept({ filing, pressure: null });
    const kind = asked.pressure;
    const did = kind === null ? ({ did: "unmarked_pressure" } as const) : ({ did: "marked_pressure", kind } as const);
    actOn(state, tx, one, callerOf(ctx), { ...did, note });
    const now = filingSeen(state, ctx, filing);
    return accept({ filing, pressure: now === null ? null : pressureOf(state, ctx, now) });
  });
