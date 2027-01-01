// What a member gives an act beside ids: a text, how something is held, a day. Each is judged here and never changed or
// cut; a refusal says which field it was, and of a text too long how long it is and may be.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import {
  ACTION_TEXT_MAX,
  type DayMalformed,
  type DocumentUnknown,
  type HeldAsAsked,
  type TextMalformed,
  type Wording,
} from "@civicsmith/slice-action";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

/** The field at fault, by the name the op's arguments give it. */
export const atField = (field: string): RefusalFact => ({ name: "field", code: field });

/** What a refusal concerns, by the id the call itself gave, where it has an id's form; whether it names anything isn't
 *  told by it. */
export const concerning = (id: string): OffendingItems =>
  /^[A-Z]{2,}-[\w-]+$/.test(id) ? { items: [id as Id<string>] } : {};

/** A member's text, as it was given, or why it can't be kept: it shows nothing, a document could not carry it, or it is
 *  over its bound. */
export function worded(
  given: Wording,
  field: string,
  most: keyof typeof ACTION_TEXT_MAX | number = "long",
): Outcome<Wording, TextMalformed, OffendingItems> {
  const { words } = given;
  const shows = /[^\s\p{Cc}\p{Cf}]/u.test(words) && !/[^\P{Cc}\t\n\r]|\p{Cs}/u.test(words);
  if (!shows) return refuse("text_malformed", { facts: [atField(field)] });
  const [size, bound] = [[...words].length, typeof most === "number" ? most : ACTION_TEXT_MAX[most]];
  if (size <= bound) return accept(given);
  const facts: RefusalFact[] = [atField(field), { name: "size", value: size }, { name: "bound", value: bound }];
  return refuse("text_malformed", { facts });
}

/** A member's reason that nothing can cut later: it begins with no web address, which may hold what somebody searched
 *  for. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function reasoned(given: string, field: string): Outcome<string, TextMalformed, OffendingItems> {
  const said = worded({ words: given, drafted: null }, field);
  if (!said.ok) return said;
  const beginsWithAddress = /^[^\p{L}\p{N}]*(?:[a-z][a-z\d+.-]*:\/\/|www\.)/iu.test(given);
  return beginsWithAddress ? refuse("text_malformed", { facts: [atField(field)] }) : accept(given);
}

/** What something is held as: a document that the call sees, or the member's account. */
export type Held = { readonly document: Id<string> | null; readonly account: Wording | null };
export function heldBy(
  state: State,
  ctx: CallContext,
  asked: HeldAsAsked,
): Outcome<Held, TextMalformed | DocumentUnknown, OffendingItems> {
  if ("account" in asked) {
    const account = worded(asked.account, "account");
    return account.ok ? accept({ document: null, account: account.value }) : account;
  }
  const read = parseId(INFORMATION_ID, asked.document);
  if (!read.ok || thingsSeen(state.given.stances, ctx, [read.value])[0] !== "seen")
    return refuse("document_unknown", concerning(asked.document));
  return accept({ document: read.value, account: null });
}

/** A day of the calendar that is no day to come where the team is. */
export function dayPast(state: State, day: string): Outcome<string, DayMalformed, OffendingItems> {
  const isDay = /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day));
  const isReal = isDay && new Date(Date.parse(day)).toISOString().slice(0, 10) === day;
  return isReal && day <= state.today() ? accept(day) : refuse("day_malformed", { facts: [atField("on")] });
}
