// What somebody outside sends: the door they read, what they hand over, how it is read back from the inbox, and the
// claims an owner sets aside. Nothing sent is in a row here.
import {
  boundOfKind,
  type Counted,
  type InboxId,
  type InboxItem,
  inbox,
  inboxItem,
  itemRecorded,
  receiveItem,
} from "@civicsmith/intake-sources";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { filingsOfItem } from "./filing.ts";
import { SUBMISSION_BYTES_MAX } from "./limits.ts";
import { type CaseHeld, caseOf, subjectsNamed } from "./record.ts";
import { addTo, isSession, ownerRefused, type Run, type State } from "./state.ts";
import { CLAIM, CLAIM_REASON } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

// The one global of the runtime used here; the base settings know the language alone.
declare const TextEncoder: new () => { encode(text: string): Uint8Array };

const TOLD: readonly C.SenderTold[] = [
  "listed_whole",
  "subject_is_listed",
  "team_decides",
  "only_you_redact",
  "private_person",
  "home_details",
  "photo_details",
  "contact_stays",
  "not_evidence",
];

function bound(state: State): NonNullable<State["inbox"]> {
  if (state.inbox === null) throw new TypeError("docket: its kinds of inbox item are not bound");
  return state.inbox;
}
/** The sender is counted whatever case they send to, and a case apart from every other. Senders whose source is not
 *  known count as one. */
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
const countedBy = (ctx: CallContext, { case: whole }: CaseHeld): Counted => ({
  sender: ctx.source ?? "unknown",
  whole,
});

export const docketDoorRun: Run<typeof C.docketDoor> = async (state, ctx, args) => {
  const of = caseOf(state, args.case);
  if (of === null) return refuse("case_unknown");
  const { response, submission } = bound(state);
  const counted = countedBy(ctx, of);
  return accept({
    editions: of.editions.map(({ edition }) => edition),
    subjects: subjectsNamed(state, { case: of.case, edition: of.newest.edition }),
    told: TOLD,
    bytesMax: SUBMISSION_BYTES_MAX,
    bounds: { claimed: boundOfKind(response, ctx, counted), unclaimed: boundOfKind(submission, ctx, counted) },
  });
};

/** What an item says it is about. The sender's name is the item's words, which an expunging there removes. */
type About = Pick<Submission, "case" | "edition" | "as">;

// canon:9e8382 — What a non-member sends to the docket waits in the inbox until a member acts on it
export const sendToDocketRun: Run<typeof C.sendToDocket> = async (state, ctx, args) => {
  const { edition, as, handed, contact } = args;
  const of = caseOf(state, args.case);
  if (of === null) return refuse("case_unknown");
  if (!of.editions.some((one) => one.edition === edition)) return refuse("edition_unknown");
  const words = state.words(args.name, "name");
  if (words === null) return refuse("text_malformed");
  const isEmpty = "text" in handed ? !/[^\s\p{Cc}\p{Cf}]/u.test(handed.text) : handed.file.length === 0;
  if (isEmpty) return refuse("knock_empty");
  const file =
    "text" in handed ? { file: new TextEncoder().encode(handed.text), name: null, mediaType: "text/plain" } : handed;
  const about: About = { case: of.case, edition, as };
  const { response, submission } = bound(state);
  const hold = as === "other" ? submission : response;
  return receiveItem(hold, ctx, JSON.stringify(about), { words, contact, file }, countedBy(ctx, of));
};

/** Something sent to a docket, as the inbox holds it. */
export type Submission = {
  readonly item: InboxId;
  readonly case: Id<"CASE">;
  readonly edition: number;
  readonly as: C.SenderClaims;
  /** The name the sender gave, and their file's digest; `null` once expunged. */
  readonly name: string | null;
  readonly file: Sha256Hex | null;
  readonly received: Instant;
  /** What was made of it, while no act here has ended it. */
  readonly document: Id<string> | null;
  /** Nobody handled, discarded or expunged it in the inbox, and it is neither filed nor set aside here. */
  readonly waits: boolean;
};
const KINDS = ["docket_response", "docket_submission"] as const;

const isSetAside = (state: State, item: string): boolean =>
  state.rows(sql`SELECT item FROM ${CLAIM} WHERE item = ${item}`).length > 0;
/** Whether an act here ended it. The inbox may not say so yet, where the instance was stopped between the two. */
const isEnded = (state: State, item: string): boolean =>
  isSetAside(state, item) || filingsOfItem(state, item).length > 0;

function readAs(state: State, one: InboxItem): Submission | null {
  if (!(KINDS as readonly string[]).includes(one.kind) || one.about === null) return null;
  const { case: of, edition, as }: About = JSON.parse(one.about);
  return {
    item: one.item,
    case: of,
    edition,
    as,
    name: one.words,
    file: one.file?.capture ?? null,
    received: one.received,
    document: one.document,
    waits: one.status === "new" && !isEnded(state, one.item),
  };
}
/** One item of the docket's kinds that the call may see; `null` is `submission_unknown`. */
export async function submissionOf(state: State, ctx: CallContext, item: string): Promise<Submission | null> {
  const found = await call(state.given.ops, ctx, inboxItem, { item });
  return found.ok ? readAs(state, found.value) : null;
}
/** Everything sent that waits, oldest first; none for a call that is no member's session. */
export async function submissionsWaiting(state: State, ctx: CallContext): Promise<readonly Submission[]> {
  if (!isSession(ctx)) return [];
  const waiting: Submission[] = [];
  for (const kind of KINDS) {
    let after: string | null = null;
    do {
      const asked = { kind, status: "new", order: "received", descending: false, after, limit: 200 } as const;
      const page: { readonly items: readonly InboxItem[]; readonly next: string | null } = must(
        await call(state.given.ops, ctx, inbox, asked),
        "a page of the inbox",
      );
      waiting.push(...page.items.flatMap((one) => readAs(state, one) ?? []).filter(({ waits }) => waits));
      after = page.next;
    } while (after !== null);
  }
  return waiting.sort((a, b) => Date.parse(a.received) - Date.parse(b.received));
}

// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
export const setClaimAsideRun: Run<typeof C.setClaimAside> = async (state, ctx, { item, because, reason }) => {
  if (!isSession(ctx)) return refuse("not_a_session");
  const sent = await submissionOf(state, ctx, item);
  if (sent === null) return refuse("submission_unknown");
  const { response } = bound(state);
  const done = state.transact(ctx, (tx) => {
    const of = caseOf(state, sent.case);
    if (of === null) throw new TypeError(`docket: ${item} is about a case that is not published`);
    const refused = ownerRefused(state, ctx, of.project);
    if (refused !== null) return refuse(refused);
    if (sent.as === "other") return refuse("no_claim_made");
    if (!sent.waits || isEnded(state, sent.item)) return refuse("submission_standing");
    const words = state.words(reason, "reason");
    if (words === null) return refuse("text_malformed");
    const at = state.instant();
    const { document } = sent;
    addTo(tx, CLAIM, { item: sent.item, case_id: sent.case, document, because, by_actor: ctx.caller, at });
    addTo(tx, CLAIM_REASON, { item: sent.item, words });
    return accept({ item: sent.item, at });
  });
  // Asked again after a stop, the claim is set aside already, and only the inbox is still to be told.
  if (done.ok || (done.code === "submission_standing" && isSetAside(state, sent.item)))
    itemRecorded(response, ctx, sent.item);
  return done;
};
