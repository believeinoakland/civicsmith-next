// No telephone number and no street reaches anything kept: not a file, an index, a table, an answer or an item.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  importReadings,
  type ListedRegister,
  lookAtRegister,
  nameRegister,
  type RegisterStated,
} from "../../contract.ts";
import {
  brought,
  type CasesEnv,
  cellsOf,
  everyRow,
  FILE_AT,
  FILINGS,
  listing,
  notPlanned,
  paged,
  search,
  serve_,
  type World,
  world,
} from "./support.ts";

const COLUMNS: ListedRegister["columns"] = [
  { heading: "id", keeps: true, role: { holds: "identifier", is: "other", space: null } },
  { heading: "name", keeps: true, role: { holds: "name", part: null } },
  { heading: "home", keeps: true, role: { holds: "address" } },
  { heading: "town", keeps: true, role: { holds: "place", is: "town" } },
  { heading: "zip", keeps: true, role: { holds: "place", is: "postal_code" } },
  { heading: "memo", keeps: true, role: { holds: "words" } },
  { heading: "telephone", keeps: false, why: "phone" },
];
const FILE = [
  "id,name,home,town,zip,memo,telephone",
  '1,Jane Roe,"12 Quay Street, Apt 4",Port Ellery,94612-1234,call 510-555-0177 after six,(510) 555-0101',
  '2,Edgar Poe,,Port Ellery,94612,"48 Harbor Avenue, Port Ellery",',
  "3,Ann Loe,a boat,Elsewhere,,510-555-0188,",
  "5105550199,Bo Doe,,,,held at 900 Mission Boulevard and paid,",
].join("\n");
const SECRETS = [
  "555-0177",
  "555-0101",
  "555-0188",
  "Quay Street",
  "Harbor Avenue",
  "Mission Boulevard",
  "94612-1234",
  "Apt 4",
];

/** Everything a team's copy keeps of this package's: its tables, its derived files, and every captured file. */
async function everythingKept(w: World, env: CasesEnv): Promise<string> {
  const files: string[] = [everyRow(w)];
  const { objects } = await env.FILES.list({ limit: 1000 });
  for (const { key } of objects.filter((one) => one.key.includes(w.state.id.toString().toLowerCase())))
    files.push(new TextDecoder("latin1").decode(await (await env.FILES.get(key))?.arrayBuffer()));
  return files.join("\n");
}

export const Cases = casesObject({
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address a member leaves visible in a document
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  "a telephone number and a street are left out wherever they stand, and an address keeps where it is": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.listed.push(listing({ columns: COLUMNS }));
    serve_(w, FILE);
    const made = await brought(w);
    assert.equal(made.last.rows.added, 4);
    const rows = await search(w);
    const [home, away, boat] = cellsOf(rows, "home");
    assert.match(String(home), /^\[street address left out\] Port Ellery; 94612; /);
    assert.equal(away, "");
    assert.match(
      String(boat),
      /^\[street address left out\] Elsewhere; undetermined; undetermined \(\w+\); undetermined \(\w+\)$/,
    );
    const memos = cellsOf(rows, "memo");
    assert.equal(memos[0], "call [telephone number left out] after six");
    assert.match(String(memos[1]), /^\[street address left out\] Port Ellery; /);
    assert.equal(memos[2], null);
    assert.equal(memos[3], "held at [street address left out] and paid");
    assert.deepEqual(cellsOf(rows, "zip").slice(0, 2), ["94612", "94612"]);
    // A number of ten digits in a column of numbers is what it says.
    assert.equal(cellsOf(rows, "id")[3], "5105550199");
    const read = rows.items[0]?.latest.cells[2]?.read;
    assert.ok(read !== null && typeof read === "object" && "address" in read);
    assert.equal(read.address.town, "Port Ellery");
    const kept = await everythingKept(w, env);
    for (const secret of SECRETS) assert.ok(!kept.includes(secret), `${secret} is kept`);
    const told = JSON.stringify([
      rows,
      await w.items("ann"),
      await w.done("ann", importReadings, { import: made.import, ...paged }),
    ]);
    for (const secret of SECRETS) assert.ok(!told.includes(secret), `${secret} is told`);
    const emptied = new Map(made.last.emptied.map(({ heading, cells }) => [heading, cells]));
    assert.deepEqual([emptied.get("home"), emptied.get("memo")], [2, 4]);
    assert.deepEqual(made.last.leftOut, [{ heading: "telephone", why: "phone" }]);
    // Whoever lives there is found by what is kept.
    assert.deepEqual(cellsOf(await search(w, { places: ["port ell"] }), "name"), ["Jane Roe", "Edgar Poe"]);
  },

  "a source looked at shows its headings and what they hold, and no cell": async (state, env) => {
    const w = await world(state, env);
    serve_(w, FILE);
    const found = await w.done("ann", lookAtRegister, { file: { address: FILE_AT }, inside: null, form: null });
    assert.deepEqual(found.form, {
      as: "delimited",
      encoding: null,
      delimiter: "comma",
      headings: { stand: "first_row" },
    });
    assert.deepEqual(
      found.columns.map(({ heading, reads }) => [heading, reads]),
      [
        ["id", "phone"],
        ["name", null],
        ["home", "address"],
        ["town", null],
        ["zip", null],
        ["memo", "phone"],
        ["telephone", "phone"],
      ],
    );
    assert.deepEqual([found.rows.figure, found.readsStreets], [4, true]);
    const told = JSON.stringify(found) + (await everythingKept(w, env));
    for (const secret of [...SECRETS, "Jane Roe"]) assert.ok(!told.includes(secret), secret);
  },

  "a member can't have a column of telephone numbers kept by saying it holds something else": async (state, env) => {
    const w = await world(state, env);
    const said = (heading: string, role: object): RegisterStated =>
      ({
        kind: "licenses",
        name: "Licenses",
        source: "The state board",
        address: "https://board.example.gov/",
        access: "open",
        useLimit: null,
        read: {
          files: [{ name: "all", address: FILE_AT, inside: null }],
          form: { as: "delimited", encoding: null, delimiter: "comma", headings: { stand: "first_row" } },
          columns: [{ heading, role }],
          key: [],
        },
      }) as unknown as RegisterStated;
    const words = { holds: "words" };
    assert.equal(await w.refused("ann", nameRegister, said("client_phone", words)), "column_is_contact");
    assert.equal(await w.refused("ann", nameRegister, said("Street Address", words)), "column_is_contact");
    assert.equal(await w.refused("ann", nameRegister, said("Street Address", { holds: "address" })), "accepted");
    w.here.listed.push(listing({ columns: [{ heading: "id", keeps: false, why: "not_said" }] }));
    const refused = await notPlanned(w, { register: FILINGS });
    assert.equal(!refused.ok && refused.code, "columns_unsaid");
  },
});
