// A graph of connections: the center in the middle, what the record joins to it around it, what is joined to those one
// step further out, and a chain that goes on from there beneath them all, to its end. Where each thing stands is worked
// out here, and drawn as shapes, lines and letters.

import type { Connection, GraphShown, GraphThing, View } from "../../contract.ts";
import {
  type Content,
  element,
  guidance,
  type Listener,
  made,
  mark,
  type Phrase,
  parts,
  type Sizes,
  sayIt,
  several,
} from "../view.ts";
import {
  type Body,
  type Box,
  type Curve,
  filledBy,
  holding,
  type Line,
  laid,
  type Picture,
  type Point,
  pointOf,
  type Run,
  SQUAT,
} from "./lines.ts";

/** What is said under a thing at which exploring stopped. */
const LIMIT: Phrase = "screen.shell.graph-limit";
type Kind = Connection["kind"];
const KINDS: Readonly<Record<Kind, readonly [drawn: string, name: Phrase, means: Phrase]>> = {
  position: ["pos", "screen.shell.graph-position", "screen.shell.graph-position-means"],
  part: ["part", "screen.shell.graph-part", "screen.shell.graph-part-means"],
  money: ["money", "screen.shell.graph-money", "screen.shell.graph-money-means"],
  mention: ["ment", "screen.shell.graph-mention", "screen.shell.graph-mention-means"],
  same: ["same", "screen.shell.graph-same", "screen.shell.graph-same-means"],
  source: ["step_source", "screen.shell.graph-source", "screen.shell.graph-source-means"],
  lead: ["lead", "screen.shell.graph-lead", "screen.shell.graph-lead-means"],
  other: ["other", "screen.shell.graph-other-step", "screen.shell.graph-other-step-means"],
};
const THINGS: Readonly<Record<GraphThing["is"], Phrase>> = {
  person: "screen.shell.graph-person",
  office: "screen.shell.graph-office",
  organization: "screen.shell.graph-organization",
  fund: "screen.shell.graph-fund",
  document: "screen.shell.graph-document",
  payment: "screen.shell.graph-payment",
  event: "screen.shell.graph-event",
  unstated: "screen.shell.graph-unstated",
  other: "screen.shell.graph-other",
};

/** The size of the center and of the others, and how far each ring stands from the center, wider than it is tall. A ring
 *  grows by `GROWN` until nothing in it stands on anything else. What a chain has further out stands `DOWN` apart, which
 *  leaves room for the words under each and for a line that can be seen. */
const [CENTER, OTHER] = [30, 22];
const NEAR: Point = [240, 144];
const FAR: Point = [400, 279];
const GROWN = 1.08;
const DOWN = 160;
/** How much taller than wide the rings are tried where several lines join the same two, the least first. */
const TALLER = [1, 1.5, 2];
/** How far towards the one that several lines lead to a picture wider than its place opens, at most: the center is still
 *  in sight on a phone. */
const TOWARDS = 120;
/** How far apart those of one ring's thing are fanned, and the widest such a fan opens, in radians. */
const [FANNED, FAN_MOST] = [0.55, 0.9 * Math.PI];
/** The most letters of a name under its shape. */
const NAME_MOST = 26;
/** How far each line of words under a shape stands from the one above it, and the first from the shape. */
const [LINE, UNDER] = [15, 16];
/** About how wide a letter of a name or of a step's word is, and one of the words under a name; the least a thing's words
 *  take, what is left free between two things, how far the ring of a thing at the limit stands from its shape, and what
 *  is left free around the whole picture. */
const [LETTER, SMALLER, WORDS_LEAST, FREE, RING, EDGE] = [7.4, 6.4, 80, 8, 7, 16];

const text = (value: string): Content => ({ is: "text", text: value });
type Name = GraphThing["name"];
/** What a thing is called: its name, or what is said in its place. */
const callOf = (name: Name): Content =>
  name === null ? sayIt("screen.shell.graph-unnamed") : typeof name === "string" ? text(name) : sayIt(name);
const letters = (of: Content, most = Number.POSITIVE_INFINITY): Content => ({ is: "letters", of, most });
const at = (value: number): string => value.toFixed(1);

/** A thing by all that where it stands turns on: its shape, whether exploring stopped at it, and half the room its words
 *  take from side to side. */
type Sized = { readonly is: GraphThing["is"]; readonly limit: boolean; readonly half: number };
type Joined = Pick<Line, "from" | "to" | "pointed" | "wide">;

/** A thing where it stands, with what its shape and its words take up there. */
function bodyOf({ is, limit, half }: Sized, [x, y]: Point, middle: boolean): Body {
  const reach = middle ? CENTER : OTHER + (limit ? RING : 0);
  return {
    at: [x, y],
    reach,
    // A payment's points stand on the circle around it.
    round: limit || is === "person" || is === "unstated" || is === "payment",
    words: [x - half, y + reach + 4, x + half, y + reach + UNDER + LINE * (limit ? 2 : 1) + 4],
  };
}
/** Whether two things would stand on one another, each with the words under it. */
function clash(one: Body, other: Body): boolean {
  const [a, b] = [one, other].map((body) =>
    holding(
      filledBy(body).flatMap(
        ([l, t, r, u]) =>
          [
            [l, t],
            [r, u],
          ] as const,
      ),
    ),
  ) as [Box, Box];
  return a[0] < b[2] + FREE && b[0] < a[2] + FREE && a[1] < b[3] + FREE && b[1] < a[3] + FREE;
}

/** Where each thing stands, by its key, in a picture that many times its least size, its rings taller by `tall` still;
 *  which one several lines join to the center, if any; and how many rings out one stands, 0 for the center. What neither
 *  those rings nor the chain lead to is not drawn. */
function placed(
  center: string,
  things: ReadonlyMap<string, Sized>,
  steps: readonly Joined[],
  chain: readonly string[],
): {
  bodies: (size: number, tall: number) => ReadonlyMap<string, Body>;
  multiple: string | null;
  ringOf: (key: string) => number;
} {
  const besides = new Map<string, Set<string>>();
  for (const { from, to } of steps)
    for (const [one, other] of [
      [from, to],
      [to, from],
    ] as const)
      besides.set(one, (besides.get(one) ?? new Set()).add(other));
  const beside = (key: string): readonly string[] => [...(besides.get(key) ?? [])];
  const near = beside(center).filter((key) => key !== center);
  const taken = new Set([center, ...near]);
  const fans = near.map((key) => {
    const further = beside(key).filter((one) => !taken.has(one));
    for (const one of further) taken.add(one);
    return further;
  });
  const down = [...new Set(chain)].filter((key) => !taken.has(key));
  // What the chain has in neither ring stands under the last of it that is in one.
  const last = chain.findLast((key) => taken.has(key)) ?? center;

  // A word beside one of several lines to the same thing has more room between them where they run across, so the thing
  // with the most stands at the side. Else a chain that goes on further out begins straight below the center, where the
  // page scrolls and a narrow screen shows it.
  const lines = near.map(
    (key) => steps.filter(({ from, to }) => (from === center && to === key) || (from === key && to === center)).length,
  );
  const most = Math.max(...lines);
  const [brought, side] =
    most > 1 ? [lines.indexOf(most), 0] : [down.length > 0 ? near.indexOf(chain[1] ?? "") : -1, Math.PI / 2];
  // That last one stands in the middle of its fan then, so that the rest goes down from about the middle too.
  const beyond = fans.map((fan, index) => {
    if (side === 0 || index !== brought || !fan.includes(last)) return fan;
    const others = fan.filter((key) => key !== last);
    return others.toSpliced(others.length >> 1, 0, last);
  });

  // Those near the center share the circle evenly while what lies beyond each fits its share. Where it doesn't, half the
  // circle is shared so, and the other half by how much lies beyond each.
  const even = (2 * Math.PI) / near.length;
  const many = beyond.reduce((sum, { length }) => sum + length, 0);
  const crowded = near.length > 1 && beyond.some(({ length }) => length * FANNED > even);
  const shares = beyond.map(({ length }) => (crowded ? even / 2 + (Math.PI * length) / many : even));
  const upright = shares.map(
    (share, index) =>
      -Math.PI / 2 + shares.slice(0, index).reduce((sum, one) => sum + one, 0) + (share - (shares[0] ?? 0)) / 2,
  );
  const turn = brought === -1 ? 0 : side - (upright[brought] ?? 0);
  const turned = upright.map((angle) => angle + turn);
  const fanned = beyond.flatMap((further, index) => {
    const apart = Math.min(FANNED, Math.min(shares[index] ?? 0, FAN_MOST) / further.length);
    return further.map((key, nth) => [key, (turned[index] ?? 0) + (nth - (further.length - 1) / 2) * apart] as const);
  });

  type Standing = readonly [key: string, body: Body];
  const ring = (all: readonly (readonly [string, number])[], [wide, tall]: Point): readonly Standing[] =>
    all.map(([key, turn]) => [
      key,
      bodyOf(things.get(key) as Sized, [wide * Math.cos(turn), tall * Math.sin(turn)], false),
    ]);
  const free = (all: readonly Standing[], others: readonly Standing[]): boolean =>
    all.every(
      ([, one], at) =>
        !others.some(([, other]) => clash(one, other)) && !all.slice(at + 1).some(([, other]) => clash(one, other)),
    );
  const grown = (at: (by: number) => readonly Standing[], others: readonly Standing[]): number => {
    let by = 1;
    while (!free(at(by), others)) by *= GROWN;
    return by;
  };
  const middle: Standing = [center, bodyOf(things.get(center) as Sized, [0, 0], true)];
  const first = (size: number, tall = 1): readonly Standing[] =>
    ring(
      near.map((key, index) => [key, turned[index] ?? 0]),
      [NEAR[0] * size, NEAR[1] * size * tall],
    );
  const by = grown(first, [middle]);
  const second = (size: number, inner: number, tall = 1): readonly Standing[] =>
    ring(fanned, [NEAR[0] * inner + (FAR[0] - NEAR[0]) * size, (NEAR[1] * inner + (FAR[1] - NEAR[1]) * size) * tall]);
  const beyondBy = grown((size) => second(size, by), [middle, ...first(by)]);
  const bodies = (size: number, tall: number): ReadonlyMap<string, Body> => {
    const rings = new Map([middle, ...first(by * size, tall), ...second(beyondBy * size, by * size, tall)]);
    const [x] = (rings.get(last) as Body).at;
    const lowest = Math.max(...[...rings.values()].map(({ at: [, y] }) => y));
    // The rest of the chain stands beneath everything else.
    const beneath = down.map(
      (key, nth): Standing => [key, bodyOf(things.get(key) as Sized, [x, lowest + DOWN * size * (nth + 1)], false)],
    );
    return new Map([...rings, ...beneath]);
  };
  return {
    bodies,
    multiple: most > 1 ? (near[brought] as string) : null,
    ringOf: (key) => (key === center ? 0 : near.includes(key) ? 1 : down.includes(key) ? 3 + down.indexOf(key) : 2),
  };
}

/** Where everything drawn stands: the things, and each step between two of them. */
function pictured(
  center: string,
  things: ReadonlyMap<string, Sized>,
  steps: readonly Joined[],
  chain: readonly string[],
): Picture {
  const { bodies: standing, multiple, ringOf } = placed(center, things, steps, chain);
  const least = standing(1, 1);
  const lines = steps
    .filter(({ from, to }) => least.has(from) && least.has(to) && from !== to)
    .map((one): Line => {
      // A step's word stands nearer the end that is further out, where fewer lines meet.
      const outward = Math.sign(ringOf(one.to) - ringOf(one.from));
      return { ...one, along: 0.5 + 0.12 * outward };
    });
  // The picture grows until every line, word and grade has room of its own. The things keep their size meanwhile, so what
  // stands in a line's way takes ever less of it. Several lines to one thing need room above each other, so there it grows
  // taller first, which is the way that a page scrolls.
  for (let size = 1; ; size *= GROWN)
    for (const tall of multiple === null ? [1] : TALLER) {
      const bodies = standing(size, tall);
      const found = laid(bodies, lines);
      if (found !== null) return { bodies, multiple, ...found };
    }
}

const shapeOf = (is: GraphThing["is"], r: number): Content => {
  switch (is) {
    case "person":
      return element("circle", { r });
    case "unstated":
      return element("circle", { r, class: "gap" });
    case "document":
      return element("path", {
        d: `M${-r} ${-r * SQUAT} h${r * 1.45} l${r * 0.55} ${r * 0.55} v${r * 1.15} h${-2 * r} z`,
      });
    case "payment":
      return element("path", { d: `M0 ${-r} L${r} 0 L0 ${r} L${-r} 0 z` });
    default:
      return element("rect", { x: -r, y: -r * 0.78, width: 2 * r, height: 1.56 * r, rx: is === "event" ? 0 : 2 });
  }
};
const chip = (letter: Content, x: number, y: number, subject: boolean): Content =>
  element("g", { class: subject ? "gchip subject" : "gchip", transform: `translate(${at(x)} ${at(y)})` }, [
    element("rect", { x: -9, y: -8, width: 18, height: 16, rx: 2 }),
    element("text", { "text-anchor": "middle", y: 4.5 }, [letter]),
  ]);
/** A step of another kind has no color of its own: those of the others are reserved for them. */
const uncolored = (kind: Kind) => kind === "other" && ({ stroke: "currentColor" } as const);
const lineOf = (kind: Kind, d: string): readonly Content[] => [
  element("path", {
    class: `e e-${KINDS[kind][0]}`,
    d,
    ...uncolored(kind),
    ...(kind === "other" && { "stroke-dasharray": "3 3" }),
  }),
  ...(kind === "money" ? [element("path", { class: "e e-money-in", d })] : []),
];

const drawnAt = ([x, y]: Point): string => `${at(x)} ${at(y)}`;
/** The open point at a line's end. */
const tipOf = (kind: Kind, curve: Curve): Content => {
  const [one, end, other] = pointOf(curve).map(drawnAt);
  return element("path", { class: `e e-${KINDS[kind][0]} e-tip`, d: `M${one} L${end} L${other}`, ...uncolored(kind) });
};

// canon:rv0aqz — What reads at a glance on a dashboard
export function graph(given: GraphShown): View {
  const known = new Map(given.things.map((one) => [one.key, one]));
  const { trail, chain = [] } = given;
  const center = trail.at(-1);
  if (center === undefined || ![...trail, ...chain].every((key) => known.has(key)))
    throw new Error("a graph whose center, or what was its center, or its chain is not among its things");
  // How much room the words take is known only once they are said in the member's language.
  return made({ is: "sized", draw: (sizes) => graphIn(sizes, given, center, known) });
}

function graphIn(
  { letters: long, kept }: Sizes,
  { trail, things, steps, chain = [], choose }: GraphShown,
  center: string,
  known: ReadonlyMap<string, GraphThing>,
): Content {
  const sized = things.map((one): readonly [string, Sized] => {
    const { name, is } = one;
    const limit = one.stopped === true && one.key !== center;
    const under = Math.max(long(sayIt(THINGS[is])), limit ? long(sayIt(LIMIT)) : 0);
    const half = Math.max(WORDS_LEAST, LETTER * long(letters(callOf(name), NAME_MOST)), SMALLER * under) / 2;
    return [one.key, { is, limit, half }];
  });
  const joined = steps
    .filter(({ from, to }) => known.has(from) && known.has(to))
    .map(
      ({ from, to, kind, word }): Joined => ({
        from,
        to,
        pointed: kind !== "same",
        wide: LETTER * long(several(...parts(word))),
      }),
    );
  // Working it out may take a large graph longer than a member would wait at each redraw, so it is done again only when
  // something it turns on is no longer the same.
  const { bodies, multiple, runs, filled } = kept(JSON.stringify([center, sized, joined, chain]), () =>
    pictured(center, new Map(sized), joined, chain),
  );
  const drawn = steps.filter(({ from, to }) => bodies.has(from) && bodies.has(to) && from !== to);
  const nameOf = (key: string): Name => known.get(key)?.name ?? null;
  // One already on the trail is gone back to; any other goes at its end.
  const follow = (key: string): void => {
    const on = trail.indexOf(key);
    choose((on === -1 ? [...trail, key] : trail.slice(0, on + 1)) as [string, ...string[]]);
  };

  const stepOf = (one: Connection, { curve, grade, word: [wordX, wordY] }: Run): Content => {
    const [start, towards, end] = curve.map(drawnAt);
    const d = `M${start} Q${towards} ${end}`;
    const word = parts(one.word).map((part) => letters(part));
    const [, kind, means] = KINDS[one.kind];
    const between = [callOf(nameOf(one.from)), text(" → "), ...word, text(" → "), callOf(nameOf(one.to))];
    return element(
      "g",
      {
        class: "edge",
        role: "img",
        "aria-label": {
          words: [...between, text(", "), one.grade === null ? sayIt("mark.gap.unrated.name") : text(one.grade)],
        },
      },
      [
        element("path", { class: "hit", d }),
        ...lineOf(one.kind, d),
        ...(one.kind === "same" ? [] : [tipOf(one.kind, curve)]),
        element(
          "text",
          {
            class: one.kind === "lead" ? "w lead" : "w",
            x: at(wordX),
            y: at(wordY),
            "text-anchor": "middle",
          },
          word,
        ),
        ...(one.grade === null ? [] : [chip(text(one.grade), ...grade, one.kind === "same")]),
      ],
      {
        key: `s-${one.key}`,
        tip: mark(
          element("b", {}, [sayIt(kind)]),
          element("span", {}, between),
          ...parts(one.card),
          sayIt(means),
          ...(one.grade === null ? [] : [sayIt("screen.shell.graph-grade-means")]),
        ),
      },
    );
  };

  const thingOf = (one: GraphThing): Content => {
    const [x, y] = (bodies.get(one.key) as Body).at;
    const middle = one.key === center;
    const r = middle ? CENTER : OTHER;
    const limit = one.stopped === true && !middle;
    const pressed: Listener = () => follow(one.key);
    const keyed: Listener = (event) => {
      if (!["Enter", " "].includes((event as KeyboardEvent).key)) return;
      event.preventDefault();
      follow(one.key);
    };
    const under = (nth: number): number => r + (limit ? RING : 0) + UNDER + LINE * nth;
    return element(
      "g",
      {
        class: middle ? "node center" : "node",
        transform: `translate(${at(x)} ${at(y)})`,
        role: "button",
        "aria-current": middle ? "true" : null,
        "aria-label": { words: [callOf(one.name), text(", "), sayIt(THINGS[one.is])] },
      },
      [
        shapeOf(one.is, r),
        ...(limit ? [element("circle", { class: "lim", r: r + RING })] : []),
        element("text", { class: "n", "text-anchor": "middle", y: under(0) }, [letters(callOf(one.name), NAME_MOST)]),
        element("text", { "text-anchor": "middle", y: under(1) }, [sayIt(THINGS[one.is])]),
        ...(limit ? [element("text", { class: "lim", "text-anchor": "middle", y: under(2) }, [sayIt(LIMIT)])] : []),
      ],
      {
        key: `t-${one.key}`,
        tip: mark(
          element("b", {}, [callOf(one.name)]),
          ...parts(one.card),
          ...(limit ? [sayIt("screen.shell.graph-limit-means")] : []),
          sayIt(middle ? "screen.shell.graph-center" : "screen.shell.graph-click"),
        ),
        on: { click: pressed, keydown: keyed },
      },
    );
  };

  // The picture is as big as what stands in it, at its own size, so that its letters are never drawn smaller.
  const whole = holding(
    filled.flatMap(
      ([l, t, r, b]) =>
        [
          [l, t],
          [r, b],
        ] as const,
    ),
  );
  const [left, top] = [whole[0] - EDGE, whole[1] - EDGE];
  const [wide, tall] = [whole[2] + EDGE - left, whole[3] + EDGE - top];

  const opens = multiple === null ? 0 : Math.min((bodies.get(multiple) as Body).at[0] / 2, TOWARDS);

  const legend = (name: Phrase, means: Phrase, shown: readonly Content[]): Content =>
    element(
      "span",
      { class: "li" },
      [element("svg", { viewBox: "0 0 36 16", "aria-hidden": "true" }, shown), sayIt(name)],
      { tip: guidance(sayIt(means)) },
    );

  return element("div", { class: "mk-graph" }, [
    element("div", { class: "mk-trail" }, [
      element("span", { class: "k" }, [sayIt("screen.shell.graph-trail")], {
        tip: guidance(sayIt("screen.shell.graph-trail-means")),
      }),
      ...trail.flatMap((key, nth) => {
        const now = nth === trail.length - 1;
        return [
          ...(nth === 0 ? [] : [element("span", { class: "arr", "aria-hidden": "true" }, [text("→")])]),
          element(
            "button",
            {
              type: "button",
              class: now ? "mk-trailbtn now" : "mk-trailbtn",
              "aria-current": now ? "true" : null,
            },
            [callOf(nameOf(key))],
            {
              key: `b-${key}`,
              tip: mark(
                element("b", {}, [callOf(nameOf(key))]),
                sayIt(now ? "screen.shell.graph-center" : "screen.shell.graph-trail-back"),
              ),
              on: { click: () => follow(key) },
            },
          ),
        ];
      }),
    ]),
    // Where the picture is wider than its place, it opens with the center in the middle, or beside what several lines join
    // to it, so that their words are in sight.
    element("div", { class: "gwrap", "data-middle": `${Math.round(opens - left)} ${center}` }, [
      element(
        "svg",
        {
          class: "g",
          viewBox: `${at(left)} ${at(top)} ${at(wide)} ${at(tall)}`,
          width: Math.round(wide),
          height: Math.round(tall),
          role: "group",
          "aria-label": {
            words: [
              sayIt({
                key: "screen.shell.graph",
                values: {
                  name: nameOf(center) ?? { key: "screen.shell.graph-unnamed" },
                  count: bodies.size - 1,
                  steps: drawn.length,
                },
              }),
            ],
          },
        },
        [
          ...runs.map((run, nth) => stepOf(drawn[nth] as Connection, run)),
          ...things.filter(({ key }) => bodies.has(key)).map(thingOf),
        ],
      ),
    ]),
    element(
      "div",
      { class: "mk-glegend", role: "group", "aria-label": { words: [sayIt("screen.shell.graph-legend")] } },
      [
        ...(Object.keys(KINDS) as Kind[]).map((kind) =>
          legend(KINDS[kind][1], KINDS[kind][2], lineOf(kind, "M1 8 H35")),
        ),
        legend("screen.shell.graph-point", "screen.shell.graph-point-means", [
          ...lineOf("position", "M1 8 H35"),
          tipOf("position", [
            [1, 8],
            [18, 8],
            [35, 8],
          ]),
        ]),
        legend("screen.shell.graph-grade", "screen.shell.graph-grade-means", [chip(text("B"), 18, 8, false)]),
        legend("screen.shell.graph-limit", "screen.shell.graph-limit-means", [
          element("circle", { class: "node-lim", cx: 18, cy: 8, r: 6 }),
        ]),
      ],
    ),
  ]);
}
