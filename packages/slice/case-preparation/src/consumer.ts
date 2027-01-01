// The one consumer, `prepared-cases`: it looks again at each case that still has its check or its text, writes for good
// that one is void, clears the texts that no read may give, and closes what was published. Where a case stands is
// judged at every read, so nobody waits for it. It may be stopped at any instant or run twice.
import type { Instant } from "@civicsmith/kernel-grammar";
import { instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { close, tellOwed } from "./ending.ts";
import { type Held, heldBy, rulesMoved, stateOf } from "./held.ts";
import { deal } from "./settling.ts";
import type { State } from "./state.ts";
import { DEALT, ENDED } from "./tables.ts";
import { accept, must } from "./values.ts";
import { clearText, goAsWent, writeVoid } from "./voiding.ts";

/** The most cases one firing looks at: each is held against every feed, and against the published record whole. */
const BATCH = 10;
const MINUTE = 60 * 1000;
/** How often a case is looked at in a firing that somebody else's work brings: often enough that a text is cleared
 *  soon, and not at every firing. */
const AT_A_FIRING = 10 * MINUTE;
/** How often it asks for a firing of its own, for what no feed tells and for a hold that ended untold. */
// canon:aqe6nw — What a consumer costs a team
const OF_ITS_OWN = 24 * 60 * MINUTE;

type Waiting = { readonly project: string; readonly preparation: string; readonly from: number };
/** Every case still gone over, with the instant from which it is looked at, the longest unseen first. One that was void
 *  already when it was last looked at has its text under a hold, and is looked at once a day alone. */
const waiting = (state: State, wait: number): readonly Waiting[] =>
  state.given
    .everyProject()
    .flatMap((project) =>
      state
        .rows(
          project,
          sql`SELECT d.preparation, d.looked, EXISTS (SELECT 1 FROM ${ENDED} e WHERE e.project = d.project AND e.preparation = d.preparation AND e.at < d.looked) AS is_kept FROM ${DEALT} d WHERE d.project = ${project} ORDER BY d.looked`,
        )
        .map((row) => ({
          project,
          preparation: String(row.preparation),
          from: Date.parse(String(row.looked)) + (Number(row.is_kept) > 0 ? OF_ITS_OWN : wait),
        })),
    )
    .sort((a, b) => a.from - b.from);
/** The projects with outcomes still to be told, each with the instant from which they are told again. */
const owing = (state: State): readonly { readonly project: string; readonly from: number }[] =>
  state.given.everyProject().flatMap((project) => {
    const from = state.kept(project, "outcomes_owed");
    return from === null ? [] : [{ project, from: Date.parse(from) }];
  });
/** When there is something to do, asked afresh of what is held; `null` where no case is held and nothing is owed. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
const wanted =
  (state: State, wait: number) =>
  (_now: Instant): Instant | null => {
    const first = Math.min(...[...waiting(state, wait).slice(0, 1), ...owing(state)].map(({ from }) => from));
    return Number.isFinite(first) ? instantAt(first, "millisecond") : null;
  };

/** Looks at one case once more, and writes what came of it in one commit; the text of one that is void then goes as what it
 *  quotes went, where anything did. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
// canon:18rb1g — The marker that says a piece of work is complete is written last
async function look(state: State, held: Held): Promise<void> {
  const { stands, moved } = stateOf(state, held);
  if (stands.is === "published") return close(state, held);
  const at = state.instant();
  let isGone = false;
  state.transact(null, held.draft.project, (tx) => {
    isGone =
      stands.is === "void" &&
      (held.ended === null
        ? writeVoid(state, tx, held, { ...stands, rules: rulesMoved(held, moved) }, null, moved)
        : clearText(state, tx, held, moved));
    // What isn't worked out keeps its mark, so that the next look reads it again.
    const mark = stands.is === "held" && moved !== null ? moved.mark : held.mark;
    if (!isGone && mark !== null) deal(tx, held, mark, at);
    return accept(true);
  });
  if (stands.is === "void" && !isGone) await goAsWent(state, held);
}

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export const consumer = (state: State): ConsumerSpec => ({
  name: "prepared-cases",
  // After the packages whose feeds a case goes by, and the one that keeps its evidence.
  phase: must(parsePhase(7), "the phase"),
  wake: wanted(state, OF_ITS_OWN),
  due: wanted(state, AT_A_FIRING),
  holdsItself: false,
  async run() {
    const now = state.given.clock.now();
    const isDue = ({ from }: { readonly from: number }) => from <= now;
    const cases = waiting(state, AT_A_FIRING).filter(isDue).slice(0, BATCH);
    const failed: unknown[] = [];
    /** One that throws stops none of the others, and is told of once they are done. */
    const each = async (work: () => void | Promise<void>) => {
      try {
        await work();
      } catch (error) {
        failed.push(error);
      }
    };
    for (const { project, preparation } of cases)
      await each(async () => {
        const held = heldBy(state, project, preparation);
        if (held !== null) await look(state, held);
      });
    const owed = owing(state).filter(isDue);
    for (const { project } of owed) await each(() => tellOwed(state, project as Held["draft"]["project"]));
    if (failed.length > 0) throw failed[0];
    return { endedRows: cases.length + owed.length > 0 };
  },
});
