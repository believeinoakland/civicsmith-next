// Material another package brings: what a member pulls from the inbox, a file of another team's published case, and the
// kept part of a public register's file.
import {
  type AlreadyHeld,
  CAPTURE_LIMITS,
  type Captured,
  type DocumentFiling,
  fileDocument,
  judgeFiling,
  waitingReady,
} from "@civicsmith/intake-capture";
import { keptFiles } from "@civicsmith/intake-captured-files";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor, Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { statedBy } from "./arrivals.ts";
import { fileKept, PLAIN } from "./filing.ts";
import { handOn, reasonBy } from "./later.ts";
import { NOT_READ, type Told } from "./slot.ts";
import { actRefused, State } from "./state.ts";
import { FILING_CODES } from "./uploads.ts";
import { accept, only, reasonOf, refuse } from "./values.ts";

// canon:t9mq2k — Pulling admits a knock's material as a held capture and commits the member to nothing more
export const admitPulled: typeof C.admitPulled = (handle, tx, ctx, pulled) => {
  const state = State.of(handle);
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const why = reasonOf(pulled.reason);
  if (!why.ok) return why;
  const { captureHold } = state.given;
  const ready = waitingReady(captureHold, pulled.capture);
  if (ready === null) return refuse("file_not_waiting");
  const { kind, bytes } = ready.file;
  if (bytes > CAPTURE_LIMITS[kind]) return refuse(`over_limit_${kind}` as const);
  const { receipt } = pulled;
  const filing: DocumentFiling = {
    ...PLAIN,
    ...statedBy(ctx, pulled),
    // canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
    note: pulled.note,
    // canon:5ybmez — A pulled knock's source is "an unnamed knocker", identified by the knock's receipt
    observed: {
      route: "doorbell",
      locator: { locator: "in_hand", custody: receipt },
      source: { source: "unnamed_sender", receipt },
    },
  };
  const filed = fileDocument(captureHold, tx, ctx, ready, filing);
  if (!filed.ok) return only(filed, PULLED_CODES, "a pulled file");
  handOn(state, tx, filed.value.document, reasonBy(state, why.value, ctx.caller));
  return filed;
};
// A sender's receipt that is the caller's own handle can be no receipt the doorbell gave.
const PULLED_CODES = [
  ...FILING_CODES.filter((code) => code !== "capturer_as_source"),
  "held_openly",
  "letter_as_sent",
] as readonly (Exclude<(typeof FILING_CODES)[number], "capturer_as_source"> | "held_openly" | "letter_as_sent")[];

/** Whose bringing in it is, in a call that is no member's own; `null` where the call is that member's. */
function broughtBy(ctx: CallContext, member: Actor | undefined): Actor | null {
  if (ctx.class === "scheduler" && member !== undefined) return member;
  if (ctx.class === "interface" && (member === undefined || member === ctx.caller)) return null;
  throw new TypeError("gathering: the call doesn't say truly whose bringing in this is");
}

/** What is stated of a file, without the name or the media type that can't be held, as a file that was fetched is filed
 *  without one. */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
function held(state: State, ctx: CallContext, stated: DocumentFiling): DocumentFiling {
  const without = [{}, { name: null }, { mediaType: null }, { name: null, mediaType: null }];
  const each = without.map((left) => ({ ...stated, ...left }));
  const isHeld = (filing: DocumentFiling): boolean => {
    const judged = judgeFiling(state.given.captureHold, ctx, filing);
    return judged.ok || judged.code !== "words_malformed";
  };
  return each.find(isHeld) ?? stated;
}
/** Keeps a file as it arrives, and files it. What is stated of it is judged before any of it is read. */
async function broughtIn<K extends string>(
  state: State,
  ctx: CallContext,
  stated: DocumentFiling,
  told: Told | typeof NOT_READ,
  bytes: AsyncIterable<Uint8Array>,
  judge: () => K | null,
  codes: readonly K[],
  then: (tx: Transaction, filed: Captured | AlreadyHeld) => void = () => {},
) {
  const first = () => {
    const refused = judge();
    return refused === null ? accept(true as const) : refuse(refused);
  };
  /** What else is stated in words is of the observation. */
  const refusal = (refused: { readonly ok: false; readonly code: string }) =>
    refused.code === "words_malformed"
      ? refuse("observation_malformed")
      : only(refused, codes, "what is stated of a file");
  const { captureHold, fileHold } = state.given;
  const now = first();
  if (!now.ok) return now;
  const filing = held(state, ctx, stated);
  const judged = judgeFiling(captureHold, ctx, filing);
  if (!judged.ok) return refusal(judged);
  const kept = await keptFiles(fileHold).keep(bytes, null);
  if (!kept.ok) {
    const { ok: _, code, ...came } = kept;
    if (code === "digest_mismatch") throw new TypeError("gathering: a file was held to a digest nobody gave");
    return refuse(code, came);
  }
  const filed = await fileKept(state, ctx, kept.value, told, filing, first, then);
  if (filed.ok) return filed;
  if (filed.code === "files_unavailable") return refuse(filed.code);
  return refusal(filed);
}
// canon:t036mr — An imported case is read-only, and its findings are confirmed on import
export const admitImported: typeof C.admitImported = async (
  handle,
  ctx,
  observed,
  file,
  name,
  mediaType,
  letter,
  member,
) => {
  const state = State.of(handle);
  if (ctx.class === "assistant") return refuse("assistant_capture");
  const by = broughtBy(ctx, member);
  const filing: DocumentFiling = {
    ...PLAIN,
    name,
    mediaType,
    observed,
    letter,
    // canon:rwrmga — Every submission carries its classification and its criticality
    weighing: { classification: "analysis", criticality: "supporting", by: null },
    member: by,
  };
  const told = { base: observed.locator.address, charset: null, request: null, rendered: null };
  const judge = () => (by === null ? actRefused(state, ctx) : gone(state, by));
  return broughtIn(state, ctx, filing, told, file, judge, IMPORT_CODES);
};
const IMPORT_CODES = [
  "not_a_session",
  "capability_missing",
  "member_gone",
  "assistant_capture",
  "observation_malformed",
] as const;
const gone = (state: State, member: Actor) => (state.given.activeMember(member) === true ? null : "member_gone");

// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const admitRegisterPart: typeof C.admitRegisterPart = async (
  handle,
  ctx,
  observed,
  file,
  name,
  member,
  reason,
) => {
  const state = State.of(handle);
  const why = reasonOf(reason);
  if (!why.ok) return why;
  const filing: DocumentFiling = {
    ...PLAIN,
    name,
    mediaType: "text/csv",
    observed,
    member: broughtBy(ctx, member),
    limitedTo: observed.fromDocument === null ? null : "as_source",
    heldOpenly: "answer",
  };
  // The part is delimited text and nothing else, so nothing in it is looked for.
  const judge = () => gone(state, member);
  return broughtIn(state, ctx, filing, NOT_READ, file, judge, REGISTER_CODES, (tx, { document }) => {
    handOn(state, tx, document, reasonBy(state, why.value, member));
  });
};
const REGISTER_CODES = ["member_gone", "document_unknown", "observation_malformed"] as const;
