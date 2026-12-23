// Registers members name: what they say of one, what is refused, and correcting it; and how large each is.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  correctRegister,
  expungeRegisterWords,
  importRegister,
  lookAtRegister,
  measureRegister,
  nameRegister,
  type RegisterStated,
  registers,
} from "../../contract.ts";
import {
  brought,
  cellsOf,
  FILE_AT,
  FILINGS,
  filed,
  HOUR,
  importOf,
  listing,
  paged,
  plan,
  search,
  serve_,
  THREE,
  TIPS,
  type World,
  world,
} from "./support.ts";

const READ: NonNullable<RegisterStated["read"]> = {
  files: [{ name: "all", address: "https://board.example.gov/licenses.txt", inside: null }],
  form: {
    as: "delimited",
    encoding: null,
    delimiter: "pipe",
    headings: { stand: "given", headings: ["NO", "WHO", "FEE", "TEL"] },
  },
  columns: [
    { heading: "NO", role: { holds: "identifier", is: "license", space: null } },
    { heading: "WHO", role: { holds: "organization" } },
    { heading: "FEE", role: { holds: "amount", currency: "USD" } },
  ],
  key: ["NO"],
};
const LICENSES: RegisterStated = {
  kind: "licenses",
  name: "Dock licenses",
  source: "The harbor board",
  address: "https://board.example.gov/licenses",
  access: "open",
  useLimit: { law: "The board's terms", words: "For the board's own records only." },
  read: READ,
};
const TEXT = "7|Harbor Tugs|10.00|5105550100\n8|Quay Cranes|20.00|\n";
const served = (w: World, text = TEXT) =>
  w.pages.set("https://board.example.gov/licenses.txt", { type: "text/plain", body: text, etag: `"${text.length}"` });

export const Cases = casesObject({
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  "a register a member names is listed, brought in by what they said, and its terms go with each row": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    served(w);
    const named = await w.done("ann", nameRegister, LICENSES);
    assert.ok(named.listed.from === "member" && named.listed.by === "ann");
    assert.deepEqual(
      named.columns.map((column) => [column.heading, column.keeps ? null : column.why]),
      [
        ["NO", null],
        ["WHO", null],
        ["FEE", null],
        ["TEL", "phone"],
      ],
    );
    const made = await brought(w, { register: named.register });
    assert.deepEqual([made.last.rows.added, made.last.leftOut], [2, [{ heading: "TEL", why: "phone" }]]);
    const rows = await search(w, { amount: { from: "15", to: null } });
    assert.deepEqual(cellsOf(rows, "WHO"), ["Quay Cranes"]);
    assert.deepEqual(rows.items[0]?.useLimit, { limit: null, ...LICENSES.useLimit });
    assert.equal(rows.items[0]?.latest.line, 2);
    // A filter by an organization the registry does not hold is no organization's for sure.
    const { watched } = await plan(w, {
      register: named.register,
      project: TIPS,
      filter: { organizations: ["harbor"] },
    });
    assert.deepEqual(watched, { watched: false, why: "asks_by_name" });

    assert.equal(
      await w.refused("bo", nameRegister, { ...LICENSES, address: `${LICENSES.address}/` }),
      "register_listed",
    );
    const now = { ...LICENSES, name: "Licenses of the docks" };
    const corrected = await w.done("bo", correctRegister, { register: named.register, stated: now });
    assert.equal(corrected.name, now.name);
    const other = { ...now, read: { ...READ, key: [] } };
    assert.equal(
      await w.refused("bo", correctRegister, { register: named.register, stated: other }),
      "register_in_use",
    );
    const asked = {
      of: { register: named.register },
      ground: { ground: "confidential" },
      reason: "It said too much.",
    } as const;
    await w.done("ann", expungeRegisterWords, asked);
    assert.equal(await w.refused("ann", expungeRegisterWords, asked), "nothing_to_expunge");
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a register corrected beneath a reading that kept nothing yet cuts it, wherever the reading stood": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    served(w);
    const { register } = await w.done("ann", nameRegister, LICENSES);
    for (const [i, at] of ["arriving", "matching", "keeping"].entries()) {
      const { plan: id } = await plan(w, { register });
      // The bucket is away from the moment the file has come so far.
      const doing = () =>
        state.storage.sql.exec(`SELECT doing FROM "${w.table("file")}" ORDER BY reading DESC LIMIT 1`).toArray()[0]
          ?.doing;
      w.failing(() => doing() === at);
      const { import: made } = await w.done("ann", importRegister, { plan: id });
      await w.settle();
      const columns = READ.columns.slice(0, i % 2 === 0 ? 2 : 3);
      const stated = { ...LICENSES, read: { ...READ, columns: columns as never } };
      await w.done("bo", correctRegister, { register, stated });
      w.failing(() => false);
      await w.pass(HOUR);
      const { last } = await importOf(w, made.import);
      assert.deepEqual([last.cut, last.rows.added], [{ why: "register_changed" }, 0], at);
    }
    assert.deepEqual((await search(w)).items, []);
  },

  "what is said of a register that can't be so is refused, and says which": async (state, env) => {
    const w = await world(state, env);
    w.here.listed.push(listing());
    const refused = (over: object, read: object | null = {}) =>
      w.refused("ann", nameRegister, {
        ...LICENSES,
        ...over,
        ...(read === null ? { read } : { read: { ...READ, ...read } }),
      } as RegisterStated);
    for (const bad of [
      refused({ name: " " }),
      refused({ useLimit: { law: "x", words: "" } }),
      refused({}, { key: ["TEL"] }),
      refused({}, { columns: [...READ.columns, READ.columns[0]] }),
      refused({}, { files: [READ.files[0], READ.files[0]] }),
      refused({}, { files: [{ name: "all", address: null, inside: null }] }),
      refused({}, { columns: [{ heading: "NO", role: { holds: "amount", currency: "dollars" } }], key: [] }),
      refused(
        {},
        {
          columns: ["NO", "WHO"].map((heading) => ({
            heading,
            role: { holds: "name", part: { of: "x", is: "family" } },
          })),
          key: [],
        },
      ),
    ])
      assert.equal(await bad, "statement_malformed");
    const spaced = [{ heading: "NO", role: { holds: "identifier", is: "license", space: "nowhere" } }];
    assert.equal(await refused({}, { columns: spaced, key: [] }), "space_unknown");
    assert.equal(await refused({ address: "not an address" }), "address_malformed");
    assert.equal(await refused({ address: "https://team.example.org/x" }), "own_host");
    const files = (address: string) => refused({}, { files: [{ name: "all", address, inside: null }] });
    assert.equal(await files("http://10.0.0.8/all.csv"), "address_not_public");
    const look = (address: string) => w.refused("ann", lookAtRegister, { file: { address }, inside: null, form: null });
    assert.equal(await look("https://team.example.org/x"), "own_host");
    assert.equal(await w.refused("away", nameRegister, LICENSES), "session_required");
    assert.equal(await refused({ address: "https://filings.example.gov/about" }), "register_listed");
    assert.equal(
      await refused({ access: "account" }, { files: [{ name: "all", address: null, inside: null }] }),
      "accepted",
    );
    assert.equal(await w.refused("ann", correctRegister, { register: FILINGS, stated: LICENSES }), "register_known");
    assert.equal(await w.refused("ann", correctRegister, { register: "none", stated: LICENSES }), "register_unknown");
    w.here.idle.add("ann");
    assert.equal(await refused({}), "capability_missing");
    assert.equal(await w.atDoor("bo", "name_register", { ...LICENSES, more: 1 }), "arguments_malformed");
  },

  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  "a register under a limit the profiles know has it under any other name, by its host or its headings": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const limit = { limit: "federal", law: "The act", words: "No soliciting." };
    w.here.limits.push({ ...limit, hosts: ["fec.example.gov"], headings: ["CMTE", "CONTRIB"] });
    const at = "https://mirror.example.org/copy.csv";
    w.pages.set(at, { type: "text/csv", body: "CMTE,CONTRIB,AMT\nC1,Jane Roe,5\n", etag: '"m"' });
    const found = await w.done("ann", lookAtRegister, { file: { address: at }, inside: null, form: null });
    assert.deepEqual(found.useLimit, limit);
    const columns = [{ heading: "CONTRIB", role: { holds: "name", part: null } as const }];
    const read = {
      files: [{ name: "all", address: at, inside: null }] as const,
      form: { as: "delimited", encoding: null, delimiter: "comma", headings: { stand: "first_row" } } as const,
      columns,
      key: [],
    };
    const mirror: RegisterStated = { ...LICENSES, address: at, useLimit: null, read };
    const named = await w.done("ann", nameRegister, mirror);
    assert.equal(named.useLimit, null);
    await brought(w, { register: named.register });
    assert.deepEqual((await search(w)).items[0]?.useLimit, limit);
    const other = await w.done("ann", nameRegister, { ...mirror, address: "https://www.fec.example.gov/bulk" });
    assert.deepEqual(other.useLimit, limit);
  },

  "a correction beneath a reading that kept nothing yet cuts it, and is read by the next": async (state, env) => {
    const w = await world(state, env);
    served(w);
    const { register } = await w.done("ann", nameRegister, LICENSES);
    const { plan: id } = await plan(w, { register });
    w.pages.set("https://board.example.gov/licenses.txt", "down");
    const begun = await w.begin(id);
    await w.settle();
    const other = { ...LICENSES, read: { ...READ, key: [] } };
    await w.done("ann", correctRegister, { register, stated: other });
    served(w);
    await w.pass(HOUR);
    assert.deepEqual((await importOf(w, begun)).last.cut, { why: "register_changed" });
    await w.again(begun);
    await w.settle();
    assert.equal((await importOf(w, begun)).last.rows.added, 2);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "each size says whether it was stated, counted or estimated, or that nobody asked": async (state, env) => {
    const w = await world(state, env);
    const files = [{ name: "contributions", address: FILE_AT, inside: null, bytes: 900, rows: null }];
    w.here.listed.push(listing({ files }), listing({ key: "gated", access: "fee", address: "https://x.example.gov/" }));
    const read = async () => (await w.done("cy", registers, { which: "all", ...paged })).items;
    const [first] = await read();
    assert.deepEqual([first?.bytes.figure, first?.rows], [900, { figure: null, why: "not_asked" }]);
    serve_(w, filed(...THREE));
    const measured = await w.done("ann", measureRegister, { register: FILINGS });
    assert.deepEqual(
      [measured.bytes.figure, measured.rows.figure],
      [new TextEncoder().encode(filed(...THREE)).length, 3],
    );
    assert.ok("how" in measured.rows && measured.rows.how === "counted");
    const refused = (register: string) => w.refused("ann", measureRegister, { register });
    assert.deepEqual([await refused("gated"), await refused("none")], ["act_required", "register_unknown"]);
    w.pages.set(FILE_AT, { status: 404 });
    assert.equal(await refused(FILINGS), "source_unread");
    const page = await w.done("ann", registers, { which: "not_held", after: null, limit: 1 });
    assert.equal(page.items.length, 1);
    assert.equal((await w.done("ann", registers, { which: "not_held", after: page.next, limit: 9 })).items.length, 1);
    assert.equal(await w.refused("ann", registers, { which: "all", after: "x", limit: 9 }), "position_malformed");
    assert.equal(
      await w.refused("ann", lookAtRegister, { file: { document: "INFO-1" }, inside: null, form: null }),
      "document_unknown",
    );
  },

  "a spreadsheet's sheet and a list in JSON are read as rows, each number as it is written": async (state, env) => {
    const w = await world(state, env);
    const at = "https://data.example.gov/rows.json";
    w.pages.set(at, {
      type: "application/json",
      body: '{"n":2,"rows":[{"ID":90071992547409931,"WHO":"A"},{"ID":2,"WHO":null}]}',
    });
    const found = await w.done("ann", lookAtRegister, { file: { address: at }, inside: null, form: null });
    assert.deepEqual([found.form, found.columns.map(({ heading }) => heading)], [{ as: "json_rows" }, ["ID", "WHO"]]);
    const read = {
      files: [{ name: "all", address: at, inside: null }] as const,
      form: { as: "json_rows" } as const,
      columns: [
        { heading: "ID", role: { holds: "identifier", is: "other", space: null } as const },
        { heading: "WHO", role: { holds: "words" } as const },
      ],
      key: ["ID"],
    };
    const { register } = await w.done("ann", nameRegister, { ...LICENSES, address: at, read });
    await brought(w, { register });
    assert.deepEqual(cellsOf(await search(w), "ID"), ["90071992547409931", "2"]);
  },
});
