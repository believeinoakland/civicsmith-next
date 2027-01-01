// Marking passages, what each says of itself and of its words, the pieces of a document, and citing one.
import assert from "node:assert/strict";
import { contentAddress } from "@civicsmith/found-passages";
import { registerTextIndex } from "@civicsmith/intake-text";
import { openToTeam } from "@civicsmith/intake-withholding";
import { type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { readPassage } from "@civicsmith/kernel-passages";
import { declareNorm } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ContentShown,
  type ContentWords,
  cite,
  contentNamed,
  contentOfDocument,
  KEPT_WORDS_MAX,
  markCitable,
  type PieceAsked,
  placeInDocument,
  proposeCitable,
  readContent,
  recordObservation,
  startContent,
  survivesIn,
  typePart,
} from "../../contract.ts";
import { DOT, docx, pdf, SCAN, tracked, workbook } from "./made.ts";
import { bytesOf, fakeOcr, id, MINUTE, TIPS, value, type World, world } from "./support.ts";

export const PARA = (para: number) => ({ kind: "doc-para", ref: `¶${para + 1}`, para });
const PAGE = (page: number) => ({ kind: "pdf-page", ref: `page ${page + 1}`, page });
const TWO = "The council met on Tuesday.\n\nIt approved the lease by 5 to 2.\n";

const SEEN = {
  words: "The gate was chained.",
  observedAt: "2026-12-20",
  where: null,
  basis: "I stood there",
  relays: null,
  project: null,
  draft: null,
} as const;

const mark = (w: World, document: string, place: JsonValue = PARA(0), quote: string | null = null) =>
  w.done("ann", markCitable, { document, place, quote });

/** A standard as a member declares it, by where its text is and how it is had. */
const standard = (
  text: readonly { document: string; extent: object }[],
  access: "free" | "paywalled" | "reading_room",
  supersedes: string | null,
  corrects: boolean | null = null,
) =>
  ({
    citation: "Harbour Code 9",
    kind: "standard",
    issuer: { name: "The harbour institute" },
    held: { state: "text", text },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: { stated: false }, end: { stated: false } },
    basis: null,
    supersedes,
    corrects,
    reason: "Conduct is held to it.",
    inquiry: null,
    restrictedTo: null,
    detail: { designation: "Harbour Code 9", edition: "2000", editionDate: null, access, target: null },
  }) as never;

export const Cases = casesObject({
  // canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
  // canon:rg6180 — Content comes into being on the first reference to it; searching creates none
  "a passage marked twice, by two members and by an assistant, is one piece, at an address anyone can make again":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read(TWO);
      const page = { document, after: null, limit: 10 };
      assert.deepEqual((await w.done("ann", contentOfDocument, page)).items, []);
      const first = await w.done("run", proposeCitable, {
        document,
        place: PARA(1),
        quote: "approved the   lease",
      });
      assert.equal(first.madeBy, "assistant");
      const again = await w.done("bo", markCitable, { document, place: { ...PARA(1), ref: "elsewhere" }, quote: null });
      assert.deepEqual(again, first);
      assert.equal(first.place.ref, "¶2");
      const cited = value(await cite(w.contents, await w.as("ann"), id(document), PARA(1)));
      assert.equal(cited.address, first.address);
      assert.equal(cited.address, contentAddress(sha256(bytesOf(TWO)), cited.place, cited.chain, sha256));
      assert.deepEqual((await w.done("cy", contentOfDocument, page)).items, [first]);
    },
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "a passage first cited and one first marked read alike, and neither names who made it or when": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [one, other] = [await w.read(TWO), await w.read(`${TWO}\nAnd rose at nine.\n`)];
    value(await cite(w.contents, await w.as("ann"), id(one), PARA(0)));
    await mark(w, other);
    const read = async (document: string) => {
      const [item] = (await w.done("bo", contentOfDocument, { document, after: null, limit: 1 })).items;
      if (item === undefined) throw new Error("no piece");
      const opened = await w.done("bo", readContent, { document, address: item.address });
      const { address: _, document: __, capture: ___, standing: ____, ...told } = opened;
      return told;
    };
    assert.deepEqual(await read(one), await read(other));
    const told = JSON.stringify(await read(one));
    assert.equal(told.includes("ann"), false);
    assert.equal(told.includes("2026"), false);
  },
  // canon:pzyr5w — Text from the envelope is never presented as the document's own text
  // canon:tpjpq2 — Content carries two intrinsic properties: its extent and its extraction method
  "a whole document's words tell its text from what was struck out of it, stretch by stretch": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(tracked());
    const whole = await mark(w, document, null);
    assert.equal(whole.part, null);
    assert.equal(whole.how, "layer");
    const { text } = await w.done("ann", readContent, { document, address: whole.address });
    if (text.words === null) throw new Error("no words");
    assert.equal(text.whole, true);
    assert.equal(text.digest, sha256(text.words));
    assert.equal(text.stretches[0]?.from, 0);
    assert.equal(text.stretches.at(-1)?.to, text.words.length);
    for (const [n, one] of text.stretches.entries()) assert.equal(one.from, text.stretches[n - 1]?.to ?? 0);
    const said = (says: string) =>
      text.stretches
        .filter((one) => one.says === says)
        .map(({ from, to }) => text.words.slice(from, to))
        .join("");
    assert.match(said("document"), /The fee is 90/);
    assert.match(said("envelope"), /40/);
    assert.doesNotMatch(said("document"), /40/);
  },
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  // canon:0ndpa4 — A narrower text extent over a capture with no chain is refused, and so is an embedded image cited as text that no engine has read
  // canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
  "a place is refused by name: malformed, outside with the figure, without text, or without the words given for it":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read(TWO);
      const refused = async (place: JsonValue, quote: string | null = null) =>
        w.refused("ann", markCitable, { document, place, quote });
      assert.equal(await refused({ kind: "nowhere", ref: "x" }), "place_malformed");
      const facts = async (place: JsonValue) => {
        const answer = await w.ask("ann", markCitable, { document, place, quote: null });
        assert.equal(!answer.ok && answer.code, "place_malformed");
        return !answer.ok && answer.facts;
      };
      assert.deepEqual(await facts(PARA(-1)), [
        { name: "field", value: "para" },
        { name: "reason", code: "not_whole", owner: "@civicsmith/found-passages" },
      ]);
      // A name that the place's own fields don't bear out is never taken as sent, so that only a field can be too long.
      const long = { kind: "sheet-cell", ref: "A1", sheet: "x".repeat(20_000), cell: "A1" };
      const [size, bound] = (await facts(long)) as readonly RefusalFact[];
      assert.deepEqual([size?.name, bound?.name], ["size", "bound"]);
      assert.ok(Number(size?.value) > Number(bound?.value));
      const outside = await w.ask("ann", markCitable, { document, place: PARA(9), quote: null });
      assert.deepEqual(outside, {
        ok: false,
        code: "place_outside",
        items: [document],
        outside: { code: "extent_outside", field: "para", value: 9, figure: 2 },
      });
      assert.equal(await refused(PARA(1), "approved the leases"), "quote_absent");
      assert.equal(await refused(PARA(1), " "), "quote_absent");
      assert.equal(await w.refused("run", proposeCitable, { document, place: PARA(1), quote: null }), "quote_missing");
      const scan = await w.read(pdf([SCAN]));
      assert.equal(
        await w.refused("ann", markCitable, { document: scan, place: PAGE(0), quote: null }),
        "place_without_text",
      );
      const image = { kind: "image", ref: "the picture", page: 0, rect: [0, 0, 600, 800] };
      const asText = { ...image, citedAs: "text" };
      assert.equal(
        await w.refused("ann", markCitable, { document: scan, place: asText, quote: null }),
        "place_without_text",
      );
      const shown = await mark(w, scan, image);
      assert.deepEqual(shown.standing.cap, { cap: "does_not_apply", why: "cited_as_itself" });
      assert.equal(shown.standing.mayClaim, "B");
      const whole = await mark(w, scan, null);
      assert.deepEqual(whole.standing.cap, { cap: "undetermined", why: "no_chain" });
      assert.equal(whole.standing.mayClaim, null);
      const read = await w.done("run", readContent, { document: scan, address: shown.address });
      assert.deepEqual(read.text, { words: null, why: "cited_as_itself" });
    },
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a place to be looked at is told with its document's bytes and in this program's words, and a document out of use has none":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read(TWO);
      const placed = async (of: string, place: JsonValue, who: "ann" | "cy" = "ann") =>
        placeInDocument(w.contents, await w.as(who), id(of), place);
      const there = value(await placed(document, { ...PARA(1), ref: "somebody's words" }));
      assert.deepEqual(there, { capture: sha256(bytesOf(TWO)), place: PARA(1) });
      const outside = await placed(document, PARA(9));
      assert.deepEqual(!outside.ok && [outside.code, outside.outside?.field, outside.outside?.figure], [
        "place_outside",
        "para",
        2,
      ]);
      const malformed = await placed(document, PARA(-1));
      assert.deepEqual(!malformed.ok && [malformed.code, malformed.facts?.[0]?.value], ["place_malformed", "para"]);
      const code = (read: { readonly ok: boolean; readonly code?: string }) => read.code;
      assert.equal(code(await placed(await w.bring("ann", "Unscanned."), PARA(0))), "document_not_in_use");
      await w.limit("ann", document, [TIPS]);
      assert.equal(code(await placed(document, PARA(1), "cy")), "document_unknown");
      const items = await w.done("ann", contentOfDocument, { document, after: null, limit: 9 });
      assert.deepEqual(items.items, []);
    },
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "nothing is cited of a document that waits for its scan, is not read yet or holds no bytes, and a held one gives no words":
    async (state, env) => {
      const w = await world(state, env);
      const bytes = bytesOf(TWO);
      const waiting = await w.bring("ann", bytes);
      const asked = { document: waiting, place: PARA(0), quote: null };
      const refused = await w.ask("ann", markCitable, asked);
      const why = { items: [waiting], heldFor: "awaiting_scan" };
      assert.deepEqual(refused, { ok: false, code: "document_not_in_use", ...why });
      await w.settle();
      const piece = await mark(w, waiting);
      await w.hold(sha256(bytes));
      assert.equal(await w.refused("ann", markCitable, asked), "document_not_in_use");
      const read = await w.done("ann", readContent, { document: waiting, address: piece.address });
      assert.deepEqual([read.text, read.heldFrom], [{ words: null, why: "held" }, "scan_hold"]);
      const named = { document: id(waiting), address: piece.address };
      const [content] = contentNamed(w.contents, await w.as("ann"), [named]);
      assert.deepEqual(content?.text, { words: null, why: "held" });
    },
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "the same bytes in two homes are two pieces of one address, and a limited one answers as one not held": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const limited = await w.read(TWO, { limitedTo: [TIPS] });
    const open = await w.read(TWO, {}, "cy");
    const one = await mark(w, limited);
    assert.equal(
      await w.refused("cy", contentOfDocument, { document: limited, after: null, limit: 5 }),
      "document_unknown",
    );
    assert.equal(await w.refused("cy", readContent, { document: limited, address: one.address }), "content_unknown");
    assert.equal(await w.refused("cy", readContent, { document: open, address: one.address }), "content_unknown");
    assert.deepEqual((await w.done("cy", contentOfDocument, { document: open, after: null, limit: 5 })).items, []);
    const other = await mark(w, open);
    assert.equal(other.address, one.address);
    await w.done("ann", openToTeam, { documents: [limited], reason: "it is no secret now" } as never);
    assert.equal((await w.done("cy", contentOfDocument, { document: limited, after: null, limit: 5 })).items.length, 1);
  },
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a passage longer than is kept is read on, cut for one answer, and given to no assistant where it is a text kept inside the team":
    async (state, env) => {
      const w = await world(state, env, { standards: true });
      const long = Array.from({ length: 30 }, (_, n) => `${n} ${"word ".repeat(1_000)}`).join("\n\n");
      const document = await w.read(long);
      const whole = await mark(w, document, null);
      const read = await w.done("ann", readContent, { document, address: whole.address });
      if (read.text.words === null) throw new Error("no words");
      assert.equal(read.text.words.length, KEPT_WORDS_MAX);
      assert.equal(read.text.whole, false);
      const short = await w.done("run", readContent, { document, address: whole.address });
      assert.equal(short.text.words?.length, 30_000);
      assert.deepEqual("digest" in short.text && short.text.digest, read.text.digest);

      // Its second paragraph is declared the text of a standard that is paid for.
      const declared = async (
        access: "free" | "paywalled" | "reading_room",
        supersedes: string | null,
        corrects: boolean | null = null,
      ) => w.done("ann", declareNorm, standard([{ document, extent: PARA(1) }], access, supersedes, corrects));
      const [first, second] = [await mark(w, document, PARA(0)), await mark(w, document, PARA(1))];
      const given = async (who: "ann" | "run" | "away", { address }: ContentShown) =>
        contentNamed(w.contents, await w.as(who), [{ document: id(document), address }])[0]?.text;
      const wrong = await declared("paywalled", null);
      const withheld = { words: null, why: "held", membersOnly: true } as const;
      for (const piece of [second, whole]) {
        assert.deepEqual((await w.done("run", readContent, { document, address: piece.address })).text, withheld);
        assert.deepEqual(await given("run", piece), withheld);
        assert.ok((await given("away", piece))?.words);
      }
      assert.deepEqual((await w.done("ann", readContent, { document, address: whole.address })).text, read.text);
      assert.match((await given("run", first))?.words ?? "", /^0 word/);
      const guess = { document, place: PARA(1), quote: "1 word" };
      assert.equal(await w.refused("run", proposeCitable, guess), "not_a_session");
      // The declaration was wrong, and is corrected.
      await declared("free", (wrong as { readonly id: string }).id, true);
      assert.match((await given("run", second))?.words ?? "", /^1 word/);
    },
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "words given for a place beside a kept text are withheld where they hold it, and so are those of the same bytes held as another document":
    async (state, env) => {
      const w = await world(state, env, { standards: true });
      const file = pdf([{ text: ["KEPT CLAUSE", "ordinary words"] }, { text: ["another page"] }]);
      const limited = await w.read(file, {}, "ann");
      await w.limit("ann", limited, [TIPS]);
      const document = await w.read(file, {}, "bo");
      assert.notEqual(document, limited);
      const part = (at: number, rect?: readonly number[]) =>
        ({ kind: "pdf-page", ref: `p. ${at + 1}`, page: at, ...(rect === undefined ? {} : { rect }) }) as const;
      const beside = part(0, [0, 0, 600, 100]);
      const pieces: ContentShown[] = [];
      for (const one of [document, limited])
        for (const place of [beside, part(1)]) pieces.push(await mark(w, one, place));
      await w.done(
        "ann",
        declareNorm,
        standard([{ document, extent: part(0, [0, 600, 600, 800]) }], "reading_room", null),
      );
      const given: (string | null)[] = [];
      for (const { document, address } of pieces)
        given.push((await w.done("run", readContent, { document, address })).text.words);
      assert.deepEqual(given, [null, "another page", null, "another page"]);
      for (const one of [document, limited]) {
        const guess = { document: one, place: beside, quote: "ordinary words" };
        assert.equal(await w.refused("run", proposeCitable, guess), "not_a_session");
      }
    },
  // canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
  // canon:0ndpa4 — A narrower text extent over a capture with no chain is refused, and so is an embedded image cited as text that no engine has read
  "the words an engine read in a picture are cited at the picture's place, and move no other piece": async (
    state,
    env,
  ) => {
    const ocr = fakeOcr();
    const w = await world(state, env, { ocr });
    const rect = [100, 100, 500, 500] as const;
    const document = await w.read(pdf([{ text: ["A bridge"], pictures: [rect] }]));
    const picture = { kind: "image", ref: "the sign", page: 0, rect: [...rect], citedAs: "text" };
    assert.equal(await w.refused("ann", markCitable, { document, place: picture, quote: null }), "place_without_text");
    const page = await mark(w, document, PAGE(0));
    ocr.say(`rect ${rect}`, ["WEIGHT LIMIT 3 TONS"]);
    await w.again(document, "pictures");
    const read = await mark(w, document, picture, "LIMIT 3 TONS");
    assert.deepEqual([read.machineRead, read.how, read.stale, read.current], [true, "ocr", false, true]);
    const after = await w.done("ann", readContent, { document, address: page.address });
    assert.deepEqual([after.stale, after.machineRead, after.text.words], [false, false, "A bridge"]);
    ocr.state.engine = { ...ocr.state.engine, version: "9.9.9" };
    ocr.say(`rect ${rect}`, ["WEIGHT LIMIT 8 TONS"]);
    // Two requests by one member for one reason are told apart by when each was made.
    w.clock.advance(1);
    await w.again(document, [picture]);
    const old = await w.done("ann", readContent, { document, address: read.address });
    assert.deepEqual([old.stale, old.current, old.text.words], [true, false, "WEIGHT LIMIT 3 TONS"]);
    assert.equal((await w.done("ann", readContent, { document, address: page.address })).stale, false);
  },
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:0ndpa4 — A narrower text extent over a capture with no chain is refused, and so is an embedded image cited as text that no engine has read
  "a place that holds no text is told from one nobody read, and one where more may stand says so until it was read":
    async (state, env) => {
      const ocr = fakeOcr();
      const w = await world(state, env, { ocr });
      const rect = [100, 100, 500, 500] as const;
      const document = await w.read(pdf([{ text: ["A bridge"], pictures: [rect] }, {}, SCAN]));
      const opened = async (piece: PieceAsked) => {
        const { document: of, address } = piece;
        const { readInPart, text } = await w.done("ann", readContent, { document: of, address });
        return [readInPart, text.words ?? ("why" in text && text.why)];
      };
      const blank = await mark(w, document, PAGE(1));
      assert.deepEqual(await opened(blank), [false, "no_text"]);
      const unread = await w.ask("ann", markCitable, { document, place: PAGE(2), quote: null });
      assert.deepEqual(
        [!unread.ok && unread.code, !unread.ok && unread.facts],
        ["place_without_text", [{ name: "reason", code: "not_read", owner: "@civicsmith/slice-content" }]],
      );
      const page = await mark(w, document, PAGE(0));
      assert.deepEqual(await opened(page), [true, "A bridge"]);
      const quote = async () => {
        const said = await w.ask("ann", markCitable, { document, place: PAGE(0), quote: "LIMIT 9" });
        return !said.ok && [said.code, said.facts];
      };
      const inPart = [{ name: "reason", code: "read_in_part", owner: "@civicsmith/slice-content" }];
      assert.deepEqual(await quote(), ["quote_absent", inPart]);
      ocr.say(`rect ${rect}`, ["WEIGHT LIMIT 3 TONS"]);
      await w.again(document, "pictures");
      assert.deepEqual(await opened(page), [false, "A bridge"]);
      assert.deepEqual(await quote(), ["quote_absent", undefined]);

      // canon:fq1zhh — An extent inside its document is accepted, including a cell that exists and is empty
      const drawn = await w.read(docx(["Intro"], [["Fee", ""]], DOT));
      const empty = await mark(w, drawn, { kind: "doc-table", ref: "x", table: 0, cell: "B1" });
      assert.deepEqual(await opened(empty), [true, "not_read"], "a picture beside it was not read");

      const scan = await w.read(pdf([SCAN], "alone"));
      assert.deepEqual(await opened(await mark(w, scan, null)), [true, "not_read"]);
    },
  "the pieces of a document are listed in its order, a page at a time": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(pdf([{ text: ["one"] }, { text: ["two"] }, { text: ["three"] }]));
    for (const page of [2, 0, 1]) await mark(w, document, PAGE(page));
    await mark(w, document, null);
    const first = await w.done("ann", contentOfDocument, { document, after: null, limit: 3 });
    const rest = await w.done("ann", contentOfDocument, { document, after: first.next, limit: 3 });
    const refs = [...first.items, ...rest.items].map(({ place }) => place.ref);
    assert.deepEqual([refs.slice(1), rest.next], [["page 1", "page 2", "page 3"], null]);
    const unknown = { document, after: "nowhere", limit: 3 };
    assert.equal(await w.refused("ann", contentOfDocument, unknown), "position_malformed");
  },
  "a cell typed before its workbook was read names no sheet, and is listed in the place of its sheet once it was":
    async (state, env) => {
      const w = await world(state, env, { unread: true });
      const document = await w.read(workbook());
      const cell = (sheet: string, name: string) => ({ kind: "sheet-cell", ref: "x", sheet, cell: name });
      for (const [sheet, name] of [
        ["Notes", "A1"],
        ["Fees", "B2"],
        ["Fees", "B1"],
      ] as const) {
        const typed = await w.done("ann", typePart, { document, place: cell(sheet, name), typed: `${sheet} ${name}` });
        assert.equal(typed.place.ref, name);
      }
      const nothing = (): void => undefined;
      value(registerTextIndex(w.start.text, { take: nothing, drop: nothing, current: nothing }));
      await w.pass(2 * 24 * 60 * MINUTE);
      for (const [sheet, name] of [
        ["Fees", "A1"],
        ["Notes", "A1"],
      ] as const)
        await mark(w, document, cell(sheet, name));
      const listed: string[] = [];
      for (let after: string | null = null, more = true; more; more = after !== null) {
        const { items, next }: { items: readonly ContentShown[]; next: string | null } = await w.done(
          "ann",
          contentOfDocument,
          { document, after, limit: 1 },
        );
        listed.push(
          ...items.map(({ place }) => ("sheet" in place && "cell" in place ? `${place.sheet} ${place.cell}` : "")),
        );
        after = next;
      }
      assert.deepEqual(listed, ["Fees A1", "Fees B1", "Fees B2", "Notes A1", "Notes A1"]);
    },
  // canon:1zq178 — A retired object is not citable by any path
  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "the record judges a passage by what the reading gave: inside, outside, or not citable yet": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(TWO);
    const ctx = await w.as("ann");
    const judged = (extent: JsonValue, of = document) =>
      readPassage(w.aboveRecord, ctx, { document: id(of), extent }, null);
    assert.deepEqual(value(await judged(PARA(1))).bounds, { ok: true, within: "inside" });
    const outside = value(await judged(PARA(7))).bounds;
    assert.equal(!outside.ok && outside.code, "extent_outside");
    const odd = value(await judged({ kind: "doc-para", ref: "x", para: 0, run: 0 })).bounds;
    assert.equal(odd.ok && odd.within, "undetermined");
  },
  // canon:yzbt2r — Content is made or found first, and the reference to it is written after, by its address
  "a call that is neither a member's nor the assistant's finds a piece and makes none": async (state, env) => {
    const w = await world(state, env, { ocr: fakeOcr() });
    const document = id(await w.read(TWO));
    const scheduler = await w.as("scheduler");
    await assert.rejects(async () => cite(w.contents, scheduler, document, PARA(0)));
    const made = await mark(w, document);
    assert.equal(value(await cite(w.contents, scheduler, document, PARA(0))).address, made.address);
    assert.deepEqual(
      contentNamed(w.contents, scheduler, [
        { document, address: made.address },
        { document, address: "0".repeat(64) as never },
      ]).map((one) => one?.address ?? null),
      [made.address, null],
    );
  },
  "marking is a contributing member's in their own session, and the assistant has an op of its own": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(TWO);
    const asked = { document, place: PARA(0), quote: "The council" };
    w.here.idle.add("bo");
    assert.equal(await w.refused("bo", markCitable, asked), "capability_missing");
    assert.equal(await w.refused("ann", markCitable, { ...asked, document: "INFO-nothing" }), "document_unknown");
    assert.equal(await w.refused("run", markCitable, asked), "assistant_fenced");
    assert.equal(await w.refused("ann", proposeCitable, asked), "class_refused");
    assert.equal(await w.atDoor("ann", "mark_citable", { document }), "arguments_malformed");
  },
  // canon:ca9j12 — An extent names its kind and carries a form a person can read
  "a place reads as what it is, never as a part wider than it nor in the words of whoever named it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const reads = async (document: string, place: JsonValue) => (await mark(w, document, place)).place.ref;
    const one = await w.read("Only one paragraph.\n");
    assert.equal(await reads(one, null), "document");
    assert.equal(await reads(one, { ...PARA(0), ref: "the mayor's confession" }), "¶1");
    const book = await w.read(workbook());
    assert.equal(await reads(book, { kind: "sheet-cell", ref: "x", sheet: "Fees", cell: "B1" }), "Fees!B1");
    assert.equal(await reads(book, { kind: "sheet-range", ref: "x", sheet: "Fees", range: "A1:B2" }), "Fees!A1:B2");
    const rows = ["ab", "cd"].map((row) => [...row]);
    const letter = await w.read(docx(["Intro"], rows));
    assert.equal(await reads(letter, { kind: "doc-table", ref: "x", table: 0, cell: "B2" }), "table 1, B2");
    const page = await w.read(pdf([{ text: ["Top line"], pictures: [[100, 100, 500, 500]] }]));
    assert.equal(await reads(page, { ...PAGE(0), ref: "x", rect: [30, 730, 300, 760] }), "page 1, region");
    const said = "the mayor confessed";
    assert.equal(
      await reads(letter, { kind: "doc-part", ref: "x", part: "word/document.xml", element: said }),
      "part word/document.xml",
    );
    const image = { kind: "image", ref: "x", page: 0, rect: [100, 100, 500, 500] };
    assert.equal(await reads(page, image), "page 1, image");
    const typed = { document: page, place: { ...PAGE(0), ref: "page 99, signed by the mayor" }, typed: "Top" };
    assert.equal((await w.done("ann", typePart, typed)).place.ref, "page 1");
    const { observation } = await w.done("ann", recordObservation, SEEN);
    const own = value(await cite(w.contents, await w.as("ann"), observation, { ...PARA(0), ref: "x" }));
    assert.equal(own.place.ref, "¶1");
  },
  // canon:t8dwf6 — A portion means only that portion
  // canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
  "a region or a run whose words no reading tells from those around them says so, and a place read for itself does not":
    async (state, env) => {
      const w = await world(state, env);
      const page = await w.read(pdf([{ text: ["Top line of the page", "Bottom line"] }]));
      // The first line goes on past the region's edge.
      const region = await mark(w, page, { ...PAGE(0), rect: [30, 730, 100, 760] });
      const read = await w.done("ann", readContent, { document: page, address: region.address });
      assert.deepEqual([read.wordsWider, read.text.words], [true, "Top line of the page\nBottom line"]);
      const [named] = contentNamed(w.contents, await w.as("ann"), [{ document: id(page), address: region.address }]);
      assert.equal(named?.wordsWider, true);
      assert.equal((await mark(w, page, PAGE(0))).wordsWider, false);
      const document = await w.read(TWO);
      assert.equal((await mark(w, document, { ...PARA(0), run: 7 })).wordsWider, true);
      for (const place of [PARA(0), null]) assert.equal((await mark(w, document, place)).wordsWider, false);
      const book = await w.read(workbook());
      const cell = await mark(w, book, { kind: "sheet-cell", ref: "x", sheet: "Fees", cell: "B1" });
      assert.equal(cell.wordsWider, false);
    },
  "nothing is cited of a document that is being read for the first time": async (state, env) => {
    const ocr = fakeOcr();
    ocr.state.down = true;
    const w = await world(state, env, { ocr });
    const document = await w.read(pdf([{ text: ["Words"] }, SCAN]));
    assert.equal(await w.refused("ann", markCitable, { document, place: PAGE(0), quote: null }), "reading_under_way");
    const cited = await cite(w.contents, await w.as("ann"), id(document), PAGE(0));
    assert.equal(!cited.ok && cited.code, "reading_under_way");
  },
  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  "a passage longer than is kept never gives another reading's words, though that was made by the same steps": async (
    state,
    env,
  ) => {
    const ocr = fakeOcr();
    const w = await world(state, env, { ocr });
    const long = (letter: string) => Array.from({ length: 1_200 }, () => letter.repeat(100));
    ocr.say("page 0", long("a"));
    const document = await w.read(pdf([SCAN]));
    const { address } = await mark(w, document, PAGE(0));
    const read = async () => (await w.done("ann", readContent, { document, address })).text;
    const was = await read();
    assert.equal(was.words?.slice(0, 3), "aaa");
    await w.again(document, [0]);
    assert.deepEqual(await read(), was);
    ocr.say("page 0", long("b"));
    await w.again(document, [0]);
    assert.deepEqual(await read(), { words: null, why: "not_kept", digest: "digest" in was && was.digest });
    const other = await w.read("Other words.\n");
    const survives = await survivesIn(w.contents, await w.as("ann"), { document: id(document), address }, id(other));
    assert.deepEqual(value(survives), { grade: "undetermined", why: "words_not_kept" });
  },
  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  "a passage longer than is kept, marked while its document is read again, never gives the words of a page read after":
    async (state, env) => {
      const ocr = fakeOcr();
      let meanwhile = async (_page: number): Promise<void> => undefined;
      const client: typeof ocr.client = {
        ...ocr.client,
        readPage: async (asked) => {
          await meanwhile(asked.page);
          return ocr.client.readPage(asked);
        },
      };
      const w = await world(state, env, { ocr: { ...ocr, client } });
      const PAGES = 20;
      const say = (word: string) => {
        for (let page = 0; page < PAGES; page += 1)
          ocr.say(`page ${page}`, [`${word}${page}.`, ...Array.from({ length: 70 }, () => "x".repeat(100))]);
      };
      say("old");
      const document = await w.read(pdf(Array.from({ length: PAGES }, () => SCAN)));
      say("new");
      const pages = Array.from({ length: PAGES }, (_, page) => page);
      const says = async (page: number, word: string) =>
        (await w.refused("ann", markCitable, { document, place: PAGE(page), quote: `${word}${page}.` })) === "accepted";
      const was: ContentWords[] = [];
      const read = async (address: string) => (await w.done("ann", readContent, { document, address })).text;
      let address = "";
      meanwhile = async (page) => {
        if (page !== PAGES - 1) return;
        address = (await mark(w, document, null)).address;
        was.push(await read(address));
        assert.deepEqual([await says(0, "new"), await says(page, "old")], [true, true], "it is still being read again");
      };
      await w.again(document, pages);
      const [first] = was;
      assert.equal(first?.words?.slice(0, 5), "new0.");
      const digest = first !== undefined && "digest" in first && first.digest;
      assert.deepEqual(await read(address), { words: null, why: "not_kept", digest });
    },
  "content is started once over the packages it registers with, and says which of them refused": async (state, env) => {
    const w = await world(state, env);
    const again = startContent(w.start);
    assert.deepEqual(!again.ok && [again.code, again.package], ["registration_refused", "@civicsmith/kernel-record"]);
    assert.ok(!again.ok && again.packageCode !== undefined);
  },
});
