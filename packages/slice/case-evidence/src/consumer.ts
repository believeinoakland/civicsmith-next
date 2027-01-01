// The one consumer, `case-evidence`: it removes what was decided here of a document or an observation once that was
// expunged. It goes through each project that keeps anything, by a position of its own in each feed for each project,
// deals with the rows before it moves the position, and may be stopped at any instant or run twice.
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import {
  type Actor,
  askHoldOf,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import { observationsChangedAfter } from "@civicsmith/slice-content";
import { keep, moved, runIn, type State, textName } from "./state.ts";
import {
  ASKED_AGAIN,
  CREDIT,
  CREDIT_ASK,
  CREDIT_SIGHT,
  CREDIT_WORDS,
  EXPUNGED,
  KEPT,
  KNOWS,
  KNOWS_WORDS,
  LEFT_OUT,
  LOOK,
  MOVED,
  TOKEN,
  WHOSE,
} from "./tables.ts";
import { accept, must } from "./values.ts";

const BATCH = 20;
type Gone = { readonly material: string; readonly ground: ExpungeGround; readonly by: Actor } | null;
/** A feed: the next things expunged after a position kept as text, each with the position it leaves. One that tells of
 *  something else gives `null` for it, so that the position goes on. */
type Feed = {
  readonly name: string;
  readonly after: (
    state: State,
    position: string | null,
    limit: number,
  ) => readonly { readonly position: number; readonly gone: Gone }[];
};
const FEEDS: readonly Feed[] = [
  {
    name: "documents gone",
    after: (state, position, limit) =>
      documentsGone(
        state.given.withholding,
        (position === null ? null : Number(position)) as Parameters<typeof documentsGone>[1],
        limit,
      ).gone.map((one) => ({
        position: one.position,
        gone: { material: one.document, ground: one.ground, by: one.by },
      })),
  },
  {
    name: "observations changed",
    after: (state, position, limit) =>
      observationsChangedAfter(
        state.given.contents,
        (position === null ? null : Number(position)) as Parameters<typeof observationsChangedAfter>[1],
        limit,
      ).changes.map((one) => ({
        position: one.position,
        gone: one.did === "expunged" ? { material: one.observation, ground: one.ground, by: one.by } : null,
      })),
  },
];

/** The projects that keep anything here. One that keeps nothing has nothing to remove, and asks for no wake. */
const keeping = (state: State): readonly string[] =>
  state.given.everyProject().filter((project) => {
    const [row] = state.rows(project, sql`SELECT 1 AS held FROM ${MOVED} WHERE project = ${project} LIMIT 1`);
    return row !== undefined || state.kept(project, "secret") !== null;
  });
const owed = (state: State): readonly { readonly project: string; readonly feed: Feed }[] =>
  keeping(state).flatMap((project) =>
    FEEDS.filter((feed) => feed.after(state, state.kept(project, feed.name), 1).length > 0).map((feed) => ({
      project,
      feed,
    })),
  );

/** Removes every row here that names a thing expunged, its members' words with a tombstone each, on the ground and by
 *  the member of the expunging itself. What a published edition showed of a level stays: a past edition stands. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
function remove(state: State, tx: Transaction, project: string, gone: NonNullable<Gone>, hold: HoldAnswer) {
  const { material, ground, by } = gone;
  const removeWords = (table: typeof KNOWS_WORDS, rows: readonly Row[]): string | null => {
    for (const { act } of rows) {
      const left = expunge(tx, table, { project, act: Number(act) }, ground, by, hold);
      if (!left.ok && left.code !== "nothing_to_expunge") return left.code;
    }
    return null;
  };
  const drafts = runIn(
    tx,
    sql`SELECT draft FROM ${LOOK} WHERE project = ${project} AND document = ${material} UNION SELECT draft FROM ${LEFT_OUT} WHERE project = ${project} AND document = ${material} UNION SELECT draft FROM ${KNOWS} WHERE project = ${project} AND material = ${material} UNION SELECT draft FROM ${CREDIT} WHERE project = ${project} AND kind IN ('observation', 'attested') AND thing = ${material}`,
  );
  const stopped =
    removeWords(
      KNOWS_WORDS,
      runIn(tx, sql`SELECT act FROM ${KNOWS} WHERE project = ${project} AND material = ${material}`),
    ) ??
    removeWords(
      CREDIT_WORDS,
      runIn(
        tx,
        sql`SELECT act FROM ${CREDIT} WHERE project = ${project} AND kind IN ('observation', 'attested') AND thing = ${material}`,
      ),
    );
  if (stopped !== null) return { ok: false, code: stopped } as const;
  runIn(tx, sql`DELETE FROM ${KNOWS} WHERE project = ${project} AND material = ${material}`);
  runIn(
    tx,
    sql`DELETE FROM ${CREDIT} WHERE project = ${project} AND kind IN ('observation', 'attested') AND thing = ${material}`,
  );
  runIn(
    tx,
    sql`DELETE FROM ${CREDIT_ASK} WHERE project = ${project} AND kind IN ('observation', 'attested') AND thing = ${material}`,
  );
  runIn(tx, sql`DELETE FROM ${CREDIT_SIGHT} WHERE project = ${project} AND document = ${material}`);
  runIn(tx, sql`DELETE FROM ${WHOSE} WHERE project = ${project} AND (id = ${material} OR document = ${material})`);
  // The digests of its covered text, each under a name of its own (`keepTextCopy`).
  const text = textName(material, "");
  runIn(tx, sql`DELETE FROM ${KEPT} WHERE project = ${project} AND substr(name, 1, ${text.length}) = ${text}`);
  for (const table of [LOOK, LEFT_OUT, ASKED_AGAIN, TOKEN])
    runIn(tx, sql`DELETE FROM ${table} WHERE project = ${project} AND document = ${material}`);
  for (const { draft } of drafts) {
    const position = moved(state, tx, project, { draft: String(draft), did: "expunged", material });
    runIn(
      tx,
      sql`INSERT INTO ${EXPUNGED} (project, position, draft, place, ground, by_actor, at, hold) VALUES (${project}, ${position}, ${String(draft)}, 'material', ${ground.ground}, ${by}, ${state.instant()}, ${heldAs(hold)})`,
    );
  }
  return accept(true);
}
/** How a litigation hold stood as something was expunged, as the rows and the feed of it say. */
export const heldAs = (hold: HoldAnswer): "in_place" | "unknown" | null =>
  hold.stands === false ? null : hold.stands === null ? "unknown" : "in_place";

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:aqe6nw — What a consumer costs a team
export const goneConsumer = (state: State): ConsumerSpec => ({
  name: "case-evidence",
  // After the packages whose feeds it reads.
  phase: must(parsePhase(6), "the phase"),
  // Both are asked afresh from what is held, never remembered; with nothing owed it wants no alarm.
  wake: (now: Instant) => (owed(state).length > 0 ? now : null),
  due: () => (owed(state).length > 0 ? "every_firing" : null),
  holdsItself: false,
  async run() {
    let ended = false;
    for (const { project, feed } of owed(state))
      for (const { position, gone } of feed.after(state, state.kept(project, feed.name), BATCH)) {
        // What follows a removal goes the way that one went, and waits for nothing.
        const follows = gone === null ? {} : { ground: gone.ground.ground, follows: gone.material as Id<string> };
        const done = await askHoldOf(state.store(project), { over: { form: "whole" }, ...follows }, (hold) =>
          state.transact(null, project, (tx) => {
            const removed = gone === null ? accept(true) : remove(state, tx, project, gone, hold);
            if (!removed.ok) return removed;
            keep(tx, project, feed.name, position);
            return accept(true);
          }),
        );
        // One that a hold stops waits for its end: it isn't marked, so a later run tries it, and nothing after it is
        // taken before.
        if (!done.ok) break;
        ended = true;
      }
    return { endedRows: ended };
  },
});
