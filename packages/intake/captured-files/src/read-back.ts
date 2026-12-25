// The consumer that reads a file made of parts back whole, before it is given to be judged; and makes it again from its
// parts where it is not its digest's bytes. How far it came stands with the file, so a run goes on from there.
import { startSha256 } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { abandonFile, readFile, sql } from "@civicsmith/kernel-store";
import { type Begun, begunOf, madeOf, make, partsMake, saveUpload, snapshot } from "./begun.ts";
import { removeWrong } from "./bytes.ts";
import { afterRest, claimed, type Ended, restsUntil } from "./resting.ts";
import { type FileRow, fileOf, fileRow, giveAnew, keep, runIn, type State, settle } from "./state.ts";
import { BEGUN, FILE } from "./tables.ts";
import { must } from "./values.ts";

const NAME = "capture-read-back";
/** The most bytes one run reads or puts, and at a time. */
const PER_RUN = 128 * 1024 * 1024;
const WINDOW = 8 * 1024 * 1024;
/** What `read_to` is while a file is being made again. */
const MADE_AGAIN = -1;

/** The position at the last firing. A file given since then wants a firing, whoever judges it. */
const FIRED = "position at the last firing";
const isNewsOwed = (state: State): boolean => state.lastGiven() > Number(state.kept(FIRED) ?? 0);

/** The file that has waited longest to be read back. */
function nextUnread(state: State): FileRow | null {
  const [row] = state.rows(sql`SELECT * FROM ${FILE} WHERE state = 'unread' ORDER BY since LIMIT 1`);
  return row === undefined ? null : fileRow(row);
}

/** What a step on one file came to: the file is as it should be, or another was taken for it; it goes on another time;
 *  or the files could not be reached. */
type Step = "settled" | "goes_on" | "files_unavailable";
type Budget = { left: number };

/** Whether a file still waits where a step left it: another act may have settled or cleared it meanwhile. */
const standsAt = (state: State, { capture, readTo }: FileRow): boolean => {
  const now = fileOf(state, capture);
  return now?.state === "unread" && now.readTo === readTo;
};
const setRead = (state: State, { capture }: FileRow, readTo: number, hash: string | null): void =>
  state.write(
    (tx) =>
      void runIn(
        tx,
        sql`UPDATE ${FILE} SET read_to = ${readTo}, read_hash = ${hash} WHERE capture = ${capture} AND state = 'unread'`,
      ),
  );

async function readBack(state: State, file: FileRow, budget: Budget): Promise<Step> {
  let at = file;
  if (at.readTo === MADE_AGAIN) return makeAgain(state, at, budget);
  while (at.readTo < at.bytes) {
    const length = Math.min(WINDOW, at.bytes - at.readTo);
    if (budget.left < length) return "goes_on";
    budget.left -= length;
    const read = await readFile(state.given.files, at.capture, { offset: at.readTo, length });
    if (!standsAt(state, at)) return "settled";
    if (!read.ok && read.code === "files_unavailable") return read.code;
    if (!read.ok || read.value.size !== at.bytes || read.value.bytes.length !== length)
      return notItsOwn(state, at, budget);
    const hash = startSha256(at.readHash === null ? undefined : snapshot(at.readHash))
      .update(read.value.bytes)
      .snapshot();
    at = { ...at, readTo: at.readTo + length, readHash: hash };
    setRead(state, at, at.readTo, hash);
  }
  const digest = startSha256(at.readHash === null ? undefined : snapshot(at.readHash)).digest();
  if (digest !== at.capture) return notItsOwn(state, at, budget);
  state.write((tx) => settle(state, tx, at, "held"));
  return "settled";
}

// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
/** Goes on with a file whose bytes are not its digest's: it is made again from parts that make that digest, and where
 *  none do, what is held stays as it is and is said to be altered. */
async function notItsOwn(state: State, file: FileRow, budget: Budget): Promise<Step> {
  for (const begun of madeOf(state, file.capture)) {
    const isSound = await partsMake(state, begun, file.capture);
    if (!standsAt(state, file)) return "settled";
    if (isSound === null) return "files_unavailable";
    if (!isSound) {
      partsDone(state, begun);
      continue;
    }
    // What stands of an earlier putting of this whole is let go, or it would count as put again.
    if (begun.upload !== null) {
      if (!(await abandonFile(state.given.files, begun.upload)).ok) return "files_unavailable";
      saveUpload(state, begun, null);
    }
    if (!standsAt(state, file)) return "settled";
    if (!(await removeWrong(state, file.capture))) return "files_unavailable";
    if (!standsAt(state, file)) return "settled";
    state.write((tx) => giveAnew(tx, file.capture));
    setRead(state, file, MADE_AGAIN, null);
    return makeAgain(state, { ...file, readTo: MADE_AGAIN, readHash: null }, budget);
  }
  state.write((tx) => {
    giveAnew(tx, file.capture);
    settle(state, tx, file, "altered");
  });
  return "settled";
}
/** Marks a file begun as one whose parts are needed no more. */
const partsDone = (state: State, { begun }: Begun): void =>
  state.write(
    (tx) =>
      void runIn(
        tx,
        sql`UPDATE ${BEGUN} SET state = 'done', clear_at = ${state.instant()} WHERE begun = ${begun} AND state = 'made'`,
      ),
  );

async function makeAgain(state: State, file: FileRow, budget: Budget): Promise<Step> {
  const [begun] = madeOf(state, file.capture);
  // With no parts left the file is read again, and found to be what it is.
  const made = begun === undefined ? "mismatch" : await make(state, begun.begun, file.capture, budget.left);
  budget.left = Math.max(0, budget.left - file.bytes);
  if (!standsAt(state, file)) return "settled";
  if (made === "files_unavailable") return made;
  if (made === "more") return "goes_on";
  if (made === "mismatch" && begun !== undefined) partsDone(state, begun);
  const now = begun === undefined ? null : begunOf(state, begun.begun);
  if (now?.state === "made") saveUpload(state, now, null);
  setRead(state, file, 0, null);
  return "settled";
}

async function run(state: State): Promise<Ended> {
  const budget: Budget = { left: PER_RUN };
  let endedRows = false;
  for (let file = nextUnread(state); file !== null && budget.left > 0; file = nextUnread(state)) {
    const step = await readBack(state, file, budget);
    if (step === "files_unavailable") return { endedRows, isReachable: false };
    endedRows = true;
    if (step === "goes_on") break;
  }
  return { endedRows, isReachable: true };
}

export function readBackConsumer(state: State): ConsumerSpec {
  const wants = (now: ReturnType<State["instant"]>) =>
    isNewsOwed(state) ? now : afterRest(state, NAME, now, nextUnread(state) === null ? null : now);
  return {
    name: NAME,
    // Before whatever judges files, so that what is read back here is judged in the same firing.
    phase: must(parsePhase(1), "the phase"),
    wake: wants,
    due: wants,
    holdsItself: false,
    async run(_ctx, began) {
      const isNews = isNewsOwed(state);
      if (isNews) state.write((tx) => keep(tx, FIRED, state.lastGiven()));
      if (restsUntil(state, NAME, began) !== null || nextUnread(state) === null) return { endedRows: isNews };
      const endedRows = await claimed(state, NAME, () => run(state));
      return { endedRows: endedRows || isNews };
    },
  };
}
