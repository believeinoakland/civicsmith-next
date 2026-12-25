// What somebody outside sends about a case: what they are told before, what they send, which waits in the inbox and is in
// no row here, and an owner's act that sets a false claim of standing aside.
import {
  type BoundTold,
  bindInboxKind,
  boundOfKind,
  type Counted,
  type Handed,
  type InboxHold,
  type InboxItem,
  inboxItem,
  itemRecorded,
  receiveItem,
} from "@civicsmith/intake-inbox";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type StandingCheck } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { caseOf, editionOf, subjectsIn } from "./cases.ts";
import { SUBMISSION_BOUNDS, SUBMISSION_BYTES_MAX } from "./limits.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import type { RunOf } from "./runs.ts";
import { type DocketState, isSession, owns, runIn } from "./state.ts";
import { CLAIM_ASIDE, CLAIM_REASON, FILING, SESSION } from "./tables.ts";
import { isObject, keyOf, utf8 } from "./values.ts";

/** The names of the two kinds of inbox item. */
export const CLAIMED = "docket_response";
export const UNCLAIMED = "docket_submission";

/** What an item is about: the case and the edition it responds to, and who its sender says they are. */
export type Sent = { readonly case: Id<"CASE">; readonly edition: number; readonly as: C.SenderClaims };
const aboutText = ({ case: of, edition, as }: Sent): string => keyOf({ case: of, edition, as });
export function aboutRead(about: string | null): Sent | null {
  try {
    const read: unknown = about === null ? null : JSON.parse(about);
    return isObject(read) && typeof read.case === "string" ? (read as Sent) : null;
  } catch {
    return null;
  }
}

/** Binds the two kinds of inbox item. Every member sees both, and so does the part of a team's copy that is made for one
 *  who is away; a member may discard only what claims no standing. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export function bindInbox(
  state: DocketState,
): Judged<{ readonly claimed: InboxHold; readonly unclaimed: InboxHold }, string> {
  const spec = {
    bounds: SUBMISSION_BOUNDS,
    bytesMax: SUBMISSION_BYTES_MAX,
    seen: (ctx: CallContext) => isSession(ctx) || (ctx.class === "interface" && ctx.away),
  };
  const claimed = bindInboxKind(state.given.inbox, { ...spec, name: CLAIMED, discardable: false });
  if (!claimed.ok) return claimed;
  const unclaimed = bindInboxKind(state.given.inbox, { ...spec, name: UNCLAIMED, discardable: true });
  return unclaimed.ok ? accept({ claimed: claimed.value, unclaimed: unclaimed.value }) : unclaimed;
}
const holdOf = (state: DocketState, as: C.SenderClaims): InboxHold =>
  as === "other" ? state.inbox.unclaimed : state.inbox.claimed;

/** What a sender is counted by: where they send from, or who they are for a member; and the case. */
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
const countedBy = (ctx: CallContext, of: string): Counted => ({ sender: ctx.source ?? ctx.caller, whole: of });

const TOLD: readonly C.SenderTold[] = Object.freeze([
  "listed_whole",
  "subject_is_listed",
  "team_decides",
  "only_you_redact",
  "private_person",
  "home_details",
  "contact_stays",
  "not_evidence",
]);

// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
export const doorRun: RunOf<typeof C.docketDoor> = async (state, ctx, args) => {
  const one = caseOf(state, args.case);
  if (one === null) return refuse("case_unknown");
  const boundFor = (as: C.SenderClaims): BoundTold => boundOfKind(holdOf(state, as), ctx, countedBy(ctx, one.id));
  return accept({
    editions: Array.from({ length: one.newest }, (_, i) => i + 1),
    subjects: subjectsIn(state, one.id, one.newest),
    told: TOLD,
    bytesMax: SUBMISSION_BYTES_MAX,
    bounds: { claimed: boundFor("subject"), unclaimed: boundFor("other") },
  });
};

/** What is handed over, as a file: words are kept as a plain text file, `null` for ones of nothing. */
function fileOf(handed: Handed): Extract<Handed, { readonly file: Uint8Array }> | null {
  if ("file" in handed) return handed;
  return handed.text.trim() === ""
    ? null
    : { file: utf8(handed.text), name: null, mediaType: "text/plain;charset=utf-8" };
}

// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
// canon:y34vs4 — Only an authenticated member's act writes record state
export const sendRun: RunOf<typeof C.sendToDocket> = async (state, ctx, args) => {
  const one = caseOf(state, args.case);
  if (one === null) return refuse("case_unknown");
  if (editionOf(state, one.id, args.edition) === null) return refuse("edition_unknown");
  const name = state.words(args.name, "name");
  if (name === null) return refuse("text_malformed");
  const file = fileOf(args.handed);
  if (file === null) return refuse("knock_empty");
  const about = aboutText({ case: one.id, edition: args.edition, as: args.as });
  const sent = { words: name, contact: args.contact, file };
  return receiveItem(holdOf(state, args.as), ctx, about, sent, countedBy(ctx, one.id));
};

export type SentItem = { readonly sent: Sent; readonly hold: InboxHold; readonly inboxItem: InboxItem };
/** An item of the docket's kinds that the member calling sees, `null` for any other. */
export async function sentItem(state: DocketState, ctx: CallContext, item: string): Promise<SentItem | null> {
  const read = await call(state.given.ops, ctx, inboxItem, { item });
  if (!read.ok) return null;
  const found = read.value as InboxItem;
  const kind: string = found.kind;
  const sent = kind === CLAIMED || kind === UNCLAIMED ? aboutRead(found.about) : null;
  return sent === null ? null : { sent, hold: holdOf(state, sent.as), inboxItem: found };
}

/** Whether an item was filed, set aside or expunged. */
const isHandled = (state: DocketState, { item, status }: InboxItem): boolean =>
  status === "expunged" ||
  state.row(
    sql`SELECT 1 AS held FROM ${CLAIM_ASIDE} WHERE item = ${item} UNION SELECT 1 FROM ${FILING} WHERE item = ${item}`,
  ) !== null;
/** An item an owner may set aside, whose sender claims standing. */
async function claimSeen(
  state: DocketState,
  ctx: CallContext,
  item: string,
): Promise<
  Judged<SentItem, "not_a_session" | "not_an_owner" | C.SubmissionUnknown | C.NoClaimMade | C.SubmissionStanding>
> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const found = await sentItem(state, ctx, item);
  if (found === null) return refuse("submission_unknown");
  const one = caseOf(state, found.sent.case);
  if (one === null || !owns(state, ctx.caller, one.project)) return refuse("not_an_owner");
  if (found.sent.as === "other") return refuse("no_claim_made");
  return isHandled(state, found.inboxItem) ? refuse("submission_standing") : accept(found);
}
// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
export const claimAsideStanding =
  (state: DocketState): StandingCheck<string> =>
  async (ctx, item) => {
    const claimed = await claimSeen(state, ctx, item);
    return claimed.ok ? [] : [{ code: claimed.code }];
  };

// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
export const claimAsideRun: RunOf<typeof C.setClaimAside> = async (state, ctx, { item, because, reason }) => {
  const claimed = await claimSeen(state, ctx, item);
  if (!claimed.ok) return claimed;
  const { hold, inboxItem: held } = claimed.value;
  const words = state.words(reason, "reason");
  const done = state.transact(ctx.caller, (tx): Judged<string, C.SubmissionStanding | C.TextMalformed> => {
    if (isHandled(state, held)) return refuse("submission_standing");
    if (words === null) return refuse("text_malformed");
    const at = state.instant();
    runIn(
      tx,
      sql`INSERT INTO ${CLAIM_ASIDE} (item, because, by_actor, at) VALUES (${held.item}, ${because}, ${ctx.caller}, ${at})`,
    );
    runIn(tx, sql`INSERT INTO ${CLAIM_REASON} (item, reason) VALUES (${held.item}, ${words})`);
    if (ctx.session !== null)
      runIn(tx, sql`INSERT INTO ${SESSION} (thing, session) VALUES (${held.item}, ${ctx.session})`);
    return accept(at);
  });
  if (!done.ok) return done;
  itemRecorded(hold, ctx, held.item);
  return accept({ item: held.item, at: done.value as never });
};
