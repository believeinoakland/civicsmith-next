// The consumer that tells whoever cited a passage that a newer copy of its document, or a new reading of it, no longer
// holds it as it was. What happened is read from the feeds of the packages beneath and kept as pairings to be compared;
// each is then compared, by `PAIRING` of `states.ts`. Nothing is kept of a comparison but what its holder was told.
import { arrivalsOf, documentFacts, documentsAt, factsChanged, filesArrived } from "@civicsmith/intake-capture";
import { readingsAfter, textsHeld } from "@civicsmith/intake-text";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, DUE_GRACE_MILLISECONDS } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type Survival, staleAfter, survivesIn } from "@civicsmith/slice-content";
import {
  type HeldQuestion,
  heldChangesAfter,
  heldQuestion,
  legsNaming,
  versionRole,
} from "@civicsmith/slice-question-keeping";
import { PHASE } from "./citations.ts";
import { CADENCE, inOrder, WEIGHED_MAX } from "./order.ts";
import {
  begun,
  foundAgain,
  happened,
  noticed,
  type Pair,
  type Paired,
  type PairingEvent,
  pairedOf,
  revived,
  type Said,
} from "./pairings.ts";
import { newerThan, type Passage, passageOf, pieceOf } from "./passages.ts";
import { keep, runIn, type State } from "./state.ts";
import { PAIRED } from "./tables.ts";
import { accept } from "./values.ts";

/** How much of one feed, and how many pairings, one firing takes. */
const FEED_BATCH = 50;
const COMPARED_BATCH = 20;

// ---- what happened ----

/** Every leg on a passage of a document, wherever a question holds it, those withdrawn among them. */
function* citing(state: State, document: string): Generator<{ readonly pair: Pair; readonly passage: Passage }> {
  let after: number | null = null;
  do {
    const page: ReturnType<typeof legsNaming> = legsNaming(state.given.held, document as Id<string>, after, 200);
    for (const { question, leg, target, through } of page.legs)
      if (!through && target.kind === "content" && target.document === document)
        yield { pair: { question, leg, document }, passage: target };
    after = page.next;
  } while (after !== null);
}
const pairFor = (state: State, { question, leg, document }: Pair): Paired | null =>
  state
    .rows(sql`SELECT * FROM ${PAIRED} WHERE question = ${question} AND leg = ${leg} AND document = ${document}`)
    .map(pairedOf)[0] ?? null;

/** When a leg was first cited of those the question holds under its key, in milliseconds. */
const citedAt = ({ live, versions, withdrawn }: HeldQuestion, key: string): number =>
  Math.min(
    ...[live, ...versions]
      .flatMap(({ legs }) => legs)
      .concat(withdrawn.map(({ leg }) => leg))
      .filter(({ leg }) => leg === key)
      .map(({ at }) => Date.parse(at)),
  );
/** A copy that came in, or was served again, is newer now than some that are cited at its address. One that was held
 *  before a leg was cited is compared with it only where it is the newest, as `changed` has it: a copy put back reads of
 *  every arrival again. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
function served(state: State, tx: Transaction, document: Id<string>): void {
  const address = documentFacts(state.given.capturing, [document])[0]?.address ?? null;
  if (address === null) return;
  const came = Date.parse(arrivalsOf(state.given.capturing, document).at(-1)?.at ?? "");
  for (const older of documentsAt(state.given.capturing, address)) {
    if (older === document) continue;
    const legs = [...citing(state, older)];
    const newer = legs.length === 0 ? [] : newerThan(state, older);
    if (!newer.includes(document)) continue;
    for (const { pair } of legs) {
      const question = heldQuestion(state.given.held, state.given.whole(), pair.question);
      if (question.ok && (newer[0] === document || came >= citedAt(question.value, pair.leg)))
        begun(state, tx, { ...pair, document }, null);
    }
  }
}
/** A document's own text is another than it was for a passage cited of it, or was cleared. */
function ownText(state: State, tx: Transaction, pair: Pair, said: Said | null): void {
  const kept = pairFor(state, pair);
  if (kept === null) begun(state, tx, pair, said);
  else foundAgain(state, tx, kept, said);
}
/** A document was read, or its text cleared: what was compared with it is compared anew. */
function read(state: State, tx: Transaction, document: string, isCleared: boolean): void {
  if (isCleared) for (const { pair } of citing(state, document)) ownText(state, tx, pair, "text_cleared");
  const kept = state.rows(sql`SELECT * FROM ${PAIRED} WHERE document = ${document} ORDER BY n`).map(pairedOf);
  for (const one of kept) foundAgain(state, tx, one, null);
}
/** A question changed: its legs may be new, or back, on a copy that newer ones are held of already, of which the newest
 *  says how the passage stands now, or on a reading that was replaced. */
function changed(state: State, tx: Transaction, id: string): void {
  const question = heldQuestion(state.given.held, state.given.whole(), id);
  if (!question.ok) return;
  const { live, versions } = question.value;
  const legs = [live, ...versions.filter((one) => versionRole(one).counts)].flatMap((basis) => basis.legs);
  const newest = new Map<string, string | null>();
  for (const leg of new Map(legs.map((one) => [one.leg as string, one])).values()) {
    const passage = passageOf(leg);
    if (!passage.ok) continue;
    const { document } = passage.value;
    const pair = { question: id, leg: leg.leg };
    const known = newest.get(document);
    const copy = known === undefined ? (newerThan(state, document)[0] ?? null) : known;
    newest.set(document, copy);
    if (copy !== null) begun(state, tx, { ...pair, document: copy }, null);
    if (pieceOf(state, state.given.whole(), passage.value)?.current === false)
      begun(state, tx, { ...pair, document }, null);
  }
  revived(state, tx, id);
}

/** One feed read here: what happened since a position, and what is made of it. Each takes a batch and its position in
 *  one commit, and what is taken twice is kept once. */
type Feed = {
  readonly name: string;
  /** Takes what came since, at most so much, into the transaction, or none where it is `null`; answers the position to
   *  read on from, `null` where nothing came. */
  readonly take: (state: State, tx: Transaction | null, after: number | null, limit: number) => number | null;
};
const feedOf = <T extends { readonly position: number }>(
  name: string,
  since: (state: State, after: number | null, limit: number) => readonly T[],
  take: (state: State, tx: Transaction, came: readonly T[]) => void,
): Feed => ({
  name,
  take: (state, tx, after, limit) => {
    const came = since(state, after, limit);
    if (tx !== null) take(state, tx, came);
    return came.at(-1)?.position ?? null;
  },
});
/** The changes of a question by which a leg may be new there, or back. */
const LEGS_MAY_BE_NEW: readonly string[] = ["state", "basis", "version"];
const FEEDS: readonly Feed[] = [
  feedOf(
    "files",
    ({ given }, after, limit) => filesArrived(given.capturing, after as never, limit).files,
    (state, tx, came) => {
      for (const one of came) if (one.is === "document" && one.sound) served(state, tx, one.document);
    },
  ),
  feedOf(
    "facts",
    ({ given }, after, limit) => factsChanged(given.capturing, after as never, limit).changed,
    (state, tx, came) => {
      for (const one of came) served(state, tx, one.document);
    },
  ),
  feedOf(
    "readings",
    ({ given }, after, limit) => readingsAfter(given.text, after as never, limit).readings,
    (state, tx, came) => {
      for (const one of came) read(state, tx, one.document, one.reading === null && one.before !== null);
    },
  ),
  feedOf(
    "stale",
    ({ given }, after, limit) => staleAfter(given.contents, after as never, limit).stale,
    (state, tx, came) => {
      for (const { document, address } of came)
        for (const { pair, passage } of citing(state, document))
          if (passage.address === address) ownText(state, tx, pair, null);
    },
  ),
  feedOf(
    "questions",
    ({ given }, after, limit) => heldChangesAfter(given.held, after as never, limit).changes,
    (state, tx, came) => {
      const those = came.filter(({ what }) => LEGS_MAY_BE_NEW.includes(what)).map(({ question }) => question);
      for (const question of new Set(those)) changed(state, tx, question);
    },
  ),
];
const readTo = (state: State, { name }: Feed): number | null => {
  const held = state.kept(name);
  return held === null ? null : Number(held);
};

// ---- comparing ----

type Survives = Awaited<ReturnType<typeof survivesIn>>;
/** Why it can't be told for now alone: the copy is still being brought into use or read. */
const PASSING: readonly string[] = ["there_held", "there_unread", "there_being_read"];

/** What a comparison finds, and what the holder is then told; `isPassing` where time may tell more. `gone` is a
 *  passage or a copy held no longer, of which there is nothing to say. */
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
function finding(
  survives: Survives,
  isCleared: boolean,
): { readonly event: PairingEvent; readonly said: Said | null; readonly isPassing: boolean } | "gone" {
  if (isCleared) return { event: "untellable", said: "text_cleared", isPassing: false };
  if (!survives.ok)
    return survives.code === "document_not_in_use"
      ? { event: "untellable", said: "undetermined", isPassing: true }
      : "gone";
  const by: { readonly [G in Survival["grade"]]: readonly [PairingEvent, Said | null] } = {
    A: ["stands", null],
    B: ["stands", null],
    C: ["moved", "changed"],
    not_found: ["moved", "not_found"],
    undetermined: ["untellable", "undetermined"],
  };
  const [event, said] = by[survives.value.grade];
  return { event, said, isPassing: survives.value.grade === "undetermined" && PASSING.includes(survives.value.why) };
}

/** Whether a document's own text was cleared and none is held now. While the document is out of use nobody can be
 *  told how its text stands, and what the feed of readings said of it holds. */
function isTextCleared(state: State, one: Paired, own: string): boolean {
  if (one.document !== own) return false;
  const [held] = textsHeld(state.given.text, state.given.whole(), [own as Id<string>]);
  if (held == null) return false;
  if (held === "held") return one.said === "text_cleared";
  return typeof held === "string" || held.stands !== "read";
}

/** Compares one pairing, and writes what came of it unless something else was written of it meanwhile. */
async function compared(state: State, one: Paired): Promise<void> {
  const ctx = state.given.whole();
  const question = heldQuestion(state.given.held, ctx, one.question);
  const holds = question.ok ? noticed(state, question.value, one.leg) : null;
  const passage = holds === null ? null : passageOf(holds.leg);
  const found =
    passage?.ok !== true
      ? null
      : finding(
          await survivesIn(state.given.contents, ctx, passage.value, one.document as Id<string>),
          isTextCleared(state, one, passage.value.document),
        );
  state.transact(null, (tx) => {
    const now = state.rows(sql`SELECT * FROM ${PAIRED} WHERE n = ${one.n}`).map(pairedOf)[0];
    if (now === undefined || now.state !== one.state || now.looks !== one.looks) return accept(null);
    if (!question.ok || found === "gone") return accept(runIn(tx, sql`DELETE FROM ${PAIRED} WHERE n = ${one.n}`));
    const waited = state.ms() - Date.parse(one.at);
    const looksAgain = (looks: number | null) =>
      accept(runIn(tx, sql`UPDATE ${PAIRED} SET look_at = ${looks} WHERE n = ${one.n}`));
    // Every version with the leg is hidden or rejected, or the leg is withdrawn: it waits for one that is back.
    if (found === null) return looksAgain(one.state === "to_compare" ? null : state.ms() + Math.max(CADENCE, waited));
    // A copy still being looked over or read is no matter to tell of in its first day.
    if (found.isPassing && one.state === "to_compare" && waited < CADENCE)
      return looksAgain(Date.parse(one.at) + CADENCE);
    // What can't be told yet is asked again, each time after as long as it has waited, so that it costs ever less.
    const next = found.isPassing ? state.ms() + Math.max(CADENCE, one.state === "undetermined" ? waited : 0) : null;
    return accept(happened(state, tx, one, found.event, found.said, next));
  });
}

// ---- the consumer ----

/** When there is something to do: now, where a feed has more or a pairing is due; else when the next is. */
function wanted(state: State, now: Instant): Instant | null {
  if (FEEDS.some((feed) => feed.take(state, null, readTo(state, feed), 1) !== null)) return now;
  const [next] = state.rows(sql`SELECT min(look_at) AS at FROM ${PAIRED}`);
  const at = next?.at ?? null;
  return at === null ? null : instantAt(Number(at), "millisecond");
}

// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const newerConsumer = (state: State): ConsumerSpec => ({
  name: "inquiry-newer",
  phase: PHASE,
  // canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
  wake: (now) => wanted(state, now),
  due: (now) => wanted(state, now),
  holdsItself: false,
  async run() {
    let isDone = false;
    for (const feed of FEEDS) {
      const after = readTo(state, feed);
      if (feed.take(state, null, after, 1) === null) continue;
      state.transact(null, (tx) => {
        const next = feed.take(state, tx, after, FEED_BATCH);
        if (next !== null) keep(tx, feed.name, next);
        return accept(null);
      });
      isDone = true;
    }
    const due = state
      .rows(
        sql`SELECT * FROM ${PAIRED} WHERE look_at <= ${state.ms() + DUE_GRACE_MILLISECONDS} ORDER BY look_at, n LIMIT ${WEIGHED_MAX}`,
      )
      .map(pairedOf)
      .map((one) => ({ ...one, since: one.looks ?? 0 }));
    const batch = inOrder(state, due).slice(0, COMPARED_BATCH);
    for (const one of batch) await compared(state, one);
    return { endedRows: isDone || batch.length > 0 };
  },
});
