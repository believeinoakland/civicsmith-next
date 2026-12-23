// Who has standing on a case's docket: whom an edition names, and those the team gave the subject's rights by an entry.
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { caseOf, editionOf, entriesOf, entryAt, subjectsIn } from "./cases.ts";
import { DOCKET_PAGE_MAX } from "./limits.ts";
import { accept, refuse } from "./outcome.ts";
import type { RunOf } from "./runs.ts";
import type { DocketState } from "./state.ts";
import { PLACED } from "./tables.ts";
import { limitOf } from "./values.ts";

export const subjectsRun: RunOf<typeof C.subjectsOf> = async (state, _ctx, args) => {
  if (caseOf(state, args.case) === null) return refuse("case_unknown");
  if (editionOf(state, args.case, args.edition) === null) return refuse("edition_unknown");
  return accept({ subjects: subjectsIn(state, args.case, args.edition) });
};

/** The grant an entry ended, where an order withholds what the entry says; `null` for one that ended none. */
const endedBy = (state: DocketState, of: string, entry: number): number | null => {
  const row = state.row(sql`SELECT ends FROM ${PLACED} WHERE case_id = ${of} AND entry = ${entry}`);
  return row === null || row.ends === null ? null : Number(row.ends);
};

/** The standing given on a case's docket, oldest first, leaving out what an order withholds. Standing ended by an entry
 *  that an order withholds since is ended all the same. */
// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export function standingGiven(state: DocketState, of: string): readonly C.StandingGiven[] {
  const given = new Map<number, C.StandingGiven>();
  for (const { entry: number, date, says } of entriesOf(state, of)) {
    const body = "entry" in says ? says.entry.body : null;
    if (body?.kind === "standing_granted")
      given.set(number, { grant: number, holder: body.holder, reason: body.reason, from: date, ended: null });
    const ends = body === null ? endedBy(state, of, number) : body.kind === "standing_withdrawn" ? body.grant : null;
    const grant = ends === null ? undefined : given.get(ends);
    if (grant !== undefined && grant.ended === null)
      given.set(grant.grant, { ...grant, ended: { by: number, day: date } });
  }
  return [...given.values()];
}

export const standingRun: RunOf<typeof C.standingOf> = async (state, _ctx, args) => {
  if (caseOf(state, args.case) === null) return refuse("case_unknown");
  const after = args.after === null ? 0 : Number(args.after);
  // The position is the number of the grant answered last, which anyone reads on the docket.
  if (args.after !== null && entryAt(state, args.case, after)?.kind !== "standing_granted")
    return refuse("position_malformed");
  const most = limitOf(args.limit, DOCKET_PAGE_MAX);
  const rest = standingGiven(state, args.case).filter(({ grant }) => grant > after);
  const items = rest.slice(0, most);
  return accept({ items, next: rest.length > most ? String(items.at(-1)?.grant) : null });
};
