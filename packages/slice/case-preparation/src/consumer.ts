// The one consumer, `prepared-cases`: it records for good that a held check is void, and why; closes a case whose text is
// published; reads each feed on past what touches no held case, so that a read has little to go through; tells whether a
// register's row that moved is one a case cites, which only waiting can tell; and asks for the timestamps owed once a day
// has ended. Whatever it does is judged from what is kept, so a run stopped at any instant is taken up by the next.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { contentNamed } from "@civicsmith/slice-content";
import { extractOf } from "@civicsmith/slice-registers";
import { stampOwed } from "./evidence.ts";
import { CASES_A_FIRING } from "./limits.ts";
import { must } from "./outcome.ts";
import { closePublished } from "./signing.ts";
import { causesNow, type Prepared, preparedOf, settle, standsNow } from "./standing.ts";
import { type PreparingState, runIn, type Shelf } from "./state.ts";
import { PREPARATION, STAMP_OWED } from "./tables.ts";
import { keyOf } from "./values.ts";

/** After the packages whose changes it reads. */
const PHASE = must(parsePhase(4), "the consumer's phase");

/** Every case held, with its project. */
function* held(state: PreparingState): Generator<{ readonly shelf: Shelf; readonly one: Prepared }> {
  // canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
  for (const project of state.given.everyProject()) {
    const shelf = state.shelf(project);
    for (const row of shelf.rows(
      sql`SELECT * FROM ${PREPARATION} WHERE project = ${project} AND stands = 'held' ORDER BY n`,
    ))
      yield { shelf, one: preparedOf(row) };
  }
}

/** What is to be done of a held case, or `null` for nothing: whatever can't be read now is nothing to act on. */
type Work = { readonly do: "close" } | { readonly do: "judge"; readonly found: ReturnType<typeof causesNow> };
function workOn(shelf: Shelf, one: Prepared): Work | null {
  if (standsNow(shelf, one).is === "published") return { do: "close" };
  try {
    const found = causesNow(shelf, one);
    return found.causes.length > 0 || keyOf(found.places) !== keyOf(one.places) ? { do: "judge", found } : null;
  } catch {
    return null;
  }
}

/** The timestamps owed, the first due first. */
const owed = (
  state: PreparingState,
): readonly { readonly shelf: Shelf; readonly document: Id<string>; readonly due: Instant }[] =>
  state.given
    .everyProject()
    .flatMap((project) => {
      const shelf = state.shelf(project);
      return shelf
        .rows(sql`SELECT document, due FROM ${STAMP_OWED} WHERE project = ${project}`)
        .map((row) => ({ shelf, document: String(row.document) as Id<string>, due: String(row.due) as Instant }));
    })
    .sort((a, b) => (a.due < b.due ? -1 : 1));

/** The moment from which there is work: now, where something moved past a held case; else when the first timestamp owed
 *  is due; `null` for none. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:aqe6nw — What a consumer costs a team
function workFrom(state: PreparingState, now: Instant): Instant | null {
  for (const { shelf, one } of held(state)) if (workOn(shelf, one) !== null) return now;
  return owed(state)[0]?.due ?? null;
}

/** Whether a register's row reads otherwise now than a case states it. */
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
async function hasRowMoved(shelf: Shelf, ctx: CallContext, { pins }: Prepared): Promise<boolean> {
  const { contents, registers } = shelf.state.given;
  const pieces = pins.pieces.filter(({ document }) => pins.registers.includes(document));
  const now: string[] = [];
  for (const piece of contentNamed(contents, ctx, pieces)) {
    if (piece === null) return true;
    const row = await extractOf(registers, ctx, piece.document, piece.place);
    if (!row.ok) return true;
    now.push(sha256(keyOf(row.value)));
  }
  return keyOf([...new Set(now)].sort()) !== keyOf([...new Set(pins.rows)].sort());
}

// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:18rb1g — The marker that says a piece of work is complete is written last
async function dealWith(shelf: Shelf, ctx: CallContext, one: Prepared, work: Work): Promise<void> {
  if (work.do === "close") return closePublished(shelf, one);
  const { causes, findings, places } = work.found;
  if (causes.length > 0)
    return void shelf.write(null, (tx) => settle(tx, shelf, one, { is: "void", why: causes, findings }));
  const isMoved = keyOf(places.rows ?? null) !== keyOf(one.places.rows ?? null) && (await hasRowMoved(shelf, ctx, one));
  shelf.write(null, (tx) => {
    // Another act may have ended it while this one waited.
    const [still] = runIn(
      tx,
      sql`SELECT stands FROM ${PREPARATION} WHERE project = ${shelf.project} AND preparation = ${one.id}`,
    );
    if (still?.stands !== "held") return;
    if (isMoved) settle(tx, shelf, one, { is: "void", why: ["register_changed"], findings: [] });
    else
      runIn(
        tx,
        sql`UPDATE ${PREPARATION} SET places = ${keyOf(places)} WHERE project = ${shelf.project} AND preparation = ${one.id}`,
      );
  });
}

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const preparedCasesConsumer = (state: PreparingState): ConsumerSpec => ({
  name: "prepared-cases",
  phase: PHASE,
  wake: (now) => workFrom(state, now),
  due: (now) => workFrom(state, now),
  run: async (ctx, began) => {
    let dealt = 0;
    for (const { shelf, one } of [...held(state)]) {
      if (dealt >= CASES_A_FIRING) break;
      const work = workOn(shelf, one);
      if (work === null) continue;
      await dealWith(shelf, ctx, one, work);
      dealt += 1;
    }
    for (const { shelf, document } of owed(state)
      .filter(({ due }) => due <= began)
      .slice(0, CASES_A_FIRING)) {
      await stampOwed(shelf, ctx, document);
      dealt += 1;
    }
    return { endedRows: dealt > 0 };
  },
  holdsItself: false,
});
