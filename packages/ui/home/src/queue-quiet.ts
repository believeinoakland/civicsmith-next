// What a member's own queue holds back: muting an item, or kinds of item under a question or a project, putting one off to
// a day, and undoing each. None of it is told to anybody else, and none of it changes the record.

import {
  act,
  field,
  figure,
  fold,
  form,
  layout,
  moment,
  row,
  said,
  section,
  state,
  strong,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type Case, caseNamed, type Item, kindNamed } from "./item.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, joined, line, space, titled } from "./parts.ts";
import type { QueueView } from "./queue-seen.ts";

/** Muting one item, `null` for a to-do, which nobody can mute. One told to the member by name that asks nothing of them,
 *  that somebody administers no more, is cleared so once they have seen it, and the act is called that. */
// canon:x3vv2s — A mute is personal, per item or per kind within a case, and a To-do cannot be muted
// canon:wt1d2f — Who stops being an administrator is told so, and so are the administrators who are left
export const muting = ({ id, kind, class: of }: Item): View | null =>
  of === "to_do"
    ? null
    : act(OPS.muteItem, {
        key: id,
        tone: "quiet",
        ...(kind === "administrator_ended" && { label: "screen.queue.seen" }),
        args: () => ({ item: id }),
      });

/** Putting a question or a project off to a day, and muting kinds of item under it, of those that stand there now. */
// canon:xmg6pv — A member may snooze a case until a local date or an instant; a snooze changes no item
// canon:x3vv2s — A mute is personal, per item or per kind within a case, and a To-do cannot be muted
export function lessOf({ id, kind }: Case, items: readonly Item[]): View {
  const kinds = [...new Set(items.filter(({ class: of }) => of !== "to_do").map((item) => item.kind))];
  return fold(
    `less-${id}`,
    kind === "question" ? "screen.queue.less-question" : "screen.queue.less-project",
    together(
      form(
        field({
          name: `until-${id}`,
          label: "screen.queue.until",
          help: "screen.queue.until-help",
          takes: "day",
        }),
        layout(
          "acts",
          act(OPS.snoozeCase, {
            key: id,
            args: ({ typed }) => {
              const until = typed(`until-${id}`).trim();
              return until === "" ? { missing: "screen.queue.until-needed" } : { case: id, until };
            },
          }),
        ),
      ),
      kinds.length === 0
        ? null
        : form(
            field({
              name: `kinds-${id}`,
              label: "screen.queue.kinds-to-mute",
              help: "screen.queue.kinds-to-mute-help",
              takes: { any: kinds.map((one) => ({ value: one, words: kindNamed(one) })) },
              choices: "plain",
            }),
            layout(
              "acts",
              act(OPS.muteKinds, {
                key: id,
                args: ({ ticked }) => {
                  const chosen = ticked(`kinds-${id}`);
                  return chosen.length === 0 ? { missing: "screen.queue.kinds-needed" } : { case: id, kinds: chosen };
                },
              }),
            ),
          ),
    ),
  );
}

type Quiet = Answer<"whatIQuieted">["quiet"][number];
/** How many items a mute keeps out now, or that this can't be told. */
const keeping = (keeps: number | null): View =>
  keeps === null
    ? undetermined(said("screen.queue.keeps-untold"))
    : together(said("screen.queue.keeps"), space, figure(keeps));

function quietRow(quiet: Quiet): View {
  if (quiet.quiet === "case")
    return row({
      key: `case-${quiet.case.id}`,
      mark: withIcon("clock"),
      words: caseNamed(quiet.case),
      beneath: together(said("screen.queue.comes-back"), space, moment(quiet.until)),
      end: act(OPS.endSnooze, { args: () => ({ case: quiet.case.id }) }),
    });
  const beneath = line(together(said("screen.queue.muted-on"), space, moment(quiet.since)), keeping(quiet.keeps));
  if (quiet.quiet === "kind")
    return row({
      key: `kind-${quiet.case.id}-${quiet.kind}`,
      mark: withIcon("noticed"),
      words: [strong(kindNamed(quiet.kind)), space, said("screen.queue.muted-in"), space, caseNamed(quiet.case)],
      beneath,
      end: act(OPS.endMute, { args: () => ({ case: quiet.case.id, kind: quiet.kind }) }),
    });
  return row({
    key: `item-${quiet.item}`,
    mark: withIcon("noticed"),
    words: joined(
      [
        strong(kindNamed(quiet.kind)),
        said("screen.queue.muted-item"),
        quiet.subject === null ? said("screen.queue.no-longer-seen") : titled(quiet.subject),
      ],
      " ",
    ),
    beneath,
    end: act(OPS.endMute, { args: () => ({ item: quiet.item }) }),
  });
}

/** What the member muted or put off, each with its undo; nothing where they did neither. */
// canon:6mh4f1 — A member's own feed states what it suppresses, and a mute is undone from there
export const quieted = ({ readings }: QueueView): View =>
  state(
    asked(readings.quieted),
    ({ quiet }) =>
      section("screen.queue.quieted", layout("sheet", ...quiet.map(quietRow)), {
        means: "screen.queue.quieted-means",
      }),
    { none: ({ quiet }) => quiet.length === 0, empty: layout("stack") },
  );
