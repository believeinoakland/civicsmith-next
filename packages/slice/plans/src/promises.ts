// What was promised in the replies to a plan's actions, which members adopted as duties: asked of `substrate/obligations`
// for the whole record, and noted of each matter, for the reader of plans that `slice/watches` asks.
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { entriesOf } from "@civicsmith/slice-action";
import { everyDutyMet } from "@civicsmith/substrate-obligations";
import { type PlanRows, rowsOf } from "./rows.ts";
import { type Door, wholeDoor } from "./sight.ts";
import { runIn, type State } from "./state.ts";
import { PROMISES_MET } from "./tables.ts";

/** The documents that the replies under an action hold, those taken back left out. */
const documentsUnder = ({ eyes }: Door, action: string): readonly string[] =>
  eyes.once(`documents ${action}`, () => {
    const entries = entriesOf(eyes.state.given.actions, eyes.ctx, action);
    return (entries.ok ? entries.value : []).flatMap(({ is, stands, held }) =>
      is === "received" && stands && held !== null && "document" in held && held.document !== null
        ? [String(held.document)]
        : [],
    );
  });
/** The documents of each matter of a plan, by the actions its options started. */
const documentsOf = (door: Door): ReadonlyMap<string, readonly string[]> =>
  new Map(
    door.rows.matters.map(({ matter }) => {
      const actions = door.rows.options
        .filter(({ states }) => states.serves.includes(matter))
        .flatMap((option) => door.rows.actionOf(option) ?? []);
      return [matter, [...new Set(actions.flatMap((action) => documentsUnder(door, action)))]] as const;
    }),
  );
/** Whether there is anything to ask of a plan, or to take back: it is open, and a reply holds a document or did when it
 *  was last asked. */
export function asksPromises(state: State, plan: string): boolean {
  const door = wholeDoor(state, plan);
  if (door === null || door.rows.is !== "open") return false;
  return door.rows.promisesMet.size > 0 || [...documentsOf(door).values()].some((documents) => documents.length > 0);
}

/** What became of the promises of a document: none was adopted; every one is met; or one isn't, or it can't be told. */
type Kept = "none" | "met" | "not_met";
export type Asked = { readonly at: Instant; readonly matters: ReadonlyMap<string, Kept> };

/** Asks, of each document that the replies to a plan's actions hold, whether every duty arising from it is met. Where none
 *  arises that is answered as where one is not met; the two are told apart by asking it again beside a document whose
 *  duties are all met. Without such a one no matter of the plan rests on promises kept, and it makes no difference. */
// canon:j806g1 — A body's promise in a response, or a report's required responses, may be adopted by a member as duties
export async function askPromises(state: State, plan: string): Promise<Asked | null> {
  const door = wholeDoor(state, plan);
  if (door === null) return null;
  const { obligations } = state.given;
  const at = state.instant();
  const allMet = async (...documents: readonly string[]): Promise<boolean | null> => {
    const matters = documents.map((document) => ({ document })) as unknown as Parameters<
      typeof everyDutyMet
    >[2]["matters"];
    const answer = await everyDutyMet(obligations, state.given.whole(), { matters, asOf: state.asOf() });
    return answer.ok ? answer.value.allMet : null;
  };
  const its = documentsOf(door);
  const documents = [...new Set([...its.values()].flat())];
  const alone = new Map(await Promise.all(documents.map(async (one) => [one, await allMet(one)] as const)));
  const met = documents.find((one) => alone.get(one) === true);
  const kept = new Map(
    await Promise.all(
      documents.map(async (one): Promise<readonly [string, Kept]> => {
        if (alone.get(one) === true) return [one, "met"];
        const isNone = met !== undefined && alone.get(one) === false && (await allMet(one, met)) === true;
        return [one, isNone ? "none" : "not_met"];
      }),
    ),
  );
  const together = (of: readonly string[]): Kept => {
    const each = of.map((one) => kept.get(one));
    return each.includes("not_met") ? "not_met" : each.includes("met") ? "met" : "none";
  };
  return { at, matters: new Map([...its].map(([matter, of]) => [matter, together(of)])) };
}

/** Keeps what was answered of each matter the plan still has. A matter whose promises were all met when last asked keeps
 *  since when. Where no reply holds a document any more nothing is kept, and the plan is asked about no more. */
export function notePromises(tx: Transaction, state: State, plan: string, { at, matters }: Asked): void {
  const rows: PlanRows | null = rowsOf(state, plan);
  if (rows === null || rows.is !== "open") return;
  const before = rows.promisesMet;
  const door = wholeDoor(state, plan);
  const isAsked = door !== null && [...documentsOf(door).values()].some((documents) => documents.length > 0);
  runIn(tx, sql`DELETE FROM ${PROMISES_MET} WHERE plan = ${plan}`);
  if (!isAsked) return;
  for (const { matter } of rows.matters) {
    const kept = matters.get(matter);
    // One added since is told of once it is asked about.
    if (kept === undefined) continue;
    const since = kept === "met" ? (before.get(matter)?.since ?? at) : null;
    runIn(
      tx,
      sql`INSERT INTO ${PROMISES_MET} (matter, plan, adopted, since, asked_at) VALUES (${matter}, ${plan}, ${kept === "none" ? 0 : 1}, ${since}, ${at})`,
    );
  }
}
