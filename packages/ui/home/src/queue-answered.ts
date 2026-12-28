// What the member answered, kept for them alone, and what was lately resolved, by whom.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  layout,
  moment,
  row,
  said,
  section,
  state,
  strong,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { courtBefore, toldOf } from "./acting.ts";
import { caseNamed, kindNamed } from "./item.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, joined, line, space, titled, turning } from "./parts.ts";
import type { QueueView } from "./queue-seen.ts";

type Did = Answer<"whatIAnswered">["answered"][number];
type Subject = { readonly kind: string; readonly id: string; readonly title: string | null };

/** What something was about, or that the member can see it no longer. */
const about = (subject: Subject | null): View =>
  (subject === null ? null : titled(subject)) ??
  said(subject === null ? "screen.queue.no-longer-seen" : "screen.queue.something");

/** One of the member's own projects by its name; one that is theirs no longer, by what it is. */
function projectNamed({ readings: { projects } }: QueueView, id: string): View {
  const mine = projects?.is === "read" ? projects.value.find(({ project }) => project === id) : undefined;
  return about({ kind: "project", id, title: mine?.name ?? null });
}

/** One thing the member did with an item. A forward names whom it went to only where that is known. */
// canon:802szw — A member can ask what they answered; their own forwards, snoozes and set-asides are listed to them alone
function didRow(view: QueueView, one: Did, at: number): View {
  const did = strong(said(codeWord("feed.answered", one.did)));
  const end = moment(one.at);
  const key = `${at}-${one.at}`;
  switch (one.did) {
    case "answered_request":
      return row({
        key,
        mark: withIcon("accepted"),
        words: [did, space, about(one.subject)],
        beneath: line(
          called(one.member),
          said(one.answer === "decline" ? "screen.queue.declined" : "screen.queue.granted"),
          together(said("screen.queue.asked-on"), space, moment(one.asked)),
        ),
        end,
      });
    case "resolved":
      return row({ key, mark: withIcon("accepted"), words: [did, space, about(one.subject)], end });
    case "forwarded":
      return row({
        key,
        mark: withIcon("next"),
        words: [did, space, about(one.subject)],
        beneath:
          one.to === null
            ? said("screen.queue.to-untold")
            : said({ key: "screen.queue.passed-to", values: { member: one.to } }),
        end,
      });
    case "snoozed":
      return row({
        key,
        mark: withIcon("clock"),
        words: [did, space, caseNamed(one.case)],
        beneath: together(said("screen.queue.until-then"), space, moment(one.until)),
        end,
      });
    case "set_aside":
      return row({
        key,
        mark: withIcon(one.as === "deferred" ? "clock" : "refused"),
        words: [did, space, about(one.subject)],
        beneath: [
          line(
            said(codeWord("feed", one.as)),
            together(said("screen.queue.for"), space, projectNamed(view, one.project)),
          ),
          written(one.reason),
        ],
        end,
        says: act(OPS.takeBackSettingAside, {
          key,
          tone: "quiet",
          args: ({ reason }) => ({ project: one.project, item: one.item, reason }),
          ...toldOf(view, OPS.takeBackSettingAside),
        }),
      });
  }
}

/** What a task asked for, which reads of one that is done as its kind's name, said of one that waits, does not. */
const taskOf = (kind: string): View =>
  kind === "authority_undetermined" || kind === "check_asked" ? said(codeWord("feed", kind)) : kindNamed(kind);

/** Bringing back what was marked done, which whoever could mark it may. */
const broughtBack = (item: string): View =>
  act(OPS.takeBackDone, { key: encodeURIComponent(item), tone: "quiet", args: () => ({ item }) });

/** To-dos lately resolved, each by whom and when. */
// canon:jgjdb8 — The feed carries a bounded list of to-dos recently resolved, each naming who and when
// canon:pzk1wd — Resolution is attributed and visible, never a deletion
const lately = ({ readings }: QueueView): View =>
  section(
    "screen.queue.lately",
    state(asked(readings.resolved), ({ resolved, more }) =>
      together(
        resolved.length === 0
          ? more
            ? null
            : layout("note", said("screen.queue.lately-none"))
          : layout(
              "sheet",
              ...resolved.map((one, at) =>
                row({
                  key: `${at}-${one.at}`,
                  mark: withIcon(one.undecided ? "undetermined" : "accepted"),
                  words: joined([strong(taskOf(one.kind)), titled(one.subject)], " "),
                  beneath: said({
                    key: one.undecided ? "screen.queue.put-aside-by" : "screen.queue.done-by",
                    values: { member: one.by },
                  }),
                  end: moment(one.at),
                  says: one.item === null ? null : broughtBack(one.item),
                }),
              ),
            ),
        more ? layout("small", said("screen.queue.lately-more")) : null,
      ),
    ),
    { means: "screen.queue.lately-means" },
  );

export const answered = (view: QueueView): View => {
  const { memory, readings, remember } = view;
  return together(
    section(
      "screen.queue.did",
      state(asked(readings.answered), ({ answered: all, next }) =>
        together(
          all.some(({ did }) => did === "set_aside") ? courtBefore(view, [OPS.takeBackSettingAside]) : null,
          all.length === 0
            ? layout("note", said("screen.queue.did-none"))
            : layout("sheet", ...all.map((one, at) => didRow(view, one, at))),
          turning("answered", memory.answersTurned, next, (answersTurned) => remember({ answersTurned })),
        ),
      ),
      { means: "screen.queue.did-means" },
    ),
    lately(view),
  );
};
