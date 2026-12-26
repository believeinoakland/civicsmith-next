// What members are told: that a determination reads undetermined, and why. What is shown is worked out for its reader as
// they ask; the note that the consumer keeps (`NOTED`) says only of which determinations, and since when.
import { type Addressed, declareItemKind, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { reevaluate, supersede } from "./determining.ts";
import { determinationSeen } from "./eyes.ts";
import { type DeterminationKept, latestLook } from "./kept.ts";
import { pageOf } from "./pages.ts";
import { standingShown } from "./standing.ts";
import type { State } from "./state.ts";
import { NOTED } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Every cause, in the order in which an item leads with one: what a member has to look at, and then what may be told
 *  again by itself. */
const LEADS = [
  "check_void",
  "edition_withdrawn",
  "source_moved",
  "acceptance_ended",
  "norm_moved",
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
export const DETERMINATIONS_ITEMS: typeof C.DETERMINATIONS_ITEMS = Object.freeze([LOOK_AGAIN] as const);

/** The member who looked at it last, while they take part in its project; else its active owners, or nobody yet. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
function addressed({ given }: State, project: DeterminationKept["project"], by: string): Addressed {
  const member = by as Parameters<typeof given.joined>[1];
  if (given.joined(project, member)) return [{ to: "member", member }];
  return (given.owners(project)?.active.length ?? 0) > 0 ? [{ to: "owners", project }] : "nobody_yet";
}

type NotedRow = { readonly n: number; readonly determination: string; readonly act: string; readonly at: string };
const notedAfter = (state: State, past: number, most: number): readonly NotedRow[] =>
  state
    .rows(sql`SELECT n, determination, act, at FROM ${NOTED} WHERE n > ${past} ORDER BY n LIMIT ${most}`)
    .map((row) => ({
      n: Number(row.n),
      determination: String(row.determination),
      act: String(row.act),
      at: String(row.at),
    }));

/** One that reads live again by itself has none any more, whether or not the consumer saw it. Whom a published case alone
 *  lets in may do nothing about it, and is shown none. Whoever may not see what any cause is about is told that alone, as the page tells it. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
// canon:m3nb22 — A count is a disclosure
export const producer = (state: State): ItemProducerSpec => ({
  name: "determinations",
  raises: DETERMINATIONS_ITEMS,
  async read(ctx, after, limit) {
    const show = ({ determination, act, at }: NotedRow) => {
      const seen = determinationSeen(state, ctx, determination);
      if (seen === null || seen.eyes.gate.reads === "opened") return null;
      const { kept, eyes } = seen;
      const standing = standingShown(eyes.showing(), kept);
      if (standing.is !== "undetermined") return null;
      const causes = standing.because;
      const code: C.LookAgainCode = LEADS.find((one) => causes.includes(one)) ?? "cause_withheld";
      const says = { code, values: { causes: causes.length } };
      const on = { kind: "determination", id: kept.determination } as const;
      return {
        kind: LOOK_AGAIN,
        // Each time it falls is another item.
        key: `${determination} ${act} ${at}`,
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
        addressed: addressed(state, kept.project, latestLook(state, determination).by),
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
