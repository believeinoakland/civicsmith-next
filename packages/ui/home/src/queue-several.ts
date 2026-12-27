// Several items of the queue, chosen and acted on together: each is done by itself, and one that can't be stays, with why.

import { act, form, itemClass, layout, rows, type View } from "@civicsmith/ui-shell";
import { leadsTo, toldOfEach } from "./acting.ts";
import { projectsNamed } from "./acts.ts";
import { handleField, settingAside } from "./acts-asked.ts";
import { type Item, itemNamed, itemRow } from "./item.ts";
import { OPS } from "./ops.ts";
import { orNull, space } from "./parts.ts";
import type { QueueView } from "./queue-seen.ts";

/** What can be done with those that are chosen: each act stands where one of them at least takes it. */
export function actsOn(view: QueueView, items: readonly Item[], picked: readonly string[]): readonly (View | null)[] {
  const chosen = items.filter(({ id }) => picked.includes(id));
  const names = (id: string): View | null => {
    const item = items.find((one) => one.id === id);
    return item === undefined ? null : itemNamed(view, item);
  };
  const projects = [...new Set(chosen.flatMap(({ setAside }) => (setAside.may ? setAside.projects : [])))];
  // A task is passed on or put aside by an act of tasks alone, which stands where all that are chosen are tasks.
  const tasks = chosen.flatMap((item) => {
    const task = leadsTo(item).find(({ op }) => op.name === OPS.putTaskAside.name)?.on?.id;
    return task === undefined ? [] : [{ item: item.id, task }];
  });
  const isTasks = tasks.length > 0 && tasks.length === chosen.length;
  return [
    chosen.some(({ door }) => door === "general_resolve")
      ? act(OPS.markItemsDone, {
          key: "several",
          label: "screen.queue.done-several",
          names,
          args: () => ({ items: picked }),
        })
      : null,
    isTasks
      ? act(OPS.putTaskAside, {
          key: "several",
          names,
          args: ({ reason }) => ({ task: "", reason }),
          every: ({ reason }) => tasks.map(({ item, task }) => ({ item, args: { task, reason } })),
          ...toldOfEach(view, OPS.putTaskAside),
        })
      : null,
    isTasks
      ? form(
          handleField(view, "several-to"),
          act(OPS.forwardTask, {
            key: "several",
            names,
            args: ({ typed }) => {
              const to = orNull(typed("several-to"));
              return to === null ? { missing: "screen.project.member-needed" } : { task: "", to, note: null };
            },
            every: ({ to }) => tasks.map(({ item, task }) => ({ item, args: { task, to, note: null } })),
            ...toldOfEach(view, OPS.forwardTask),
          }),
        )
      : null,
    chosen.some(({ class: of }) => of !== "to_do")
      ? act(OPS.muteItem, {
          key: "several",
          tone: "quiet",
          names,
          args: () => ({ item: "" }),
          every: () => chosen.map(({ id }) => ({ item: id, args: { item: id } })),
        })
      : null,
    settingAside(view, "several", picked, projectsNamed(chosen, projects), names),
  ];
}

/** The items of a page, each with a box to choose it by, and what is done with those chosen. */
// canon:cdr31y — When one act is applied to a selection, each item succeeds or stays in the list with its reason
export const several = (view: QueueView, items: readonly Item[]): View =>
  rows({
    name: "several",
    rows: items.map((item) => {
      const { mark: _mark, words, ...drawn } = itemRow(view, item, { within: null });
      // The box stands where the mark of the item's kind does, so that is said with its words.
      return { ...drawn, words: [itemClass(item.class), space, words], pick: itemNamed(view, item) };
    }),
    hold: { acts: (picked) => actsOn(view, items, picked).map((one) => (one === null ? null : layout("stack", one))) },
  });
