// The causes, as data: where each is read, which feed has the consumer look, and whether a strength read through it may
// fall by it. The table before `CauseId` in the contract says the same in words. Everything that treats one cause
// otherwise than another asks here.
import type { Instant } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import type { HeldCause } from "./found.ts";
import { digestOf } from "./values.ts";

/** The feeds by which `reevaluation-moves` learns that something moved. */
export type Feed =
  | "questions"
  | "observations"
  | "documents_gone"
  | "norms"
  | "calculations"
  | "editions"
  | "imports"
  | "obligations"
  | "contradictions"
  | "docket";

/** How a cause comes to be known: a feed tells of it; whatever moved beneath does, whichever feed told of that; or only
 *  the look that comes round to each finding once a day meets it. */
export type ToldBy = readonly Feed[] | "whatever_moved_beneath" | "in_turn";

/** Where a cause is read, by the function of this package that reads it. */
type ReadFrom =
  /** What became of a leg (`chainOf`; for an edition of another team's, `movesOf`). */
  | "conditions"
  /** The events under the record's flag (`flagOf`). */
  | "events"
  /** The letters now, against those kept. */
  | "strengths"
  /** The marks on the sides it rests on (`tensionsOn`). */
  | "marks"
  /** The flags on another team's edition. */
  | "flags"
  /** The filings on its published editions. */
  | "filings"
  // Nothing reads these yet: `undisclosedOf` of `slice/docket-signing` will, by that package's handle in the start.
  | "undisclosed_unread_yet";

type Row = { readonly read: ReadFrom; readonly told: ToldBy; readonly mayWeaken: boolean };
const row = (read: ReadFrom, told: ToldBy, mayWeaken: boolean): Row => Object.freeze({ read, told, mayWeaken });

export const CAUSES: Readonly<Record<C.CauseCode, Row>> = Object.freeze({
  set_aside: row("conditions", ["questions"], true),
  reopened: row("conditions", ["questions"], true),
  concluded_anew: row("conditions", ["questions"], true),
  out_of_use: row("conditions", ["questions"], true),
  gone: row("conditions", ["questions", "documents_gone"], true),
  account_withdrawn: row("conditions", ["observations"], true),
  norm_superseded: row("conditions", ["norms"], false),
  calculation_stale: row("conditions", ["calculations"], false),
  later_edition: row("conditions", ["editions", "imports"], false),
  edition_withdrawn: row("conditions", ["editions", "imports"], false),
  acceptance_ended: row("conditions", ["imports"], true),
  obligation_revised: row("conditions", ["obligations"], true),
  obligation_withdrawn: row("conditions", ["obligations"], true),
  occurrence_moved: row("conditions", ["obligations"], true),
  underived: row("conditions", "in_turn", true),
  flagged: row("flags", ["imports"], false),
  source_moved: row("events", ["questions"], true),
  annotated: row("events", ["questions"], true),
  date_moved: row("events", ["questions"], true),
  participant_corrected: row("events", ["questions"], true),
  record_flagged: row("events", ["questions"], false),
  rests_on_weaker: row("strengths", "whatever_moved_beneath", true),
  weakened: row("strengths", "whatever_moved_beneath", false),
  found_wrong: row("marks", ["contradictions"], false),
  found_wrong_unseen: row("marks", ["contradictions"], false),
  conflict_found: row("undisclosed_unread_yet", ["contradictions", "editions"], false),
  conflict_found_unseen: row("undisclosed_unread_yet", ["contradictions", "editions"], false),
  contested: row("filings", ["docket"], false),
});

/** The id of a cause: of the question, the code, the thing and the move, and of no leg, version or role. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export const causeId = (question: string, code: C.CauseCode, thing: string, move: string | number): C.CauseId =>
  digestOf("cause", question, code, thing, move) as C.CauseId;

/** Whether a cause is newer than the last act of a member on its question; one with no date counts as newer. */
export const isNewer = (since: Instant | null, lastAct: Instant | null): boolean =>
  since === null || lastAct === null || Date.parse(since) > Date.parse(lastAct);

/** Whether a cause may be why its question reads weaker than it did. */
export const mayWeaken = ({ code }: Pick<HeldCause, "code">): boolean => CAUSES[code].mayWeaken;
