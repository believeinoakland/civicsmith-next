// A project's dashboard: what waits for this member in the project, in order, each with the act itself where it can be
// taken here, and else with the way to where it is taken.

import { codeWord, itemKindWords } from "@civicsmith/edge-words";
import type { HeldCapture } from "@civicsmith/intake-review";
import {
  act,
  called,
  day,
  field,
  form,
  itemClass,
  layout,
  loading,
  moment,
  type NextStep,
  nextSteps,
  press,
  said,
  section,
  state,
  strong,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type DashboardView, isUnread, legsOn, valueOf } from "./dashboard-seen.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import {
  asked,
  courtBefore,
  courtBeforeAny,
  daysWritten,
  documentAmong,
  joined,
  line,
  placeOf,
  reasonGiven,
  space,
  turning,
} from "./parts.ts";
import { from, openIt, projectOf } from "./project-seen.ts";
import { takingUp } from "./taking-up.ts";

type Item = Answer<"readFeed">["items"][number];

// ---- photos nobody has vouched for ----

/** The photos that this member took for the project, or had taken, and that nobody has vouched for. */
export const photosOf = (view: DashboardView): readonly HeldCapture[] =>
  (valueOf(view.readings.held)?.items ?? []).filter(
    ({ held, by, onBehalfOf }) =>
      held.mediaType?.startsWith("image/") === true &&
      held.setAside === null &&
      view.me?.member !== undefined &&
      [by, onBehalfOf].includes(view.me.member as typeof by),
  );

/** Vouching for them: those that may go together, in the member's words that they are alike. Any other is looked at first,
 *  as it says of itself on its own page, and nothing vouches for it from here. */
// canon:1h6m8e — Release a captured document: vouch for it
// canon:jxh2ye — Documents alike in trustworthiness may be released as a batch, each with its own release
function vouching(view: DashboardView, all: readonly HeldCapture[], isPart: boolean): NextStep {
  const now = all.filter(({ notInABatch }) => notInABatch.length === 0);
  const documents = now.map(({ held }) => String(held.document));
  const each = all.map(({ held }) => ({ is: "read" as const, value: held }));
  const isMany = documents.length > 1;
  const words = said({
    key: isPart ? "screen.project-dashboard.photos-least" : "screen.project-dashboard.photos",
    values: { count: all.length },
  });
  const [first] = all;
  if (documents.length === 0 && first !== undefined)
    return {
      words: together(
        words,
        layout(
          "small",
          said("screen.project-dashboard.photos-each"),
          space,
          joined(all.map(({ held }) => documentAmong(each, held.document))),
        ),
      ),
      act: openIt(from("document", projectOf(view.address), first.held.document)),
    };
  const before = courtBefore(view.readings.court, OPS.releaseDocuments.name);
  return {
    words: together(
      words,
      layout(
        "small",
        said("screen.held.look-first"),
        space,
        joined(now.map(({ held }) => documentAmong(each, held.document))),
      ),
      now.length === all.length ? null : layout("small", said("screen.project-dashboard.photos-alone")),
      before.note,
    ),
    act: form(
      isMany
        ? field({
            name: "alike",
            label: "screen.intake.alike",
            help: "screen.intake.alike-help",
            takes: "line",
            ownWords: true,
          })
        : null,
      act(OPS.releaseDocuments, {
        label: isMany ? "screen.intake.vouch-several" : "screen.intake.vouch-one",
        reason: "asked",
        phone: "larger",
        names: (document) => documentAmong(each, document),
        args: ({ reason, typed }) => {
          const alike = isMany ? typed("alike").trim() : null;
          return alike === ""
            ? { missing: "screen.intake.alike-needed" }
            : { documents: documents.map((document) => ({ document, seen: null })), reason, alike };
        },
        ...before.after,
      }),
    ),
  };
}

// ---- a passage that a newer copy changed ----

type Survives = Answer<"newerCopiesNoticed">[number]["survives"];
/** How the passage stands in the newer copy, by its words alone. */
function survival(survives: Survives): View {
  if (survives === null) return undetermined(said("screen.document.not-compared"));
  if (survives.grade === "undetermined") return undetermined(said(codeWord("content", survives.why)));
  return line(
    strong(said(codeWord("content", survives.grade))),
    "at" in survives ? placeOf(survives.at as Parameters<typeof placeOf>[0]) : null,
  );
}

/** Moving a citation to the newer copy, where the passage was found there, or keeping the version cited. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
function choosing(view: DashboardView): View {
  const { comparing, isLimited } = view.memory;
  if (comparing === null) return layout("stack");
  return state(asked(view.readings.copies), ({ given, each }) => {
    const { question } = comparing;
    const all = legsOn(given, comparing.documents).flatMap((leg, at) => {
      const read = each[at];
      return read?.is === "read" ? read.value.map((copy) => ({ ...leg, ...copy, cited: leg.document })) : [];
    });
    if (each.some(({ is }) => is === "waiting")) return layout("small", said("screen.project-dashboard.comparing"));
    const unread = each.some(isUnread) ? layout("small", said("screen.project-dashboard.compare-unread")) : null;
    if (all.length === 0) return unread ?? layout("small", said("screen.project-dashboard.compare-there"));
    return layout(
      "stack",
      unread,
      ...all.map(({ leg, cited, address, document, survives }) => {
        const key = `${leg}-${document}`;
        const isFound = survives !== null && ["A", "B", "C"].includes(survives.grade);
        return layout(
          "stack",
          layout("small", said("screen.document.open-newer"), space, survival(survives)),
          isLimited
            ? field({
                name: `limited-${key}`,
                label: "screen.document.limited-cite",
                takes: { any: [{ value: "yes", words: said("screen.document.limited-cite-yes") }] },
                choices: "plain",
              })
            : null,
          layout(
            "acts",
            openIt(from("document", projectOf(view.address), String(document))),
            isFound
              ? act(OPS.adoptNewerCopy, {
                  key,
                  label: "screen.document.move-citation",
                  args: ({ ticked }) => ({
                    question,
                    leg,
                    where: { in: "live" as const },
                    document,
                    place: survives !== null && "at" in survives ? survives.at : null,
                    limited: isLimited && ticked(`limited-${key}`).includes("yes"),
                  }),
                  // The same place there is the one cited here, which only the passage itself tells.
                  first: async (args, _, send): Promise<Taken<"adoptNewerCopy">> => {
                    if (survives?.grade !== "A") return args;
                    const { place } = await send(OPS.readContent, { document: cited, address });
                    return { ...args, place };
                  },
                  refused: ({ code }) => {
                    if (code === "target_limited") view.remember({ isLimited: true });
                  },
                })
              : null,
            act(OPS.keepCited, {
              key,
              label: "screen.document.keep-citation",
              tone: "quiet",
              args: () => ({ question, leg, document, reason: null }),
            }),
          ),
        );
      }),
    );
  });
}

function comparing(view: DashboardView, item: Item, question: string): View {
  const isOpen = view.memory.comparing?.item === item.id;
  return press({
    key: `compare-${item.id}`,
    label: isOpen ? "screen.project-dashboard.compare-close" : "screen.project-dashboard.compare",
    means: isOpen ? "screen.project-dashboard.compare-close-means" : "screen.project-dashboard.compare-means",
    ...(isOpen && { tone: "quiet" as const }),
    does: () =>
      view.remember({
        isLimited: false,
        comparing: isOpen
          ? null
          : {
              item: item.id,
              question,
              documents: item.basis.rests.filter(({ kind }) => kind === "document").map(({ id }) => id),
            },
      }),
  });
}

// ---- an item of the feed ----

/** Whether an item bears on the project. */
const isHere = (project: string, { homes }: Item): boolean =>
  homes.cases.some(({ kind, id }) => kind === "project" && id === project);

/** The page of the action that an item is about, or, for a text approved and not sent, of what that action sends. */
const actionOf = ({ subject, basis }: Item): string | null => {
  const action = [subject, ...basis.rests].find(({ kind }) => kind === "action");
  return action === undefined
    ? null
    : `/app/${subject.kind === "outgoing_text" ? "start-and-send" : "action"}/${encodeURIComponent(action.id)}`;
};

/** Where an item is seen to when it isn't here: what it is about, opened from this project; else the project itself. */
function whereOf(project: string, item: Item): string {
  const { kind, id } = item.subject;
  // A legal threat waits for an answer where a hold is placed, whatever it came with.
  if (String(item.kind) === "hold_unsaid") return `/app/litigation-hold/${encodeURIComponent(project)}`;
  switch (kind) {
    case "question":
    case "document":
      return from(kind, project, id);
    case "contradiction":
      return `/app/contradiction/${encodeURIComponent(id)}`;
    case "action":
    case "outgoing_text":
      return actionOf(item) ?? from("project", project);
    case "litigation_hold":
      return `/app/litigation-hold/${encodeURIComponent(id)}`;
    case "standing_act":
      return `/app/watched/${encodeURIComponent(id)}`;
    default:
      return from("project", project);
  }
}

/** The acts of an item that can be taken here, by those it says it leads to, or `null` for none. */
// canon:mfwwz0 — The options on an item come from the part of the system that raised it, never from the screen
function actsOf(view: DashboardView, project: string, item: Item): View | null {
  const doors = [...(Array.isArray(item.door) ? item.door : []), ...item.options].map(({ op }) => op.name);
  const leads = ({ name }: { readonly name: string }): boolean => doors.includes(name);
  const { id: key, subject, summary } = item;
  const named = (value: "member" | "who"): string | null => {
    const given = summary.values[value];
    return typeof given === "string" ? given : null;
  };
  const [asks, who] = [named("member"), named("who")];
  const after = (op: { readonly name: string }) => courtBefore(view.readings.court, op.name).after;
  if (leads(OPS.answerRequest) && asks !== null)
    return together(
      ...(["grant", "decline"] as const).map((answer) =>
        act(OPS.answerRequest, {
          on: project,
          key: `${key}-${answer}`,
          label: codeWord("authority", answer),
          ...(answer === "decline" && { tone: "quiet" as const }),
          args: () => ({ project, member: asks, answer, comment: null }),
          // No word is written with an answer here, so the notice waits for the page where one is.
        }),
      ),
    );
  if (leads(OPS.agreeOwner) && who !== null && summary.code === "owner_proposed")
    return act(OPS.agreeOwner, {
      ...{ on: project, key, reason: "asked", args: ({ reason }) => ({ project, member: who, reason }) },
      ...after(OPS.agreeOwner),
    });
  if (leads(OPS.voteOwnerRemoval) && who !== null && summary.code === "owner_removal")
    return act(OPS.voteOwnerRemoval, {
      ...{ on: project, key, reason: "asked", args: ({ reason }) => ({ project, member: who, reason }) },
      ...after(OPS.voteOwnerRemoval),
    });
  if (leads(OPS.takeUpQuestion) && subject.kind === "question") return takingUp(view, subject.id);
  if (leads(OPS.keepCited) && subject.kind === "question") return comparing(view, item, subject.id);
  return null;
}

/** Whose move an item is: a to-do's, since nothing else asks for one. */
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
const MOVE = {
  mine: "screen.project-dashboard.move-yours",
  shared: "screen.project-dashboard.move-shared",
  nobody_yet: "screen.project-dashboard.move-nobodys",
} as const;

/** What an item says, in its kind's words; that something is the assistant's or a check's stands with it. */
function wordsOf({ liking: { language } }: DashboardView, item: Item): View {
  const words = itemKindWords({ name: item.kind, says: [] });
  const says = words?.says(item.summary.code) ?? null;
  const { deadline, detail, subject, summary } = item;
  const { reason } = summary.values;
  // Of a vote, its detail says who has acted and who must still.
  const stands = item.kind === "ballot_open" ? (words?.says(detail.code) ?? null) : null;
  return together(
    itemClass(item.class),
    space,
    says === null
      ? said(words?.name ?? "screen.project-dashboard.something")
      : said({ key: says, values: daysWritten(summary.values, language) }),
    // canon:y7tt9b — A ballot shows its denominator, who must still act, and what happens at the boundary
    stands === null ? null : layout("small", said({ key: stands, values: daysWritten(detail.values, language) })),
    // canon:qhktnd — While a vote to remove an owner is open, every owner sees who began it, the reason given and who has voted
    summary.code === "owner_removal" && (reason === null || typeof reason === "string") ? reasonGiven(reason) : null,
    layout(
      "small",
      line(
        subject.title === null || subject.kind === "project" ? null : written(subject.title),
        deadline === null
          ? null
          : together(
              said("screen.project-dashboard.due"),
              space,
              "day" in deadline ? day(deadline.day) : moment(deadline.at),
            ),
        item.whose === null ? null : said(MOVE[item.whose]),
        item.machineWork ? said("screen.project-dashboard.machine") : null,
      ),
    ),
  );
}

const stepOf = (view: DashboardView, project: string, item: Item): NextStep => {
  const acts = actsOf(view, project, item);
  const isCompared = view.memory.comparing?.item === item.id;
  return {
    words: together(wordsOf(view, item), isCompared ? choosing(view) : null),
    act: layout("acts", acts, openIt(whereOf(project, item))),
  };
};

// ---- the path ----

/** What comes next for the reader here: first the photos to vouch for, then what the feed holds for the project, in its
 *  own order. That nothing waits is said only once everything that could raise something has answered. */
// canon:zmnsc2 — Every dashboard has three tiers, keeps the rail, and passes two tests
// canon:rv0aqz — What reads at a glance on a dashboard
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
export function next(view: DashboardView): View {
  const { memory, readings, remember } = view;
  const project = projectOf(view.address);
  const photos = photosOf(view);
  const { held } = readings;
  const isFirst = memory.feedOn.length === 0;
  return section(
    "screen.project-dashboard.next",
    state(readings.feed, (feed) => {
      const here = feed.items.filter((item) => isHere(project, item));
      const now = here.filter(({ snoozed }) => snoozed === null);
      const steps = [
        ...(photos.length === 0 || !isFirst
          ? []
          : [vouching(view, photos, held.is === "read" && held.value.next !== null)]),
        ...now.map((item) => stepOf(view, project, item)),
      ].map((step, at) => ({ ...step, now: at === 0 && isFirst }));
      const how = Object.values(feed.classes);
      // A class with more of it reads on at the next page; with no such page, what the rest holds isn't known.
      const isUntold =
        how.some((one) => one !== "read" && one !== "more") ||
        (feed.next === null && how.some((one) => one === "more")) ||
        isUnread(held);
      const isPart = feed.next !== null || !isFirst || (held.is === "read" && held.value.next !== null);
      const putOff = here.length - now.length;
      const leads = [OPS.agreeOwner.name, OPS.voteOwnerRemoval.name].filter((name) =>
        now.some(({ door }) => Array.isArray(door) && door.some(({ op }) => op.name === name)),
      );
      return together(
        courtBeforeAny(readings.court, ...leads),
        steps.length > 0
          ? nextSteps(steps)
          : held.is === "waiting"
            ? layout("note", loading)
            : isUntold || isPart || putOff === 0
              ? layout(
                  "note",
                  said(
                    isUntold
                      ? "screen.project-dashboard.next-untold"
                      : isPart
                        ? "screen.project-dashboard.next-none-so-far"
                        : "screen.project-dashboard.next-none",
                  ),
                )
              : null,
        steps.length > 0 && isUntold ? layout("small", said("screen.project-dashboard.next-unread")) : null,
        putOff === 0
          ? null
          : layout("small", said({ key: "screen.project-dashboard.next-put-off", values: { count: putOff } })),
        feed.quieted > 0 ? layout("small", said("screen.project-dashboard.next-quieted")) : null,
        turning("feed", memory.feedOn, feed.next, (feedOn) => remember({ feedOn })),
      );
    }),
    { means: "screen.project-dashboard.next-means" },
  );
}

/** Members by their handles, one after another. */
export const handles = (all: readonly string[]): View => joined(all.map((one) => called(one)));
