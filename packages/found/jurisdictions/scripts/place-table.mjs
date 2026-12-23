// Writes src/places/oakland.ts: each street address of Oakland that the water district's meters give, with the
// neighborhood and the council district it stands in. It reads the three public sources again from their publishers, so
// it is run when one of them changes: `NODE_USE_ENV_PROXY=1 node scripts/place-table.mjs`.
import { writeFileSync } from "node:fs";
import { inflateSync } from "node:zlib";

const PORTAL = "https://data.oaklandca.gov/resource";
const PLAN =
  "https://www.oaklandca.gov/files/assets/city/v/1/boards-amp-commissions/documents/rc/final-map/city-of-oakland-final-plan.pdf";

/** How near its line, in meters, a map can't tell which side a house is on. The district lines are drawn from census
 *  blocks, and few houses stand within 5 m of them. The neighborhood lines are coarser: of the houses within 8 m of one,
 *  2 to 23 in 100 fall on the other side from most of their row, and of those 8 to 15 m from it 1 to 3. */
const NEAR = { neighborhoods: 8, districts: 4 };
/** How far, in meters, a meter may stand from the middle of its street's hundred numbers before it is taken for a
 *  mistake in the source. */
const ASTRAY = 500;

// The plan's drawing is in points of its page and names no coordinates. It is drawn in Web Mercator, so it is placed by
// one scale and one shift, found by laying the outline of the seven districts on the city's outline in the City's own
// data (`we3s-95vi`): half of the outline's corners then lie within 0.1 m of it.
const PLAN_SCALE = 65.20355456147266;
const PLAN_SHIFT = [-13636623.36068517, 4525319.01310728];

/** Streets whose names the source cuts short, by how it writes them. */
const NAMES = new Map([
  ["M L KING JR WAY", "MARTIN LUTHER KING JR WAY"],
  ["PLEASANT VAL AVE", "PLEASANT VALLEY AVE"],
  ["PLEASANT VAL CT", "PLEASANT VALLEY CT"],
  ["HILLTOP CR", "HILLTOP CRES"],
]);

// ---- the plane the distances are measured in ----

const RADIUS = 6378137;
const SHRINK = Math.cos((37.8 * Math.PI) / 180);
const planeOf = ([lon, lat]) =>
  mercatorOnPlane([rad(lon) * RADIUS, Math.log(Math.tan(Math.PI / 4 + rad(lat) / 2)) * RADIUS]);
const rad = (degrees) => (degrees * Math.PI) / 180;
const mercatorOnPlane = ([x, y]) => [x * SHRINK, y * SHRINK];

/** Where a point stands to one area: inside or not, and how far from its line. */
function standing([x, y], rings) {
  let inside = false;
  let nearest = Infinity;
  for (const ring of rings)
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [ax, ay] = ring[i];
      const [bx, by] = ring[j];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
      const [dx, dy] = [bx - ax, by - ay];
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
      nearest = Math.min(nearest, Math.hypot(ax + t * dx - x, ay + t * dy - y));
    }
  return { inside, nearest };
}

const boxed = (area) => {
  const all = area.rings.flat();
  const [xs, ys] = [all.map(([x]) => x), all.map(([, y]) => y)];
  return { ...area, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
};

/** The place of an area among the names, or why it can't be told. */
function areaAt(point, areas, near) {
  const [x, y] = point;
  let found = OUTSIDE;
  for (const { place, rings, box } of areas) {
    if (x < box[0] - near || y < box[1] - near || x > box[2] + near || y > box[3] + near) continue;
    const { inside, nearest } = standing(point, rings);
    if (nearest < near) return NEAR_LINE;
    if (inside) found = place;
  }
  return found;
}
const [OUTSIDE, NEAR_LINE, DISAGREE] = ["o", "n", "d"];

/** What several points of one address come to. */
function together(reads) {
  const kinds = [...new Set(reads)];
  if (kinds.length === 1) return kinds[0];
  return kinds.includes(NEAR_LINE) ? NEAR_LINE : DISAGREE;
}

// ---- the sources ----

async function bytesAt(address) {
  const answer = await fetch(address);
  if (!answer.ok) throw new Error(`${answer.status} ${address}`);
  return Buffer.from(await answer.arrayBuffer());
}

async function neighborhoods() {
  const { features } = JSON.parse(String(await bytesAt(`${PORTAL}/sb4q-6bkc.geojson?$limit=1000`)));
  const names = [...new Set(features.map((f) => f.properties.neighbhd))].sort();
  const areas = features.map((f) =>
    boxed({
      place: names.indexOf(f.properties.neighbhd),
      rings: f.geometry.coordinates.flat().map((r) => r.map(planeOf)),
    }),
  );
  return { names, areas };
}

/** The seven districts, in their order: the first seven outlines drawn with a fill, which the plan's first page draws
 *  over the whole city. A page's drawing is cut into pieces anywhere between two words. */
async function districts() {
  const pdf = await bytesAt(PLAN);
  let drawn = "";
  for (let at = pdf.indexOf("stream"); at >= 0; at = pdf.indexOf("stream", at + 6)) {
    const from = pdf[at + 6] === 13 ? at + 8 : at + 7;
    try {
      const piece = inflateSync(pdf.subarray(from, pdf.indexOf("endstream", from))).toString("latin1");
      if (/ l\n/.test(piece)) drawn += `${piece}\n`;
    } catch {
      // A picture, or the word inside one.
    }
  }
  const outlines = [];
  let path = [];
  for (const [, x, y, act, paint] of drawn.matchAll(/([\d.-]+)\s+([\d.-]+)\s+([ml])\s|\s([fSB])(?=\s)/g)) {
    if (act === "m") path = [];
    if (act) path.push([Number(x), Number(y)]);
    else {
      if (paint === "B" && path.length > 100 && outlines.length < 7) outlines.push(path);
      path = [];
    }
  }
  const placed = ([x, y]) => mercatorOnPlane([PLAN_SCALE * x + PLAN_SHIFT[0], PLAN_SCALE * y + PLAN_SHIFT[1]]);
  const names = outlines.map((_, i) => `District ${i + 1}`);
  return { names, areas: outlines.map((ring, place) => boxed({ place, rings: [ring.map(placed)] })) };
}

/** Each address of the meters: its street, its number and its point. One with a fraction is left out, since an address
 *  is never read as another. */
async function meters() {
  const rows = JSON.parse(
    String(
      await bytesAt(
        `${PORTAL}/h6ar-qry5.json?$limit=200000&city_nm=OAKLAND&$select=the_geom,serv_addr1,serv_add_1,serv_add_2,serv_add_3,serv_add_4`,
      ),
    ),
  );
  return rows
    .filter((r) => /^\d+$/.test(r.serv_add_1 ?? "") && !r.serv_add_2?.trim())
    .map((r) => {
      const written = [r.serv_add_3, r.serv_addr1, r.serv_add_4].filter((x) => x?.trim()).join(" ");
      return {
        street: (NAMES.get(written) ?? written).toLowerCase(),
        number: Number(r.serv_add_1),
        point: planeOf(r.the_geom.coordinates),
      };
    });
}

/** The meters but those that stand far from the rest of their street's hundred numbers. */
function unstrayed(all) {
  const blocks = Map.groupBy(all, ({ street, number }) => `${street} ${Math.floor(number / 100)}`);
  const middle = (values) => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];
  return [...blocks.values()].flatMap((block) => {
    const at = [middle(block.map((b) => b.point[0])), middle(block.map((b) => b.point[1]))];
    return block.filter(({ point }) => Math.hypot(point[0] - at[0], point[1] - at[1]) <= ASTRAY);
  });
}

// ---- the table ----

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_";
/** A number in as few characters as it takes, five bits in each, those that others follow from the second half. */
function packed(number) {
  const rest = Math.floor(number / 32);
  return rest === 0 ? DIGITS[number] : DIGITS[32 + (number % 32)] + packed(rest);
}

const [hoods, wards, all] = await Promise.all([neighborhoods(), districts(), meters()]);
const kept = unstrayed(all);
const streets = new Map();
for (const { street, number, point } of kept) {
  const numbers = streets.get(street) ?? new Map();
  streets.set(street, numbers);
  const read = [areaAt(point, hoods.areas, NEAR.neighborhoods), areaAt(point, wards.areas, NEAR.districts)];
  numbers.set(number, [...(numbers.get(number) ?? []), read]);
}

const pairs = [];
const counts = { addresses: 0, neighborhood: 0, district: 0 };
const lines = [...streets.entries()]
  .sort(([a], [b]) => (a < b ? -1 : 1))
  .map(([street, numbers]) => {
    const runs = new Map();
    for (const [number, reads] of [...numbers.entries()].sort(([a], [b]) => a - b)) {
      const read = [0, 1].map((of) => together(reads.map((r) => r[of])));
      counts.addresses += 1;
      counts.neighborhood += Number(typeof read[0] === "number");
      counts.district += Number(typeof read[1] === "number");
      const pair = read.join(" ");
      if (!pairs.includes(pair)) pairs.push(pair);
      runs.set(pair, [...(runs.get(pair) ?? []), number]);
    }
    const packedRuns = [...runs.entries()].map(([pair, given]) =>
      [pairs.indexOf(pair), ...given.map((number, i) => number - (given[i - 1] ?? 0))].map(packed).join(""),
    );
    return `${street}|${packedRuns.join(" ")}`;
  });

const listed = (names) => names.map((name) => `    ${JSON.stringify(name)},`).join("\n");
writeFileSync(
  new URL("../src/places/oakland.ts", import.meta.url),
  `// The street addresses of Oakland, each with the neighborhood and the council district it stands in. Written by
// scripts/place-table.mjs from the sources the profile names; never edited by hand.
import type { PlaceTable } from "./table.ts";

export const oakland: PlaceTable = {
  neighborhoods: [
${listed(hoods.names)}
  ],
  districts: [
${listed(wards.names)}
  ],
  pairs:
    "${pairs.join(",")}",
  streets: \`
${lines.join("\n")}
\`,
};
`,
);
console.log({
  meters: all.length,
  astray: all.length - kept.length,
  streets: streets.size,
  pairs: pairs.length,
  ...counts,
});
