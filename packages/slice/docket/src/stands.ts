// How a filing stands (rule of that name in the contract's head), as data once; and what is read from it.
//
// | It stands | Entered by the act | What may be done | The docket still owes what it owes |
// |---|---|---|---|
// | `to_place` | `filed` or `restated`, to be public | sign, decline, restate, take back | yes |
// | `record_only` | `filed` or `restated`, for the record alone | restate, take back | no |
// | `placing` | an owner's signature, kept in `placing` | nothing until it is placed or stops | yes |
// | `placed`, `received`, `withdrawal_listed` | the act of that name | nothing; once a later entry took it back, as `to_place` | once it was taken back |
// | `declined` | `declined` | nothing | no |
// | `taken_back` | `taken_back` | nothing | no |
//
// An act that is in none of these rows, as marking pressure or expunging words, moves no filing.
import type * as C from "../contract.ts";

type Is = C.FilingStands["is"];
/** What moves a filing on by somebody's act: an owner's signature under an entry, and the acts on a filing. */
export type Moving = "sign" | "decline" | "restate" | "take_back";
type Row = { readonly may: readonly Moving[]; readonly owes: boolean };

const TO_PLACE: Row = { may: ["sign", "decline", "restate", "take_back"], owes: true };
const DONE: Row = { may: [], owes: false };
// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
const STANDS: Readonly<Record<Is, Row>> = {
  to_place: TO_PLACE,
  record_only: { may: ["restate", "take_back"], owes: false },
  placing: { may: [], owes: true },
  placed: DONE,
  received: DONE,
  withdrawal_listed: DONE,
  declined: DONE,
  taken_back: DONE,
};
/** Every way in which a filing can stand. */
export const STANDS_AS = Object.keys(STANDS) as readonly Is[];
/** The acts that move a filing, as a statement names them. */
export const MOVES = [
  "filed",
  "restated",
  "declined",
  "taken_back",
  "placed",
  "received",
  "withdrawal_listed",
] as const;
export type Move = (typeof MOVES)[number];

/** Where filing or restating puts it. */
export const enters = (goesOn: string | null): "to_place" | "record_only" =>
  goesOn === "record_only" ? "record_only" : "to_place";

/** The row a filing is in: one whose entry was taken back in public is in that of `to_place`, and still says which entry
 *  it had. */
const rowOf = (stands: C.FilingStands): Row =>
  "takenBackBy" in stands && stands.takenBackBy !== null ? TO_PLACE : STANDS[stands.is];
export const mayNow = (stands: C.FilingStands, moving: Moving): boolean => rowOf(stands).may.includes(moving);

/** Whether the docket has to list a filing of that kind, from that one, while it stands so that it owes anything: a
 *  response or a statement of the subject's or a holder's, and a disclosure. */
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export const mustBeListed = (kind: C.FilingKind, who: string | null): boolean =>
  kind === "disclosure" || ((kind === "response" || kind === "statement") && (who === "subject" || who === "holder"));
export const isOwed = (kind: C.FilingKind, who: string | null, stands: C.FilingStands): boolean =>
  mustBeListed(kind, who) && rowOf(stands).owes;
