// What waits, on the home: what can't wait, what is the member's to do, what the team has to see to, and what came since
// they last looked. Each item and its acts are the queue's own.

import {
  act,
  called,
  cannotWait,
  layout,
  link,
  type Phrase,
  row,
  said,
  section,
  strong,
  thing,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { courtBefore, toldOf } from "./acting.ts";
import { actsOf, wordedOf } from "./acts.ts";
import { type HomeView, invitedTo, isWhole, isYours, type Waiting, waiting } from "./home-seen.ts";
import { type Item, isNear, itemRow, moveOf } from "./item.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, space } from "./parts.ts";
import { unanswered } from "./queue-sources.ts";

const QUEUE = `/${AT.queue.join("/")}`;
/** The most rows of one list here; the queue has them all. */
const ROWS = 8;

type Page = Answer<"readFeed">;

// ---- what can't wait ----

/** The kinds of to-do by which somebody else waits for the member's answer. */
const ASKED = ["ballot_open", "check_asked", "join_asked"];
/** What an item says of a date of theirs that passed with a reply recorded. */
const REPLIED = ["reply_recorded", "reply_recorded_undated"];

/** Which of the four things that can't wait an item is, `null` for one that can. */
function pressing(view: HomeView, item: Item): Phrase | null {
  const move = moveOf(item);
  if (REPLIED.includes(item.summary.code)) return "screen.home.reply-recorded";
  if (move === "ours") return "screen.project-dashboard.days-passed";
  if (move === "theirs") return "screen.home.no-reply";
  if (!isYours(item, view.me)) return null;
  if (isNear(view, item)) return "screen.home.due-soon";
  return ASKED.includes(item.kind) ? "screen.home.waits-for-answer" : null;
}
const PRESSING = [
  "screen.project-dashboard.days-passed",
  "screen.home.due-soon",
  "screen.home.no-reply",
  "screen.home.reply-recorded",
  "screen.home.waits-for-answer",
] as const satisfies readonly Phrase[];

/** Those of dates of theirs that passed. */
const THEIRS: readonly Phrase[] = ["screen.home.no-reply", "screen.home.reply-recorded"];

/** What can't wait: days of the team's own that passed, what is due, dates of theirs that passed, with a reply recorded or
 *  without, and who waits for the member's answer. Each leads to the queue. */
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
export function urgent(view: HomeView): ViewPart {
  const { feed } = view.readings;
  if (feed.is !== "read") return null;
  const words = feed.value.items.filter(({ snoozed }) => snoozed === null).map((item) => pressing(view, item));
  const countOf = (one: Phrase) => words.filter((word) => word === one).length;
  // A strip holds four readings at most, so where some of their dates have a reply recorded and some don't, they are one.
  const areBoth = THEIRS.every((one) => countOf(one) > 0);
  const counted = [
    ...PRESSING.filter((one) => !areBoth || !THEIRS.includes(one)).map((one) => ({
      count: countOf(one),
      words: said(one),
      to: QUEUE,
    })),
    ...(areBoth
      ? [
          {
            count: THEIRS.reduce((sum, one) => sum + countOf(one), 0),
            words: said("screen.home.theirs-passed"),
            to: QUEUE,
          },
        ]
      : []),
  ];
  return [
    cannotWait(counted, QUEUE),
    !isWhole(feed.value) && counted.some(({ count }) => count > 0)
      ? layout("small", said("screen.home.more-may-press"))
      : null,
  ];
}

// ---- the lists ----

const rowOf = (view: HomeView, item: Item): View =>
  row(itemRow(view, item, { within: null, acts: actsOf(view, view, item) }));

/** One list, with the way to the rest where it holds more than is shown here; nothing where it holds none. */
// canon:97p86s — The home never shows a reading at zero or a block with nothing in it
const listed = (view: HomeView, title: Phrase, means: Phrase, items: readonly Item[], before: readonly View[] = []) =>
  items.length + before.length === 0
    ? null
    : section(
        title,
        [
          layout("sheet", ...before, ...items.slice(0, ROWS).map((item) => rowOf(view, item))),
          items.length > ROWS
            ? layout("links", link(QUEUE, withIcon("next", said("screen.home.rest-in-queue"))))
            : null,
        ],
        { means },
      );

/** The projects a member was invited to, each to be joined. The item that tells of each on the queue isn't listed here
 *  beside them (`waiting`): these stand though the feed can't be read, and with the ways into a project. */
export const invitations = (view: HomeView): readonly View[] => {
  const { own } = view.readings;
  if (own.is !== "read") return [];
  return invitedTo(own.value.given).map(({ project, name }) =>
    row({
      key: `invited-${project}`,
      mark: withIcon("group"),
      words: [
        said("screen.home.invited-to"),
        space,
        strong(thing({ kind: "project", id: project, name: called(name), card: [said("screen.held.a-project")] })),
      ],
      beneath: said("screen.home.invited-says"),
      end: act(OPS.joinProject, {
        on: project,
        label: "screen.projects.join",
        args: () => ({ project }),
        ...toldOf(view, OPS.joinProject),
      }),
    }),
  );
};

/** The photos the member brought in that nobody has vouched for, with the way to the list where that is done. No item tells
 *  of them, and nothing else here counts them, since nothing about a capture still held is ever notified, but for one
 *  thing: whoever holds material limited to some projects is told of another project's question that it bears on. Where no
 *  photo is among those looked through and there are more, that is said, as others may wait. */
// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
function photos({ readings: { held } }: HomeView): readonly View[] {
  const all = held?.is === "read" ? held.value : undefined;
  if (all === undefined) return [];
  const count = all.items.filter(({ held: one }) => one.mediaType?.startsWith("image/") === true).length;
  const list = link("/app/held", said("screen.held.title"));
  if (count === 0 && all.next !== null)
    return [row({ key: "photos", mark: withIcon("camera"), words: said("screen.home.photos-untold"), end: list })];
  return count === 0
    ? []
    : [
        row({
          key: "photos",
          mark: withIcon("camera"),
          words: said({
            key: all.next === null ? "screen.project-dashboard.photos" : "screen.project-dashboard.photos-least",
            values: { count },
          }),
          beneath: said("screen.held.look-first"),
          end: list,
        }),
      ];
}

/** What is the member's to do, soonest first. An invitation stands first where they are in a project already; where they
 *  are in none, it stands with the ways into one. Without a page, where the feed could not be read, it and the photos
 *  stand alone. */
export const needsYou = (view: HomeView, page: Page | null, isInOne: boolean): ViewPart => {
  const you = page === null ? [] : waiting(page, view).you;
  const { held } = view.readings;
  return [
    listed(view, "screen.home.needs-you", "screen.home.needs-you-means", you, [
      ...(isInOne ? invitations(view) : []),
      ...photos(view),
    ]),
    held?.is === "refused" || held?.is === "unreached" ? layout("small", said("screen.home.photos-unread")) : null,
  ];
};

export const needsTeam = (view: HomeView, page: Page): ViewPart =>
  listed(view, "screen.home.needs-team", "screen.home.needs-team-means", waiting(page, view).team);

/** What came since the member last looked, as far as the feed says: what members did is in no read. */
export const news = (view: HomeView, page: Page): ViewPart =>
  listed(view, "screen.home.news", "screen.home.news-means", waiting(page, view).news);

/** What stands once above every act of the home that is not public: what a court can reach. A new team's home has the
 *  member's own items alone. */
export function told(view: HomeView, isNewTeam: boolean): View | null {
  const { feed, own, listed: open } = view.readings;
  const {
    you,
    team,
    news: came,
  }: Waiting = feed.is === "read" ? waiting(feed.value, view) : { you: [], team: [], news: [] };
  return courtBefore(view, [
    ...wordedOf((isNewTeam ? [you] : [you, team, came]).flatMap((items) => items.slice(0, ROWS))),
    ...(own.is === "read" && invitedTo(own.value.given).length > 0 ? [OPS.joinProject] : []),
    ...(open.is === "read" && open.value.entries.some(({ request }) => request !== "open") ? [OPS.requestToJoin] : []),
  ]);
}

/** What stands once above every list: what didn't answer, and that more waits than was read. */
export function before(page: Page): ViewPart {
  return [
    unanswered(page),
    page.next === null
      ? null
      : layout("note", said("screen.home.more-waits"), space, link(QUEUE, said("screen.home.rest-in-queue"))),
  ];
}
