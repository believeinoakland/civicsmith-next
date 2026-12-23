// What the contract's types must refuse. The compiler is the test: a line below that starts to compile fails the
// type-check, and so does one that must compile and stops to.

import type { ItemId } from "@civicsmith/kernel-notice";
import type { FeedItem, QuietShown, SetAsideShown, TaskShown, TaskUnknown } from "../contract.ts";

declare const item: FeedItem;
// Whether an item may be set aside is always said, with the projects or with why not.
const said: SetAsideShown = item.setAside;
if (!said.may) {
  // @ts-expect-error — one that may not be set aside names no project
  said.projects;
}
// @ts-expect-error — a snooze has an end
export const endless: QuietShown = {
  quiet: "case",
  case: { kind: "question", id: "INQ-1" as never, title: "", state: "", final: null },
};
// @ts-expect-error — a task is no item: its id is its own
export const mixed: ItemId = "x" as unknown as TaskShown["task"];
export const unknown: TaskUnknown = "task_unknown";
