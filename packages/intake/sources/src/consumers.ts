// What hangs on the alarm for sources: following what changed in the inbox and which documents are gone, and telling of
// what a member's act changed. It works out what is due from rows alone, does what has waited longest first, a batch at a
// time, and leaves nothing a second run would double.
import type { CaptureFeedPosition } from "@civicsmith/intake-capture";
import { itemsChanged, itemsKnown, releaseSender, type SourceFeedPosition } from "@civicsmith/intake-inbox";
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerRun, type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { askHoldOf, sql, type Transaction } from "@civicsmith/kernel-store";
import { judgeDoubts } from "./doubts.ts";
import { forgetGenuine } from "./genuine.ts";
import { must } from "./outcome.ts";
import { runIn, type SourcesState, setPlace } from "./state.ts";
import { CONSENT, DETAIL, ENTRY, GIVER, KNOWING } from "./tables.ts";
import { documentsOf, givenByThoseIn, hasTelling, runTelling, tell, tellMade } from "./telling.ts";
import { isSet } from "./values.ts";
import { itemOf, senderHeld } from "./view.ts";

/** How many of each kind of thing one run takes from a feed. */
const BATCH = 50;

const goneNext = (state: SourcesState, limit: number) =>
  documentsGone(state.given.withholding, state.place("gone") as CaptureFeedPosition | null, limit).gone;

/** Removes what was said to show a document genuine that is gone, and says what it changes of the documents beside it
 *  and made from it. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
async function followGone(state: SourcesState): Promise<void> {
  for (const { position, document, ground } of goneNext(state, BATCH)) {
    // It goes the way that the document went, and nothing stops it here.
    const asking = { over: { form: "whole" }, ground: ground.ground, follows: document } as const;
    await askHoldOf(state.given.store, asking, () =>
      state.write(null, (tx) => {
        forgetGenuine(state, tx, document);
        // What was public by that document is public by it no longer.
        tell(tx, [...new Set(givenByThoseIn(state, document))], false);
        // Who gave it can no longer all be told, nor so who gave what was made from it.
        tellMade(tx, document);
        setPlace(tx, "gone", position);
      }),
    );
  }
}

const itemsNext = (state: SourcesState, limit: number) =>
  itemsChanged(state.given.inbox, state.place("items") as SourceFeedPosition | null, limit).changed;

/** Says of what changed in the inbox what it changes of the documents behind which its sender stands, or whoever is one
 *  with them; and lets go each sender whose last item was cleared. That two are one may show at any time, as their secret
 *  comes again, and then what the one took back reaches what the other consented to. */
// canon:jp8djv — A withdrawal waiting in the inbox holds publication
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
async function followItems(state: SourcesState): Promise<boolean> {
  const changed = itemsNext(state, BATCH);
  const last = changed.at(-1);
  if (last === undefined) return true;
  const follow = (mayLetGo: boolean) =>
    state.write(null, (tx) => {
      const documents = new Set(changed.flatMap(({ document }) => (document === null ? [] : [document as string])));
      const answered = new Set<string>();
      const gone = new Set<Id<"SRC">>();
      let isOneOfSeveral = false;
      for (const source of new Set(changed.flatMap(({ source }) => (source === null ? [] : [source])))) {
        const same = senderHeld(state, source)?.same ?? [];
        const items = changed.filter((one) => one.source === source).map(({ item }) => itemOf(state, item));
        if (same.length > 0) isOneOfSeveral = true;
        if (same.length > 0 || items.some((item) => item?.kind === "answer"))
          for (const one of [source, ...same]) answered.add(one);
        if (items.includes(null)) gone.add(source);
      }
      if (isOneOfSeveral) judgeDoubts(state, tx);
      for (const source of answered) for (const document of documentsOf(state, source)) documents.add(document);
      tell(tx, [...documents], false);
      // Where the holds can't be read nobody is let go, since no copy would stay: all of it is followed again then.
      if (!mayLetGo) return false;
      for (const source of gone) letGo(state, tx, source);
      setPlace(tx, "items", last.position);
      return true;
    });
  // A sender goes after their last item, which a locked copy may keep: then it keeps who sent it too.
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  if (changed.some(({ source, item }) => source !== null && itemOf(state, item) === null))
    return askHoldOf(state.given.store, { over: { form: "whole" } }, (hold, isJudged) =>
      follow(!isJudged || hold.stands !== null),
    );
  return follow(true);
}

/** Lets go a sender who can't be known again and of whom no item is left, once nothing is held of them here. One of whom
 *  members only said whether they know them is kept for those members alone: to everyone else it is gone, so that nobody
 *  learns that somebody said so. */
// canon:m3nb22 — A count is a disclosure
function letGo(state: SourcesState, tx: Transaction, source: Id<"SRC">): void {
  const sender = senderHeld(state, source);
  if (sender === null || sender.pseudonym !== null || !sender.openly) return;
  if (itemsKnown(state.given.inbox, { source }).length > 0) return;
  const [left] = runIn(
    tx,
    sql`SELECT (EXISTS (SELECT 1 FROM ${ENTRY} WHERE source = ${source}) OR EXISTS (SELECT 1 FROM ${CONSENT} WHERE source = ${source}) OR EXISTS (SELECT 1 FROM ${GIVER} WHERE source = ${source}) OR EXISTS (SELECT 1 FROM ${DETAIL} WHERE link_to = ${source})) AS held, EXISTS (SELECT 1 FROM ${KNOWING} WHERE source = ${source}) AS said`,
  );
  if (!isSet(left?.held)) releaseSender(state.given.inbox, tx, source, isSet(left?.said) ? "unseen" : "nothing");
}

/** Whether there is anything to follow or to tell. */
const isDue = (state: SourcesState): boolean =>
  state.isMoved() || goneNext(state, 1).length > 0 || itemsNext(state, 1).length > 0 || hasTelling(state);

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export function consumersOf(state: SourcesState): readonly ConsumerSpec[] {
  const wake = (now: Instant): Instant | null => (isDue(state) ? now : null);
  return [
    {
      name: "sources-tell",
      phase: must(parsePhase(3), "a consumer's phase"),
      wake,
      due: wake,
      run: async (ctx): Promise<ConsumerRun> => {
        const endedRows = isDue(state);
        if (endedRows) state.begin();
        await followGone(state);
        const isFollowed = await followItems(state);
        runTelling(state, ctx);
        // What waits for the holds to be read isn't tried again at once.
        return { endedRows: endedRows && isFollowed };
      },
      holdsItself: false,
    },
  ];
}
