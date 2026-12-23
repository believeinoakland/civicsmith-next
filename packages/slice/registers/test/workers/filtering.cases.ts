// Which rows an import keeps and a search answers: names over several columns, numbers in their spaces, amounts and days
// with what cannot be read, and rows amended out of what was asked for.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { imports, prefillFilter, type RowFilter, readRow, registers, searchRegisters } from "../../contract.ts";
import {
  ANY,
  brought,
  cellsOf,
  entity,
  everyRow,
  FILE_AT,
  FILINGS,
  filed,
  HOUR,
  HUSH,
  id,
  importOf,
  listing,
  notPlanned,
  paged,
  plan,
  refusedCode,
  search,
  serve_,
  THREE,
  TIPS,
  WEEK,
  type World,
  world,
} from "./support.ts";

const held = async (options = {}, state: DurableObjectState, env: never): Promise<World> => {
  const w = await world(state, env, options);
  w.here.listed.push(listing());
  serve_(w, filed(...THREE));
  await brought(w);
  return w;
};
const names = async (w: World, filter: Partial<RowFilter>, over: object = {}) =>
  cellsOf(await search(w, filter, over), "first");

export const Cases = casesObject({
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  // canon:x2ecqv — A member's own search, view or read is not an observation
  "rows are found by person, organization, number, amount, day and place, and no word of it is written": async (
    state,
    env,
  ) => {
    const w = await held({}, state, env as never);
    const before = everyRow(w);
    assert.deepEqual(await names(w, { names: ["jane roe"] }), ["Jane"]);
    assert.deepEqual(await names(w, { names: ["ROE"] }), ["Jane", "Janet"]);
    assert.deepEqual(await names(w, { names: ["dock pac workers"] }), ["Edgar"]);
    assert.deepEqual(await names(w, { names: ["jane poe"] }), []);
    assert.deepEqual(await names(w, { organizations: ["harbor"] }), ["Jane", "Janet"]);
    assert.deepEqual(await names(w, { organizations: ["roe"] }), []);
    const filer = { is: "filer", space: "person", value: "77" } as const;
    assert.deepEqual(await names(w, { identifiers: [filer] }), ["Jane"]);
    assert.deepEqual(await names(w, { identifiers: [{ ...filer, value: "7" }] }), []);
    assert.deepEqual(await names(w, { amount: { from: "250", to: "1000" } }), ["Jane", "Edgar"]);
    assert.deepEqual(await names(w, { amount: { from: "250.01", to: null } }), ["Edgar"]);
    assert.deepEqual(await names(w, { places: ["else"] }), ["Janet"]);
    assert.deepEqual(await names(w, { places: ["where"] }), []);
    // A day that no order reads meets no bound, and is told apart.
    const days = await search(w, { days: { from: "2025-01-01", to: "2025-12-31" } });
    assert.deepEqual([cellsOf(days, "first"), days.undetermined], [["Jane", "Edgar"], true]);
    const one = await search(w, { names: ["poe"], days: { from: "2025-01-01", to: null } });
    assert.deepEqual([cellsOf(one, "first"), one.undetermined], [["Edgar"], false]);
    assert.equal(everyRow(w), before);
  },

  "rows are answered in the order asked, a page at a time, each once": async (state, env) => {
    const w = await held({}, state, env as never);
    assert.deepEqual(await names(w, {}, { order: "largest" }), ["Edgar", "Jane", "Janet"]);
    assert.deepEqual(await names(w, {}, { order: "latest" }), ["Edgar", "Jane", "Janet"]);
    for (const order of ["largest", "latest", "as_filed"] as const) {
      const found: (string | null)[] = [];
      for (let after: string | null = null; ; ) {
        const page: Awaited<ReturnType<typeof search>> = await search(w, {}, { order, after, limit: 1 });
        found.push(...cellsOf(page, "first"));
        if (page.next === null) break;
        after = page.next;
      }
      assert.deepEqual(found, await names(w, {}, { order }), order);
    }
    const ask = (over: object) =>
      w.refused("ann", searchRegisters, {
        registers: null,
        filter: ANY,
        standing: false,
        order: "latest",
        ...paged,
        ...over,
      });
    assert.equal(await ask({ after: "nowhere" }), "position_malformed");
    assert.equal(await ask({ registers: ["none"] }), "register_unknown");
    assert.equal(await ask({ filter: { ...ANY, names: [] } }), "filter_malformed");
    assert.equal(await ask({ filter: { ...ANY, amount: { from: "9", to: "1" } } }), "filter_malformed");
    assert.equal(await ask({ filter: { ...ANY, days: { from: "2025-02-30", to: null } } }), "filter_malformed");
    const spaceless = { ...ANY, identifiers: [{ is: "filer", space: null, value: "77" }] };
    assert.equal(await ask({ filter: spaceless }), "filter_malformed");
    assert.equal(await ask({ filter: spaceless, registers: [FILINGS] }), "accepted");
  },

  // canon:wwwc20 — A "no" always says which kind it is
  "one number in two registers is two filers', and a register that can't answer is named": async (state, env) => {
    const w = await held({}, state, env as never);
    const other = "https://licenses.example.gov/all.csv";
    w.here.listed.push(
      listing({
        key: "licenses",
        kind: "licenses",
        name: "Licenses",
        files: [{ name: "all", address: other, inside: null, bytes: null, rows: null }],
        columns: [
          { heading: "number", keeps: true, role: { holds: "identifier", is: "filer", space: "institution" } },
          { heading: "last", keeps: true, role: { holds: "name", part: null } },
        ],
        keyed: ["number"],
      }),
    );
    w.pages.set(other, { type: "text/csv", body: "number,last\n77,Zoe Moe\n", etag: '"l"' });
    await brought(w, { register: "licenses" });
    const filer = (space: string) => ({ identifiers: [{ is: "filer", space, value: "77" } as const] });
    assert.deepEqual(cellsOf(await search(w, filer("person")), "last"), ["Roe"]);
    assert.deepEqual(cellsOf(await search(w, filer("institution")), "last"), ["Zoe Moe"]);
    const amounts = await search(w, { amount: { from: "1", to: null } });
    assert.deepEqual([amounts.cannot, amounts.searched.map(({ register }) => register)], [["licenses"], [FILINGS]]);
    assert.deepEqual(amounts.searched[0]?.others, "not_told");
    assert.equal(
      refusedCode(await notPlanned(w, { register: "licenses", filter: { places: ["x"] } })),
      "filter_unanswerable",
    );
    assert.equal(refusedCode(await notPlanned(w, { parts: ["none"] })), "part_unknown");
    assert.equal(refusedCode(await notPlanned(w, { filter: { places: [] } })), "filter_malformed");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a row amended until the filter no longer meets it is kept so, and never called gone": async (state, env) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(...THREE));
    const filter = { amount: { from: "200", to: null } };
    const made = await brought(w, { filter, project: TIPS });
    assert.deepEqual([made.last.rows.added, made.last.rowsRead], [2, 3]);
    const [one, two, three] = THREE as readonly [(typeof THREE)[0], (typeof THREE)[0], (typeof THREE)[0]];
    serve_(w, filed({ ...one, amount: "20" }, three), '"2"');
    await w.pass(WEEK + HOUR);
    const { last } = await importOf(w, made.import);
    assert.deepEqual([last.rows.added, last.rows.changed, last.rows.gone, last.rows.notFound], [0, 1, 1, 0]);
    assert.deepEqual(cellsOf(await search(w), "amount").sort(), ["1,000", "20"]);
    const rows = await search(w);
    const poe = rows.items.find(({ latest }) => latest.cells[2]?.written === two?.last);
    assert.equal(poe?.standing.standing, "gone");
    // It comes back as the same row.
    serve_(w, filed({ ...one, amount: "20" }, two, three), '"3"');
    await w.pass(WEEK + HOUR);
    const back = await w.done("ann", readRow, { row: String(poe?.row), ...paged });
    assert.deepEqual([back.row.standing, back.items.length], [{ standing: "stands" }, 1]);
  },

  "a source that answers for one number is asked for that alone, and what it lacks is not called gone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const rowsFor = [{ is: "filer", space: "person", address: "https://filings.example.gov/of/{value}.csv" }] as const;
    w.here.listed.push(listing({ rowsFor }));
    const at = "https://filings.example.gov/of/77.csv";
    serve_(w, filed(THREE[0] as never), '"1"', at);
    const filter = { identifiers: [{ is: "filer", space: "person", value: "77" } as const] };
    const made = await brought(w, { filter, project: TIPS });
    assert.deepEqual([made.last.rows.added, made.last.files[0]?.of], [1, "answer"]);
    assert.ok(!w.asked.includes(FILE_AT));
    serve_(w, filed(), '"2"', at);
    await w.pass(WEEK + HOUR);
    const { last } = await importOf(w, made.import);
    assert.deepEqual([last.rows.gone, last.rows.notFound], [0, 1]);
    assert.equal((await search(w)).items[0]?.standing.standing, "not_found");
  },

  "a filter begins from the project: by number where the registry has one, else by name": async (state, env) => {
    const w = await held({}, state, env as never);
    const jane = await entity(w, "person", "Jane Roe");
    const about = (...of: readonly string[]) => ({
      about: of.map((one) => ({ entity: id(one) as never })),
      days: { from: "2025-01-01", to: null },
      places: ["Port Ellery"],
    });
    w.here.facts.set(TIPS, about(jane));
    const asked = { register: FILINGS, project: TIPS };
    const begun = await w.done("ann", prefillFilter, asked);
    assert.deepEqual(begun.filter.names, ["Jane Roe"]);
    assert.deepEqual([...begun.filled].sort(), ["days", "names", "places"]);
    assert.deepEqual(begun.without, []);
    // A row must meet every field, so whoever is known by a name alone is not asked for beside a number.
    const fund = await entity(w, "institution", "The Harbor Fund", { space: "fund", value: "101-20" });
    const columns = listing().columns.map((column) =>
      column.heading === "filer" ? { ...column, role: { holds: "identifier", is: "filer", space: "fund" } } : column,
    );
    w.here.listed[0] = listing({ columns: columns as never });
    w.here.facts.set(TIPS, about(jane, fund));
    const both = await w.done("ann", prefillFilter, asked);
    assert.deepEqual(both.filter.identifiers, [{ is: "filer", space: "fund", value: "101-20" }]);
    assert.deepEqual([both.filter.names, both.without], [null, [jane]]);
    w.here.facts.delete(TIPS);
    assert.deepEqual(await w.done("ann", prefillFilter, asked), { filter: ANY, filled: [], without: [], unread: true });
    assert.equal(await w.refused("ann", prefillFilter, { ...asked, project: HUSH }), "project_unknown");
    assert.equal(await w.refused("ann", prefillFilter, { ...asked, register: "none" }), "register_unknown");
  },

  // canon:fycvfs — A project's interest in material is a property of the project
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  // canon:m3nb22 — A count is a disclosure
  "a hidden project's import is told to nobody else, though its rows are the team's": async (state, env) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    serve_(w, filed(...THREE));
    const made = await brought(w, { project: HUSH, filter: { organizations: ["harbor"] } }, "sam");
    assert.equal(made.last.rows.added, 2);
    const told = await w.done("ann", imports, { register: null, project: null, watched: false, ...paged });
    assert.deepEqual([told.items, told.next], [[], null]);
    const rows = await search(w, {}, {}, "ann");
    assert.equal(rows.items.length, 2);
    assert.deepEqual(
      rows.searched.map(({ by, others }) => [by, others]),
      [[[], "not_told"]],
    );
    const [known] = (await w.done("ann", registers, { which: "all", ...paged })).items;
    const at = known?.held?.lastRead;
    // It finds nothing changed, and nobody else can tell that it was read.
    serve_(w, filed(...THREE), '"2"');
    await w.pass(WEEK + HOUR);
    const [now] = (await w.done("ann", registers, { which: "all", ...paged })).items;
    assert.equal(now?.held?.lastRead, at);
    const [theirs] = (await w.done("sam", registers, { which: "all", ...paged })).items;
    assert.notEqual(theirs?.held?.lastRead, at);
    assert.deepEqual(await w.items("ann"), []);
    assert.equal(refusedCode(await notPlanned(w, { project: HUSH })), "project_unknown");
    assert.equal(refusedCode(await notPlanned(w, { project: TIPS }, "ada")), "not_joined");
  },

  // canon:008bcy — There is never an unattended crawl of, or search for, a person
  // canon:wy6nt9 — A member may follow a register's query for one identifier they name, and nothing wider
  "a filter that asks by a person's name, in any field, is read again only by a member": async (state, env) => {
    const w = await held({}, state, env as never);
    await entity(w, "person", "Harbor Jones");
    const why = async (filter: Partial<RowFilter>) => {
      const { watched } = await plan(w, { filter, project: TIPS });
      return watched.watched ? null : watched.why;
    };
    assert.equal(await why({ names: ["Dock Workers"] }), "asks_by_name");
    assert.equal(await why({ organizations: ["Jones, Harbor"] }), "asks_by_name");
    assert.equal(await why({ places: ["harbor jones"] }), "asks_by_name");
    assert.equal(await why({ organizations: ["harbor"] }), null);
    const made = await brought(w, { filter: { organizations: ["friends harbor"] }, project: TIPS });
    assert.equal(made.watched.watched, true);
    await entity(w, "person", "Friends Harbor");
    const times = () => w.asked.filter((address) => address === FILE_AT).length;
    const asked = times();
    serve_(w, filed(...THREE), '"5"');
    await w.pass(WEEK + HOUR);
    assert.equal(times(), asked);
    const now = await importOf(w, made.import);
    assert.deepEqual(now.watched, { watched: false, why: "asks_by_name" });
    const again = await w.again(made.import);
    assert.equal(again.last.because, "member_asked");
  },
});
