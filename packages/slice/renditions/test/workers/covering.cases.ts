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
  originalSeal,
  originalShown,
  type PrintedDetails,
  printedDetails,
  readCopy,
  type ToCover,
  tellsCovered,
} from "../../contract.ts";
import { authored, latin, photo } from "./images.ts";
import { charted, container, docx, pdf, SCAN } from "./made.ts";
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
const bytes = async (w: World, document: string, { digest }: CoveredCopy): Promise<Uint8Array> =>
  value(await readCopy(w.renditions, await w.as("ann"), id(document), digest, { offset: 0, length: 1_000_000 })).bytes;
const textOf = async (w: World, document: string, copy: CoveredCopy) =>
  value(coveredText(w.renditions, await w.as("ann"), id(document), copy.digest));

/** All of a cell of a table of separated values, as a member marks it. */
const cellOf = (cell: string) =>
  ({ at: "extent", extent: { kind: "sheet-cell", ref: `csv!${cell}`, sheet: "csv", cell } }) as const;

const MINUTES = `The Port Board met on May 3.

Ann Lee, of 12 Quay Street, Apt 4, Oakland 94607, spoke. Call her at (510) 555-0134.

The clerk's office is at 1 Harbor Plaza. The fee is 612 345 678 for berth 1234567890.

She said again: 12 Quay Street is flooded.
`;

export const Cases = casesObject({
  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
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

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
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

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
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

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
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

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a home whose number and street stand in two cells is covered in both, and the street's name may stand elsewhere":
    async (state, env) => {
      const w = await world(state, env);
      const rows = ["Name,No,Street,Note", 'Ann Lee,12,"Quay Street, Oakland",heard', "Clerk,,,Quay Street is closed"];
      const document = await w.fetched("ann", "homes.csv", `${rows.join("\n")}\n`, "text/csv");
      const copy = value(await cover(w, document, allOf(await look(w, document))));
      const file = new TextDecoder().decode(await bytes(w, document, copy));
      const [head, , last] = rows;
      assert.equal(file, `${head}\nAnn Lee,${COVERED_MARK},"${COVERED_MARK}, Oakland",heard\n${last}\n`);
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a home that a member marks in the very cell where a number was found is in neither the copy nor its text": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const rows = ["Where,Pays,Outcome", "Pier Cottage (510) 555-0142,rent,denied", "Clerk,,read aloud"];
    const document = await w.fetched("ann", "applicants.csv", `${rows.join("\n")}\n`, "text/csv");
    const found = allOf(await look(w, document));
    const marked: ToCover = { what: "home_address", place: cellOf("A2") };
    const copy = value(await cover(w, document, [...found, marked]));
    assert.deepEqual(copy.covered, ["home_address", "phone_number"]);
    const file = new TextDecoder().decode(await bytes(w, document, copy));
    assert.doesNotMatch(file, /Pier|Cottage|0142/);
    assert.match(file, /rent,denied/);
    const { units, leftOut } = await textOf(w, document, copy);
    const words = units.map(({ text }) => text).join("\n");
    assert.doesNotMatch(words, /Pier|Cottage|0142/);
    // What stands beside it can be quoted.
    assert.ok(words.includes(`${COVERED_MARK}\trent\tdenied`));
    assert.deepEqual(leftOut, []);
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "what a member marks in a cell where the same kind was found is in no text, though another case's copy is the same file":
    async (state, env) => {
      const w = await world(state, env);
      const rows = ["Who,Pays", "Jane (510) 555-0142 or evenings 5550199,rent", "Clerk,read aloud"];
      const document = await w.fetched("ann", "applicants.csv", `${rows.join("\n")}\n`, "text/csv");
      const found = allOf(await look(w, document));
      const marked = found.map(({ what, place }): ToCover => ({ what, place }));
      const words = async (copy: CoveredCopy) =>
        (await textOf(w, document, copy)).units.map(({ text }) => text).join("\n");
      const one = value(await cover(w, document, found));
      assert.match(await words(one), new RegExp(`Jane ${COVERED_MARK} or evenings 5550199\\trent`));
      const all = value(await cover(w, document, [...found, { what: "phone_number", place: cellOf("A2") }]));
      assert.doesNotMatch(await words(all), /Jane|0142|0199/);
      // Marked besides what was found, or where what was found is said to be nobody's.
      for (const places of [[...found, ...marked], marked]) {
        const other = value(await cover(w, document, places));
        assert.equal(other.digest, one.digest);
        assert.equal(await words(other), await words(one));
      }
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  // canon:pzyr5w — Text from the envelope is never presented as the document's own text
  "a home marked by hand is in no text, though a chart repeats it, words struck out tell it, or its place is told otherwise":
    async (state, env) => {
      const w = await world(state, env);
      const list = charted([
        ["Where", "Pays"],
        ["Pier Cottage", "rent"],
        ["Lock House", "lease"],
      ]);
      // What was struck out stands in the paragraph that names the home now.
      const letter = docx(
        ["NOW", "Heard in May"],
        [
          ["Where", "Pays"],
          ["Lock House", "lease"],
        ],
        null,
        "png",
        null,
        {
          NOW: 'Pier Cottage</w:t></w:r><w:del w:id="5" w:author="x"><w:r><w:delText> once Quill</w:delText></w:r></w:del><w:r><w:t>, rent',
        },
      );
      const office = "application/vnd.openxmlformats-officedocument";
      const sheet = await w.fetched("ann", "list.xlsx", list, `${office}.spreadsheetml.sheet`);
      const paper = await w.fetched("ann", "letter.docx", letter, `${office}.wordprocessingml.document`);
      const cells = (range: string) => ({ kind: "sheet-range", ref: range, sheet: "List", range });
      const cell = { kind: "doc-table", ref: "a cell", table: 0, cell: "A2" };
      for (const [document, extent, gone, stays] of [
        [sheet, cells("A2:A3"), /Pier|Lock/, null],
        // Past the last row that is read, and not from the first.
        [sheet, cells("A2:B9"), /Pier|Lock|rent|lease/, null],
        [paper, { kind: "doc-para", ref: "¶1", para: 0 }, /Pier|Quill/, /Heard in May[^]*Lock House/],
        [paper, cell, /Lock|Quill/, /Pier Cottage, rent/],
      ] as const) {
        const copy = value(await cover(w, document, [{ what: "home_address", place: { at: "extent", extent } }]));
        const words = (await textOf(w, document, copy)).units.map(({ text }) => text).join("\n");
        assert.doesNotMatch(words, gone);
        if (stays !== null) assert.match(words, stays);
      }
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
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

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a home covered by eye on a scan is not in the copy's file as words beneath the picture either": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const page = { text: ["Pier Cottage, rent, denied"], pictures: [[0, 0, 600, 800]] as const };
    const document = await w.fetched("ann", "scan.pdf", pdf([page]), "application/pdf");
    // The picture shows it elsewhere than its hidden words lie.
    const place = { at: "area", page: 0, box: [40, 300, 200, 320] } as const;
    const copy = value(await cover(w, document, [{ what: "home_address", place }]));
    assert.ok(copy.leftOut.includes("hidden_words"));
    assert.ok(!latin(await bytes(w, document, copy)).includes("Pier"));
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

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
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
      const plain = { text: ["Cy Day, rent, denied"] };
      const sealed = { text: ["Di Fox, lease, granted"], untold: 3 };
      const document = await w.fetched("ann", "lease.pdf", pdf([page, SCAN, plain, sealed]), "application/pdf");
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
      const homes = [2, 3].map((on): ToCover => {
        return { what: "home_address", place: { at: "area", page: on, box: [30, 45, 82, 65] } };
      });
      const copy = value(await cover(w, document, [...allOf(found), byHand, ...homes]));
      assert.doesNotMatch(latin(await bytes(w, document, copy)), /Quay/);
      assert.deepEqual(copy.unread.length, 2);
      // Its line is closed up, so that no gap before the town tells how wide it was.
      assert.deepEqual(copy.followed, []);
      const { units, leftOut } = await textOf(w, document, copy);
      // Which of the scan's words stood in the area nobody can tell, so none of them is carried.
      assert.deepEqual(
        leftOut.map(({ ref }) => ref),
        ["page 4", "page 2"],
      );
      // Where a page shows black its text has the mark, and what stands beside can be quoted; but not where
      // the page shows more that no program read, beside which words may lie that nobody sees.
      assert.deepEqual(
        units.map(({ text }) => text.replace(/\s+/g, " ").trim()),
        [`Ann Lee, ${COVERED_MARK}, Oakland The lease ends in May`, `${COVERED_MARK}, rent, denied`],
      );
      const stated = [{ document: id(document), copy: copy.digest }];
      assert.deepEqual(tellsCovered(w.renditions, stated, ["14 Quay Street", "12 Quay St"]), [true, false]);
    },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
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

  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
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
      // The names of the files in it, and their folders, are looked through as the archive's own.
      assert.deepEqual(await container_({ [first]: [], [second]: [] }), {
        travels: false,
        why: "holds_unlooked_through",
        passes: false,
      });
      const all = { [first]: [], [second]: [], [archive]: [] };
      assert.deepEqual(await container_(all), { travels: true, capture: sha256(outer) });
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
      // One from before a copy's text was read from its file has none.
      const texts = w.state.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%slice_renditions%_covered_text'")
        .one();
      w.state.storage.sql.exec(`DELETE FROM "${texts.name}" WHERE document = ?`, second);
      assert.deepEqual(carriageLapsed(w.renditions, states(covered.copy.digest), since), [second]);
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
