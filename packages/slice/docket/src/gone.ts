// The consumer by which what was suggested of a document goes with it, on the same ground and by whoever expunged it:
// nobody sees such a suggestion any more, to expunge it themselves. What a filing states is the members' to expunge.
import { type CaptureFeedPosition, documentsGone } from "@civicsmith/intake-capture";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import { askHold, expunge, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { underHoldIn } from "./removing.ts";
import { keep, PHASE, type State } from "./state.ts";
import { DECIDED_WORDS, SUGGESTED } from "./tables.ts";
import { accept } from "./values.ts";

const BATCH = 20;
const DAY = 86_400_000;
/** How far the feed was read, and what a litigation hold stopped, which is kept apart and tried again each day, so that
 *  it holds back no other. */
const TAKEN = "suggestions gone";
const HELD_BACK = "suggestions held back";
type Gone = Pick<ReturnType<typeof documentsGone>["gone"][number], "document" | "ground" | "by">;
type HeldBack = { readonly again: Instant; readonly gone: readonly Gone[] };

const goneAfter = (state: State, limit: number) => {
  const after = state.kept(TAKEN);
  return documentsGone(state.given.capturing, after === null ? null : (Number(after) as CaptureFeedPosition), limit)
    .gone;
};
const heldBack = (state: State): HeldBack | null => JSON.parse(state.kept(HELD_BACK) ?? "null");

/** Takes what was suggested of one document; `done` marks it so in the same commit. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const takeSuggested = (state: State, { document, ground, by }: Gone, done: (tx: Transaction) => void) =>
  askHold(state.given.store, { form: "bundle", bundle: document }, (hold) =>
    state.transact(null, (tx) => {
      const rows = state.rows(
        sql`SELECT proposal FROM ${SUGGESTED} WHERE document = ${document} UNION SELECT proposal FROM ${DECIDED_WORDS} WHERE document = ${document}`,
      );
      let isStopped = false;
      for (const row of rows) {
        const proposal = String(row.proposal) as WorkProposalId;
        const left = [SUGGESTED, DECIDED_WORDS].map((table) => expunge(tx, table, { proposal }, ground, by, hold));
        const code = left.flatMap((one) => (one.ok || one.code === "nothing_to_expunge" ? [] : one.code))[0];
        if (code === undefined) underHoldIn(state, tx, { suggestion: proposal }, ground.ground, by, hold);
        else if (code === "hold_in_place" || code === "hold_unknown") isStopped = true;
        else throw new TypeError(`docket: an expunging was refused (${code})`);
      }
      const others = (heldBack(state)?.gone ?? []).filter((one) => one.document !== document);
      const gone = isStopped ? [...others, { document, ground, by }] : others;
      const again = instantAt(Date.parse(state.instant()) + DAY, "millisecond");
      keep(tx, HELD_BACK, JSON.stringify(gone.length === 0 ? null : { again, gone }));
      done(tx);
      return accept(true);
    }),
  );

export const expungedConsumer = (state: State): ConsumerSpec => {
  const waits = () => goneAfter(state, 1).length > 0;
  const again = () => heldBack(state)?.again ?? null;
  return {
    name: "docket-expunged",
    phase: PHASE,
    wake: (now) => (waits() ? now : again()),
    due: () => (waits() ? "every_firing" : again()),
    holdsItself: false,
    async run() {
      const held = heldBack(state);
      if (held !== null && held.again <= state.instant())
        for (const one of held.gone) await takeSuggested(state, one, () => {});
      const gone = goneAfter(state, BATCH);
      for (const one of gone) await takeSuggested(state, one, (tx) => keep(tx, TAKEN, one.position));
      return { endedRows: gone.length > 0 };
    },
  };
};
