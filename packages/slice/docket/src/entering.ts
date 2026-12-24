// Filing to the team's record: what a member files from a document of the record, and what somebody sent.
import { arrivalsOf } from "@civicsmith/intake-capture";
import { type FileItemCode, fileItem, type InboxId, itemRecorded } from "@civicsmith/intake-sources";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { arrivalChosen, arrivalsHere, type Came } from "./arrival.ts";
import { isRestsHeld, isStated } from "./declare.ts";
import { submissionOf } from "./door.ts";
import {
  arrivalsTaken,
  filedAlready,
  filedAs,
  fileIn,
  filingsOfItem,
  isUnfitCopy,
  type Keyless,
  keylessOf,
  NOT_KEYLESS,
  seenOf,
  statedJudged,
} from "./filing.ts";
import { caseOf } from "./record.ts";
import { actRefused, isSession, owns, type Run, State } from "./state.ts";
import { CLAIM } from "./tables.ts";
import { accept, refuse } from "./values.ts";

type States = C.FilingStated;
type FileRefused =
  C.StatedRefused | C.ArrivalUnclear | "arrival_unknown" | C.FiledAlready | "not_a_session" | "capability_missing";

export const arrivalsToNameRun: Run<typeof C.arrivalsToName> = async (state, ctx, { document }) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const here = arrivalsHere(state, ctx, document as Id<string>);
  if (!here.ok) return here;
  const arrivals = here.value.arrivals.map(({ of, at, reached, throughInbox, own, gave }) => ({
    of,
    at,
    reached,
    throughInbox,
    own,
    gave,
  }));
  return accept({ arrivals, whole: here.value.whole });
};

// ---- filing ----

/** The arrival a filing made from a document of the record came by: a response's alone is kept. */
function arrivalFor(
  state: State,
  ctx: CallContext,
  states: States,
  document: Id<string> | null,
  named: C.CameNamed | null,
): ReturnType<typeof arrivalChosen> {
  if (states.kind !== "response" || document === null) return accept(null);
  const taken = arrivalsTaken(state, states, document);
  return arrivalChosen(state, ctx, { document, received: states.received, named, taken });
}
/** The arrival what is to be filed came by, once nothing else stands in the way of filing it on that document: `by` is
 *  the arrival itself, for what an item brought, or the one a member names. */
export function arrivedJudged(
  state: State,
  ctx: CallContext,
  states: States,
  { document, keyless }: { readonly document: Id<string> | null; readonly keyless: Keyless },
  by: { readonly came: Came | null } | { readonly named: C.CameNamed | null },
): Outcome<Came | null, FileRefused, OffendingItems> {
  const already = (came: Came | null | "not_asked") => filedAlready(state, ctx, states, { document, own: null }, came);
  // Nobody is asked by which arrival something came that would be refused by whichever.
  const standing = already("not_asked");
  if (standing !== null) return refuse("filed_already", { items: [standing] });
  const arrived = "came" in by ? accept(by.came) : arrivalFor(state, ctx, states, document, by.named);
  if (!arrived.ok) return arrived;
  if (isUnfitCopy(state, ctx, states.kind, { document, own: null, keyless }, arrived.value))
    return refuse("copy_not_fitting");
  const same = already(arrived.value);
  return same === null ? accept(arrived.value) : refuse("filed_already", { items: [same] });
}

/** What a filing is made on: a document of the record, with the arrival a member names, or what an item became. */
type FiledOn = { readonly keyless: Keyless } & (
  | { readonly document: Id<string> | null; readonly item: null; readonly named: C.CameNamed | null }
  | { readonly document: Id<string>; readonly item: InboxId; readonly came: Came | null }
);
/** Judges and files, in the open transaction. */
function fileHere(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  states: States,
  on: FiledOn,
): Outcome<C.Filed, FileRefused, OffendingItems> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const { document, item, keyless } = on;
  const judged = statedJudged(state, ctx, states, { document, own: null, keyless });
  if (!judged.ok) return judged;
  const arrived = arrivedJudged(state, ctx, judged.value.states, on, on);
  if (!arrived.ok) return arrived;
  const found = item === null ? foundBy(state, document) : "sent";
  const given = { ...judged.value, document, item, came: arrived.value, suggestion: null, found };
  return accept(filedAs(state, ctx, fileIn(state, tx, ctx, given)));
}
/** `watch` where the first arrival itself proves it, or that of the page, the archive or the original it was made from: it
 *  was fetched with no member behind it. */
function foundBy(state: State, document: Id<string> | null): C.FoundBy {
  const firstOf = (of: Id<string>): ReturnType<typeof arrivalsOf>[number] | undefined => {
    const [one] = arrivalsOf(state.given.capturing, of);
    return one === undefined || one.from === null ? one : firstOf(one.from);
  };
  const first = document === null ? undefined : firstOf(document);
  return first?.came === "fetched" && first.by === null ? "watch" : "member";
}

const heldOf = (rests: C.RestsHeld, keyless: Keyless): FiledOn => ({
  keyless,
  document: (rests?.document ?? null) as Id<string> | null,
  item: null,
  named: rests?.came ?? null,
});
export const fileToDocketRun: Run<typeof C.fileToDocket> = async (state, ctx, { states, rests }) => {
  if (rests !== null && "item" in rests) return fileSent(state, ctx, states as States, rests);
  const keyless = await keylessOf(state, ctx, states.kind, (rests?.document ?? null) as Id<string> | null);
  return state.transact(ctx, (tx) => fileHere(state, tx, ctx, states as States, heldOf(rests, keyless)));
};

export const fileFor: typeof C.fileFor = (docket, tx, ctx, states, rests) => {
  if (!isStated(states) || !isRestsHeld(rests))
    throw new TypeError("docket: a package states a filing in another shape");
  const state = State.of(docket);
  return fileHere(state, state.join(tx), ctx, states, heldOf(rests, NOT_KEYLESS));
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
  /** What became of the item here: the filing it is; or what one taken back has left it, its document and the arrival. */
  const judged = () => {
    const [last] = filingsOfItem(state, sent.item);
    if (last !== undefined && last.ended?.did !== "taken_back")
      return seenOf(state, ctx, [last]).length === 0
        ? refuse("submission_unknown")
        : accept({ filed: last.filing, left: null });
    const isSetAside = state.rows(sql`SELECT 1 FROM ${CLAIM} WHERE item = ${sent.item}`).length > 0;
    if (isSetAside) return refuse("submission_standing");
    if (states.case !== sent.case || states.edition !== sent.edition) return refuse("submission_other");
    const isTheirs = states.kind === "response" && states.from.who !== "other";
    const project = caseOf(state, sent.case)?.project;
    if (claims && !isTheirs && (project === undefined || !owns(state, ctx.caller, project)))
      return refuse("owner_decides");
    const document = last?.filedOn ?? null;
    return accept({ filed: null, left: document === null ? null : { document, came: last?.came ?? null } });
  };

  const first = judged();
  if (!first.ok) return first;
  let made: { readonly document: Id<string>; readonly came: Came | null } | null = first.value.left;
  if (first.value.filed === null && made === null) {
    // What can be judged is, before a document is made that nothing would rest on.
    const sound = statedJudged(state, ctx, states, { document: null, own: null, keyless: NOT_KEYLESS, isComing: true });
    if (!sound.ok) return sound;
    const purpose = { question: null, project: null };
    const became = await fileItem(hold, ctx, sent.item, { ...stated, purpose, limitedTo: null });
    if (!became.ok) {
      const code = NOT_MADE[became.code];
      if (code === undefined) throw new TypeError(`docket: what was sent can't be made a document (${became.code})`);
      return refuse(code);
    }
    const { document, arrival } = became.value;
    made = { document, came: { arrival, broughtAt: null } };
  }
  const done = state.transact(ctx, (tx) => {
    const now = judged();
    if (!now.ok) return now;
    if (now.value.filed !== null) return accept(filedAs(state, ctx, now.value.filed));
    // Another call may have filed it meanwhile, and that filing been taken back.
    const on = now.value.left ?? made;
    if (on === null) throw new TypeError(`docket: ${sent.item} has no document to be filed on`);
    return fileHere(state, tx, ctx, states, { ...on, item: sent.item, keyless: NOT_KEYLESS });
  });
  // The same thing sent twice: its document is made, so nobody could discard the second any more. It is filed all the same
  // once it is stated otherwise. One that claims standing waits for an owner.
  if (done.ok || (done.code === "filed_already" && !claims)) itemRecorded(hold, ctx, sent.item);
  return done;
}
