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
import { type DashboardView, legsOn, valueOf } from "./dashboard-seen.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { asked, documentAmong, joined, line, placeOf, space, turning } from "./parts.ts";
import { from, openIt, projectOf } from "./project-seen.ts";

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

/** Vouching for them: those that may go together, in the member's words that they are alike; any other alone. */
// canon:1h6m8e — Release a captured document: vouch for it
// canon:jxh2ye — Documents alike in trustworthiness may be released as a batch, each with its own release
function vouching(all: readonly HeldCapture[]): NextStep {
  const batch = all.filter(({ notInABatch }) => notInABatch.length === 0);
  const now = batch.length === 0 ? all.slice(0, 1) : batch;
  const documents = now.map(({ held }) => String(held.document));
  const each = all.map(({ held }) => ({ is: "read" as const, value: held }));
  const isMany = documents.length > 1;
  return {
    words: together(
      said({ key: "screen.project-dashboard.photos", values: { count: all.length } }),
      layout(
        "small",
        said("screen.held.look-first"),
        space,
        joined(now.map(({ held }) => documentAmong(each, held.document))),
      ),
      now.length === all.length ? null : layout("small", said("screen.project-dashboard.photos-alone")),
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
// canon:07z04q — When a new version arrives for something cited, whoever cited it is told how the passage stands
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
    if (all.length === 0) return layout("small", said("screen.project-dashboard.compare-there"));
    return layout(
      "stack",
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

/** Whether an item bears on the project, and the member hasn't put it off. */
export const isHere = (project: string, { homes, snoozed }: Item): boolean =>
  snoozed === null && homes.cases.some(({ kind, id }) => kind === "project" && id === project);

/** Where an item is seen to when it isn't here: what it is about, opened from this project; else the project itself. */
function whereOf(project: string, { subject: { kind, id } }: Item): string {
  switch (kind) {
    case "question":
    case "document":
      return from(kind, project, id);
    case "contradiction":
      return `/app/contradiction/${encodeURIComponent(id)}`;
    case "standing_act":
      return `/app/watched/${encodeURIComponent(id)}`;
    default:
      return from("project", project);
  }
}

/** The acts of an item that can be taken here, by those it says it leads to, or `null` for none. */
// canon:mfwwz0 — An item leads to its act
function actsOf(view: DashboardView, project: string, item: Item): View | null {
  const doors = [...(Array.isArray(item.door) ? item.door : []), ...item.options].map(({ op }) => op.name);
  const leads = ({ name }: { readonly name: string }): boolean => doors.includes(name);
  const { id: key, subject, summary } = item;
  const named = (value: "member" | "who"): string | null => {
    const given = summary.values[value];
    return typeof given === "string" ? given : null;
  };
  const [asks, who] = [named("member"), named("who")];
  if (leads(OPS.answerRequest) && asks !== null)
    return together(
      ...(["grant", "decline"] as const).map((answer) =>
        act(OPS.answerRequest, {
          on: project,
          key: `${key}-${answer}`,
          label: codeWord("authority", answer),
          ...(answer === "decline" && { tone: "quiet" as const }),
          args: () => ({ project, member: asks, answer, comment: null }),
        }),
      ),
    );
  if (leads(OPS.agreeOwner) && who !== null && summary.code === "owner_proposed")
    return act(OPS.agreeOwner, { on: project, key, args: ({ reason }) => ({ project, member: who, reason }) });
  if (leads(OPS.voteOwnerRemoval) && who !== null && summary.code === "owner_removal")
    return act(OPS.voteOwnerRemoval, { on: project, key, args: ({ reason }) => ({ project, member: who, reason }) });
  if (leads(OPS.takeUpQuestion) && subject.kind === "question")
    return act(OPS.takeUpQuestion, {
      key,
      label: "screen.project.take-up",
      args: () => ({ question: subject.id, words: null, acknowledged: [] }),
    });
  if (leads(OPS.keepCited) && subject.kind === "question") return comparing(view, item, subject.id);
  return null;
}

/** What an item says, in its kind's words; that something is the assistant's or a check's stands with it. */
function wordsOf(item: Item): View {
  const words = itemKindWords({ name: item.kind, says: [] });
  const says = words?.says(item.summary.code) ?? null;
  const { deadline, subject } = item;
  return together(
    itemClass(item.class),
    space,
    says === null
      ? said(words?.name ?? "screen.project-dashboard.something")
      : said({ key: says, values: item.summary.values }),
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
        item.machineWork ? said("screen.project-dashboard.machine") : null,
      ),
    ),
  );
}

const stepOf = (view: DashboardView, project: string, item: Item): NextStep => {
  const acts = actsOf(view, project, item);
  const isCompared = view.memory.comparing?.item === item.id;
  return {
    words: together(wordsOf(item), isCompared ? choosing(view) : null),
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
  return section(
    "screen.project-dashboard.next",
    state(readings.feed, (feed) => {
      const steps = [
        ...(photos.length === 0 || memory.feedOn.length > 0 ? [] : [vouching(photos)]),
        ...feed.items.filter((item) => isHere(project, item)).map((item) => stepOf(view, project, item)),
      ].map((step, at) => ({ ...step, now: at === 0 && memory.feedOn.length === 0 }));
      const isWhole = Object.values(feed.classes).every((how) => how === "read" || how === "more");
      const isUntold = !isWhole || readings.held.is === "refused" || readings.held.is === "unreached";
      return together(
        steps.length > 0
          ? nextSteps(steps)
          : layout(
              "note",
              said(
                isUntold
                  ? "screen.project-dashboard.next-untold"
                  : feed.next === null
                    ? "screen.project-dashboard.next-none"
                    : "screen.project-dashboard.next-none-so-far",
              ),
            ),
        steps.length > 0 && isUntold ? layout("small", said("screen.project-dashboard.next-unread")) : null,
        turning("feed", memory.feedOn, feed.next, (feedOn) => remember({ feedOn })),
      );
    }),
    { means: "screen.project-dashboard.next-means" },
  );
}

/** Members by their handles, one after another. */
export const handles = (all: readonly string[]): View => joined(all.map((one) => called(one)));
