// What of a person stands in a document, the copy in which a case covers it, that copy's text, and the seal by which the
// original is stated.
import assert from "node:assert/strict";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { COVERED_MARK, sealedFingerprint } from "@civicsmith/slice-case-facts";
import { checkPassage, writeExtractedText } from "@civicsmith/slice-case-judging";
import { cite } from "@civicsmith/slice-content";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type CoveredCopy,
  carriageLapsed,
  carry,
  coverDocument,
  coveredText,
  howItTravels,
  type ListedCover,
  originalSeal,
  originalShown,
  type PrintedDetails,
  type PrintedTable,
  printedDetails,
  readCopy,
  type ToCover,
  tellsCovered,
} from "../../contract.ts";
import { authored, latin, photo } from "./images.ts";
import { charted, container, docx, pdf, SCAN, sheets } from "./made.ts";
import { at, DAY, fakeOcr, id, MINUTE, value, type World, world } from "./support.ts";

const look = async (w: World, document: string): Promise<PrintedDetails> =>
  value(await printedDetails(w.renditions, await w.as("ann"), id(document)));
const wordsOf = ({ details }: PrintedDetails) => details.map(({ what, words }) => [what, words]);
/** Every place of what was found, or of those whose words hold a text. */
const allOf = ({ details }: PrintedDetails, holding = ""): readonly ToCover[] =>
  details
    .filter(({ words }) => words.includes(holding))
    .flatMap(({ what, stands }) => stands.flatMap(({ places }) => places.map((place) => ({ what, place }))));
const cover = async (w: World, document: string, places: readonly ToCover[]) =>
  coverDocument(w.renditions, await w.as("ann"), id(document), places);
type Said = Readonly<Record<string, ListedCover["tables"][number]["columns"][number]["is"]>>;
/** What a member says of a table by its columns' headings; whatever isn't named goes. */
const said = ({ key, columns }: PrintedTable, how: Said = {}): ListedCover["tables"][number] => ({
  key,
  columns: columns.flatMap(({ key: column, heading }) => {
    const is = how[heading];
    return is === undefined ? [] : [{ key: column, is }];
  }),
});
const coverList = async (w: World, document: string, lists: Partial<ListedCover>) =>
  coverDocument(w.renditions, await w.as("ann"), id(document), [], { tables: [], names: [], visible: [], ...lists });
const bytes = async (w: World, document: string, { digest }: CoveredCopy): Promise<Uint8Array> =>
  value(await readCopy(w.renditions, await w.as("ann"), id(document), digest, { offset: 0, length: 1_000_000 })).bytes;
const textOf = async (w: World, document: string, copy: CoveredCopy) =>
  value(coveredText(w.renditions, await w.as("ann"), id(document), copy.digest));

const MINUTES = `The Port Board met on May 3.

Ann Lee, of 12 Quay Street, Apt 4, Oakland 94607, spoke. Call her at (510) 555-0134.

The clerk's office is at 1 Harbor Plaza. The fee is 612 345 678 for berth 1234567890.

She said again: 12 Quay Street is flooded.
`;

export const Cases = casesObject({
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  // canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
  "a fetched document's address and number are found and covered, the town stays, and the document is as it was":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", "minutes.txt", MINUTES, "text/plain");
      const found = await look(w, document);
      assert.deepEqual(wordsOf(found), [
        ["home_address", "12 Quay Street, Apt 4"],
        ["phone_number", "(510) 555-0134"],
        ["home_address", "1 Harbor Plaza"],
        ["home_address", "12 Quay Street"],
      ]);
      assert.deepEqual([found.readsStreets, found.unread], [true, []]);
      // Looked through again, each has the same key.
      assert.deepEqual(await look(w, document), found);
      const places = [...allOf(found, "12 Quay"), ...allOf(found, "555")];
      // The same places, whatever the order in which their fields are given.
      const turned = (value: unknown): unknown =>
        typeof value !== "object" || value === null || Array.isArray(value)
          ? value
          : Object.fromEntries(
              Object.entries(value)
                .reverse()
                .map(([key, one]) => [key, turned(one)]),
            );
      const copy = value(
        await cover(
          w,
          document,
          places.map((one) => turned(one) as ToCover),
        ),
      );
      assert.equal(value(await cover(w, document, places)).digest, copy.digest);
      assert.deepEqual([copy.covered, copy.format], [["home_address", "phone_number"], "text"]);
      const file = await bytes(w, document, copy);
      assert.equal(sha256(file), copy.digest);
      const text = new TextDecoder().decode(file);
      assert.doesNotMatch(text, /Quay|Apt|0134/);
      assert.ok(text.includes(`Ann Lee, of ${COVERED_MARK}, Oakland 94607, spoke. Call her at ${COVERED_MARK}.`));
      assert.ok(text.includes("1 Harbor Plaza"));
      // The same places in another order, one of them twice, are the same copy, made once.
      const files = w.files.derived().length;
      assert.deepEqual(value(await cover(w, document, [...places].reverse().concat(places[0] as ToCover))), copy);
      assert.equal(w.files.derived().length, files);
      const other = value(await cover(w, document, allOf(found)));
      assert.notEqual(other.digest, copy.digest);
      // Neither is cleared as a file nothing names.
      await w.pass(2 * DAY);
      assert.equal((await bytes(w, document, copy)).length, copy.bytes);
      assert.equal((await w.done("ann", howItTravels, { document })).as, "whole");
    },

  // canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
  "a covered copy's text has a mark where something is covered, and a passage cited is found in it at its place":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", "minutes.txt", MINUTES, "text/plain");
      const found = await look(w, document);
      const copy = value(await cover(w, document, [...allOf(found, "12 Quay"), ...allOf(found, "555")]));
      const { units, leftOut } = await textOf(w, document, copy);
      assert.deepEqual(leftOut, []);
      const whole = units.map(({ text }) => text).join("\n");
      assert.doesNotMatch(whole, /Quay|0134/);
      assert.ok(whole.includes(`She said again: ${COVERED_MARK} is flooded.`));
      const { extent } = units[2] ?? assert.fail();
      const cited = value(await cite(w.contents, await w.as("ann"), id(document), extent as never));
      const passage = {
        capture: cited.capture,
        extent: cited.place,
        chain: cited.chain,
        quoted: "The clerk's office is at 1 Harbor Plaza.",
        address: cited.address,
      };
      assert.deepEqual(checkPassage(passage, writeExtractedText(units)), { ok: true, value: true });
      // Whether other words of a case tell what is covered is asked by its letters, however it is written.
      const stated = [{ document: id(document), copy: copy.digest }];
      assert.deepEqual(
        tellsCovered(w.renditions, stated, [
          "She lives at 12  QUAY\nStreet.",
          "Her number is 510.555.0134",
          "It is 112 Quay Street",
          "Quay Street is long",
          "The clerk is at 1 Harbor Plaza",
        ]),
        [true, true, false, false, false],
      );
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a number is found and covered with what is joined to it, and is told by itself however another text writes it":
    async (state, env) => {
      const w = await world(state, env);
      const written = ["1.510.555.0134", "2.510.555.0133", "1 510 555 0135", "510 555.0136", "510 555\n0137"];
      // One run together with its country's code, one without its area code, and some that figures may look like.
      written.push("+15105550131", "555.0132", "510 5550138", "5105550139", "345 0140");
      // Of other countries: by a code, by a 0 that begins it, and by a word beside digits of any shape.
      written.push("+34 612 345 141", "06 12 34 01 42");
      const text = written.map((one) => `Call her at ${one}, she said.\n`).join("\n");
      const document = await w.fetched(
        "ann",
        "calls.txt",
        `${text}\nMobile: 612 345 143. The fees are 612 345 678, 12 34 56 78, 1234567890 and $234.5678.\n`,
        "text/plain",
      );
      const found = await look(w, document);
      assert.deepEqual(
        wordsOf(found),
        [...written, "612 345 143"].map((one) => ["phone_number", one.replace("\n", " ")]),
      );
      const copy = value(await cover(w, document, allOf(found)));
      const file = new TextDecoder().decode(await bytes(w, document, copy));
      assert.doesNotMatch(file, /013[1-9]|0140|141|01 42|143/);
      assert.ok(file.includes("The fees are 612 345 678, 12 34 56 78, 1234567890 and $234.5678."));
      const stated = [{ document: id(document), copy: copy.digest }];
      const told = tellsCovered(w.renditions, stated, [
        "(510) 555-0133",
        "510.555.0135",
        "(510) 555-0131",
        "(510) 555-0138",
        "612-345-141",
        "612345143",
        "(510) 555-0144",
        "612 345 678",
      ]);
      assert.deepEqual(told, [true, true, true, true, true, true, false, false]);
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "in a table a word in another cell of the row tells a number, and figures in cells beside each other are none":
    async (state, env) => {
      const w = await world(state, env);
      const rows = [
        "Name,By,Number,Fee,Paid",
        "Pat Lee,Phone,612 345 141,345,2500",
        "Bo Reed,,612 345 142,mobile,",
        "Cy Day,Berth,612 345 678,510,5550143",
      ];
      const document = await w.fetched("ann", "calls.csv", `${rows.join("\n")}\n`, "text/csv");
      const found = await look(w, document);
      assert.deepEqual(wordsOf(found), [
        ["phone_number", "612 345 141"],
        ["phone_number", "612 345 142"],
      ]);
      const copy = value(await cover(w, document, allOf(found)));
      const file = new TextDecoder().decode(await bytes(w, document, copy));
      assert.doesNotMatch(file, /14[12]/);
      assert.match(file, /Phone[^\n]*345,2500[^]*mobile[^]*612 345 678,510,5550143/);
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "in a table a column's heading tells a number, whatever its shape, and one found without it is found all the same":
    async (state, env) => {
      const w = await world(state, env);
      const rows = [
        "Name,Phone 1,Home,cell_phone,Number,Year",
        "Pat Lee,612 345 141,5550142,612 345 143,612 345 678,2024",
        "Bo Reed,2025,,ext 7,5550199,(510) 555-0144",
      ];
      const document = await w.fetched("ann", "calls.csv", `${rows.join("\n")}\n`, "text/csv");
      const found = await look(w, document);
      assert.deepEqual(
        wordsOf(found),
        ["612 345 141", "5550142", "612 345 143", "(510) 555-0144"].map((one) => ["phone_number", one]),
      );
      const copy = value(await cover(w, document, allOf(found)));
      const file = new TextDecoder().decode(await bytes(w, document, copy));
      assert.doesNotMatch(file, /14[1-4]/);
      assert.match(file, /612 345 678,2024[^]*2025,,ext 7,5550199/);
    },

  // canon:6mfsp9 — Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they are is covered, and so is the race or the like unless it is material to the case
  "a listed person's name marked in the very cell where a number was found is in neither the copy nor its text": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const rows = ["Who,Race,Outcome", "Jane Doe (510) 555-0142,Black,denied", "Clerk,,read aloud"];
    const document = await w.fetched("ann", "applicants.csv", `${rows.join("\n")}\n`, "text/csv");
    const found = allOf(await look(w, document));
    const marked = found.map(({ place }): ToCover => ({ what: "listed_person", place }));
    const copy = value(await cover(w, document, [...found, ...marked]));
    assert.deepEqual(copy.covered, ["listed_person", "phone_number"]);
    const file = new TextDecoder().decode(await bytes(w, document, copy));
    assert.doesNotMatch(file, /Jane|Doe|0142/);
    assert.match(file, /Black,denied/);
    const { units, leftOut } = await textOf(w, document, copy);
    const words = units.map(({ text }) => text).join("\n");
    assert.doesNotMatch(words, /Jane|Doe|0142/);
    // The race can be quoted beside what is covered.
    assert.ok(words.includes(`${COVERED_MARK}\tBlack\tdenied`));
    assert.deepEqual(leftOut, []);
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "what a member marks in a cell where the same kind was found is in no text, though another case's copy is the same file":
    async (state, env) => {
      const w = await world(state, env);
      const rows = ["Who,Race", "Jane (510) 555-0142 or evenings 5550199,Black", "Clerk,read aloud"];
      const document = await w.fetched("ann", "applicants.csv", `${rows.join("\n")}\n`, "text/csv");
      const found = allOf(await look(w, document));
      const marked = found.map(({ what, place }): ToCover => ({ what, place }));
      const words = async (copy: CoveredCopy) =>
        (await textOf(w, document, copy)).units.map(({ text }) => text).join("\n");
      // The cell goes whole, whichever of it was marked, and its text with it.
      const one = value(await cover(w, document, found));
      assert.doesNotMatch(await words(one), /Jane|0142|0199/);
      // Marked besides what was found, or where what was found is said to be nobody's.
      for (const places of [[...found, ...marked], marked]) {
        const other = value(await cover(w, document, places));
        assert.equal(other.digest, one.digest);
        assert.equal(await words(other), await words(one));
      }
    },

  // canon:6mfsp9 — Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they are is covered, and so is the race or the like unless it is material to the case
  // canon:pzyr5w — Text from the envelope is never presented as the document's own text
  "a name marked by hand is in no text, though a chart repeats it, words struck out tell it, or its place is told otherwise":
    async (state, env) => {
      const w = await world(state, env);
      const list = charted([
        ["Who", "Race"],
        ["Jane Doe", "Black"],
        ["Ann Lee", "white"],
      ]);
      // The struck name stands in the paragraph that names her now.
      const letter = docx(
        ["NOW", "Heard in May"],
        [
          ["Who", "Race"],
          ["Ann Lee", "white"],
        ],
        null,
        "png",
        null,
        {
          NOW: 'Jane Doe</w:t></w:r><w:del w:id="5" w:author="x"><w:r><w:delText> once Quill</w:delText></w:r></w:del><w:r><w:t>, Black',
        },
      );
      const office = "application/vnd.openxmlformats-officedocument";
      const sheet = await w.fetched("ann", "list.xlsx", list, `${office}.spreadsheetml.sheet`);
      const paper = await w.fetched("ann", "letter.docx", letter, `${office}.wordprocessingml.document`);
      const cells = (range: string) => ({ kind: "sheet-range", ref: range, sheet: "List", range });
      const cell = { kind: "doc-table", ref: "a cell", table: 0, cell: "A2" };
      for (const [document, extent, gone, stays] of [
        [sheet, cells("A2:A3"), /Jane|Ann/, null],
        // Past the last row that is read, and not from the first.
        [sheet, cells("A2:B9"), /Jane|Ann|Black|white/, null],
        [paper, { kind: "doc-para", ref: "¶1", para: 0 }, /Jane|Quill/, /Heard in May[^]*Ann Lee/],
        [paper, cell, /Ann|Quill/, /Jane Doe, Black/],
      ] as const) {
        const copy = value(await cover(w, document, [{ what: "listed_person", place: { at: "extent", extent } }]));
        const words = (await textOf(w, document, copy)).units.map(({ text }) => text).join("\n");
        assert.doesNotMatch(words, gone);
        if (stays !== null) assert.match(words, stays);
      }
    },

  // canon:6mfsp9 — Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they are is covered, and so is the race or the like unless it is material to the case
  "every column of a list goes but those said to stay, and its names wherever else they stand": async (state, env) => {
    const w = await world(state, env);
    const rows = [
      "Name,Zip,Employer,Officer name,Race,Outcome",
      "James Black,94607,Dreyer's,Tom Davis,Black,denied",
      '"Doe, Jane A.",94601,Port of Oakland,Tom Davis,White,granted',
      "Lee Po,94601,,Ann Roe,Black,Black mold found; Jane Doe complained",
    ];
    const document = await w.fetched("ann", "list.csv", `${rows.join("\n")}\n`, "text/csv");
    const found = await look(w, document);
    const [table] = found.tables;
    assert.ok(table !== undefined && found.readsHeadings);
    assert.deepEqual(
      table.columns.map(({ heading, says, filled }) => [heading, says, filled]),
      [
        ["Name", "who", 3],
        ["Zip", null, 3],
        ["Employer", null, 2],
        ["Officer name", null, 3],
        ["Race", "fact", 3],
        ["Outcome", null, 3],
      ],
    );
    assert.deepEqual(table.columns[0]?.first, ["James Black", "Doe, Jane A.", "Lee Po"]);
    const file = async (lists: Partial<ListedCover>) => {
      const copy = value(await coverList(w, document, lists));
      const text = new TextDecoder().decode(await bytes(w, document, copy));
      return {
        copy,
        lines: text
          .trim()
          .split("\n")
          .map((line) => line.replaceAll(COVERED_MARK, "x")),
      };
    };
    // Nothing said of a column: it goes, and nobody's race is told.
    const none = await file({ tables: [said(table)] });
    assert.deepEqual(none.lines, [rows[0], "x,x,x,x,x,x", "x,x,x,x,x,x", "x,x,,x,x,x"]);
    assert.deepEqual(none.copy.covered, ["listed_person", "person_fact"]);
    // The race is material, and the outcome stays but for a name in it; the "Black" of James Black goes, and no other.
    const some = await file({ tables: [said(table, { Race: "material", Outcome: "stays" })] });
    assert.deepEqual(some.lines, [rows[0], "x,x,x,x,Black,denied", "x,x,x,x,White,granted", "x,x,,x,Black,x"]);
    assert.deepEqual(some.copy.covered, ["listed_person"]);
    assert.deepEqual(
      some.copy.elsewhere.map(({ words, covered }) => [words, covered]),
      [["Jane Doe", true]],
    );
    // An official named for what they did stays, in a column that goes.
    const davis = await file({ tables: [said(table, { Outcome: "stays" })], visible: ["Davis, Tom"] });
    assert.deepEqual(davis.lines.slice(1), ["x,x,x,Tom Davis,x,denied", "x,x,x,Tom Davis,x,granted", "x,x,,x,x,x"]);
    const { units } = await textOf(w, document, none.copy);
    assert.doesNotMatch(units.map(({ text }) => text).join("\n"), /Doe|Black|94601|Davis/);
    for (const [lists, field] of [
      [{ tables: [said(table)], names: ["Lee Po", "Mary Poe"] }, "names"],
      [{ tables: [{ key: "another", columns: [] }] }, "tables"],
      [{ tables: [said(table)], visible: ["Chief Moe"] }, "visible"],
    ] as const) {
      const refused = await coverList(w, document, lists);
      assert.ok(!refused.ok && refused.code === "cover_refused");
      assert.deepEqual(refused.why, { by: "list", code: "list_unknown", field, index: field === "names" ? 1 : 0 });
    }
  },

  // canon:6mfsp9 — Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they are is covered, and so is the race or the like unless it is material to the case
  "a list on a web page, and in a workbook with a hidden sheet, goes with the names that stand beside it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const table = (rows: readonly (readonly string[])[]) =>
      `<table>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</table>`;
    const list = table([
      ["Last", "First", "Zip", "Name/Race"],
      ["Doe", "Jane", "<a href='https://city.example/permits/4521'>94601</a>", "Jane Doe / Black"],
      ["Lee", "James", "94607", "nobody known"],
    ]);
    const page = `<!doctype html><html><body><main><h1>Permits refused in May</h1>${list}<p>The clerk wrote to Doe, Jane A. in June, and Doe did not answer; she had lost sleep. Black mold was found.</p></main></body></html>`;
    const web = await w.fetched("ann", "list.html", page, "text/html");
    const [one] = (await look(w, web)).tables;
    assert.ok(one !== undefined);
    assert.deepEqual(
      one.columns.map(({ says }) => says),
      ["who", "who", null, "both"],
    );
    const copy = value(await coverList(w, web, { tables: [said(one, { "Name/Race": "material", Zip: "stays" })] }));
    const text = (await textOf(w, web, copy)).units.map((unit) => unit.text.replaceAll(COVERED_MARK, "x"));
    assert.deepEqual(text, [
      "Permits refused in May",
      "Last\tFirst\tZip\tName/Race",
      // The race stays where its name was found, and a cell in which none was goes whole.
      "x\tx\t94601\tx / Black",
      "x\tx\t94607\tx",
      "The clerk wrote to x in June, and Doe did not answer; she had lost sleep. Black mold was found.",
    ]);
    assert.deepEqual(
      copy.elsewhere.map(({ words, covered }) => [words, covered]),
      [
        ["Doe", false],
        ["Jane Doe", true],
        ["Doe, Jane A.", true],
      ],
    );
    // A link in a cell that stays may lead to whoever the row is of.
    assert.deepEqual(
      copy.links?.map(({ to }) => to),
      ["https://city.example/permits/4521"],
    );

    const type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    const book = sheets({
      List: [
        ["Name", "Race"],
        ["Jane Doe", "Black"],
        ["Ann Lee", "White"],
      ],
      "Notes of June": [["Lee, Ann called"], ["Nothing else"]],
    });
    const workbook = await w.fetched("ann", "list.xlsx", book, type);
    const told = await look(w, workbook);
    assert.deepEqual([told.tables.length, told.hidden.length > 0], [2, true]);
    const its = value(await coverList(w, workbook, { tables: [said(told.tables[0] as PrintedTable)] }));
    const words = (await textOf(w, workbook, its)).units.map((unit) => unit.text).join("\n");
    assert.doesNotMatch(words, /Jane|Ann|Black|White/);
    assert.match(words, /Nothing else/);
  },

  // canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
  "names given for a page of a PDF go wherever they stand, and the lines that go on after them are told": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const file = pdf([{ text: ["Refused in May: Jane Doe, 34, who came twice", "Seen by DOE, JANE"] }, SCAN]);
    const document = await w.fetched("ann", "list.pdf", file, "application/pdf");
    assert.deepEqual((await look(w, document)).tables, []);
    const copy = value(await coverList(w, document, { names: ["Jane Doe"] }));
    const text = (await textOf(w, document, copy)).units.map((unit) => unit.text).join("\n");
    assert.doesNotMatch(text, /doe|jane/i);
    assert.deepEqual([copy.followed.length, copy.followedMore], [1, 0]);
    const rest = copy.followed.map(
      (extent): ToCover => ({ what: "listed_person", place: { at: "extent", extent: extent as never } }),
    );
    const lists = { tables: [], names: ["Jane Doe"], visible: [] };
    const closed = value(await coverDocument(w.renditions, await w.as("ann"), id(document), rest, lists));
    assert.deepEqual(closed.followed, []);
    assert.doesNotMatch((await textOf(w, document, closed)).units.map((unit) => unit.text).join("\n"), /34|twice/);
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a page covered whole and read anew covers the number that is read there now": async (state, env) => {
    const ocr = fakeOcr();
    ocr.say("page 0", ["Ann Lee (510) 555-0149"]);
    const w = await world(state, env, { ocr });
    const document = await w.fetched("ann", "scan.pdf", pdf([SCAN]), "application/pdf");
    const page: ToCover = { what: "phone_number", place: { at: "page", page: 0 } };
    const tells = async () => {
      const { digest } = value(await cover(w, document, [page]));
      return tellsCovered(w.renditions, [{ document: id(document), copy: digest }], ["Call (510) 555-0142"]);
    };
    assert.deepEqual(await tells(), [false]);
    ocr.say("page 0", ["Ann Lee (510) 555-0142"]);
    await w.again(document, [0]);
    assert.deepEqual(await tells(), [true]);
  },

  // canon:6mfsp9 — Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they are is covered, and so is the race or the like unless it is material to the case
  "a name covered by eye on a scan is not in the copy's file as words beneath the picture either": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const page = { text: ["Jane Doe, Black, denied"], pictures: [[0, 0, 600, 800]] as const };
    const document = await w.fetched("ann", "scan.pdf", pdf([page]), "application/pdf");
    // The picture shows the name elsewhere than its hidden words lie.
    const place = { at: "area", page: 0, box: [40, 300, 200, 320] } as const;
    const copy = value(await cover(w, document, [{ what: "listed_person", place }]));
    assert.ok(copy.leftOut.includes("hidden_words"));
    assert.ok(!latin(await bytes(w, document, copy)).includes("Jane"));
  },

  // canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
  "a page with figures that a heading there might name is told, and no page where they are settled or nothing could name them":
    async (state, env) => {
      const w = await world(state, env);
      const untold = async (name: string, ...pages: readonly (readonly string[])[]) => {
        const file = pdf(pages.map((text) => ({ text: [...text] })));
        const document = await w.fetched("ann", name, file, "application/pdf");
        return (await look(w, document)).unheaded.map(({ at, why }) => [at.ref, why]);
      };
      const settled = ["Phone 612 345 678", "Budget 1,200,300 45,000,000", "2023 2024 2025", "12/26/2026 45000.00"];
      const signed = ["612.345.679", "612-345-679", "612 345 679,214"].map((one) => [`Ann Lee ${one}`]);
      assert.deepEqual(await untold("staff.pdf", ["Name Phone"], ["Ann Lee 612 345 679"], settled, ...signed), [
        ["page 2", "heading_unread"],
        ["page 4", "heading_unread"],
        ["page 5", "heading_unread"],
        ["page 6", "heading_unread"],
      ]);
      // Two numbers that a sign joins, and what an extension or a letter ends.
      const joined = ["5550142/5550143", "5550142 - 5550143", "5550142/43", "5550142x12", "5550142H"];
      assert.deepEqual(
        (await untold("pairs.pdf", ["Name Phone"], ...joined.map((one) => [`Ann Lee ${one}`]))).map(([page]) => page),
        joined.map((_, n) => `page ${n + 2}`),
      );
      const names = ["Well Depth Yield", "M. Lee", "Home rule", "Text of the act"];
      assert.deepEqual(await untold("wells.pdf", names, ["North 612 345 679"]), []);
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  // canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
  "in a text, however it was declared, a number is found under its heading where its lines are parted alike, and else told":
    async (state, env) => {
      const w = await world(state, env);
      const rows = [
        ["Name", "Phone", "Fund"],
        ["Ann", "612 345 141", "700 100 200"],
      ];
      const joined = (mark: string, before = "") => rows.map((row) => `${before}${row.join(mark)}\n`).join("");
      const cases = [
        [joined(","), "text/plain", true],
        [joined("\t"), "application/octet-stream", true],
        [`# Staff\n\n${joined(" | ", "| ")}\nThe end.\n`, "text/markdown", true],
        [joined("  "), "text/plain", false],
        ["phone:\n  - 612 345 141\n", "application/yaml", false],
        // Rows after a gap are under the headings before it; and rows under none settle nothing.
        ["Name,Home phone\n\nAnn,612 345 141\nBo,5\n", "text/plain", true],
        ["Home phones follow.\n\nAnn,612 345 141\nBo,5\n", "text/plain", false],
        // A value that names another beside it is told, since it may name a request's as well.
        [`{"label": "Home phone", "value": "612 345 141"}`, "application/json", false],
      ] as const;
      for (const [n, [text, declared, isFound]] of cases.entries()) {
        const { details, unheaded } = await look(w, await w.fetched("ann", `staff-${n}`, text, declared));
        assert.deepEqual(
          [details.map(({ words }) => words), unheaded.length > 0],
          [isFound ? ["612 345 141"] : [], !isFound],
          text,
        );
      }
      // A text is searched as a whole too, where a tab is a blank.
      const tabs = "Name\tCode\tNumber\nAnn\t510\t555\t0142\nBo\t+44 20\t7946 0958\n";
      const { details } = await look(w, await w.fetched("ann", "staff-tabs", tabs, "text/plain"));
      assert.deepEqual(
        details.map(({ words }) => words),
        ["510 555 0142", "+44 20 7946 0958"],
      );
    },

  "a page's address goes by its letters' places, and what a machine read in a picture is found but has no place":
    async (state, env) => {
      const ocr = fakeOcr();
      ocr.say("page 1", ["Bo Reed lives at 14 Quay Street"]);
      const w = await world(state, env, { ocr });
      const page = { text: ["Ann Lee, 12 Quay Street, Oakland", "The lease ends in May"] };
      const listed = { text: ["Cy Day, Black, denied"] };
      const sealed = { text: ["Di Fox, white, granted"], untold: 3 };
      const document = await w.fetched("ann", "lease.pdf", pdf([page, SCAN, listed, sealed]), "application/pdf");
      const found = await look(w, document);
      assert.deepEqual(wordsOf(found), [
        ["home_address", "12 Quay Street"],
        ["home_address", "14 Quay Street"],
      ]);
      assert.deepEqual(
        found.details.map(({ stands }) => stands.map(({ places }) => places.length)),
        [[1], [0]],
      );
      assert.deepEqual(
        found.unread.map(({ at: where, machineRead }) => [where.ref, machineRead]),
        [
          ["page 2", true],
          ["page 4", false],
        ],
      );
      const byHand: ToCover = { what: "home_address", place: { at: "area", page: 1, box: [50, 50, 300, 100] } };
      const names = [2, 3].map((on): ToCover => {
        return { what: "listed_person", place: { at: "area", page: on, box: [30, 45, 82, 65] } };
      });
      const copy = value(await cover(w, document, [...allOf(found), byHand, ...names]));
      assert.doesNotMatch(latin(await bytes(w, document, copy)), /Quay/);
      assert.deepEqual(copy.unread.length, 2);
      const { units, leftOut } = await textOf(w, document, copy);
      // Which of the scan's words stood in the area nobody can tell, so none of them is carried.
      assert.deepEqual(
        leftOut.map(({ ref }) => ref),
        ["page 4", "page 2"],
      );
      // Where a page shows black its text has the mark, and the race beside a covered name can be quoted; but not where
      // the page shows more that no program read, beside which words may lie that nobody sees.
      assert.deepEqual(
        units.map(({ text }) => text.replace(/\s+/g, " ").trim()),
        [`Ann Lee, ${COVERED_MARK}, Oakland The lease ends in May`, `${COVERED_MARK}, Black, denied`],
      );
      const stated = [{ document: id(document), copy: copy.digest }];
      assert.deepEqual(tellsCovered(w.renditions, stated, ["14 Quay Street", "12 Quay St"]), [true, false]);
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a number that a machine read twice on a page is told at each place": async (state, env) => {
    const ocr = fakeOcr();
    ocr.say("page 0", ["Ann Lee (510) 555-0142", "Bo Lee (510) 555-0142"]);
    const w = await world(state, env, { ocr });
    const document = await w.fetched("ann", "scan.pdf", pdf([SCAN]), "application/pdf");
    const { details } = await look(w, document);
    assert.deepEqual(
      details.map(({ words, stands }) => [words, stands.map(({ places }) => places.length)]),
      [["(510) 555-0142", [0, 0]]],
    );
  },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "a member's document is cleaned as well as covered, and a file no copy is made of is refused, saying why": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(authored("Ann Lee lives at 12 Quay Street", "Ada Marsh"));
    const copy = value(await cover(w, document, allOf(await look(w, document))));
    const file = latin(await bytes(w, document, copy));
    assert.ok(!file.includes("Quay") && !file.includes("Ada Marsh"));
    const odd = await w.fetched("ann", "odd.bin", new Uint8Array([1, 2, 3, 200, 7]), "application/octet-stream");
    const none = await printedDetails(w.renditions, await w.as("ann"), id(odd));
    assert.deepEqual([none.ok ? null : none.code, none.ok ? null : none.why], ["not_looked_through", "format"]);
    const page: ToCover = { what: "home_address", place: { at: "page", page: 0 } };
    const unmade = await cover(w, odd, [page]);
    assert.ok(!unmade.ok && unmade.code === "cover_refused" && unmade.why?.by === "redaction");
    // A place that is not there says which it was.
    const text = await w.fetched("ann", "a.txt", "She lives at 12 Quay Street.\n", "text/plain");
    const gone = await cover(w, text, [...allOf(await look(w, text)), page]);
    assert.ok(!gone.ok && gone.why?.by === "redaction");
    assert.deepEqual([gone.why.code, gone.why.place], ["place_unknown", page]);
    // What is covered in one place and stands in another refuses the copy, and says where.
    const twice = await w.fetched("ann", "b.txt", "At 12 Quay Street.\n\nAt 12 Quay Street.\n", "text/plain");
    const [first] = allOf(await look(w, twice));
    const shown = await cover(w, twice, [first as ToCover]);
    assert.ok(!shown.ok && shown.why?.by === "redaction" && shown.why.rests === "still_shown");
    assert.equal(shown.why.shownAt.length, 1);
    await assert.rejects(cover(w, text, []), TypeError);
    const taken = await w.read(await photo(12, 12));
    assert.deepEqual((await look(w, taken)).details, []);
    await assert.rejects(cover(w, taken, [page]), TypeError);
    for (const [of, code] of [
      ["INFO-none", "document_unknown"],
      [await w.bring("ann", "Not scanned: 12 Quay Street."), "document_not_in_use"],
    ] as const) {
      for (const answer of [
        await printedDetails(w.renditions, await w.as("ann"), id(of)),
        await cover(w, of, [page]),
        coveredText(w.renditions, await w.as("ann"), id(of), copy.digest),
      ])
        assert.equal(!answer.ok && answer.code, code);
    }
    const unknown = coveredText(w.renditions, await w.as("ann"), id(text), copy.digest);
    assert.equal(!unknown.ok && unknown.code, "copy_unknown");
  },

  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a document travels as each case covers it, waits while nobody looked, and an archive goes only where all in it may":
    async (state, env) => {
      const w = await world(state, env);
      const outer = container({ "a.txt": "The first file.", "b.txt": "She lives at 12 Quay Street." });
      const archive = await w.fetched("ann", "two.zip", outer, "application/zip");
      const [first = "", second = ""] = await w.entries(archive);
      const ctx = await w.as("ann");
      const places = allOf(await look(w, second));
      const travels = async (document: string, covers: Readonly<Record<string, readonly ToCover[]>>) =>
        (await carry(w.renditions, ctx, [id(document)], (one) => covers[one] ?? null))[0];
      assert.deepEqual(await travels(first, {}), { as: "unchecked", is: "document" });
      const container_ = async (covers: Readonly<Record<string, readonly ToCover[]>>) => {
        const carried = await travels(first, covers);
        return carried?.as === "whole" && carried.is === "document" ? carried.container : assert.fail(carried?.as);
      };
      assert.deepEqual(await container_({ [first]: [] }), {
        travels: false,
        why: "holds_unlooked_through",
        passes: false,
      });
      assert.deepEqual(await container_({ [first]: [], [second]: places }), {
        travels: false,
        why: "holds_covered",
        passes: false,
      });
      assert.deepEqual(await container_({ [first]: [], [second]: [] }), { travels: true, capture: sha256(outer) });
      // What is covered in one file keeps the archive, whatever a look in the other would find.
      assert.deepEqual(await travels(archive, { [archive]: [], [second]: places }), {
        as: "cannot",
        is: "archive",
        why: "holds_covered",
        passes: false,
      });
      assert.deepEqual(await travels(archive, { [archive]: [], [first]: [], [second]: places }), {
        as: "cannot",
        is: "archive",
        why: "holds_covered",
        passes: false,
      });
      const covered = await travels(second, { [second]: places });
      assert.ok(covered?.as === "covered_copy");
      const since = at(w.clock.now());
      const states = (copy: Sha256Hex | null) => [{ document: id(second), copy, container: null }];
      assert.deepEqual(carriageLapsed(w.renditions, states(covered.copy.digest), since), []);
      assert.deepEqual(carriageLapsed(w.renditions, states(sha256("another")), since), [second]);
      w.files.down = true;
      const page: ToCover = {
        what: "home_address",
        place: { at: "extent", extent: { kind: "doc-para", ref: "¶1", para: 0 } },
      };
      assert.deepEqual(await travels(second, { [second]: [page] }), { as: "waiting", is: "covered" });
      w.files.down = false;
      const nowhere: ToCover = { what: "home_address", place: { at: "page", page: 9 } };
      const cannot = await travels(second, { [second]: [nowhere] });
      assert.ok(cannot?.as === "cannot" && cannot.is === "covered");
      // Expunged, nothing of its copy is left.
      await w.expunge(second);
      await w.pass(DAY);
      assert.equal(w.files.derived().length, 0);
    },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
  "an original is sealed by one secret for good, which a member who sees it may show, and goes with it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const text = "She lives at 12 Quay Street.\n";
    const document = await w.fetched("ann", "a.txt", text, "text/plain");
    assert.equal(await w.refused("ann", originalShown, { document }), "never_sealed");
    const seal = value(originalSeal(w.renditions, await w.as("ann"), id(document)));
    assert.match(seal.secret, /^[0-9a-f]{64}$/);
    assert.equal(seal.fingerprint, sealedFingerprint(sha256(text), seal.secret));
    w.clock.advance(MINUTE);
    assert.deepEqual(value(originalSeal(w.renditions, await w.as("bo"), id(document))), seal);
    assert.deepEqual(await w.done("bo", originalShown, { document }), { ...seal, original: sha256(text) });
    assert.equal(await w.refused("run", originalShown, { document }), "class_refused");
    const other = await w.fetched("ann", "b.txt", "Another.\n", "text/plain");
    assert.notEqual(value(originalSeal(w.renditions, await w.as("ann"), id(other))).secret, seal.secret);
    const none = originalSeal(w.renditions, await w.as("ann"), id("INFO-none"));
    assert.equal(!none.ok && none.code, "document_unknown");
    await w.expunge(document);
    assert.notEqual(await w.refused("bo", originalShown, { document }), "accepted");
  },
});
