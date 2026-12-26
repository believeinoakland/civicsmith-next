// A project's thinking as a case being composed may open it to the public. The eyes here are nobody's: they see all that
// the project holds, and are kept from whatever would tell of a source or is limited to anybody.
import type { Id } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { type Eyes, tellsOfSource } from "./gate.ts";
import { pageAfter } from "./pages.ts";
import { Reader } from "./reader.ts";
import { openToAll } from "./seen.ts";
import { entryShown, listedWith } from "./shown.ts";
import { isEntry, type Stance } from "./stance-table.ts";
import { State } from "./state.ts";

/** What is to be looked at again rests on more than may be told, so to the public it is never told as nothing, nor as
 *  something. */
const NOT_TOLD: C.LookAgain = { causes: [], unread: [], withheld: true, stamp: "" as C.LookStamp };

type Placed = { readonly n: number; readonly item: C.ThinkingOpened };
/** By what an act is kept from the public: a statement applied to a leg also where what the leg names is limited. */
function keptBy(reader: Reader, act: Stance["acts"][number]): "source" | "limited_material" | null {
  const by = reader.keeps(act);
  if (by === "source") return by;
  const names = act.did === "applied" ? act.names : [];
  const isOpen = (name: Id<string>): boolean => openToAll(reader.state as unknown as C.ProjectStances, name);
  return by === null && names.every(isOpen) ? null : "limited_material";
}
/** One stance: that something is withheld, once for all of it, where its question is; else the stance, and each act on
 *  it or that it is withheld. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
function openedOf(reader: Reader, stance: Stance): readonly Placed[] {
  const { state, eyes } = reader;
  const entries = stance.acts.filter(isEntry);
  const first = 2 * (entries[0]?.n ?? 0);
  const handle = state as unknown as C.ProjectStances;
  if (eyes.tells(stance.question)) return [{ n: first, item: { withheld: "source" } }];
  const question = openToAll(handle, stance.question) ? reader.question(stance.question).told : null;
  if (question === null) return [{ n: first, item: { withheld: "limited_material" } }];
  return [
    { n: first, item: listedWith(reader, stance, question, NOT_TOLD) },
    ...entries.flatMap((act) => {
      const withheld = keptBy(reader, act);
      const item = withheld === null ? entryShown(reader, stance, act) : { withheld };
      return item === null ? [] : [{ n: 2 * act.n + 1, item }];
    }),
  ];
}

// canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
export const thinkingOf: typeof C.thinkingOf = (stances, project: Id<string>, withheld, after, limit) => {
  const state = State.of(stances);
  const eyes: Eyes = {
    ...{ ctx: state.given.whole(), project, reads: "opened", keepsSources: true },
    tells: (what) => tellsOfSource(stances, project, what, withheld),
  };
  const reader = new Reader(state, eyes);
  const all = reader
    .stances()
    .flatMap((stance) => openedOf(reader, stance))
    .toSorted((a, b) => a.n - b.n);
  const { items, next } = pageAfter(state, project, all, "rising", { after, limit });
  return { items: items.map(({ item }) => item), next };
};
