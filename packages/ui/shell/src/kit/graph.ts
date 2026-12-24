// A graph of connections: the center in the middle, what the record joins to it around it, and what is joined to those
// one step further out. Where each thing stands is worked out here, and drawn as shapes, lines and letters.

import type { Connection, GraphShown, GraphThing, View } from "../../contract.ts";
import { type Content, element, guidance, type Listener, made, mark, type Phrase, parts, sayIt } from "../view.ts";

type Kind = Connection["kind"];
const KINDS: Readonly<Record<Kind, readonly [drawn: string, name: Phrase, means: Phrase]>> = {
  position: ["pos", "screen.shell.graph-position", "screen.shell.graph-position-means"],
  part: ["part", "screen.shell.graph-part", "screen.shell.graph-part-means"],
  money: ["money", "screen.shell.graph-money", "screen.shell.graph-money-means"],
  mention: ["ment", "screen.shell.graph-mention", "screen.shell.graph-mention-means"],
  same: ["same", "screen.shell.graph-same", "screen.shell.graph-same-means"],
  source: ["step_source", "screen.shell.graph-source", "screen.shell.graph-source-means"],
  lead: ["lead", "screen.shell.graph-lead", "screen.shell.graph-lead-means"],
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
};

type Point = readonly [x: number, y: number];
/** The size of the center and of the others, and how far each ring stands from the center, wider than it is tall. A ring
 *  grows by `GROWN` until nothing in it stands on anything else. */
const [CENTER, OTHER] = [30, 22];
const NEAR: Point = [240, 144];
const FAR: Point = [400, 279];
const GROWN = 1.08;
/** How far apart those of one ring's thing are fanned, and the widest such a fan opens, in radians; and how far apart
 *  lines stand that join the same two, in pixels. */
const [FANNED, FAN_MOST, PARALLEL] = [0.55, 0.9 * Math.PI, 26];
/** The most letters of a name under its shape. */
const NAME_MOST = 26;
/** How far each line of words under a shape stands from the one above it, and the first from the shape. */
const [LINE, UNDER] = [15, 16];
/** About how wide a letter of a name is, the least a thing's words take, and what is left free between two things. */
const [LETTER, WORDS_LEAST, FREE] = [7.4, 124, 8];

const text = (value: string): Content => ({ is: "text", text: value });
const letters = (of: Content, most = Number.POSITIVE_INFINITY): Content => ({ is: "letters", of, most });
const at = (value: number): string => value.toFixed(1);

/** A part of the picture that something fills. */
type Box = readonly [left: number, top: number, right: number, bottom: number];
const meets = (one: Box, other: Box): boolean =>
  one[0] < other[2] && other[0] < one[2] && one[1] < other[3] && other[1] < one[3];
/** About how many letters a step's word has; a word of Civicsmith's own isn't known until it is said. */
const lengthOf = (of: Content): number =>
  of.is === "text" ? of.text.length : of.is === "several" ? of.parts.reduce((sum, one) => sum + lengthOf(one), 0) : 12;

/** Whether two things would stand on one another, each with the words under it. */
function clash([one, [x, y]]: readonly [GraphThing, Point], [other, [u, v]]: readonly [GraphThing, Point]): boolean {
  const wide = ({ name }: GraphThing): number =>
    Math.max(WORDS_LEAST, LETTER * Math.min(NAME_MOST, [...name].length)) / 2;
  const below = ({ stopped }: GraphThing): number => OTHER + UNDER + LINE * (stopped === true ? 2 : 1);
  const [upper, height] = y <= v ? [one, v - y] : [other, y - v];
  return Math.abs(x - u) < wide(one) + wide(other) + FREE && height < below(upper) + OTHER + FREE;
}

/** Where each thing stands, by its key, and which stand next to the center. What nothing drawn leads to is not drawn. */
function placed(
  center: string,
  things: ReadonlyMap<string, GraphThing>,
  steps: readonly Connection[],
): { places: Map<string, Point>; near: ReadonlySet<string> } {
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
  const beyond = near.map((key) => {
    const further = beside(key).filter((one) => !taken.has(one));
    for (const one of further) taken.add(one);
    return further;
  });

  // Those near the center share the circle evenly while what lies beyond each fits its share. Where it doesn't, half the
  // circle is shared so, and the other half by how much lies beyond each.
  const even = (2 * Math.PI) / near.length;
  const many = beyond.reduce((sum, { length }) => sum + length, 0);
  const crowded = near.length > 1 && beyond.some(({ length }) => length * FANNED > even);
  const shares = beyond.map(({ length }) => (crowded ? even / 2 + (Math.PI * length) / many : even));
  const turned = shares.map(
    (share, index) =>
      -Math.PI / 2 + shares.slice(0, index).reduce((sum, one) => sum + one, 0) + (share - (shares[0] ?? 0)) / 2,
  );
  const fanned = beyond.flatMap((further, index) => {
    const apart = Math.min(FANNED, Math.min(shares[index] ?? 0, FAN_MOST) / further.length);
    return further.map((key, nth) => [key, (turned[index] ?? 0) + (nth - (further.length - 1) / 2) * apart] as const);
  });

  type Standing = readonly [GraphThing, Point];
  const ring = (all: readonly (readonly [string, number])[], [wide, tall]: Point): readonly Standing[] =>
    all.map(([key, turn]) => [things.get(key) as GraphThing, [wide * Math.cos(turn), tall * Math.sin(turn)]]);
  const free = (all: readonly Standing[], others: readonly Standing[]): boolean =>
    all.every(
      (one, at) => !others.some((other) => clash(one, other)) && !all.slice(at + 1).some((other) => clash(one, other)),
    );
  const grown = (
    at: (by: number) => readonly Standing[],
    others: readonly Standing[],
  ): [readonly Standing[], number] => {
    let by = 1;
    while (!free(at(by), others)) by *= GROWN;
    return [at(by), by];
  };
  const middle: Standing = [things.get(center) as GraphThing, [0, 0]];
  const [first, by] = grown(
    (size) =>
      ring(
        near.map((key, index) => [key, turned[index] ?? 0]),
        [NEAR[0] * size, NEAR[1] * size],
      ),
    [middle],
  );
  const [second] = grown(
    (size) => ring(fanned, [NEAR[0] * by + (FAR[0] - NEAR[0]) * size, NEAR[1] * by + (FAR[1] - NEAR[1]) * size]),
    [middle, ...first],
  );
  return {
    places: new Map([middle, ...first, ...second].map(([{ key }, point]) => [key, point])),
    near: new Set(near),
  };
}

const shapeOf = (is: GraphThing["is"], r: number): Content => {
  switch (is) {
    case "person":
      return element("circle", { r });
    case "unstated":
      return element("circle", { r, class: "gap" });
    case "document":
      return element("path", {
        d: `M${-r} ${-r * 0.85} h${r * 1.45} l${r * 0.55} ${r * 0.55} v${r * 1.15} h${-2 * r} z`,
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
const lineOf = (kind: Kind, ends: Readonly<Record<string, string | number>>): readonly Content[] => [
  element("line", { class: `e e-${KINDS[kind][0]}`, ...ends }),
  ...(kind === "money" ? [element("line", { class: "e e-money-in", ...ends })] : []),
];

// canon:rv0aqz — What reads at a glance on a dashboard
export function graph({ trail, things, steps, choose }: GraphShown): View {
  const known = new Map(things.map((one) => [one.key, one]));
  const center = trail.at(-1);
  if (center === undefined || !trail.every((key) => known.has(key)))
    throw new Error("a graph whose center, or what was its center, is not among its things");
  const { places, near } = placed(
    center,
    known,
    steps.filter(({ from, to }) => known.has(from) && known.has(to)),
  );
  const drawn = steps.filter(({ from, to }) => places.has(from) && places.has(to) && from !== to);
  const nameOf = (key: string): string => known.get(key)?.name ?? "";
  // One already on the trail is gone back to; any other goes at its end.
  const follow = (key: string): void => {
    const on = trail.indexOf(key);
    choose((on === -1 ? [...trail, key] : trail.slice(0, on + 1)) as [string, ...string[]]);
  };

  const pair = ({ from, to }: Connection): string => JSON.stringify([from, to].sort());
  const together = new Map<string, number>();
  for (const one of drawn) together.set(pair(one), (together.get(pair(one)) ?? 0) + 1);
  const seen = new Map<string, number>();
  const ring = (key: string): number => (key === center ? 0 : near.has(key) ? 1 : 2);

  /** What the shapes, the names, and then the words and grades of the lines drawn so far take up. */
  const filled: Box[] = [...places].map(([key, [x, y]]) => {
    const half = Math.max(OTHER, (LETTER * Math.min(NAME_MOST, nameOf(key).length)) / 2);
    const r = key === center ? CENTER : OTHER;
    return [x - half, y - r, x + half, y + r + UNDER + LINE];
  });
  const stepOf = (one: Connection): Content => {
    const [[ax, ay], [bx, by]] = [places.get(one.from) as Point, places.get(one.to) as Point];
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const [ux, uy] = [(bx - ax) / length, (by - ay) / length];
    const [nx, ny] = [-uy, ux];
    const nth = seen.get(pair(one)) ?? 0;
    seen.set(pair(one), nth + 1);
    const off = (nth - ((together.get(pair(one)) ?? 1) - 1) / 2) * PARALLEL;
    // A line alone has its words above it; of several side by side, each has them on its outer side.
    const usual = off === 0 ? (ny < 0 ? 1 : -1) : Math.sign(off);
    const clear = (key: string): number => (key === center ? CENTER : OTHER) + 3;
    const [x1, y1] = [ax + ux * clear(one.from) + nx * off, ay + uy * clear(one.from) + ny * off];
    const [x2, y2] = [bx - ux * clear(one.to) + nx * off, by - uy * clear(one.to) + ny * off];
    // Its words stand nearer the end that is further out, where lines don't meet, but clear of the name under a thing.
    const outward = ring(one.to) - ring(one.from);
    const along =
      outward > 0
        ? uy < -0.3
          ? 0.42
          : uy > 0.3
            ? 0.58
            : 0.66
        : outward < 0
          ? uy > 0.3
            ? 0.58
            : uy < -0.3
              ? 0.42
              : 0.34
          : 0.5;
    const middle = outward !== 0 && Math.min(ring(one.from), ring(one.to)) > 0 && Math.abs(uy) > 0.3 ? along : 0.5;
    const steep = Math.abs(nx) > 0.6;
    // Beside a line that climbs or falls, they run away from the name they would else cross.
    const [climbs, right] = [uy * Math.sign(outward), ux * Math.sign(outward) > 0];
    const leaning = Math.abs(climbs) < 0.3 ? "middle" : climbs < 0 === right ? "end" : "start";
    const [chipX, chipY] = [x1 + (x2 - x1) * middle, y1 + (y2 - y1) * middle];
    const wide = LETTER * parts(one.word).reduce((sum, part) => sum + lengthOf(part), 0);
    const spots = [along, 0.5, 0.36, 0.64, 0.26, 0.74].flatMap((part) =>
      [usual, -usual].map((side) => {
        const [dx, dy] = [nx * side * 14, ny * side * 14];
        const x = x1 + (x2 - x1) * part + dx * (steep ? 1.15 : 1);
        const y = y1 + (y2 - y1) * part + (steep ? 4 : dy + (dy > 0 ? 7 : 0));
        const anchor = steep ? (dx > 0 ? "start" : "end") : side === usual ? leaning : "middle";
        const from = x - (anchor === "start" ? 0 : anchor === "end" ? wide : wide / 2);
        return { x, y, anchor, box: [from, y - 11, from + wide, y + 4] as const };
      }),
    );
    // Where its words would stand on what stands there already, they move along the line or to its other side.
    const spot = spots.find(({ box }) => !filled.some((other) => meets(box, other))) ?? (spots[0] as (typeof spots)[0]);
    filled.push(spot.box, [chipX - 9, chipY - 8, chipX + 9, chipY + 8]);
    const word = parts(one.word).map((part) => letters(part));
    const [, kind, means] = KINDS[one.kind];
    const ends = { x1: at(x1), y1: at(y1), x2: at(x2), y2: at(y2) };
    const between = [text(`${nameOf(one.from)} → `), ...word, text(` → ${nameOf(one.to)}`)];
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
        element("line", { class: "hit", ...ends }),
        ...lineOf(one.kind, ends),
        element(
          "text",
          {
            class: one.kind === "lead" ? "w lead" : "w",
            x: at(spot.x),
            y: at(spot.y),
            "text-anchor": spot.anchor,
          },
          word,
        ),
        ...(one.grade === null ? [] : [chip(text(one.grade), chipX, chipY, one.kind === "same")]),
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
    const [x, y] = places.get(one.key) as Point;
    const middle = one.key === center;
    const r = middle ? CENTER : OTHER;
    const limit = one.stopped === true && !middle;
    const pressed: Listener = () => follow(one.key);
    const keyed: Listener = (event) => {
      if (!["Enter", " "].includes((event as KeyboardEvent).key)) return;
      event.preventDefault();
      follow(one.key);
    };
    const under = (nth: number): number => r + UNDER + LINE * nth;
    return element(
      "g",
      {
        class: middle ? "node center" : "node",
        transform: `translate(${at(x)} ${at(y)})`,
        role: "button",
        "aria-current": middle ? "true" : null,
        "aria-label": { words: [text(`${one.name}, `), sayIt(THINGS[one.is])] },
      },
      [
        shapeOf(one.is, r),
        ...(limit ? [element("circle", { class: "lim", r: r + 7 })] : []),
        element("text", { class: "n", "text-anchor": "middle", y: under(0) }, [letters(text(one.name), NAME_MOST)]),
        element("text", { "text-anchor": "middle", y: under(1) }, [sayIt(THINGS[one.is])]),
        ...(limit
          ? [
              element("text", { class: "lim", "text-anchor": "middle", y: under(2) }, [
                sayIt("screen.shell.graph-limit"),
              ]),
            ]
          : []),
      ],
      {
        key: `t-${one.key}`,
        tip: mark(
          element("b", {}, [text(one.name)]),
          ...parts(one.card),
          ...(limit ? [sayIt("screen.shell.graph-limit-means")] : []),
          sayIt(middle ? "screen.shell.graph-center" : "screen.shell.graph-click"),
        ),
        on: { click: pressed, keydown: keyed },
      },
    );
  };

  // The picture is as big as what stands in it, at its own size, so that its letters are never drawn smaller.
  const [xs, ys] = [[...places.values()].map(([x]) => x), [...places.values()].map(([, y]) => y)];
  const [left, top] = [Math.min(...xs) - 120, Math.min(...ys) - 44];
  const [wide, tall] = [Math.max(...xs) + 120 - left, Math.max(...ys) + 84 - top];

  const legend = (name: Phrase, means: Phrase, shown: readonly Content[]): Content =>
    element(
      "span",
      { class: "li" },
      [element("svg", { viewBox: "0 0 36 16", "aria-hidden": "true" }, shown), sayIt(name)],
      { tip: guidance(sayIt(means)) },
    );
  const ends = { x1: 1, y1: 8, x2: 35, y2: 8 };

  return made(
    element("div", { class: "mk-graph" }, [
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
              [text(nameOf(key))],
              {
                key: `b-${key}`,
                tip: mark(
                  element("b", {}, [text(nameOf(key))]),
                  sayIt(now ? "screen.shell.graph-center" : "screen.shell.graph-trail-back"),
                ),
                on: { click: () => follow(key) },
              },
            ),
          ];
        }),
      ]),
      // Where the picture is wider than its place, it opens with the center in the middle.
      element("div", { class: "gwrap", "data-middle": `${Math.round(-left)} ${center}` }, [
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
                  values: { name: nameOf(center), count: places.size - 1, steps: drawn.length },
                }),
              ],
            },
          },
          [...drawn.map(stepOf), ...things.filter(({ key }) => places.has(key)).map(thingOf)],
        ),
      ]),
      element(
        "div",
        { class: "mk-glegend", role: "group", "aria-label": { words: [sayIt("screen.shell.graph-legend")] } },
        [
          ...(Object.keys(KINDS) as Kind[]).map((kind) => legend(KINDS[kind][1], KINDS[kind][2], lineOf(kind, ends))),
          legend("screen.shell.graph-grade", "screen.shell.graph-grade-means", [chip(text("B"), 18, 8, false)]),
          legend("screen.shell.graph-limit", "screen.shell.graph-limit-means", [
            element("circle", { class: "node-lim", cx: 18, cy: 8, r: 6 }),
          ]),
        ],
      ),
    ]),
  );
}
