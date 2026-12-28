// What of a project's thinking would tell of a source: where the case opens that thinking, an owner reads each thing of
// it and says whether it tells of a source the case withholds. What nobody judged stays back.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  expunged,
  field,
  form,
  layout,
  type Phrase,
  type Reading,
  row,
  said,
  section,
  subsection,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { checkingAgain } from "./case-mending.ts";
import { projectOf } from "./case-seen.ts";
import {
  type CeremonyView,
  isMine,
  type Judged,
  type List,
  listsFor,
  preparedIn,
  sendThoughts,
  type Thought,
  thingsOf,
} from "./ceremony-seen.ts";
import { OPS, type Taken } from "./ops.ts";
import {
  asked,
  byAndWhen,
  formDone,
  formOf,
  isOwner,
  missing,
  note,
  small,
  told,
  turning,
  unreadSaid,
  valueIn,
} from "./parts.ts";

const TITLES: Readonly<Record<List, Phrase>> = {
  stances: "screen.publish.thinking-questions",
  milestones: "screen.publish.thinking-milestones",
  reports: "screen.publish.thinking-reports",
  accounts: "screen.publish.thinking-accounts",
};

const thingsIn = ({ items }: Pick<Thought["given"], "items">) => (items as readonly unknown[]).flatMap(thingsOf);

/** One list of it, a page at a time: each thing's words, how it was judged, and judging those the owner chooses. */
function listed(
  view: CeremonyView,
  preparation: string,
  list: List,
  read: Reading<Thought>,
  isCarried: readonly string[],
) {
  const turned = view.memory.turned[list] ?? [];
  const thought = valueIn(read);
  const inner = thought?.each[0];
  const page = inner === undefined ? undefined : inner.is === "read" ? inner.value.each[0] : inner;
  const of = formOf(view, `thinking-${list}`);
  const judged = inner?.is === "read" ? inner.value.given : [];
  const byId = new Map<string, Judged>(judged.map((one) => [one.thing, one]));
  const items = page?.is === "read" ? (page.value as Thought["given"]).items : [];
  // Only what was stamped before it was read can be judged; and what the case carries itself is no question here.
  const things = thingsIn({ items } as Thought["given"])
    .filter(({ id }, at, all) => all.findIndex((one) => one.id === id) === at)
    .flatMap((one) => {
      const how = byId.get(one.id);
      return how === undefined || isCarried.includes(one.id) ? [] : [{ ...one, how }];
    });
  return subsection(
    TITLES[list],
    layout(
      "stack",
      thought === null ? unreadSaid(read) : page === undefined ? null : unreadSaid(page as Reading<unknown>),
      thought !== null && (page === undefined || page.is === "read") && things.length === 0
        ? note("screen.publish.thinking-none")
        : null,
      things.length === 0
        ? null
        : form(
            layout(
              "sheet",
              ...things.map(({ id, words, how }) =>
                row({
                  key: `thing-${id}`,
                  mark: withIcon(
                    how.stands === "not_judged" ? "clock" : how.stands === "tells" ? "withheld" : "accepted",
                  ),
                  words: words === null ? expunged : written(words),
                  beneath: said(codeWord("case-signing", how.stands)),
                  says: layout(
                    "stack",
                    how.last === null ? null : small(byAndWhen(how.last.by, how.last.at)),
                    field({
                      name: `${of}-${id}`,
                      label: "screen.publish.thinking-ask",
                      takes: {
                        one: (["tells_of_none", "tells"] as const).map((value) => ({
                          value,
                          words: said(codeWord("case-signing", value)),
                        })),
                      },
                      choices: "plain",
                    }),
                  ),
                }),
              ),
            ),
            layout(
              "acts",
              act(OPS.judgeThinking, {
                key: list,
                args: ({ chosen }) => {
                  const chose = things.flatMap(({ id, how }) => {
                    const value = chosen(`${of}-${id}`);
                    return value === null ? [] : [{ thing: id, tells: value === "tells", stamp: how.stamp }];
                  });
                  return chose.length === 0
                    ? missing("screen.publish.thinking-needed")
                    : ({ project: projectOf(view.address), preparation, things: chose } as Taken<"judgeThinking">);
                },
                // The words on the screen may have been read before the stamps beside them, where the one came and the other
                // did not: read once more, they are the very words the member judged, or nothing is judged.
                first: async (args, { chosen }, send) => {
                  const again = thingsIn(await sendThoughts(send, projectOf(view.address), list, turned));
                  const isSame = things
                    .filter(({ id }) => chosen(`${of}-${id}`) !== null)
                    .every((one) => again.some(({ id, words }) => id === one.id && words === one.words));
                  return isSame ? args : missing("screen.publish.thinking-changed");
                },
                ...told(view, OPS.judgeThinking),
                then: () => view.remember(formDone(view, `thinking-${list}`)),
              }),
            ),
          ),
      turning(list, turned, thought?.given.next ?? null, (to) =>
        view.remember({ turned: { ...view.memory.turned, [list]: to } }),
      ),
    ),
  );
}

// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export function thinking(view: CeremonyView): View | null {
  const prepared = valueIn(preparedIn(view));
  if (prepared === null || !isOwner(view) || prepared.opens === "closed" || prepared.state.is !== "held") return null;
  const lists = listsFor(prepared.opens);
  const read = asked(view.readings.thinking);
  const carried = prepared.findings.map(({ finding }) => String(finding));
  return section(
    "screen.publish.thinking",
    layout(
      "stack",
      note(prepared.opens === "public" ? "screen.publish.thinking-public" : "screen.publish.thinking-team"),
      note("screen.publish.thinking-say"),
      prepared.unseen ? note("screen.publish.thinking-unseen") : null,
      isMine(prepared, view.me) && prepared.opens === "public" ? note("screen.publish.thinking-again") : null,
      prepared.unseen
        ? null
        : read.is !== "read"
          ? unreadSaid(read)
          : layout(
              "stack",
              ...lists.map((list, at) =>
                listed(view, prepared.preparation, list, read.value.each[at] ?? { is: "waiting" }, carried),
              ),
              layout("acts", checkingAgain(view, "thinking", view.memory.opens)),
            ),
    ),
    { means: "screen.publish.thinking-means" },
  );
}
