// Searching content itself; what a connection earns a portion; and the rows of a public register, cited in place of a
// reading.
import assert from "node:assert/strict";
import type { Words } from "@civicsmith/found-query";
import {
  expungeDocument,
  limitToProjects,
  passageToldOf,
  registerSentLetters,
  removePassage,
} from "@civicsmith/intake-withholding";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { readPassage, registerWentReader } from "@civicsmith/kernel-passages";
import { addIdentifier, createEntity, resolve } from "@civicsmith/substrate-entities";
import { chooseMention, connectionsOf, deriveThrough } from "@civicsmith/substrate-ties";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ContentShown,
  type ContentSought,
  cite,
  contentWhere,
  KEPT_WORDS_MAX,
  markCitable,
  materialHeld,
  portionEarns,
  proposeCitable,
  type RowPlaces,
  readContent,
  registerCited,
  registerRowPlaces,
  survivesIn,
  typePart,
  type UseLimit,
} from "../../contract.ts";
import { pdf, SCAN } from "./made.ts";
import { bytesOf, DUES, everyRow, id, sha256Of, TIPS, value, type World, world } from "./support.ts";

const PARA = (para: number) => ({ kind: "doc-para", ref: `¶${para + 1}`, para });
const PAGE = (page: number) => ({ kind: "pdf-page", ref: `page ${page + 1}`, page });
const TWO = "The council met on Tuesday.\n\nIt approved the lease by 5 to 2.\n";
const named = ({ document, address }: ContentShown) => ({ document, address });
const mark = (w: World, document: string, place: JsonValue): Promise<ContentShown> =>
  w.done("ann", markCitable, { document, place, quote: null });

const ANY: ContentSought = {
  place: null,
  stale: null,
  madeBy: null,
  cap: null,
  how: null,
  cited: null,
  document: null,
  words: null,
};
const term = (text: string): Words => ({ op: "term", text, prefix: false });

async function found(w: World, more: Partial<ContentSought>, who: "ann" | "cy" = "ann"): Promise<readonly string[]> {
  const page = value(contentWhere(w.contents, await w.as(who), { ...ANY, ...more }, null, 50));
  return page.items.map(({ piece }) => piece.address);
}

const LIMIT: UseLimit = { limit: "fec", law: "11 CFR 104.15", words: "Not for soliciting." };

export const Cases = casesObject({
  // canon:w5j55g — Search at content grain
  // canon:m3nb22 — A count is a disclosure
  "pieces are found by place, maker, cap and how they were read, and none the call may not see": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(TWO);
    const scan = await w.read(pdf([SCAN]), { limitedTo: [TIPS] });
    const para = await mark(w, document, PARA(0));
    const machine = await w.done("run", proposeCitable, { document, place: PARA(1), quote: "It approved" });
    const image = await mark(w, scan, { kind: "image", ref: "it", page: 0, rect: [0, 0, 600, 800] });
    assert.deepEqual(await found(w, { place: "doc-para" }), [para.address, machine.address]);
    assert.deepEqual(await found(w, { madeBy: "assistant" }), [machine.address]);
    assert.deepEqual(await found(w, { cap: { is: "does_not_apply" } }), [image.address]);
    assert.deepEqual(await found(w, { cap: { is: "undetermined" }, document: id(document) }), [
      para.address,
      machine.address,
    ]);
    assert.deepEqual(await found(w, { cap: { below: "A" } }), []);
    assert.deepEqual(await found(w, { how: "layer", stale: false }), [para.address, machine.address]);
    assert.equal((await found(w, {})).length, 3);
    assert.equal((await found(w, {}, "cy")).length, 2);
    const ctx = await w.as("cy");
    const first = value(contentWhere(w.contents, ctx, ANY, null, 1));
    const rest = value(contentWhere(w.contents, ctx, ANY, first.next, 1));
    assert.deepEqual([first.items.length, rest.items.length, rest.next], [1, 1, null]);
    for (const after of ["nowhere", `${scan} ${image.address}`]) {
      const odd = contentWhere(w.contents, ctx, ANY, after, 1);
      assert.equal(!odd.ok && odd.code, "position_malformed");
    }
  },
  // canon:fycvfs — A project's interest in material is a property of the project
  "whether a leg cites a piece is asked of the package that keeps legs, and is not told until one is there": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(TWO);
    const [one, other] = [await mark(w, document, PARA(0)), await mark(w, document, PARA(1))];
    const ctx = await w.as("ann");
    const untold = contentWhere(w.contents, ctx, { ...ANY, cited: false }, null, 5);
    assert.equal(!untold.ok && untold.code, "cited_unreadable");
    let told = true;
    const reader = (_: unknown, pieces: readonly { readonly address: string }[]) =>
      told ? pieces.map(({ address }) => address === one.address) : null;
    value(registerCited(w.contents, reader));
    const again = registerCited(w.contents, reader);
    assert.equal(!again.ok && again.code, "cited_reader_registered");
    assert.deepEqual(await found(w, { cited: true }), [one.address]);
    assert.deepEqual(await found(w, { cited: false }), [other.address]);
    told = false;
    const lost = contentWhere(w.contents, ctx, { ...ANY, cited: false }, null, 5);
    assert.equal(!lost.ok && lost.code, "cited_unreadable");
  },
  // canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
  "words are looked for in what members typed alone, with the words around them and where they stand": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const bytes = pdf([SCAN]);
    const document = await w.read(bytes);
    await mark(w, await w.read("A crane on Elm Street.\n"), null);
    const filler = "Nothing of note was seen that day. ".repeat(20);
    const typed = `${filler}A Crâne stood by the dock, and another crane beyond. ${filler}`;
    const piece = await w.done("bo", typePart, { document, place: PAGE(0), typed });
    const ctx = await w.as("ann");
    const page = value(contentWhere(w.contents, ctx, { ...ANY, words: term("crane") }, null, 5));
    assert.deepEqual(
      page.items.map((one) => one.piece.address),
      [piece.address],
    );
    const around = page.items[0]?.around;
    if (around === null || around === undefined) throw new Error("no words around");
    assert.ok(around.text.length <= 300);
    assert.deepEqual([around.cutBefore, around.cutAfter], [true, true]);
    assert.deepEqual(
      around.matches.map(({ from, to }) => around.text.slice(from, to)),
      ["Crâne", "crane"],
    );
    assert.deepEqual(await found(w, { words: term("dredger") }), []);
    await w.hold(sha256Of(bytes));
    assert.deepEqual(await found(w, { words: term("crane") }), []);
  },
  // canon:1y83f5 — A portion's connection grade is answered from the mention inside it
  // canon:6vkgsg — Where the mention cannot be placed or the machine would choose among several, the portion's connection grade is undetermined
  // canon:gkmjxa — The machine's pair of mentions is the strongest-graded; which mention is on point is a member's choice
  "a portion earns from the mention inside it, and from no other, unless the machine alone chose which": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const both = pdf([{ text: ["Pat Lee"] }, { text: ["WO-0001"] }, { text: ["Pat Lee again"] }, { text: ["none"] }]);
    const document = await w.read(both);
    const other = await w.read(pdf([{ text: ["Pat Lee alone"] }]));
    const { entity } = await w.done("ann", createEntity, { kind: "person", label: "Pat Lee", aliases: ["Pat Lee"] });
    const number = { entity, space: "project", value: "WO-0001", valid: null, basis: null };
    await w.done("ann", addIdentifier, number as never);
    const ref = (of: string, text: string, page: number) => ({
      passage: { document: of, extent: PAGE(page) },
      text,
      key: null,
      name: null,
    });
    const resolved = (of: string, references: readonly object[]) =>
      w.done("ann", resolve, { document: of, references } as never);
    await resolved(document, [ref(document, "Pat Lee", 0), ref(document, "WO-0001", 1), ref(document, "Pat Lee", 2)]);
    await resolved(other, [ref(other, "Pat Lee", 0)]);
    const derived = async () => {
      await w.done("ann", deriveThrough, { entity, bound: null } as never);
      const { items } = await w.done("ann", connectionsOf, { of: entity, after: null, limit: 5 } as never);
      const [one] = items as readonly { readonly id: string; readonly from: string }[];
      return { connection: String(one?.id), end: one?.from === document ? "from" : "to" };
    };
    const { connection, end } = await derived();
    const ctx = await w.as("ann");
    const earns = async (place: JsonValue, of = document) => {
      const piece = await mark(w, of, place);
      return value(await portionEarns(w.contents, ctx, named(piece), connection));
    };
    const strongest = await earns(PAGE(1));
    assert.deepEqual(
      [strongest.state, strongest.state === "within" && [strongest.mention, strongest.grade.letter]],
      ["within", ["machine", "C"]],
    );
    assert.deepEqual(await earns(PAGE(3)), { state: "undetermined", why: "several_mentions", removed: [] });
    assert.deepEqual(await earns({ ...PAGE(1), rect: [0, 0, 9, 9] }), {
      state: "undetermined",
      why: "mention_unplaced",
      removed: [],
    });
    assert.equal((await earns(null)).state, "within");
    const alone = await earns(PAGE(0), other);
    assert.deepEqual([alone.state, alone.state === "within" && alone.mention], ["within", "machine"]);
    await w.done("ann", chooseMention, { connection, end, reference: ref(document, "Pat Lee", 2) } as never);
    const chosen = await earns(PAGE(2));
    assert.deepEqual([chosen.state, chosen.state === "within" && chosen.mention], ["within", "chosen"]);
    assert.deepEqual(await earns(PAGE(1)), { state: "outside", mention: "chosen", removed: [] });
    const piece = named(await mark(w, document, PAGE(1)));
    const unknown = await portionEarns(w.contents, ctx, piece, "REL-none");
    assert.equal(!unknown.ok && unknown.code, "connection_unknown");
    const nothing = await portionEarns(w.contents, ctx, { ...piece, document: id("INFO-none") }, connection);
    assert.equal(!nothing.ok && nothing.code, "content_unknown");
  },
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "where the mention a member chose went with a letter's old file, what either end earns says so to whoever may know":
    async (state, env) => {
      const w = await world(state, env);
      value(registerSentLetters(w.withholding, () => true));
      value(registerWentReader(w.recordKernel, (ctx, sent, until) => passageToldOf(w.withholding, ctx, sent, until)));
      const source = await w.read("Pat Lee was named to us.\n");
      await w.limit("ann", source, [DUES]);
      const letter = await w.read("To Pat Lee.\n\nPat Lee was named to us.\n");
      const other = await w.read("Pat Lee alone.\n");
      const { entity } = await w.done("ann", createEntity, { kind: "person", label: "Pat Lee", aliases: ["Pat Lee"] });
      const ref = (of: string, para: number) => ({
        passage: { document: of, extent: PARA(para) },
        text: "Pat Lee",
        key: null,
        name: null,
      });
      const reads = async (document: string, ...paras: readonly number[]) => {
        const references = paras.map((para) => ref(document, para));
        await w.done("ann", resolve, { document, references } as never);
        await w.done("ann", deriveThrough, { entity, bound: null } as never);
        const { items } = await w.done("ann", connectionsOf, { of: entity, after: null, limit: 5 } as never);
        const [one] = items as readonly { readonly id: string; readonly from: string }[];
        return { connection: String(one?.id), end: one?.from === letter ? "from" : "to" };
      };
      await reads(other, 0);
      const { connection, end } = await reads(letter, 0, 1);
      await w.done("ann", chooseMention, { connection, end, reference: ref(letter, 1) } as never);
      const earns = async (at: string, who: "ann" | "bo" = "ann") => {
        const ends = [];
        for (const of of [letter, other]) {
          const read = value(await portionEarns(w.contents, await w.as(who), named(await mark(w, of, null)), at));
          ends.push([read.state === "within" && read.mention, read.removed]);
        }
        return ends;
      };
      assert.deepEqual(await earns(connection), [
        ["chosen", []],
        ["machine", []],
      ]);

      const ground = { ground: "confidential" } as const;
      await w.done("ann", expungeDocument, { document: source, ground, reason: "It was a confidence." });
      const words = ["To Pat Lee. ", { of: source as never }];
      value(await removePassage(w.withholding, await w.as("ann"), { document: letter as never, words }));
      await w.settle();
      const { connection: anew } = await reads(letter, 0);
      const note = [{ went: "passage", document: letter, on: new Date(w.clock.now()).toISOString().slice(0, 10) }];
      assert.deepEqual(await earns(anew), [
        ["machine", note],
        ["machine", note],
      ]);
      // Whoever could not see the document removed is told of nothing that names a person.
      assert.deepEqual(await earns(anew, "bo"), [
        ["machine", []],
        ["machine", []],
      ]);
      assert.ok(!everyRow(w).includes("went"));
    },
  // canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  "a register's row is cited by its cells, and carries the law's notice, as a document of such rows does": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const rows = [
      ["name", "amount"],
      ["Ada Marsh", "250"],
      ["Bo Reed", "90"],
    ];
    const kept = id(await w.fetched("ann", "kept", bytesOf("a register's kept file")));
    const listed = id(await w.fetched("ann", "listed", bytesOf("the file rows were taken from")));
    const plain = await mark(w, listed, null);
    assert.equal(plain.useLimit, null);
    const places: RowPlaces = {
      holds: (document) => document === kept,
      size: () => ({ rows: rows.length, columns: 2 }),
      cells: async (_ctx, _document, first, last) => ({
        ok: true,
        value: rows.slice(first - 1, Math.min(last, first)),
      }),
      limitOn: (document) => (document === kept || document === listed ? LIMIT : null),
    };
    value(registerRowPlaces(w.contents, places));
    const twice = registerRowPlaces(w.contents, places);
    assert.equal(!twice.ok && twice.code, "row_places_registered");
    const ctx = await w.as("ann");
    const RANGE = { kind: "sheet-range", ref: "row 2", sheet: "csv", range: "A2:B3" };
    const cited = value(await cite(w.contents, ctx, kept, RANGE));
    assert.deepEqual([cited.text.words, cited.useLimit, cited.current], ["Ada Marsh\t250\nBo Reed\t90", LIMIT, true]);
    const shown = await w.done("bo", readContent, { document: kept, address: cited.address });
    assert.deepEqual([shown.useLimit, shown.part, shown.machineRead, shown.how], [LIMIT, "sheet-rows", false, "layer"]);
    assert.deepEqual((await w.done("bo", readContent, named(plain))).useLimit, LIMIT);
    const past = await cite(w.contents, ctx, kept, { ...RANGE, range: "A9:B9" });
    assert.equal(!past.ok && past.code, "place_outside");
    // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
    const part = { kind: "doc-part", ref: "x", part: "a", element: "b" };
    for (const beside of [{ kind: "image", ref: "x", part: "a.png" }, part]) {
      const refused = await cite(w.contents, ctx, kept, beside);
      assert.equal(!refused.ok && refused.code, "place_outside");
    }
    const quoted = { document: kept, place: { ...RANGE, range: "A2:B2" }, quote: "Ada Marsh 250" };
    assert.equal(await w.refused("run", proposeCitable, quoted), "accepted");
    assert.equal(await w.refused("run", proposeCitable, { ...quoted, quote: "Bo Reed" }), "quote_absent");
    const judged = value(await readPassage(w.aboveRecord, ctx, { document: kept, extent: RANGE }, null));
    assert.deepEqual(judged.bounds, { ok: true, within: "inside" });
    const same = await survivesIn(w.contents, ctx, { document: kept, address: cited.address }, kept);
    assert.deepEqual(value(same), { grade: "A" });
    assert.deepEqual(
      [kept, listed].map((document) => materialHeld(w.contents, document)),
      [
        { is: "register_file", useLimit: LIMIT },
        { is: "document", useLimit: LIMIT },
      ],
    );
    const row = value(await cite(w.contents, ctx, kept, { ...RANGE, range: "A2:B2" }));
    const cell = value(await cite(w.contents, ctx, kept, { kind: "sheet-cell", ref: "x", sheet: "csv", cell: "A2" }));
    assert.deepEqual([row.place.ref, cell.place.ref, cell.wordsWider], ["row 2", "csv!A2", false]);
  },
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a file expunged, held or limited while its rows are awaited gives no words and leaves none here": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const files = ["one", "two", "three"].map((name) => bytesOf(`${name}: a register's kept file`));
    const documents: Id<string>[] = [];
    for (const [n, bytes] of files.entries()) documents.push(id(await w.read(bytes, { name: `${n}.csv` })));
    let meanwhile = async (): Promise<void> => undefined;
    const places: RowPlaces = {
      holds: (document) => documents.includes(document),
      size: () => ({ rows: 2, columns: 1 }),
      cells: async () => {
        const act = meanwhile;
        meanwhile = async () => undefined;
        await act();
        return { ok: true, value: [["quibble"]] };
      },
      limitOn: () => null,
    };
    value(registerRowPlaces(w.contents, places));
    const [gone = id(""), held = id(""), limited = id("")] = documents;
    const place = { kind: "sheet-cell", ref: "x", sheet: "csv", cell: "A2" };
    meanwhile = async () => void (await w.expunge(gone));
    assert.equal(await w.refused("ann", markCitable, { document: gone, place, quote: null }), "document_unknown");
    meanwhile = () => w.hold(sha256Of(files[1] ?? new Uint8Array()));
    const cited = await cite(w.contents, await w.as("ann"), held, place);
    assert.equal(!cited.ok && cited.code, "document_not_in_use");
    const asked = { documents: [limited], projects: [DUES], reason: "it was given in confidence" };
    meanwhile = async () => void (await w.done("ann", limitToProjects, asked as never));
    assert.equal(await w.refused("bo", markCitable, { document: limited, place, quote: null }), "document_unknown");
    assert.ok(!everyRow(w).includes("quibble"));

    // canon:xcncd6 — "Unaffected" is said only on positive evidence, and "not found" only where the newer text is held whole
    const piece = await mark(w, await w.read("Words of another file.\n"), null);
    meanwhile = async () => void (await w.expunge(limited));
    const survives = await survivesIn(w.contents, await w.as("ann"), named(piece), limited);
    assert.equal(!survives.ok && survives.code, "document_unknown");
  },
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  "a register's rows are cited whole or not at all, and of more than are kept the first are given": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const kept = id(await w.fetched("ann", "kept", bytesOf("a register's kept file")));
    const COUNT = 3_000;
    const row = (n: number) => [`${n} ${"x".repeat(60)}`];
    let size: { readonly rows: number; readonly columns: number } | null = null;
    let last = 1_500;
    const places: RowPlaces = {
      holds: (document) => document === kept,
      size: () => size,
      cells: async (_ctx, _document, first, to) =>
        first > last
          ? { ok: false, code: "not_a_row" }
          : { ok: true, value: Array.from({ length: Math.min(to, last) - first + 1 }, (_, n) => row(first + n)) },
      limitOn: () => null,
    };
    value(registerRowPlaces(w.contents, places));
    const whole = { document: kept, place: { kind: "document", ref: "x" }, quote: null };
    assert.equal(await w.refused("ann", markCitable, whole), "text_waiting");
    const image = { ...whole, place: { kind: "image", ref: "x", part: "a.png" } };
    assert.equal(await w.refused("ann", markCitable, image), "text_waiting");
    const cell = { kind: "sheet-cell", ref: "x", sheet: "csv", cell: "Z9999" };
    const judged = await readPassage(w.aboveRecord, await w.as("ann"), { document: kept, extent: cell }, null);
    assert.equal(!judged.ok && "heldFor" in judged && judged.heldFor, "not_citable_yet");
    size = { rows: COUNT, columns: 1 };
    await assert.rejects(w.ask("ann", markCitable, whole));
    assert.ok(!everyRow(w).includes("xxx"));
    last = COUNT;
    const piece = await w.done("ann", markCitable, whole);
    const { text, current } = await w.done("ann", readContent, named(piece));
    if (text.words === null) throw new Error(text.why);
    assert.deepEqual([text.words.length, text.whole, current], [KEPT_WORDS_MAX, false, true]);
    assert.ok(text.words.startsWith(`${row(1)}\n${row(2)}\n`));
    const ctx = await w.as("ann");
    const other = id(await w.read("Other words.\n"));
    assert.deepEqual(value(await survivesIn(w.contents, ctx, named(piece), other)), { grade: "not_found" });
    last = 1_500;
    await assert.rejects(survivesIn(w.contents, ctx, named(piece), other));
  },
});
