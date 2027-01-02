// The tables that never leave the team and whose locked copies are read all the same: they hold what members or an AI
// wrote, and no secret. Listed on 2 January 2027 by going through each table of the class `never` that a package declares.
//
// Not among them, though words stand there: what tells of a source or how a document came (`request`, `upload` of
// `intake/gathering`; `credit_ask`, `credit_sight`, `whose` of `slice/case-evidence`); which cover name is whose
// (`tie_disclosure` of `substrate/organisations`; `candidates`, `invitations` of `kernel/members`); keys, sign-ins,
// passphrases and locks; what is only made again from a document that goes in itself (the readings that wait of
// `intake/text`, `drawn` of `intake/interpretation`, `named` of `slice/watches`, the copies of `slice/renditions`); and
// what another team published. A row of these stays out as one that can't be read.
// canon:5q5z28 — A package's tables are private by default; exposing one widens its interface and must be justified
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
import type * as C from "../contract.ts";
import { nameOf } from "./declare.ts";

const TABLES: Readonly<Record<string, readonly string[]>> = {
  "intake-interpretation": ["proposal", "proposal_text"],
  "intake-review": ["suggestion"],
  "slice-action-dates": ["proposed"],
  "slice-assistant": ["verdict", "words"],
  "slice-case-drafts": ["proposal", "proposal_words"],
  "slice-case-preparation": ["case_text"],
  "slice-counsel-packets": ["proposal_words"],
  "slice-determinations": ["comparison_words"],
  "slice-docket-inbox": ["suggestion"],
  "slice-filings": ["proposed"],
  "slice-following": ["open_proposal"],
  "slice-looks": ["lead_look_words", "lead_words", "share_reason"],
  "slice-plan-replies": ["words"],
  "slice-project-journal": ["own_words"],
  "slice-register-imports": ["proposal"],
  "slice-review-copies": ["drawn_words", "locked_rests"],
  "slice-run-web": ["words"],
  "slice-standing": ["question"],
  "slice-steps": ["message_words", "proposal_words"],
  "slice-sweeps": ["proposal"],
  "slice-understanding": ["note", "offered_words"],
  "slice-watches": ["beside"],
  "substrate-organisations": ["member_tie", "member_tie_withdrawal"],
  "substrate-people": ["contact"],
};
export const HELD_COPIES_READS: typeof C.HELD_COPIES_READS = Object.freeze(
  Object.entries(TABLES).flatMap(([owner, tables]) => tables.map((table) => ({ owner: nameOf(owner), table }))),
);
