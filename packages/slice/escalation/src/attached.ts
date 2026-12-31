// The actions attached to an escalation as a call sees them, each with its letters and dates read once, and the replies
// that wait to be judged (rules: what is withheld; which replies wait).
import { sql } from "@civicsmith/kernel-store";
import { type ActionHeld, type ActionId, actionOf, type EntryId, type EntryShown } from "@civicsmith/slice-action";
import { type ClockHeld, repliesAfter } from "@civicsmith/slice-action-dates";
import type * as C from "../contract.ts";
import { courseSeen, wasSent } from "./courses.ts";
import { actionSeen, type Seen, tells } from "./eyes.ts";
import { type State, textOrNull } from "./state.ts";
import { ACT, ATTACHED, EVALUATED } from "./tables.ts";
import { parsed } from "./values.ts";

export type AttachedSeen = {
  /** The place of the act that attached it among all acts. */
  readonly n: number;
  readonly act: C.EscalationActId;
  readonly action: ActionId;
  readonly stage: C.Stage;
  readonly by: C.Attached["by"];
  readonly at: C.Attached["at"];
  readonly purpose: C.AccountabilityPurpose | null;
  readonly norms: C.Attached["norms"];
  /** How the office stood to the purpose then, as it was kept: a reader's sight of its line is still to be asked. */
  readonly office: C.OfficeStanding | null;
  readonly held: ActionHeld;
  readonly entries: readonly EntryShown[];
  /** But for those taken back. */
  readonly dates: readonly ClockHeld[];
};

/** Those the call may see, in the order attached, and whether anything of them is kept from it. */
// canon:bhb6we — Every read of an escalation honors the reader's sight, withholding an unseen attached action whole
export function attachedTo(
  state: State,
  { escalation, reader }: Seen,
): { readonly attached: readonly AttachedSeen[]; readonly withheld: boolean } {
  let withheld = false;
  const shown = (id: string): boolean => {
    const kept = tells(state, reader, id);
    withheld ||= kept;
    return !kept;
  };
  const rows = state.rows(
    sql`SELECT a.n, a.act, a.by_actor, a.at, t.action, t.stage, t.purpose, t.norms, t.office FROM ${ATTACHED} t JOIN ${ACT} a ON a.act = t.act WHERE t.over_bundle = ${escalation} ORDER BY a.n`,
  );
  const attached = rows.flatMap((row): readonly AttachedSeen[] => {
    const action = String(row.action) as ActionId;
    const held = actionSeen(state, reader, action) ? actionOf(state.given.actions, reader.ctx, action) : null;
    const course = held?.ok ? courseSeen(state, reader, action) : null;
    if (!held?.ok || course === null) {
      withheld = true;
      return [];
    }
    return [
      {
        n: Number(row.n),
        act: String(row.act) as C.EscalationActId,
        action,
        stage: String(row.stage) as C.Stage,
        by: String(row.by_actor) as C.Attached["by"],
        at: String(row.at) as C.Attached["at"],
        purpose: textOrNull(row.purpose) as C.AccountabilityPurpose | null,
        norms: parsed<C.Attached["norms"]>(row.norms),
        office: row.office === null ? null : parsed<C.OfficeStanding>(row.office),
        held: held.value,
        entries: course.entries.filter(({ entry }) => shown(entry)),
        dates: course.dates.filter(({ clock, stands }) => stands !== "taken_back" && shown(clock)),
      },
    ];
  });
  return { attached, withheld };
}

/** Whether an entry is a reply that stands, in the addressee's own words. */
export const isReply = ({ is, stands, saidBy }: EntryShown): boolean =>
  is === "received" && stands && saidBy === "addressee";
export const repliesOf = (attached: readonly AttachedSeen[]): readonly EntryShown[] =>
  attached.flatMap(({ entries }) => entries.filter(isReply));

/** The replies that no evaluation names. */
// canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
export function waitingOf(
  state: State,
  { escalation }: Pick<Seen, "escalation">,
  attached: readonly AttachedSeen[],
): readonly EntryShown[] {
  const judged = new Set(
    state
      .rows(sql`SELECT responses FROM ${EVALUATED} WHERE over_bundle = ${escalation}`)
      .flatMap((row) => parsed<readonly EntryId[]>(row.responses)),
  );
  return repliesOf(attached).filter(({ entry }) => !judged.has(entry));
}

// ---- silence ----

/** What of an action attached says that nothing came by the clock, of the sendings after which no reply came in the
 *  addressee's own words, whichever letter that is said to answer: a silence recorded, and each date the office owes that
 *  passed for certain. A date that names no letter may be of one that was answered, so it says nothing once any reply came.
 *  Of one whose addressee owes no reply, nothing. */
// canon:5j4vm2 — An action to a body that owes no reply never records silence as non-response
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
export function unansweredBy({ held, entries, dates }: AttachedSeen): readonly (EntryShown | ClockHeld)[] {
  if (held.replyOwed === false) return [];
  const open = new Set(
    entries.filter((one) => wasSent(one) && !repliesAfter(entries, one.entry).some(isReply)).map(({ entry }) => entry),
  );
  if (open.size === 0) return [];
  const of = (entry: EntryId | null) => entry !== null && open.has(entry);
  const noneCame = !entries.some(isReply);
  return [
    ...entries.filter(({ is, stands, answers }) => is === "no_response" && stands && of(answers)),
    ...dates.filter(
      ({ entry, owedBy, stands }) =>
        owedBy === "them" && stands === "overdue" && (entry === null ? noneCame : of(entry)),
    ),
  ];
}
