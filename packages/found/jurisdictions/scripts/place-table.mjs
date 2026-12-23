// Writes src/places/oakland.ts: each street address of Oakland that the water district's meters give, with the
// neighborhood and the council district it stands in. It reads the three public sources again from their publishers, so
// it is run when one of them changes: `NODE_USE_ENV_PROXY=1 node scripts/place-table.mjs`, then `biome check --write` on
// what it wrote.
import { writeFileSync } from "node:fs";
import { inflateSync } from "node:zlib";

const PORTAL = "https://data.oaklandca.gov/resource";
const PLAN =
  "https://www.oaklandca.gov/files/assets/city/v/1/boards-amp-commissions/documents/rc/final-map/city-of-oakland-final-plan.pdf";

/** How near its line, in meters, a map can't tell which side a house is on. The district lines are drawn from census
 *  blocks, and few houses stand within 5 m of them. The neighborhood lines are coarser: of the houses within 8 m of one,
 *  2 to 23 in 100 fall on the other side from most of their row, and of those 8 to 15 m from it 1 to 3. */
const NEAR = { neighborhoods: 8, districts: 4 };
/** How far apart, in meters, two addresses of one street may stand and still stand together: so far at the least, and
 *  so much more for each number between them. Of the pairs of next numbers no more than 10 apart, 99 in 100 stand
 *  within 80 m of each other, and of those up to 100 apart within 250 m. */
const TOGETHER = { least: 150, start: 60, each: 2 };
/** How many numbers on each side of an address on its street are asked whether it stands with them. A lone mistake
 *  shows against the next ones, and a few mistakes in a row against more. */
const ASKED = [1, 2, 4];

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

/** Public buildings, one in each district, with the district the City itself gives for requests at that address: what
 *  is read of the plan's drawing must tell each of them so, or nothing is written. */
const KNOWN = [
  ["college ave", 5366, "District 1"],
  ["14th st", 125, "District 2"],
  ["adeline st", 1801, "District 3"],
  ["mountain bl", 1687, "District 4"],
  ["foothill bl", 4805, "District 5"],
  ["international bl", 6833, "District 6"],
  ["edes ave", 9255, "District 7"],
];
/** The least there must be of what is read: the portal answers with a part, and no error, where it holds a part. */
const LEAST = { neighborhoods: 120, meters: 100_000 };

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

/** The day the portal says a set of its data last changed, as the profile's titles write it. */
async function lastChanged(id) {
  const { rowsUpdatedAt } = JSON.parse(String(await bytesAt(`https://data.oaklandca.gov/api/views/${id}.json`)));
  if (!Number.isInteger(rowsUpdatedAt)) throw new Error(`${id} gives no day it last changed`);
  return new Date(rowsUpdatedAt * 1000).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

async function neighborhoods() {
  const { features } = JSON.parse(String(await bytesAt(`${PORTAL}/sb4q-6bkc.geojson?$limit=1000`)));
  const names = [...new Set(features.map((f) => f.properties.neighbhd))].sort();
  if (names.length < LEAST.neighborhoods || names.some((name) => typeof name !== "string" || name.trim() === ""))
    throw new Error(`the neighborhoods read are ${names.length}, or one has no name`);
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
  if (outlines.length !== KNOWN.length) throw new Error(`the plan gives ${outlines.length} outlines of districts`);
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
        `${PORTAL}/h6ar-qry5.json?$limit=200000&city_nm=OAKLAND&$select=the_geom,serv_addr1,serv_add_1,serv_add_2,serv_add_3,serv_add_4,serv_zip_c`,
      ),
    ),
  );
  if (rows.length < LEAST.meters) throw new Error(`the meters read are ${rows.length}`);
  const postalCodes = [...new Set(rows.map((r) => r.serv_zip_c?.slice(0, 5)))].filter((x) => /^\d{5}$/.test(x ?? ""));
  const all = rows
    .filter((r) => /^\d+$/.test(r.serv_add_1 ?? "") && !r.serv_add_2?.trim())
    .map((r) => {
      const written = [r.serv_add_3, r.serv_addr1, r.serv_add_4].filter((x) => x?.trim()).join(" ");
      return {
        street: (NAMES.get(written) ?? written).toLowerCase(),
        number: Number(r.serv_add_1),
        point: planeOf(r.the_geom.coordinates),
      };
    });
  return { all, postalCodes: postalCodes.sort() };
}

const areTogether = (some, others, apart) =>
  some.some((a) =>
    others.some(
      (b) =>
        Math.hypot(a.point[0] - b.point[0], a.point[1] - b.point[1]) <=
        Math.max(TOGETHER.least, TOGETHER.start + TOGETHER.each * apart),
    ),
  );

/** What each meter of a street reads, but where the source may have misplaced it: an area is told of a meter that
 *  stands apart from most of the numbers next to its own only where most of them stand in that area too. */
function believed(numbers) {
  const row = [...numbers.entries()].sort(([a], [b]) => a - b);
  return row.map(([number, meters], at) => {
    const reads = meters.map((meter) => {
      const read = [...meter.read];
      for (const asked of ASKED) {
        const next = [...row.slice(Math.max(0, at - asked), at), ...row.slice(at + 1, at + 1 + asked)];
        const most = (is) => next.filter(is).length * 2 >= next.length;
        if (most(([other, others]) => areTogether([meter], others, Math.abs(other - number)))) continue;
        for (const of of [0, 1])
          if (
            typeof meter.read[of] === "number" &&
            !most(([, others]) => others.some((o) => o.read[of] === meter.read[of]))
          )
            read[of] = DISAGREE;
      }
      return read;
    });
    return [number, reads];
  });
}

// ---- the table ----

const DIGITS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_";
/** A number in as few characters as it takes, five bits in each, those that others follow from the second half. */
function packed(number) {
  const rest = Math.floor(number / 32);
  return rest === 0 ? DIGITS[number] : DIGITS[32 + (number % 32)] + packed(rest);
}

const [hoods, wards, { all, postalCodes }, hoodsChanged, metersChanged] = await Promise.all([
  neighborhoods(),
  districts(),
  meters(),
  lastChanged("sb4q-6bkc"),
  lastChanged("h6ar-qry5"),
]);
const sources = {
  neighborhoods: {
    title: `neighborhoods, as last changed ${hoodsChanged}`,
    publisher: "City of Oakland, open data portal",
  },
  districts: {
    title: "Final Plan (F5), adopted by Resolution No. 22-004, 23 February 2022",
    publisher: "City of Oakland Redistricting Commission",
  },
  points: {
    title: `ebmud-meters, as last changed ${metersChanged}`,
    publisher: "East Bay Municipal Utility District, on the City of Oakland's open data portal",
  },
};
const streets = new Map();
for (const { street, number, point } of all) {
  const numbers = streets.get(street) ?? new Map();
  streets.set(street, numbers);
  const read = [areaAt(point, hoods.areas, NEAR.neighborhoods), areaAt(point, wards.areas, NEAR.districts)];
  numbers.set(number, [...(numbers.get(number) ?? []), { point, read }]);
}
for (const [street, number, district] of KNOWN) {
  const told = (streets.get(street)?.get(number) ?? []).map(({ read }) => wards.names[read[1]]);
  if (told.length === 0 || told.some((name) => name !== district))
    throw new Error(`${number} ${street} is in ${district}, and the plan read tells ${told.join(", ") || "nothing"}`);
}

const pairs = [];
const counts = { addresses: 0, disbelieved: 0, neighborhood: 0, district: 0 };
const lines = [...streets.entries()]
  .sort(([a], [b]) => (a < b ? -1 : 1))
  .map(([street, numbers]) => {
    const runs = new Map();
    for (const [number, reads] of believed(numbers)) {
      const read = [0, 1].map((of) => together(reads.map((r) => r[of])));
      const said = [0, 1].map((of) => together(numbers.get(number).map((m) => m.read[of])));
      counts.addresses += 1;
      counts.disbelieved += Number(read.join() !== said.join());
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
  town: "Oakland",
  sources: ${JSON.stringify(sources)},
  postalCodes: ${JSON.stringify(postalCodes)},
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
  streets: streets.size,
  pairs: pairs.length,
  ...counts,
});
