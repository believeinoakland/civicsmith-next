// Exploring connections: where to start, what to follow and as of which day; the connections drawn around a center; and
// the chains, each step cited and graded.

import {
  type Ask,
  called,
  day,
  field,
  form,
  type GraphThing,
  graph,
  heading,
  layout,
  press,
  type Screen,
  said,
  screenAddress,
  section,
  state,
  strong,
  tag,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { type Chosen, choosing } from "./choosing.ts";
import { between, bounds, built, chainRow, further, letterOf } from "./explore-chains.ts";
import { drawnAs, GROUPS, type Group, groupNamed, type Hop, stepWord, type Walked } from "./explore-kinds.ts";
import {
  asks,
  BEGINS,
  begins,
  builtOf,
  dayOf,
  type ExploreView,
  FARTHEST,
  type Memory,
  passedIn,
  passedShown,
  type Reads,
  startOf,
  trailOf,
  WALKED_ANEW,
} from "./explore-seen.ts";
import { AT, asked, asText, orNull, sentences, space, wentFrom } from "./parts.ts";

/** The presets: each ticks the kinds of one well-trodden way. */
// canon:qyacpe — Following a flow is a preset of the one exploration, each hop cited and graded
const PRESETS: readonly Group[] = ["money", "positions", "took-part"];

/** What to follow, to where and as of when. Nothing is ticked but by the member or the preset they pressed. */
// canon:6g85g5 — The member chooses which kinds of connection to follow
// canon:nbc0t3 — The member picks a starting point, and optionally an end point and a date
function settings(view: ExploreView): View {
  const { memory, readings, remember, now } = view;
  const { preset, to, looking } = memory;
  const kinds = `kinds-${preset ?? "own"}`;
  return together(
    choosing({
      name: "to",
      label: "screen.explore.to",
      help: "screen.explore.to-help",
      chosen: to,
      looking,
      found: readings.looked,
      look: (next) => remember({ looking: next }),
      choose: (chosen) => remember({ ...WALKED_ANEW, to: chosen }),
    }),
    form(
      field({
        name: kinds,
        label: "screen.explore.follow",
        help: "screen.explore.follow-help",
        takes: { any: GROUPS.map((group) => ({ value: group, words: said(groupNamed(group)) })) },
        choices: "plain",
        ...(preset !== null && { held: [preset] }),
      }),
      layout(
        "columns",
        field({
          name: "on",
          label: "screen.explore.on",
          help: "screen.explore.on-help",
          takes: "day",
          ...(memory.today !== null && { starts: dayOf(memory, now) }),
        }),
        field({ name: "depth", label: "screen.explore.depth", help: "screen.explore.depth-help", takes: "number" }),
      ),
      layout(
        "acts",
        press({
          label: "screen.explore.explore",
          means: "screen.explore.explore-means",
          tone: "primary",
          does: ({ ticked, typed }) => {
            const depth = Number.parseInt(typed("depth"), 10);
            remember({
              ...WALKED_ANEW,
              settings: {
                kinds: ticked(kinds),
                on: orNull(typed("on")),
                depth: Number.isNaN(depth) ? null : Math.min(FARTHEST, Math.max(1, depth)),
              },
            });
          },
        }),
        ...PRESETS.map((group) =>
          press({
            key: `preset-${group}`,
            label: `screen.explore.preset-${group as "money" | "positions" | "took-part"}`,
            means: "screen.explore.preset-means",
            on: preset === group,
            does: () =>
              preset === group
                ? remember({ ...WALKED_ANEW, preset: null, settings: { ...memory.settings, kinds: [] } })
                : remember({ ...WALKED_ANEW, preset: group, settings: { ...memory.settings, kinds: [group] } }),
          }),
        ),
      ),
    ),
  );
}

/** The connections around the center, two steps out, as a picture that the member walks through. */
// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
// canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
function drawn(view: ExploreView, { paths, hubs, truncated }: Walked): View | null {
  const { address, memory, remember } = view;
  const passed = passedIn(view);
  const [start, ...rest] = trailOf(address, memory);
  if (start === undefined) return null;
  const hops = new Map(paths.flatMap((path) => path.hops.map((hop) => [asText(hop.id), hop] as const)));
  const keys = new Set([
    start,
    ...rest,
    ...[...hops.values()].flatMap((hop) => [asText(hop.leaves), asText(hop.reaches)]),
  ]);
  const stopped = new Set([...hubs, ...(truncated?.cut ?? [])].map(({ node }) => asText(node)));
  const things: readonly GraphThing[] = [...keys].map((key) => {
    const { name, is, says } = passed(key);
    return { key, name: name ?? "", is, card: [name === null ? said(says) : called(name)], stopped: stopped.has(key) };
  });
  /** The steps from the center to something drawn. */
  const wayTo = (key: string): readonly Hop[] => {
    const path = paths.find((one) => one.hops.some(({ reaches }) => asText(reaches) === key));
    const at = path?.hops.findIndex(({ reaches }) => asText(reaches) === key) ?? -1;
    return path?.hops.slice(0, at + 1) ?? [];
  };
  return graph({
    trail: [start, ...rest],
    things,
    steps: [...hops.values()].map((hop) => {
      const { presented } = hop;
      const letter = letterOf(hop);
      return {
        key: asText(hop.id),
        from: asText(hop.forward ? hop.leaves : hop.reaches),
        to: asText(hop.forward ? hop.reaches : hop.leaves),
        kind: drawnAs(hop),
        word: said(stepWord(hop)),
        grade: letter,
        card: [
          said(stepWord(hop)),
          presented.presented === "graded"
            ? letter === null
              ? said("screen.explore.grade-untold")
              : null
            : said(presented.presented === "hunch" ? "screen.explore.hunch-means" : "screen.explore.declared-means"),
        ],
      };
    }),
    choose: (trail) => {
      const last = trail.at(-1);
      if (last === undefined) return;
      const goes = trail.length > rest.length + 1;
      const way = goes ? wayTo(last) : [];
      const steps = goes ? { ...memory.steps, [last]: way } : memory.steps;
      // What the chain built so far passes keeps its name, though the next walk may not come by it.
      const passes = trail.slice(1).flatMap((key) => steps[key] ?? []);
      const kept = [...new Set([...trail, ...passes.map(({ reaches }) => asText(reaches))])].map(passed);
      remember({ ...WALKED_ANEW, trail, kept, steps });
    },
  });
}

/** That something read in a letter went at what any of the walks here went by: once for them all, since they pass the
 *  same things, and above them, since each may have found nothing. */
function wentOn({ readings: { around: near, between: far, shorter }, liking }: ExploreView): View | null {
  return wentFrom(
    { liking },
    [near, far, shorter].flatMap((walk) => (walk?.is === "read" ? walk.value.given.removed : [])),
  );
}

/** What is joined to the center: the picture, and with no other end chosen, every chain. */
function around(view: ExploreView): View {
  const { address, memory, readings, remember } = view;
  const center = trailOf(address, memory).at(-1) ?? "";
  return state(asked(readings.around), ({ given: walk }) => {
    const { paths, hubs, depth, atDepth, truncated } = walk;
    const limits = bounds(view, walk);
    return together(
      section(
        "screen.explore.graph",
        paths.length > 0
          ? (drawn(view, walk) ?? together())
          : layout(
              "note",
              // That nothing is joined is said only where all that is joined was looked through.
              hubs.length === 0 && truncated === null
                ? said("screen.explore.nothing-joined")
                : undetermined(said("screen.explore.joined-untold")),
            ),
        { means: "screen.explore.graph-means" },
      ),
      memory.to !== null || paths.length === 0
        ? null
        : section(
            "screen.explore.chains",
            together(
              layout(
                "note",
                said("screen.explore.chains-from"),
                space,
                strong(passedShown(passedIn(view)(center))),
                called(". "),
                said({ key: "screen.explore.chains-count", values: { count: paths.length, steps: depth } }),
              ),
              layout("small", said("screen.explore.not-every-way")),
              layout("sheet", ...paths.map((path) => chainRow(view, path, "found"))),
              limits,
              truncated === null && atDepth.length > 0
                ? further(depth, (to) => remember({ settings: { ...memory.settings, depth: to } }))
                : null,
            ),
            { means: "screen.explore.every-means" },
          ),
      memory.to === null && paths.length > 0 ? null : limits,
    );
  });
}

// canon:7yvajn — Explore connections
export const explore: Screen<Reads, Memory> = {
  id: "explore",
  at: AT.explore,
  frame: "working",
  title: "screen.explore.title",
  place: "people",
  memory: BEGINS,
  begins,
  asks: (address, memory, _me, _beside, now) =>
    asks(address, memory, now) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view) => {
    const { address, memory, readings, remember, now } = view;
    const start = startOf(address, memory);
    if (start === null)
      return together(
        heading("screen.explore.purpose", "screen.explore.title", said("screen.explore.start-says")),
        choosing({
          name: "from",
          label: "screen.explore.from",
          chosen: null,
          looking: memory.looking,
          found: readings.looked,
          look: (looking) => remember({ looking }),
          choose: (from: Chosen | null) => remember({ ...WALKED_ANEW, from }),
        }),
      );
    const from = passedShown(passedIn(view)(start));
    return together(
      heading(
        "screen.explore.purpose",
        "screen.explore.title",
        sentences(
          together(
            said("screen.explore.from"),
            space,
            from,
            ...(memory.to === null ? [] : [space, said("screen.explore.to-the"), space, called(memory.to.name)]),
            called(", "),
            said("screen.explore.as-of"),
            space,
            day(dayOf(memory, now)),
            called("."),
          ),
          ...(memory.settings.kinds.length === 0
            ? [said("screen.explore.follows-every")]
            : memory.settings.kinds.map((kind) => tag(groupNamed(kind as Group)))),
        ),
      ),
      settings(view),
      layout(
        "acts",
        press({
          label: "screen.explore.start-elsewhere",
          means: "screen.explore.start-elsewhere-means",
          tone: "quiet",
          does: () =>
            address.subject === null
              ? remember({ ...BEGINS, today: memory.today })
              : view.go(screenAddress(AT.explore)),
        }),
      ),
      wentOn(view),
      around(view),
      memory.to === null ? null : between(view),
      built(view, builtOf(address, memory)),
    );
  },
};
