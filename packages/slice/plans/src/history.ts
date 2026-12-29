// What was done to a plan, page by page, as far as the call is told of it; and whether anything of the
// plan is withheld, which every read of it says alike.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { putsOf } from "./put.ts";
import type { ActHeld, PlanRows } from "./rows.ts";
import { planShown } from "./shown.ts";
import { type Door, doorOf, type Eyes, seesAct } from "./sight.ts";
import { DECISIONS, orderAfter, positionAt, type State } from "./state.ts";
import { accept, limitOf, naming, PLANS_PAGE_MAX, refuse } from "./values.ts";
import { writtenOrNone } from "./words.ts";

/** What stands in the order asked, up to the limit, and the position to read on from where more follows. */
export function pageOf<H, T>(
  state: State,
  list: string,
  limit: number,
  all: Iterable<{ readonly n: number; readonly held: H }>,
  show: (held: H) => T,
): C.PlansPage<T> {
  const most = limitOf(limit, PLANS_PAGE_MAX);
  const page: { readonly n: number; readonly held: H }[] = [];
  for (const one of all) {
    const last = page.at(-1);
    if (page.length === most && last !== undefined)
      return { items: page.map(({ held }) => show(held)), next: positionAt(state, list, last.n) };
    page.push(one);
  }
  return { items: page.map(({ held }) => show(held)), next: null };
}

// ---- whether anything is withheld ----

/** Whether an act that the call isn't told of is kept from it, as something it may know is withheld: not a mark gone with
 *  its reply, which is gone for everybody, and nothing that turned on a cure it may not see. */
function isKept(rows: PlanRows, eyes: Eyes, act: ActHeld): boolean {
  if (seesAct(rows, eyes, act) || act.did === "checkpoint_judged") return false;
  if (act.did === "expunged") {
    const gone = rows.actHeld(act.said.act);
    return gone !== null && isKept(rows, eyes, gone);
  }
  if (act.did !== "marked") return true;
  if (eyes.entry(act.said.reply)?.stands === false) return false;
  return !eyes.turnsOnHiddenCure(rows.marks.find((mark) => mark.act === act.act)?.turnedOn ?? []);
}
/** Whether anything of a plan is withheld from a call: of what its page shows, of what was done to it, or of what stood
 *  before. */
// canon:m3nb22 — A count is a disclosure
export const isWithheld = (door: Door): Promise<boolean> =>
  door.eyes.once("withheld", async () => {
    const { rows, eyes } = door;
    return (
      rows.everyAct.some((act) => isKept(rows, eyes, act)) ||
      (await putsOf(door)).withheld ||
      (await planShown(door)).withheld
    );
  });

// ---- the history ----

const historyOf = (plan: string): string => `history ${plan}`;
/** The position in a plan's history after an act by its place, whoever reads on from it. */
export const positionInHistory = ({ state, plan }: PlanRows, n: number): string =>
  positionAt(state, historyOf(plan), n);

/** What an act concerns, as the call is told it: the action an option started is named to who sees it. */
const concerned = (eyes: Eyes, { did, on }: ActHeld): string | null =>
  did === "option_started" && on !== null && eyes.action(on) === null ? null : on;
function* told({ rows, eyes }: Door, after: number, decisions: boolean) {
  for (const act of rows.everyAct) {
    const isPart = act.did !== "commented" && act.did !== "reported" && (!decisions || DECISIONS.has(act.did));
    if (act.n > after && isPart && seesAct(rows, eyes, act)) yield { n: act.n, held: act };
  }
}
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export async function historyRun(
  state: State,
  ctx: CallContext,
  { plan, decisions, after, limit }: ArgsOf<typeof C.planHistory>,
): Promise<Outcome<C.PlansPage<C.PlanAct> & { readonly withheld: boolean }, C.PlanUnknown | "position_malformed">> {
  const door = doorOf(state, ctx, plan);
  if (door === null) return refuse("plan_unknown", naming(plan));
  const { rows, eyes } = door;
  const list = historyOf(rows.plan);
  const from = orderAfter(state, list, after, 0);
  if (!from.ok) return from;
  const { puts } = await putsOf(door);
  const page = pageOf(
    state,
    list,
    limit,
    told(door, from.value, decisions),
    (act): C.PlanAct => ({
      act: act.act,
      did: act.did as C.PlanAct["did"],
      on: concerned(eyes, act) as C.PlanAct["on"],
      decision: DECISIONS.has(act.did),
      by: act.by,
      at: act.at,
      wrote: writtenOrNone(rows, eyes, act.why),
      put: puts.get(act.act) ?? null,
    }),
  );
  return accept({ ...page, withheld: await isWithheld(door) });
}
