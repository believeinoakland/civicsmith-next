// What time's exported rows name, for whoever sends an export and whoever receives one. Pure: each reader takes
// a row and answers from it alone, `null` for one it cannot read.
import { type OwnerReadings, SAYS_NOTHING } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./declare.ts";
import {
  ALIAS,
  ATTESTATION,
  CHANGE,
  CHOICE,
  CONCERN,
  DATED_FACT,
  DRAWN_FOR,
  EARNED,
  EVENT,
  EXPUNGED,
  GONE,
  IN_TEXT,
  MOVED_FOR,
  PARTICIPANT,
  PIECE,
  PROPOSAL,
  RELATION,
  RELATION_CHANGE,
  ROW_DONE,
  STALE,
  STATED,
  WITHIN,
} from "./tables.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const TIME_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({
    [DATED_FACT.name]: SAYS_NOTHING,
    [EARNED.name]: SAYS_NOTHING,
    [DRAWN_FOR.name]: SAYS_NOTHING,
    [STALE.name]: SAYS_NOTHING,
    [IN_TEXT.name]: SAYS_NOTHING,
    [EVENT.name]: SAYS_NOTHING,
    [ATTESTATION.name]: SAYS_NOTHING,
    [GONE.name]: SAYS_NOTHING,
    [EXPUNGED.notes.name]: SAYS_NOTHING,
    [CHOICE.name]: SAYS_NOTHING,
    [CONCERN.name]: SAYS_NOTHING,
    [WITHIN.name]: SAYS_NOTHING,
    [STATED.name]: SAYS_NOTHING,
    [PARTICIPANT.name]: SAYS_NOTHING,
    [RELATION.name]: SAYS_NOTHING,
    [ALIAS.name]: SAYS_NOTHING,
    [CHANGE.name]: SAYS_NOTHING,
    [PROPOSAL.name]: SAYS_NOTHING,
    [ROW_DONE.name]: SAYS_NOTHING,
    [MOVED_FOR.name]: SAYS_NOTHING,
    [RELATION_CHANGE.name]: SAYS_NOTHING,
    [PIECE.name]: SAYS_NOTHING,
  }),
  accounts: () => ({ items: [], texts: [] }),
});
