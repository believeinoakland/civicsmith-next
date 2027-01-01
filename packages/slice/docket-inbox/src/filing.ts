// What a member does with something sent: files it, or, as an owner, sets its claim aside; and what was set aside.
import { type FileItemCode, fileItem, type InboxId, itemRecorded } from "@civicsmith/intake-inbox";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import {
  DOCKET_TEXT_MAX,
  type Filed,
  type FilingStated,
  fileFor,
  filingOfItem,
  foreseeFiling,
  judgeOutline,
} from "@civicsmith/slice-docket";
import type * as C from "../contract.ts";
import type { ArgsOf, Result } from "./declare.ts";
import { isAside, isFiled, itemId, mayMove, type Sent, sentItem, waitingOn, withMessages } from "./sent.ts";
import {
  actRefused,
  add,
  caseOf,
  isSession,
  keepSession,
  limitOf,
  orderOf,
  owns,
  positionAt,
  projectOf,
  type State,
} from "./state.ts";
import { CLAIM, CLAIM_REASON } from "./tables.ts";
import { accept, refuse, textRefused, wrongField } from "./values.ts";

/** Has the inbox mark an item handled, after the act that handled it is committed. The inbox answers that it doesn't
 *  know one of its other kind, one not held here, and one whose document the caller sees no longer: the act stands, and
 *  whoever sees the item and asks again has it marked. */
// canon:rmtktn — The consequences of a change are written before the record of the change
const recorded = (state: State, ctx: CallContext, item: InboxId): void => {
  for (const hold of Object.values(state.sent)) itemRecorded(hold, ctx, item);
};

// ---- filing ----

type Answered = Outcome<Filed, C.SubmissionStanding, OffendingItems>;
/** What a call that names a filed item is answered: its filing as it stands, or, of one taken back or that the call may
 *  not see, that the item stands; `null` for an item not filed. The item is marked too, since a call stopped after the
 *  filing left it waiting. */
const alreadyFiled = (state: State, ctx: CallContext, item: InboxId): Answered | null => {
  const found = filingOfItem(state.given.docket, ctx, item);
  if (!found.ok) return refuse("submission_standing", { items: [item] });
  if (found.value === null) return null;
  recorded(state, ctx, item);
  return asFiled(item, found.value);
};
const asFiled = (item: InboxId, { filing, stands }: Filed): Answered =>
  stands.is === "taken_back" ? refuse("submission_standing", { items: [item, filing] }) : accept({ filing, stands });

/** Whether what is stated takes the claim of whoever sent it: that it is a response of the subject's or a holder's. */
const takesClaim = (states: FilingStated): boolean => states.kind === "response" && states.from.who !== "other";
/** Whether the call may file it so, by who sent it and who asks; asked again as it is filed. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
const mayFile = (
  state: State,
  ctx: CallContext,
  { item, about, claimed }: Sent,
  states: FilingStated,
): Outcome<true, C.SubmissionStanding | "owner_decides", OffendingItems> => {
  if (isAside(state, item)) return refuse("submission_standing", { items: [item] });
  if (claimed && !takesClaim(states) && !owns(state, ctx, projectOf(state, about.case)))
    return refuse("owner_decides", { items: [item] });
  return accept(true);
};

/** The inbox's word for an item it doesn't know or that doesn't stand, in this package's. */
type ItemCode = Extract<FileItemCode, "item_unknown" | "item_standing" | "file_not_waiting">;
const ITEM_CODES: Readonly<Record<ItemCode, C.SubmissionUnknown | C.SubmissionStanding>> = {
  item_unknown: "submission_unknown",
  item_standing: "submission_standing",
  file_not_waiting: "submission_standing",
};
const isItemCode = (code: string): code is ItemCode => Object.hasOwn(ITEM_CODES, code);

export async function fileRun(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.fileSubmission>,
): Promise<Result<typeof C.fileSubmission>> {
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const item = itemId(args.item);
  if (item === null) return refuse("submission_unknown");
  const before = alreadyFiled(state, ctx, item);
  if (before !== null) return before;
  const filed = await fileNow(state, ctx, item, args);
  // Another call may have filed it while this one waited, which may be all that this one was refused for.
  return filed.ok ? filed : (alreadyFiled(state, ctx, item) ?? filed);
}

// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
async function fileNow(
  state: State,
  ctx: CallContext,
  item: InboxId,
  args: ArgsOf<typeof C.fileSubmission>,
): Promise<Result<typeof C.fileSubmission>> {
  const { docket } = state.given;
  // Every id among them was checked for its form alone; the docket judges whether it names anything.
  const states = args.states as FilingStated;
  const sent = await sentItem(state, ctx, item);
  if (sent === null) return refuse("submission_unknown", { items: [item] });
  // An owner's call stopped after its commit left the item waiting.
  if (sent.stands === "set_aside" && sent.waiting) recorded(state, ctx, item);
  if (sent.fileStayed || !mayMove(sent.stands, "file_submission"))
    return refuse("submission_standing", { items: [item] });
  for (const field of ["case", "edition"] as const)
    if (states[field] !== sent.about[field])
      return refuse("submission_other", { items: [item], facts: [wrongField(field)] });
  const may = mayFile(state, ctx, sent, states);
  if (!may.ok) return may;
  const outline = judgeOutline(docket, ctx, { document: null, states });
  if (!outline.ok) return outline;

  // The first commit: its file is a document.
  const hold = state.sent[sent.claimed ? "docket_response" : "docket_submission"];
  const purpose = { question: null, project: null };
  const made = await fileItem(hold, ctx, item, {
    ...(args.stated as Pick<Parameters<typeof fileItem>[3], "evidence" | "letter" | "weighing">),
    purpose,
    limitedTo: null,
  });
  if (!made.ok) {
    const { code } = made;
    return isItemCode(code) ? { ...made, code: ITEM_CODES[code] } : { ...made, code };
  }

  // The second: the filing. Everything that may have changed while this waited is judged again in it.
  const { document, arrival } = made.value;
  const foreseen = await foreseeFiling(docket, ctx, {
    states,
    rests: { document, came: null },
    found: { by: "sent", item, arrival },
  });
  const filed = !foreseen.ok
    ? foreseen
    : state.transact(ctx, (tx) => {
        const still = mayFile(state, ctx, sent, states);
        return still.ok ? fileFor(docket, tx, ctx, foreseen.value) : still;
      });
  if (!filed.ok) {
    // One that claims no standing is over by that; one that does waits for an owner to say so.
    if (filed.code === "filed_already" && !sent.claimed) recorded(state, ctx, item);
    return filed;
  }

  // The third: the item is handled.
  // canon:18rb1g — The marker that says a piece of work is complete is written last
  recorded(state, ctx, item);
  return asFiled(item, filed.value);
}

// ---- claims set aside ----

/** When the caller set the claim aside for that and in those words; `null` where nobody did, or it was said otherwise. */
const asideAs = (
  state: State,
  ctx: CallContext,
  item: InboxId,
  { because, reason }: ArgsOf<typeof C.setClaimAside>,
): Instant | null => {
  const [row] = state.rows(
    sql`SELECT a.at FROM ${CLAIM} a JOIN ${CLAIM_REASON} r ON r.item = a.item WHERE a.item = ${item} AND a.because = ${because} AND a.by_actor = ${ctx.caller} AND r.reason = ${reason}`,
  );
  return row === undefined ? null : (String(row.at) as Instant);
};

// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export async function setAsideRun(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.setClaimAside>,
): Promise<Result<typeof C.setClaimAside>> {
  const { because, reason } = args;
  if (!isSession(ctx)) return refuse("not_a_session");
  const item = itemId(args.item);
  const sent = item === null ? null : await sentItem(state, ctx, item);
  if (sent === null || item === null) return refuse("submission_unknown", item === null ? {} : { items: [item] });
  // From here to the commit nothing is waited for, so what is judged is what is written on.
  const project = projectOf(state, sent.about.case);
  if (project === null || !owns(state, ctx, project)) return refuse("not_an_owner", { items: [item] });
  if (!sent.claimed) return refuse("no_claim_made", { items: [item] });
  const before = asideAs(state, ctx, item, args);
  const isOver = isAside(state, item) || isFiled(state, ctx, item);
  // A call stopped after its commit left the item waiting. Whoever comes to it next has it marked, and only the same
  // owner saying the same again is answered as they were: what anyone else says would be kept nowhere.
  if (isOver && sent.waiting) recorded(state, ctx, item);
  if (before !== null && sent.waiting) return accept({ item, at: before });
  if (isOver || !mayMove(sent.stands, "set_claim_aside")) return refuse("submission_standing", { items: [item] });
  if (because === "file_stayed" && !sent.fileStayed) return refuse("file_there", { items: [item] });
  const malformed = textRefused("reason", reason, DOCKET_TEXT_MAX.reason, "prose");
  if (malformed !== null) return malformed;
  const at = state.instant();
  state.transact(ctx, (tx) => {
    add(tx, CLAIM, { item, project, case_id: sent.about.case, because, by_actor: ctx.caller, at });
    add(tx, CLAIM_REASON, { item, project, reason });
    keepSession(tx, ctx, "set_claim_aside", item);
    return accept(true);
  });
  recorded(state, ctx, item);
  return accept({ item, at });
}

/** What was sent to a case's docket and waits. */
// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
export async function sentRun(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.sentToCase>,
): Promise<Result<typeof C.sentToCase>> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const published = caseOf(state, args.case);
  if (published === null) return refuse("case_unknown");
  const page = waitingOn(state, ctx, published.case, args.after, limitOf(args.limit));
  if (page === null) return refuse("position_malformed");
  return accept({ ...page, items: await Promise.all(page.items.map((one) => withMessages(state, ctx, one))) });
}

type Aside = Extract<Result<typeof C.claimsSetAside>, { readonly ok: true }>["value"]["items"][number];
const asideShown = (row: Row): Aside =>
  ({
    item: String(row.item),
    because: String(row.because),
    reason: row.reason === null ? null : String(row.reason),
    by: String(row.by_actor),
    at: String(row.at),
  }) as unknown as Aside;

// canon:xx89t3 — Every authored act is attributed
export async function asidesRun(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.claimsSetAside>,
): Promise<Result<typeof C.claimsSetAside>> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const published = caseOf(state, args.case);
  if (published === null) return refuse("case_unknown");
  const list = `claims ${published.case}`;
  const after = orderOf(state, list, args.after);
  if (!after.ok) return after;
  const limit = limitOf(args.limit);
  const rows = state.rows(
    sql`SELECT a.*, r.reason FROM ${CLAIM} a LEFT JOIN ${CLAIM_REASON} r ON r.item = a.item WHERE a.case_id = ${published.case} AND (${after.value} IS NULL OR a.write_order < ${after.value}) ORDER BY a.write_order DESC LIMIT ${limit + 1}`,
  );
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  const next = rows.length > limit && last !== undefined ? positionAt(state, list, Number(last.write_order)) : null;
  return accept({ items: page.map(asideShown), next });
}
