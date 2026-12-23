// A register's page read into its rows by the reader of the system that publishes it, told by the page's own structure
// and the profiles' words.
import {
  detectRegister,
  type Jurisdiction,
  MAX_REGISTER_BYTES,
  type RegisterKind,
  type RegisterReading,
  readRegister,
} from "@civicsmith/found-readers-civic";
import { arrivalsOf, documentFacts } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { RowsUnread } from "../contract.ts";
import { bytesOf, pageText } from "./bytes.ts";
import type { FollowingState } from "./state.ts";

const KINDS: readonly RegisterKind[] = ["courtlistener_docket", "cpuc_proceeding", "ecourt_roa"];

/** What a page needs beside its own words to be read: the active profiles. */
export const jurisdictionOf = (state: FollowingState): Jurisdiction =>
  ({ view: state.given.view(), conflicts: [] }) as unknown as Jurisdiction;

/** Whether a member brought a document in by their own act, signed in, from their own browser or by hand. */
// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
const isMembersOwn = (state: FollowingState, document: string): boolean =>
  arrivalsOf(state.given.capturing, document as Id<string>).some(
    ({ came, signedIn }) => signedIn === true || ["own_browser", "given", "in_person"].includes(came),
  );

/** Reads a document as a register served at an address, or answers why its rows cannot be. */
// canon:xpkmpa — Register, of a proceeding
// canon:0tsxa5 — A register is a reading, not a store, and its rows are never findings
export async function registerIn(
  state: FollowingState,
  ctx: CallContext,
  document: string,
  address: string,
): Promise<RegisterReading | RowsUnread> {
  const bytes = await bytesOf(state, ctx, document, MAX_REGISTER_BYTES);
  if (typeof bytes === "string") return bytes;
  const [facts = null] = documentFacts(state.given.capturing, [document as Id<string>]);
  const page = {
    locator: facts?.addressCut === false ? (facts.address ?? address) : address,
    text: pageText(bytes),
    at: facts?.entered ?? null,
    memberCapture: isMembersOwn(state, document),
  };
  const jurisdiction = jurisdictionOf(state);
  const matched = KINDS.map((kind) => ({ kind, told: detectRegister(kind, page, jurisdiction) }));
  const found =
    matched.find(({ told }) => told.match && told.confidence === "certain") ?? matched.find(({ told }) => told.match);
  if (found === undefined) {
    const lacks = matched.some(
      ({ told }) => "code" in told && ["no_register_words", "no_language"].includes(told.code),
    );
    return lacks ? "words_lacking" : "no_rows";
  }
  const reading = readRegister(found.kind, page, jurisdiction);
  if ("ok" in reading) return reading.code === "over_limit" ? "over_limit" : "words_lacking";
  return reading.failed !== null || !reading.register ? "no_rows" : reading;
}
