// What `text-asked` does of parts: each kind of a part that is owed, one after another; the names of stated readings; and
// telling who holds a thing that no reading gives it any longer.
//
// Everything here is done in the scheduler's call and nothing in a member's, whose name would else stand on the dates and
// the looks, and tell who opened the part.
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { markReferencesStale } from "@civicsmith/substrate-entities";
import { markFileMembershipsStale } from "@civicsmith/substrate-ties";
import { markDatedFactsStale, recordDatedFacts } from "@civicsmith/substrate-time";
import type * as C from "../../contract.ts";
import { mayLand, standDown } from "../landing.ts";
import { placeIn } from "../places.ts";
import { failTry, finish, goOn, type Held, isOurs, owe, passTry, putOff, type Worker, type Workers } from "../queue.ts";
import { firstEnded, standing, textHeld } from "../standing.ts";
import type { State } from "../state.ts";
import { GIVEN_BY, PART_KIND } from "../tables.ts";
import { accept } from "../values.ts";
import { giveFiles, giveFilesAgain } from "./agenda.ts";
import { countCells } from "./cells.ts";
import { giveDates } from "./dated.ts";
import { type GivenKind, type GivenRow, givesOnly, setGiven, staleOf } from "./given.ts";
import {
  fitKinds,
  giverOf,
  isAgenda,
  kindsHeld,
  kindsOwed,
  type PartRow,
  partRow,
  partsOf,
  reasonsOf,
} from "./held.ts";
import { GIVEN_IN_PART, type Job, land, leave, notDone, settle, type Turn, tryStep, type Went } from "./job.ts";
import { giveNames, giveStated } from "./named.ts";
import { AT_ONCE } from "./sending.ts";

const KINDS: Readonly<Record<C.InterpretKind, (job: Job) => Promise<Went>>> = {
  cells: countCells,
  names: giveNames,
  dates: giveDates,
  agenda_files: giveFiles,
};
/** A part's work whose `about` begins so is an agenda to be looked through again, for its canonical place. */
const AGAIN = "again ";
/** And one that begins so, of any document, has every agenda looked through again for that document's sake, from the one
 *  named on. */
const AGENDAS = "agendas ";

/** Begins a turn: what it may do now, or `null` where the row has been moved. All but a part's cells wait for the first
 *  reading to end, since nothing of a document can be cited before. What waits is woken by that end, or as the document
 *  comes back into use. */
function begin<T>(
  state: State,
  ctx: CallContext,
  held: Held,
  until: number,
  next: (tx: Transaction, turn: Turn, isEnded: boolean) => T | null,
): T | null {
  return state.transact(null, (tx) => {
    const may = mayLand(state, ctx, held);
    if (!may.may) {
      standDown(state, tx, held, may.why);
      return accept(null);
    }
    const text = textHeld(state, held.document);
    if (!text.ok) {
      putOff(state, tx, held, null);
      return accept(null);
    }
    return accept(next(tx, { state, ctx, held, until, text: text.value }, firstEnded(state, held.document)));
  }).value;
}

const nextOf =
  (state: State, held: Held) =>
  (tx: Transaction, turn: Turn, isEnded: boolean): { readonly job: Job; readonly kind: C.InterpretKind } | null => {
    const part = partRow(state, held.document, held.about);
    if (part !== null) fitKinds(state, tx, part);
    const owed = part === null ? [] : kindsOwed(state, part);
    const kind = owed.find((one) => isEnded || one === "cells");
    if (part !== null && kind !== undefined) return { job: { ...turn, part }, kind };
    if (owed.length === 0) finish(state, tx, held);
    else putOff(state, tx, held, null);
    return null;
  };
async function interpret(state: State, ctx: CallContext, held: Held, until: number): Promise<void> {
  for (;;) {
    const next = begin(state, ctx, held, until, nextOf(state, held));
    if (next === null) return;
    const { job, kind } = next;
    const isThere = placeIn(state, job.text, job.part.place).ok;
    const went = isThere ? await KINDS[kind](job) : land(job, null, (tx) => gone(job, tx, kind));
    if (went === "stop") return;
    if (state.now() >= until) return void leave(job);
  }
}
/** The document no longer has the place: what the part alone gave is given no longer. */
function gone(job: Job, tx: Transaction, kind: C.InterpretKind): void {
  if (kind !== "cells") givesOnly(job.state, tx, job.part, kind, giverOf(job.part.part), []);
  settle(job, tx, kind, notDone("place_gone"));
}

/** The kind a turn failed at was the first that was owed. The others are still done, by a row begun anew. */
function endOfPart(state: State, ctx: CallContext, held: Held, code: string): void {
  if (held.about.startsWith(AGAIN) || held.about.startsWith(AGENDAS)) return finished(state, held);
  begin(state, ctx, held, state.now(), (tx, turn, isEnded) => {
    const next = nextOf(state, held)(tx, turn, isEnded);
    if (next === null) return null;
    settle(next.job, tx, next.kind, notDone(code));
    finish(state, tx, held);
    if (kindsOwed(state, next.job.part).length > 0)
      owe(state, tx, { document: held.document, kind: "part", about: held.about });
    return null;
  });
}
const finished = (state: State, held: Held): void =>
  void state.transact(null, (tx) => {
    if (isOurs(state, held)) finish(state, tx, held);
    return accept(true);
  });

// ---- agendas looked through again ----

/** A document came into use, or came back. An agenda that links to it was interpreted before, it may be, and no address
 *  is kept by which to know: so those agendas are looked through again, in turns, that have links with no file yet. */
export function fileCame(state: State, tx: Transaction, document: Id<string>): void {
  if (agendasAfter(state, "", 1).length > 0) owe(state, tx, { document, kind: "part", about: AGENDAS });
}
const AGENDAS_AT_ONCE = 20;
/** The parts of agendas whose files were given and that link to more than they gave, or some of whose links could not be
 *  placed or whose items not all be read, by their place in one list. */
const agendasAfter = (state: State, after: string, most: number): readonly PartRow[] =>
  state
    .rows(
      sql`SELECT k.document, k.part FROM ${PART_KIND} k WHERE k.kind = 'agenda_files' AND k.document || ' ' || k.part > ${after} AND (k.why IN ('links-unread', 'text_given_in_part') OR (k.stands = 'done' AND k.found > (SELECT count(*) FROM ${GIVEN_BY} b WHERE b.document = k.document AND b.kind = 'agenda_files' AND b.giver = 'part:' || k.part))) ORDER BY k.document || ' ' || k.part LIMIT ${most}`,
    )
    .flatMap((row) => partRow(state, String(row.document), String(row.part)) ?? []);
function oweAgendas(state: State, ctx: CallContext, held: Held): void {
  state.transact(null, (tx) => {
    // The document may be one that is never read, as a picture where no engine is: it is a file all the same.
    const may = mayLand(state, ctx, held);
    if (!may.may) {
      standDown(state, tx, held, may.why);
      return accept(false);
    }
    const agendas = agendasAfter(state, held.about.slice(AGENDAS.length), AGENDAS_AT_ONCE);
    for (const { document, part } of agendas)
      if (document !== held.document) owe(state, tx, { document, kind: "part", about: `${AGAIN}${part}` });
    const last = agendas.at(-1);
    if (last !== undefined && agendas.length === AGENDAS_AT_ONCE)
      owe(state, tx, { document: held.document, kind: "part", about: `${AGENDAS}${last.document} ${last.part}` });
    finish(state, tx, held);
    return accept(true);
  });
}
/** Why an agenda's files are not done though those found were given. */
const GAVE_SOME: ReadonlySet<string> = new Set(["links-unread", GIVEN_IN_PART]);
async function lookAgain(state: State, ctx: CallContext, held: Held, until: number): Promise<void> {
  const job = begin(state, ctx, held, until, (tx, turn): Job | null => {
    const part = partRow(state, held.document, held.about.slice(AGAIN.length));
    const files = part === null ? undefined : kindsHeld(state, part).find(({ kind }) => kind === "agenda_files");
    // One that waits is given all its files anew, this one among them.
    const stands = files?.state;
    const isGiven = stands?.stands === "done" || (stands?.stands === "not_done" && GAVE_SOME.has(stands.why));
    if (part !== null && isGiven && isAgenda(state, held.document)) return { ...turn, part };
    finish(state, tx, held);
    return null;
  });
  if (job === null || (await giveFilesAgain(job)) === "stop") return;
  land(job, null, (tx) => finish(state, tx, held));
}

const part: Worker = {
  turn: async (state, ctx, held, until) => {
    if (held.about.startsWith(AGENDAS)) return oweAgendas(state, ctx, held);
    if (held.about.startsWith(AGAIN)) return lookAgain(state, ctx, held, until);
    return interpret(state, ctx, held, until);
  },
  end: async (state, ctx, held, code) => endOfPart(state, ctx, held, code),
};

// ---- names stated ----

const stated: Worker = {
  turn: async (state, ctx, held, until) => {
    const turn = begin(state, ctx, held, until, (tx, one, isEnded) => {
      if (isEnded) return one;
      putOff(state, tx, held, null);
      return null;
    });
    if (turn !== null) await giveStated(turn);
  },
  end: async (state, _ctx, held) => finished(state, held),
};

// ---- what is given no longer ----

type Stale = GivenRow & { readonly kind: GivenKind };
type Telling = Pick<Turn, "state" | "ctx" | "held">;
const STEP = "stale";
/** Tells a batch of things, all of one kind, to who holds them; answers its refusal's code, or `null`. */
async function tell(turn: Telling, kind: GivenKind, things: readonly Stale[]): Promise<string | null> {
  const { state, ctx, held } = turn;
  const { ops } = state.given;
  const { document } = held;
  if (kind === "names") {
    const references = things.map(({ value }) => value);
    const told = await call(ops, ctx, markReferencesStale, { document, references });
    return told.ok ? null : told.code;
  }
  if (kind === "agenda_files") {
    const told = await call(ops, ctx, markFileMembershipsStale, { memberships: things.map(({ value }) => value) });
    return told.ok ? null : told.code;
  }
  const facts = things.flatMap(({ answered }) => answered ?? []);
  const lost = things.filter(({ answered }) => answered === null);
  const told = await call(ops, ctx, markDatedFactsStale, { document, facts: [...facts, ...(await idsOf(turn, lost))] });
  return told.ok ? null : told.code;
}
/** The ids of dates whose giving was cut off before it was answered: giving a date again answers the one that is held. One
 *  that is refused was never taken. */
async function idsOf({ state, ctx, held }: Telling, dates: readonly Stale[]): Promise<readonly string[]> {
  if (dates.length === 0) return [];
  const { document } = held;
  const facts = dates.map(({ value }) => value);
  // One reason may stand no longer; another does then.
  for (const { id: requestedBy } of partsOf(state, document).flatMap((one) => reasonsOf(state, one))) {
    const again = await call(state.given.ops, ctx, recordDatedFacts, { document, requestedBy, facts });
    if (again.ok) return again.value.written.map(({ id }) => id);
  }
  return [];
}
/** Writes in a turn of telling, where the claim is still its own. Nothing of the document's text is landed or told, so it
 *  asks neither for its use nor whether it has any text: what a file withdrawn, or a register's, gave is told too. */
const write = <T>({ state, held }: Telling, does: (tx: Transaction) => T | null): T | null =>
  state.transact(null, (tx) => accept(isOurs(state, held) ? does(tx) : null)).value;
const stale: Worker = {
  turn: async (state, ctx, held, until) => {
    const turn: Telling = { state, ctx, held };
    for (;;) {
      const next = write(turn, (tx) => {
        const [first, ...others] = staleOf(state, held.document, AT_ONCE);
        if (first === undefined) {
          finish(state, tx, held);
          return null;
        }
        const things = [first, ...others.filter(({ kind }) => kind === first.kind)];
        // Such a date is found by giving it again, which is refused while the document is held.
        const isLost = first.kind === "dates" && things.some(({ answered }) => answered === null);
        if (!isLost || standing(state, ctx, held.document).is !== "held") return { kind: first.kind, things };
        putOff(state, tx, held, null);
        return null;
      });
      if (next === null) return;
      const { kind, things } = next;
      const go = tryStep(turn, STEP);
      if (go === "stop") return;
      // What could not be told stays as it was, and is told once anything is given no longer again.
      const wrong = go === "go" ? await tell(turn, kind, things) : go.spent;
      const isOver = write(turn, (tx) => {
        if (wrong !== null) {
          if (go !== "go" || failTry(state, tx, held, STEP, wrong) === "spent") finish(state, tx, held);
          return true;
        }
        passTry(tx, held, STEP);
        for (const { digest } of things) setGiven(tx, held.document, kind, digest, { state: "gone" });
        if (state.now() < until) return false;
        goOn(state, tx, held);
        return true;
      });
      if (isOver !== false) return;
    }
  },
  end: async (state, _ctx, held) => finished(state, held),
};

export const partsWorkers: Pick<Workers, "part" | "stated" | "stale"> = { part, stated, stale };
