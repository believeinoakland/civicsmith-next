// What the Action dashboard reads and remembers.

import type { ActionsBy } from "@civicsmith/slice-action";
import { type Ask, each, look, type Reading, refreshed, type ScreenView } from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { pageAt, type Turned } from "./parts.ts";
import { subjectsOf } from "./shown.ts";

export type Reads = {
  readonly glance: Answer<"actionsAtAGlance">;
  /** The dates that passed with nothing recorded, by whose they are. */
  readonly passed: Answer<"clocks">;
  readonly feed: Answer<"readFeed">;
  /** A page of the actions, with what those they speak to are called. */
  readonly all: { readonly given: Answer<"actions">; readonly each: readonly Reading<Answer<"labelsOf">>[] };
  readonly own: Answer<"ownProjects">;
  readonly court: Answer<"courtNotice">;
};
export const SHOWS = ["every", "ours", "theirs", "ended", "moved"] as const;
export type Shows = (typeof SHOWS)[number];
export type Memory = { readonly show: Shows; readonly turned: Turned; readonly feedOn: Turned };
export type DashboardView = ScreenView<Reads, Memory>;

/** How many actions a page holds, and the most a read gives. */
const PAGE = 50;
const MOST = 200;

const byShown = (project: string | null, show: Shows): ActionsBy => ({
  ...{ project: project as ActionsBy["project"], kind: null, state: null, to: null, restsOn: null },
  move: show === "ours" || show === "theirs" ? show : show === "ended" ? "nobody" : null,
  basisMoved: show === "moved",
});

export const asks = (
  { subject: project }: DashboardView["address"],
  memory: Memory,
): { readonly [K in keyof Reads]: Ask<Reads[K]> } => ({
  glance: refreshed(look(OPS.actionsAtAGlance, { project })),
  passed: refreshed(
    look(OPS.clocks, { project, action: null, owedBy: null, stands: "overdue", after: null, limit: MOST }),
  ),
  feed: refreshed(look(OPS.readFeed, { order: "usual", class: null, after: pageAt(memory.feedOn), limit: MOST })),
  all: each(
    refreshed(look(OPS.actions, { ...byShown(project, memory.show), after: pageAt(memory.turned), limit: PAGE })),
    ({ items }) => {
      const ids = [...new Set(items.flatMap(({ to }) => subjectsOf(to)))];
      return ids.length === 0 ? [] : [look(OPS.labelsOf, { ids })];
    },
  ),
  own: look(OPS.ownProjects, {}),
  court: look(OPS.courtNotice, {}),
});
