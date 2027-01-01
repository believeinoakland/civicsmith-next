// Where a graph's things, lines and points stand. These need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { say } from "@civicsmith/edge-words";
import { type Connection, called, type GraphShown, graph } from "../contract.ts";
import { type Drawn, draw, wordsAlone } from "../src/drawn.ts";
import { contentOf } from "../src/view.ts";

const all = (one: Drawn | string): readonly Drawn[] =>
  typeof one === "string" ? [] : [one, ...one.children.flatMap(all)];
const isOf = (name: string) => (one: Drawn) =>
  String(one.attributes["class"] ?? "")
    .split(" ")
    .includes(name);
const numbersIn = (given: unknown): number[] => [...String(given).matchAll(/-?\d+(?:\.\d+)?/g)].map(Number);

/** A graph of what the steps join, as it is drawn: where each thing stands by its key, its lines, and its frame. */
function pictureOf(steps: readonly Connection[], given: Partial<GraphShown> = {}) {
  const keys = [...new Set(steps.flatMap(({ from, to }) => [from, to]))];
  const things = keys.map((key) => ({ key, name: key, is: "organization", card: [] }) as const);
  const view = graph({ trail: ["center"], things, steps, choose: () => {}, ...given });
  const parts = draw(contentOf(view), wordsAlone(say)).flatMap(all);
  const places = parts.filter(isOf("node")).map((one): readonly [string, readonly [x: number, y: number]] => {
    const [x = 0, y = 0] = numbersIn(one.attributes["transform"]);
    return [String(one.key).slice(2), [x, y]];
  });
  const [left = 0, top = 0, wide = 0, tall = 0] = numbersIn(parts.find(isOf("g"))?.attributes["viewBox"]);
  return { at: new Map(places), edges: parts.filter(isOf("edge")), frame: { left, top, wide, tall } };
}
const joined = (from: string, to: string, over: Partial<Connection> = {}): Connection => ({
  ...{ key: `${from} to ${to}`, from, to, kind: "position", word: called("member of"), grade: "B", card: [] },
  ...over,
});
type Place = readonly [x: number, y: number];
const placeOf = (at: ReadonlyMap<string, Place>, key: string): Place => at.get(key) ?? assert.fail(key);

// canon:rv0aqz — What reads at a glance on a dashboard
test("six lines between the same two lie in view with their words, and each that goes one way has a point there", () => {
  const word = called("x".repeat(26));
  const { at, edges, frame } = pictureOf(
    Array.from({ length: 6 }, (_, nth) => {
      const [from, to] = nth % 2 === 0 ? ["center", "other"] : ["other", "center"];
      return joined(from as string, to as string, { key: `${nth}`, kind: nth === 5 ? "same" : "money", word });
    }),
  );
  const [x, y] = placeOf(at, "other");
  assert.ok(x > 200 && Math.abs(y) < 1);
  assert.ok(frame.wide < 800);
  assert.equal(edges.length, 6);
  const inFrame = (px: number, py: number): boolean =>
    px > frame.left && px < frame.left + frame.wide && py > frame.top && py < frame.top + frame.tall;
  for (const [nth, edge] of edges.entries()) {
    const parts = all(edge);
    const [ax = 0, ay = 0, bx = 0, by = 0, cx = 0, cy = 0] = numbersIn(parts.find(isOf("hit"))?.attributes["d"]);
    for (let part = 0; part <= 1; part += 0.05) {
      const [a, b, c] = [(1 - part) ** 2, 2 * part * (1 - part), part ** 2];
      assert.ok(inFrame(a * ax + b * bx + c * cx, a * ay + b * by + c * cy));
    }
    const words = parts.find(isOf("w"))?.attributes;
    const [wordX, wordY] = [Number(words?.["x"]), Number(words?.["y"])];
    // A letter is counted as 7.4 pixels wide.
    assert.ok(inFrame(wordX - 13 * 7.4, wordY) && inFrame(wordX + 13 * 7.4, wordY));
    assert.ok(inFrame(...(numbersIn(parts.find(isOf("gchip"))?.attributes["transform"]) as [number, number])));
    // The point meets the line where it ends, at the one it goes to.
    const points = parts.filter(isOf("e-tip")).map((one) => numbersIn(one.attributes["d"]));
    assert.deepEqual(
      points.map((one) => one.slice(2, 4)),
      nth === 5 ? [] : [[cx, cy]],
    );
    assert.ok(points.every((one) => one.length === 6 && inFrame(one[0] ?? 0, one[1] ?? 0)));
    assert.equal(cx > ax, nth % 2 === 0);
  }
});

// canon:rv0aqz — What reads at a glance on a dashboard
test("with others around, six lines fit a usual page, and the middle of each one's words stands nearest to it", () => {
  const word = called("x".repeat(24));
  const six = Array.from({ length: 6 }, (_, nth) =>
    nth % 2 === 0
      ? joined("center", "other", { key: `${nth}`, word })
      : joined("other", "center", { key: `${nth}`, word }),
  );
  const { edges, frame } = pictureOf([...six, ...["a", "b", "c", "d"].map((one) => joined("center", one))]);
  assert.ok(frame.wide < 915);
  const drawn = edges.slice(0, 6).map((edge) => {
    const parts = all(edge);
    const [ax = 0, ay = 0, bx = 0, by = 0, cx = 0, cy = 0] = numbersIn(parts.find(isOf("hit"))?.attributes["d"]);
    const words = parts.find(isOf("w"))?.attributes;
    return {
      // The words stand on a line 4 pixels under the middle of their height.
      middle: [Number(words?.["x"]), Number(words?.["y"]) - 4] as const,
      line: Array.from({ length: 101 }, (_, at): Place => {
        const part = at / 100;
        const [a, b, c] = [(1 - part) ** 2, 2 * part * (1 - part), part ** 2];
        return [a * ax + b * bx + c * cx, a * ay + b * by + c * cy];
      }),
    };
  });
  for (const [nth, { middle }] of drawn.entries()) {
    const far = drawn.map(({ line }) => Math.min(...line.map(([x, y]) => Math.hypot(x - middle[0], y - middle[1]))));
    assert.equal(far.indexOf(Math.min(...far)), nth);
  }
});

test("where no two are joined twice and no chain goes on, the first stands above the center as before", () => {
  const { at } = pictureOf(["a", "b", "c", "d"].map((one) => joined("center", one)));
  const [[ax, ay], [bx, by], [cx, cy], [dx, dy]] = ["a", "b", "c", "d"].map((one) => placeOf(at, one)) as [
    Place,
    Place,
    Place,
    Place,
  ];
  assert.ok([ax, by, cx, dy].every((one) => Math.abs(one) < 1));
  assert.ok(ay < -100 && bx > 200 && cy > 100 && dx < -200);
});

// canon:y0f0b8 — Follow from here: every connection within bounds, and the most direct path by a fact-based order
test("a chain is drawn to its end, straight down from the center, and each further step of it lower", () => {
  const chain = ["center", ...Array.from({ length: 10 }, (_, nth) => `step ${nth + 1}`)];
  const on = chain.slice(1).map((one, nth) => joined(chain[nth] as string, one));
  // Beside the center, and beside the first step, as the walk around the center gives them.
  const beside = [joined("center", "near"), joined("step 1", "far 1"), joined("step 1", "far 2")];
  const { at, edges } = pictureOf([...beside, ...on], { chain });
  assert.equal(at.size, 14);
  assert.equal(edges.length, 13);
  const places = chain.map((one) => placeOf(at, one));
  for (const [nth, [x, y]] of places.entries()) {
    assert.ok(Math.abs(x) < 1);
    if (nth > 0) assert.ok(y > (places[nth - 1] as Place)[1] + 40);
  }
  for (const one of ["near", "far 1", "far 2"]) assert.ok(placeOf(at, one)[1] < placeOf(at, "step 3")[1]);
  // Without the chain, what lies further out than two steps is not drawn, as before.
  assert.equal(pictureOf([...beside, ...on]).at.size, 6);
  assert.throws(() => pictureOf(on, { chain: [...chain, "gone"] }));
});
