// What members are told: that a determination reads undetermined, and why; and that the outcome of a norm of one came to be
// another. What they are told of a paper handed over stands in `handed-waits.ts`. What is shown is worked out for its reader as they ask; the notes that the consumer keeps (`FELL`, `RESTATED`)
// say only of which determinations, and since when.
import { type ListPart, samePart } from "@civicsmith/found-rule-questions";
import { type Addressed, declareItemKind, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { eventWithdrawn } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { partOf, readFor } from "./answers.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { reevaluate, supersede } from "./determining.ts";
import { determinationSeen, type Eyes } from "./eyes.ts";
import { HANDED_WAITS } from "./handed-waits.ts";
import { type DeterminationKept, latestLook, supersededBy } from "./kept.ts";
import { pageOf } from "./pages.ts";
import { normKey } from "./spelling.ts";
import { isOfWithdrawn, standingShown } from "./standing.ts";
import type { State } from "./state.ts";
import { FELL, RESTATED } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Every cause, in the order in which an item leads with one: what a member has to look at, and then what may be told
 *  again by itself. */
const LEADS = [
  "check_void",
  "edition_withdrawn",
  "source_moved",
  "acceptance_ended",
  "check_unread",
  "acceptance_unread",
] as const satisfies readonly C.Unsettled[];
// canon:aaf77f — A surface never infers a To-do's resolving act from its class
const LOOK_AGAIN = must(
  declareItemKind<C.LookAgainCode>({
    owner: PACKAGE_NAME,
    name: "determination_undetermined",
    // Never given to another kind: what members did with items is kept under it.
    id: "determinations-1",
    aboutBody: true,
    machineWork: false,
    says: [...LEADS, "cause_withheld"],
    class: "to_do",
    resolves: [reevaluate, supersede],
  }),
  "the kind of item for a determination that reads undetermined",
);
const OUTCOME_MOVED = must(
  declareItemKind<C.LookAgainCode>({
    owner: PACKAGE_NAME,
    name: "determination_outcome_moved",
    // Never given to another kind: what members did with items is kept under it.
    id: "determinations-2",
    aboutBody: true,
    machineWork: false,
    says: ["outcome_moved"],
    class: "to_do",
    resolves: [reevaluate, supersede],
  }),
  "the kind of item for a determination of which the outcome of a norm came to be another",
);
export const DETERMINATIONS_ITEMS: typeof C.DETERMINATIONS_ITEMS = Object.freeze([
  LOOK_AGAIN,
  OUTCOME_MOVED,
  HANDED_WAITS,
] as const);

type Look = Pick<ReturnType<typeof latestLook>, "by" | "at">;
/** The member who looked at it last, while they take part in its project, unless the call sees that they withdrew
 *  something of the act's event since that look, by which they may look at it no more; else its active owners, or nobody
 *  yet. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
function addressed(
  { state: { given }, ctx }: Eyes,
  { project, event }: DeterminationKept,
  { by, at }: Look,
): Addressed {
  const member = by as Parameters<typeof given.joined>[1];
  const hasWithdrawn = eventWithdrawn(given.time, ctx, event, true).some((one) => one.by === member && one.at >= at);
  if (!hasWithdrawn && given.joined(project, member)) return [{ to: "member", member }];
  return (given.owners(project)?.active.length ?? 0) > 0 ? [{ to: "owners", project }] : "nobody_yet";
}

/** A note that an item is read from: a fall that goes on, or that the outcome of a norm came to be another. Both stand in
 *  one order, in which `n` is twice the row's own, and one more for the second. */
type NotedRow = {
  readonly n: number;
  readonly is: "fell" | "restated";
  readonly determination: string;
  readonly act: string;
  readonly at: string;
};
const notedAfter = (state: State, past: number, most: number): readonly NotedRow[] =>
  state
    .rows(
      sql`SELECT * FROM (SELECT n * 2 AS n, 'fell' AS what, determination, act, from_at AS at FROM ${FELL} WHERE until_at IS NULL UNION ALL SELECT n * 2 + 1, 'restated', determination, act, at FROM ${RESTATED}) WHERE n > ${past} ORDER BY n LIMIT ${most}`,
    )
    .map((row) => ({
      n: Number(row.n),
      is: String(row.what) as NotedRow["is"],
      determination: String(row.determination),
      act: String(row.act),
      at: String(row.at),
    }));

type RestatedRow = {
  readonly n: number;
  readonly norm: string;
  readonly had: string | null;
  readonly part: ListPart | null;
  readonly by: string | null;
};
/** Whether a note of an outcome that moved is one to tell: of each norm the first since the last look, or since the last
 *  change that the member who looked made themselves and so knows; while the norm reads otherwise than it did then, or of another part of it; and
 *  only to a call from which nothing of that norm's answers is withheld. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
function tellsMoved(eyes: Eyes, kept: DeterminationKept, looked: string, n: number): boolean {
  const { state, ctx } = eyes;
  const all: readonly RestatedRow[] = state
    .rows(
      sql`SELECT n, norm, had, part, by_actor FROM ${RESTATED} WHERE determination = ${kept.determination} ORDER BY n`,
    )
    .map((row) => ({
      n: Number(row.n),
      norm: String(row.norm),
      had: row.had === null ? null : String(row.had),
      part: row.part === null ? null : (JSON.parse(String(row.part)) as ListPart),
      by: row.by_actor === null ? null : String(row.by_actor),
    }));
  const its = all.find((one) => one.n * 2 + 1 === n);
  if (its === undefined || supersededBy(state, kept.determination) !== null) return false;
  const ofNorm = all.filter(({ norm }) => norm === its.norm);
  const first = ofNorm.slice(ofNorm.findLastIndex(({ by }) => by === looked) + 1)[0];
  const norm = kept.norms.find((one) => normKey(one.norm, one.portion) === its.norm);
  if (first?.n !== its.n || norm === undefined || !eyes.sees(norm.norm)) return false;
  const [read = null] = readFor(state, ctx, kept, [norm]);
  return read !== null && !read.withheld && (read.reads !== its.had || !samePart(partOf(read), its.part));
}
/** One that reads live again by itself has none any more, whether or not the consumer saw it. Whom a published case alone
 *  lets in may do nothing about it, and is shown none; nor is who is told that the act's event was withdrawn: the page
 *  says so, and nothing that they do but bringing it back would end the item. Whoever may not see what any cause is about is told that alone, as the page tells it. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
// canon:m3nb22 — A count is a disclosure
export const producer = (state: State): ItemProducerSpec => ({
  name: "determinations",
  raises: [LOOK_AGAIN, OUTCOME_MOVED],
  async read(ctx, after, limit) {
    const show = ({ is, n, determination, act, at }: NotedRow) => {
      const seen = determinationSeen(state, ctx, determination);
      if (seen === null || seen.eyes.gate.reads === "opened") return null;
      const { kept, eyes } = seen;
      if (isOfWithdrawn(eyes, kept)) return null;
      const standing = standingShown(eyes.showing(), kept);
      const look = latestLook(state, determination);
      if (is === "fell" ? standing.is !== "undetermined" : !tellsMoved(eyes, kept, look.by, n)) return null;
      const causes = is === "fell" && standing.is === "undetermined" ? standing.because : [];
      const cause: C.LookAgainCode = LEADS.find((one) => causes.includes(one)) ?? "cause_withheld";
      const code: C.LookAgainCode = is === "fell" ? cause : "outcome_moved";
      const says = { code, values: { causes: causes.length } };
      const on = { kind: "determination", id: kept.determination } as const;
      return {
        kind: is === "fell" ? LOOK_AGAIN : OUTCOME_MOVED,
        // Each time it falls is another item, and so is each time an outcome moved.
        key: is === "fell" ? `${determination} ${act} ${at}` : `${determination} ${act} ${at} ${n}`,
        subject: { ...on, title: null },
        instances: [],
        case: { kind: "project", id: kept.project } as const,
        summary: says,
        detail: says,
        basis: { rests: [on], derivation: { shown: true, how: says } as const },
        door: [
          { op: reevaluate, on },
          { op: supersede, on },
        ] as const,
        options: [],
        raised: { at: at as ReturnType<State["instant"]> },
        deadline: null,
        addressed: addressed(eyes, kept, look),
      };
    };
    const page = pageOf(
      state,
      "items",
      { after, limit, start: 0 },
      (past, most) => notedAfter(state, past, most),
      show,
    );
    return page.ok ? accept(page.value) : refuse(page.code as string as ForeignCode);
  },
});
