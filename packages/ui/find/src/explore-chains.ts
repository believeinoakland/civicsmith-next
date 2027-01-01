// Chains: each step cited and graded, the weakest setting the chain's grade; checking one, attaching a source to a step
// somebody only declared, asking a question from one, and going on from its end.

import {
  act,
  called,
  day,
  field,
  fold,
  form,
  gap,
  grade,
  hunch,
  layout,
  list,
  paragraph,
  press,
  row,
  said,
  section,
  state,
  strong,
  tag,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { choosing } from "./choosing.ts";
import { type Hop, type Path, stepWord, type Walked } from "./explore-kinds.ts";
import {
  citedBy,
  dayOf,
  type ExploreView,
  keyOf,
  type OpenedChain,
  type Passed,
  passedIn,
  passedShown,
} from "./explore-seen.ts";
import { OPS } from "./ops.ts";
import {
  asked,
  asText,
  documentAmong,
  exploring,
  isDocument,
  joined,
  line,
  orNull,
  sentences,
  space,
  waysFrom,
  withWords,
} from "./parts.ts";

/** The words of one step: what it says, the way it was read, and that nothing backs it where that is so. */
// canon:pgsq3s — The member sees steps marked "declared, not evidenced" or "hunch"; such a chain is a lead
const stepSaid = (hop: Hop): View =>
  together(
    called(hop.forward ? " → " : " ← "),
    said(stepWord(hop)),
    hop.presented.presented === "declared" ? together(called(", "), said("screen.explore.declared")) : null,
    hop.presented.presented === "hunch" ? together(space, hunch(said("screen.explore.hunch-means"))) : null,
    called(hop.forward ? " → " : " ← "),
  );
/** A chain in one line. */
const chainSaid = (hops: readonly Hop[], passed: (id: string) => Passed): View =>
  together(
    ...hops.flatMap((hop, at) => [
      ...(at === 0 ? [strong(passedShown(passed(asText(hop.leaves))))] : []),
      stepSaid(hop),
      strong(passedShown(passed(asText(hop.reaches)))),
    ]),
  );

/** The letter a step stands at, `null` where it has none. */
export const letterOf = ({ presented }: Hop) =>
  presented.presented === "graded" ? presented.grade.letter : presented.presented === "declared" ? "D" : null;
/** How sure a chain is: as sure as its weakest step. */
// canon:tmvq8b — Every hop is cited and graded, and the weakest hop governs the path
const chainGrade = ({ hops, grade: weakest }: Pick<Path, "hops" | "grade">): View =>
  weakest === null || weakest.letter === null
    ? gap("unrated")
    : grade({
        scale: "connection",
        letter: weakest.letter,
        because: list(
          hops.map((hop) =>
            line(said(stepWord(hop)), letterOf(hop) === null ? gap("unrated") : called(letterOf(hop) ?? "")),
          ),
        ),
      });

const endOf = ({ hops }: Pick<Path, "hops">): string => asText(hops.at(-1)?.reaches ?? hops[0]?.leaves ?? "");

/** Where on the screen a chain stands: among every one found from the start or between the two ends, as the most direct of
 *  those, as the one the member built, or among those shorter than it. */
type Stands = "found" | "direct" | "built" | "shorter";
/** One chain as a row: its steps, how sure it is, what can be done with it, and the ways on from its end. The same chain
 *  may stand in more than one place at once, and what is opened in one opens there alone. */
export function chainRow(view: ExploreView, path: Path, stands: Stands): View {
  const { memory, remember } = view;
  const passed = passedIn(view);
  const { hops, lead } = path;
  const key = `${stands} ${keyOf(path)}`;
  const direct = stands === "direct";
  const isOpen = (one: OpenedChain | null): boolean => one?.at === key;
  const end = passed(endOf(path));
  const declared = hops.filter(({ presented }) => presented.presented === "declared");
  return row({
    key,
    mark: chainGrade(path),
    words: chainSaid(hops, passed),
    beneath: line(
      direct ? said("screen.explore.most-direct") : null,
      said({ key: "screen.explore.steps", values: { count: hops.length } }),
      lead ? tag("screen.explore.lead", { means: "screen.explore.lead-means" }) : null,
      path.undetermined ? undetermined(said("screen.explore.day-untold")) : null,
    ),
    end: fold(
      `from-${key}`,
      "screen.find.follow",
      waysFrom(
        ...(end.id === "" || end.is === "payment" || end.is === "event"
          ? []
          : [[exploring(end.id), "subject", "screen.explore.from-end"] as const]),
        ...(end.name === null
          ? []
          : [
              [withWords("/app/find", end.name), "search", "screen.explore.search-end"] as const,
              ...(isDocument(end.id)
                ? []
                : [[withWords("/app/registers", end.name), "search", "screen.find.search-registers"] as const]),
            ]),
      ),
    ),
    says: together(
      direct
        ? null
        : layout(
            "acts",
            press({
              key: `check-${key}`,
              label: "screen.explore.check",
              means: "screen.explore.check-means",
              on: isOpen(memory.checking),
              does: () => remember({ checking: isOpen(memory.checking) ? null : { at: key, path } }),
            }),
            press({
              key: `open-${key}`,
              tone: "quiet",
              label: "screen.explore.sources",
              means: "screen.explore.sources-means",
              on: isOpen(memory.opened),
              does: () => remember({ opened: isOpen(memory.opened) ? null : { at: key, path } }),
            }),
            declared.length === 0
              ? null
              : press({
                  key: `source-${key}`,
                  label: "screen.explore.attach",
                  means: "screen.explore.attach-means",
                  on: memory.sourcing === key,
                  does: () =>
                    remember({ sourcing: memory.sourcing === key ? null : key, passage: null, attached: false }),
                }),
            press({
              key: `ask-${key}`,
              tone: "quiet",
              label: "screen.explore.question",
              means: "screen.explore.question-means",
              on: memory.asking === key,
              does: () => remember({ asking: memory.asking === key ? null : key, question: null }),
            }),
          ),
      isOpen(memory.checking) ? checked(view, path) : null,
      isOpen(memory.opened) ? sourcesOf(view, path) : null,
      memory.sourcing === key ? attaching(view, key, declared) : null,
      memory.asking === key ? questionFrom(view, key, path) : null,
    ),
  });
}

/** Whether a chain holds, each step that was worked out being worked out again. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
// canon:8ghvb1 — Undetermined is a first-class answer
const checked = ({ readings }: ExploreView, path: Path): View =>
  layout(
    "box",
    state(asked(readings.checked), ({ hops, matches, lead }) => {
      const again = hops.filter((hop) => hop.rederived);
      // A step that wasn't worked out again rests on what it cites, or on nothing but a member's word.
      const uncited = path.hops.filter(({ derivation, cites }) => derivation === null && cites.length === 0).length;
      const cited = hops.length - again.length - uncited;
      const untold = again.some((hop) => hop.rederived && hop.undetermined);
      return sentences(
        uncited === 0 ? null : strong(said({ key: "screen.explore.checked-uncited", values: { count: uncited } })),
        again.length === 0
          ? uncited === 0
            ? said("screen.explore.checked-cited")
            : null
          : matches
            ? // That each step comes out as it did says nothing of whether its dates settle the day.
              path.undetermined
              ? undetermined(said("screen.explore.day-untold"))
              : strong(said("screen.explore.checked-holds"))
            : untold
              ? undetermined(said("screen.explore.checked-untold"))
              : strong(said("screen.explore.checked-not")),
        cited > 0 && cited < hops.length
          ? said({ key: "screen.explore.checked-rest", values: { count: cited } })
          : null,
        lead && uncited === 0 ? said("screen.explore.lead-means") : null,
      );
    }),
  );

/** Each step with its own grade and what it cites. */
// canon:cn5er6 — The member reads each chain: every step cited and graded, the weakest step setting the chain's grade
function sourcesOf(view: ExploreView, { hops }: Path): View {
  const passed = passedIn(view);
  const { cited } = view.readings;
  const documents = cited?.is === "read" ? cited.value.each : [];
  return layout(
    "sheet",
    ...hops.map((hop) => {
      const letter = letterOf(hop);
      const cites = citedBy([hop]);
      return row({
        key: asText(hop.id),
        mark: letter === null ? gap("unrated") : grade({ scale: "connection", letter }),
        words: chainSaid([hop], passed),
        beneath:
          cites.length > 0
            ? together(said("screen.explore.rests-on"), space, joined(cites.map((id) => documentAmong(documents, id))))
            : hop.cites.length > 0
              ? said("screen.explore.cites-record")
              : hop.derivation !== null
                ? said("screen.explore.cites-nothing")
                : together(said("screen.explore.cites-nothing"), space, tag("screen.explore.lead")),
        says: hop.undetermined ? undetermined(said("screen.explore.day-untold")) : null,
      });
    }),
  );
}

/** Attaching the passage that states a declared step, which makes it evidence. */
// canon:77x9wk — The member attaches a source to a declared step to make it evidence
function attaching(view: ExploreView, chain: string, declared: readonly Hop[]): View {
  const { memory, readings, remember } = view;
  const passed = passedIn(view);
  const { passage } = memory;
  return layout(
    "box",
    memory.attached
      ? layout("note", said("screen.explore.attached"))
      : together(
          paragraph(said("screen.explore.attach-says")),
          choosing({
            name: "passage",
            label: "screen.explore.attach-passage",
            chosen: passage,
            looking: memory.looking,
            found: readings.looked,
            look: (looking) => remember({ looking }),
            choose: (chosen) => remember({ passage: chosen }),
          }),
          ...declared.map((hop) =>
            layout(
              "stack",
              paragraph(chainSaid([hop], passed)),
              layout(
                "acts",
                act(OPS.attachStepSource, {
                  key: `${chain} ${hop.id}`,
                  label: "screen.explore.attach-it",
                  args: () =>
                    passage?.place
                      ? {
                          relation: asText(hop.id),
                          entity: asText(hop.leaves),
                          passage: { document: passage.id, extent: passage.place },
                        }
                      : { missing: "screen.explore.attach-needed" },
                  then: () => remember({ attached: true }),
                }),
              ),
            ),
          ),
        ),
  );
}

/** Asking a question of the team's about what a chain joins, in the member's own words. */
// canon:87nzj6 — The member opens a question from a chain; no finding rests on a declared or hunch step
function questionFrom(view: ExploreView, chain: string, path: Path): View {
  const { memory, remember } = view;
  const passed = passedIn(view);
  const ends = [asText(path.hops[0]?.leaves ?? ""), endOf(path)].map(passed);
  const persons = ends.filter(({ person }) => person);
  const fields = `question-${chain}`;
  if (memory.question !== null)
    return layout(
      "box",
      strong(said("screen.explore.question-opened")),
      space,
      thing({
        kind: "question",
        id: memory.question,
        name: said("screen.explore.question-see"),
        card: [said("screen.find.kind-question")],
      }),
    );
  return layout(
    "box",
    form(
      layout(
        "small",
        sentences(said("screen.explore.question-says"), path.lead ? said("screen.explore.lead-means") : null),
      ),
      field({
        name: `${fields}-words`,
        label: "screen.explore.question-words",
        takes: "line",
        ownWords: true,
      }),
      persons.length === 0
        ? null
        : field({
            name: `${fields}-persons`,
            label: "screen.explore.question-persons",
            help: "screen.explore.question-persons-help",
            takes: { any: persons.map(({ id, name }) => ({ value: id, words: called(name ?? "") })) },
            choices: "plain",
          }),
      layout(
        "acts",
        act(OPS.openQuestion, {
          key: fields,
          label: "screen.explore.question",
          tone: "primary",
          reason: "none",
          args: ({ typed, ticked }) => {
            const question = orNull(typed(`${fields}-words`));
            return question === null
              ? { missing: "screen.explore.question-needed" }
              : {
                  question,
                  project: null,
                  about: ends.flatMap(
                    ({ id }): readonly ({ readonly entity: string } | { readonly document: string })[] =>
                      id.startsWith("ENT-") ? [{ entity: id }] : isDocument(id) ? [{ document: id }] : [],
                  ),
                  requirement: null,
                  acknowledged: persons.length === 0 ? [] : ticked(`${fields}-persons`),
                  drafted: null,
                };
          },
          names: (item) => passedShown(passed(item)),
          then: ({ written: { question } }) => remember({ question: asText(question) }),
        }),
      ),
    ),
  );
}

// ---- what a walk says of itself ----

/** Where a walk stopped, and what it passed by because too much is joined to it. That nothing joins two ends is said only
 *  of what was walked. */
// canon:2t9rhc — The exploration's bounds: depth 8 by default and 10 at most, 1,000 per hop, 5,000 nodes; past them the answer is "truncated"
// canon:n3kccs — A hub is named "too common to walk" by its measured size
export function bounds(view: ExploreView, walk: Walked): View | null {
  const passed = passedIn(view);
  const { hubs, truncated } = walk;
  return hubs.length === 0 && truncated === null
    ? null
    : layout(
        "stack",
        truncated === null ? null : undetermined(said("screen.explore.stopped")),
        hubs.length === 0
          ? null
          : layout(
              "sheet",
              ...hubs.map((hub) =>
                row({
                  key: `${hub.node}-${hub.kind}`,
                  mark: withIcon("group"),
                  words: [strong(passedShown(passed(asText(hub.node)))), space, tag("screen.explore.hub")],
                  beneath: line(
                    said(stepWord(hub)),
                    said({ key: "screen.explore.hub-size", values: { count: hub.setSize } }),
                    said("screen.explore.hub-says"),
                  ),
                }),
              ),
            ),
      );
}

/** Every chain between the two ends, the most direct of them first and named so, with how that was chosen. */
// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
export function between(view: ExploreView): View {
  const { readings, remember, memory, now } = view;
  return state(asked(readings.between), ({ given: walk }) => {
    const { reached, paths, depth, truncated } = walk;
    const [direct] = paths;
    const limits = bounds(view, walk);
    if (direct === undefined)
      return section(
        "screen.explore.every",
        together(
          layout(
            "note",
            reached === true
              ? said("screen.explore.same-ends")
              : reached === false
                ? together(
                    said({ key: "screen.explore.none", values: { count: depth } }),
                    space,
                    day(dayOf(memory, now)),
                    called("."),
                  )
                : undetermined(said("screen.explore.none-untold")),
          ),
          limits,
          further(depth, (to) => remember({ settings: { ...memory.settings, depth: to } })),
        ),
      );
    return together(
      section(
        "screen.explore.direct",
        together(
          layout("sheet", chainRow(view, direct, "direct")),
          layout("small", said("screen.explore.direct-says")),
        ),
        { means: "screen.explore.direct-means" },
      ),
      section(
        "screen.explore.every",
        together(
          layout("note", said({ key: "screen.explore.every-count", values: { count: paths.length, steps: depth } })),
          layout("small", said("screen.explore.not-every-way")),
          layout("sheet", ...paths.map((path) => chainRow(view, path, "found"))),
          limits,
          truncated === null && walk.atDepth.length > 0
            ? further(depth, (to) => remember({ settings: { ...memory.settings, depth: to } }))
            : null,
        ),
        { means: "screen.explore.every-means" },
      ),
    );
  });
}

/** Looking on, as far as an exploration goes at all. */
export const further = (depth: number, go: (to: number) => void): View | null =>
  depth >= 10
    ? null
    : layout(
        "acts",
        press({
          key: "further",
          label: "screen.explore.further",
          means: "screen.explore.further-means",
          does: () => go(Math.min(10, depth + 2)),
        }),
      );

/** The chain a member built from one center to the next, and shorter ones between its two ends, those that rest on
 *  evidence first. Theirs is never changed. */
// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
export function built(view: ExploreView, hops: readonly Hop[]): View | null {
  if (hops.length === 0) return null;
  const { memory, readings, remember } = view;
  const mine: Path = weigh(hops);
  const shorter = readings.shorter?.is === "read" ? readings.shorter.value.given.paths : [];
  const fewer = shorter.filter((one) => one.hops.length < hops.length);
  const best = fewer[0];
  const under = (title: "screen.explore.evidenced" | "screen.explore.leads", all: readonly Path[]): View | null =>
    all.length === 0
      ? null
      : together(strong(said(title)), layout("sheet", ...all.map((path) => chainRow(view, path, "shorter"))));
  return section(
    "screen.explore.built",
    together(
      layout("sheet", chainRow(view, mine, "built")),
      hops.length > 1 ? state(asked(readings.shorter), () => null) : null,
      best === undefined
        ? null
        : together(
            layout(
              "note",
              said({ key: "screen.explore.shorter", values: { best: best.hops.length, mine: hops.length } }),
            ),
            layout(
              "acts",
              press({
                label: memory.keepMine ? "screen.explore.see-shorter" : "screen.explore.keep-mine",
                means: memory.keepMine ? "screen.explore.see-shorter-means" : "screen.explore.keep-mine-means",
                tone: "quiet",
                does: () => remember({ keepMine: !memory.keepMine }),
              }),
            ),
            memory.keepMine
              ? null
              : together(
                  under(
                    "screen.explore.evidenced",
                    fewer.filter(({ lead }) => !lead),
                  ),
                  under(
                    "screen.explore.leads",
                    fewer.filter(({ lead }) => lead),
                  ),
                ),
          ),
    ),
    { means: "screen.explore.built-means" },
  );
}

/** A chain put together here, weighed as every chain is: by its weakest step, and a lead where one has nothing behind
 *  it. */
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
function weigh(hops: readonly Hop[]): Path {
  const letters = hops.map(letterOf);
  const worst = (["D", "C", "B", "A"] as const).find((letter) => letters.includes(letter)) ?? null;
  return {
    hops,
    grade: letters.includes(null) || worst === null ? null : { scale: "connection", letter: worst },
    lead: hops.some(({ presented }) => presented.presented !== "graded"),
    undetermined: hops.some((hop) => hop.undetermined),
  };
}
