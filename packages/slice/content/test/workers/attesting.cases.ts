// Typing what a part says, a member's word that a text matches the page, and what becomes of both when the document is
// read again.
import assert from "node:assert/strict";
import { citedFacts } from "@civicsmith/intake-text";
import { limitToProjects } from "@civicsmith/intake-withholding";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attestText,
  type ContentShown,
  earnedBy,
  markCitable,
  type PieceNamed,
  proposeCitable,
  readContent,
  staleAfter,
  survivesIn,
  TYPING_MAX,
  typePart,
  typingsOf,
  withdrawAttestation,
} from "../../contract.ts";
import { readingChanged } from "../../src/listening.ts";
import { ContentState } from "../../src/state.ts";
import { pdf, SCAN } from "./made.ts";
import { actor, bytesOf, DUES, fakeOcr, id, MINUTE, sha256Of, value, type World, world } from "./support.ts";

const PAGE = (page: number) => ({ kind: "pdf-page", ref: `page ${page + 1}`, page });
const PARA = (para: number) => ({ kind: "doc-para", ref: `¶${para + 1}`, para });
const TWO = "The council met on Tuesday.\n\nIt approved the lease by 5 to 2.\n";
const LOOKED = "I read it beside the scan of page 1";

const mark = (w: World, document: string, place: JsonValue): Promise<ContentShown> =>
  w.done("ann", markCitable, { document, place, quote: null });
const named = ({ document, address }: ContentShown): PieceNamed => ({ document, address });
/** A piece attested by a member, by the digest of what they were shown. */
async function attest(w: World, who: "ann" | "bo", piece: ContentShown): Promise<ContentShown> {
  const { text } = await w.done(who, readContent, named(piece));
  const shown = "digest" in text ? text.digest : "";
  return w.done(who, attestText, { ...named(piece), shown, compared: LOOKED });
}
const earned = async (w: World, piece: ContentShown) =>
  earnedBy(w.contents, await w.as("ann"), [named(piece)])[0]?.capture;

/** A scan of two pages an engine reads. */
async function scanned(w: World, ocr: ReturnType<typeof fakeOcr>): Promise<string> {
  ocr.say("page 0", ["The lease is 40 dollars"]);
  ocr.say("page 1", ["It ends in May"]);
  return w.read(pdf([SCAN, SCAN]));
}

/** A passage of a scan, attested, with the chain it rests on and that of the same scan read by a later engine. */
async function twoChains(w: World, ocr: ReturnType<typeof fakeOcr>) {
  const chainOf = (document: string) => value(citedFacts(w.start.text, id(document)));
  const piece = await attest(w, "bo", await mark(w, await scanned(w, ocr), PAGE(0)));
  const { reading, chain: earlier } = chainOf(piece.document);
  ocr.state.engine = { ...ocr.state.engine, version: "9.9.9" };
  const { chain: later } = chainOf(await w.read(pdf([SCAN, SCAN, SCAN])));
  assert.notDeepEqual(later, earlier);
  return { piece, reading, earlier, later };
}

/** Tells content's listener of a change of a document's reading, as `intake/text` does in the transaction that makes it. */
function tell(
  w: World,
  document: string,
  changed: Pick<Parameters<typeof readingChanged>[2], "before" | "now" | "pages">,
) {
  const by = { producedBy: { component: w.aboveName, version: "1.0.0" }, actor: actor("ann") };
  const told = { document: id(document), capture: sha256Of(bytesOf(document)), pictures: [], ...changed };
  value(
    transact(w.aboveStore, by, (tx) => {
      readingChanged(ContentState.of(w.contents), tx, told);
      return { ok: true as const, value: true };
    }),
  );
}

export const Cases = casesObject({
  // canon:m7stk4 — A member may select a part of a document and type what it says, with nothing prefilled
  // canon:yybfhc — A typing is authored text: its fidelity is undetermined and stated, and no machine's letter bounds it
  // canon:j7dqx8 — A second member's attestation raises a typing; the typist's own attestation is refused
  "a typing is a piece of its own, undetermined until another member attests it, and never by whoever typed it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(pdf([SCAN]));
    const asked = { document, place: PAGE(0), typed: "  The lease is  40 dollars " };
    const typed = await w.done("ann", typePart, asked);
    assert.deepEqual([typed.typed, typed.how, typed.stale, typed.current], [true, "typed", false, true]);
    assert.deepEqual(typed.standing.cap, { cap: "undetermined", why: "unmeasured_step" });
    assert.equal(typed.standing.mayClaim, null);
    const read = await w.done("bo", readContent, named(typed));
    assert.equal(read.text.words, asked.typed);
    w.clock.advance(MINUTE);
    assert.deepEqual(await w.done("ann", typePart, asked), typed);
    const other = await w.done("bo", typePart, asked);
    assert.notEqual(other.address, typed.address);
    const digest = "digest" in read.text ? read.text.digest : "";
    const own = { ...named(typed), shown: digest, compared: LOOKED };
    assert.equal(await w.refused("ann", attestText, own), "own_typing");
    const raised = await attest(w, "bo", typed);
    assert.deepEqual([raised.standing.attested, raised.standing.mayClaim], [true, "B"]);
    const { items } = await w.done("run", typingsOf, { document, after: null, limit: 5 });
    assert.deepEqual(
      items.map(({ by, attestedBy }) => [by, attestedBy]),
      [
        ["bo", 0],
        ["ann", 1],
      ],
    );
    const [first] = (await w.done("run", typingsOf, { document, after: null, limit: 1 })).items;
    const after = first?.content.address ?? "";
    assert.equal((await w.done("run", typingsOf, { document, after, limit: 1 })).items[0]?.by, "ann");
    assert.equal(await w.refused("run", typingsOf, { document, after: "no", limit: 1 }), "position_malformed");
  },
  // canon:m7stk4 — A member may select a part of a document and type what it says, with nothing prefilled
  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "a part is typed before anything of the document was read, with its bound said to be unchecked": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { unread: true });
    const document = await w.read(pdf([SCAN]));
    const typed = await w.done("ann", typePart, { document, place: PAGE(4), typed: "Four" });
    assert.deepEqual(typed.unchecked, { level: "page_count", why: "not_held" });
    const mine = { document, place: PAGE(0), quote: null };
    assert.equal(await w.refused("ann", markCitable, mine), "text_waiting");
  },
  "a typing is refused by name": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(pdf([SCAN]));
    const refused = (typed: string, place: JsonValue = PAGE(0), of: string = document) =>
      w.refused("ann", typePart, { document: of, place, typed });
    assert.equal(await refused("  \n"), "typing_malformed");
    assert.equal(await refused("x".repeat(TYPING_MAX + 1)), "typing_malformed");
    // A character outside the first plane counts for two, so that whatever is taken is kept whole.
    assert.equal(await refused("\u{1f6a7}".repeat(TYPING_MAX / 2 + 1)), "typing_malformed");
    assert.equal(await refused("x", { kind: "page" }), "place_malformed");
    assert.equal(await refused("x", PAGE(3)), "place_outside");
    assert.equal(await refused("x", PAGE(0), "INFO-none"), "document_unknown");
    assert.equal(await refused("x", PAGE(0), await w.bring("ann", "Unscanned.")), "document_not_in_use");
    assert.equal(await w.refused("run", typePart, { document, place: PAGE(0), typed: "x" }), "assistant_fenced");
    w.here.idle.add("ann");
    assert.equal(await refused("x"), "capability_missing");
  },
  // canon:ccv46r — A covering attestation raises what a leg citing that extent may claim to B, never to A
  // canon:6k9gjx — Nothing outside an attested extent inherits the attestation
  // canon:mqvx9r — An attestation of the machine text does not raise a typing, nor a typing's attestation the machine text
  "an attestation of a page raises what lies in the page, and neither the whole, another page nor a typing": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { ocr: fakeOcr() });
    const document = await w.read(pdf([{ text: ["one"] }, { text: ["two"] }]));
    const page = await mark(w, document, PAGE(0));
    const region = await mark(w, document, { ...PAGE(0), rect: [40, 700, 200, 760] });
    const other = await mark(w, document, PAGE(1));
    const whole = await mark(w, document, null);
    const typed = await w.done("ann", typePart, { document, place: PAGE(0), typed: "one" });
    assert.deepEqual(await earned(w, page), [
      { kind: "document_capture", letter: "B" },
      { kind: "text_derivation", letter: null },
    ]);
    assert.equal((await attest(w, "bo", page)).standing.mayClaim, "B");
    const raised = [
      { kind: "document_capture", letter: "B" },
      { kind: "attested_text", letter: "B" },
    ];
    for (const piece of [page, region]) assert.deepEqual(await earned(w, piece), raised);
    for (const piece of [other, whole, typed]) assert.equal((await earned(w, piece))?.[1]?.letter, null);
    const seen = await w.done("ann", readContent, named(whole));
    assert.deepEqual(
      seen.attestations.map(({ by, covers, compared }) => [by, covers, compared]),
      [["bo", false, LOOKED]],
    );
    assert.deepEqual((await w.done("ann", readContent, named(typed))).attestations, []);
  },
  // canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
  // canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a page read later by the same steps is neither in a passage made before it nor covered by a member's word for that":
    async (state, env) => {
      const ocr = fakeOcr();
      const w = await world(state, env, { ocr });
      const unread = { code: "page-not-legible", kind: "page", digestChecked: true };
      ocr.say("page 0", ["The fee is 40"]);
      ocr.say("page 1", unread);
      const document = await w.read(pdf([SCAN, SCAN]));
      const whole = await attest(w, "bo", await mark(w, document, null));
      assert.deepEqual([whole.readInPart, whole.standing.attested], [true, true]);
      ocr.say("page 1", ["It is paid in May"]);
      await w.again(document, [1]);
      const later = await w.done("ann", readContent, named(whole));
      assert.deepEqual([later.current, later.text.words, later.readInPart], [true, "The fee is 40", true]);
      const lacking = { document, place: { kind: "document", ref: "x" }, quote: "paid in May" };
      const refused = await w.ask("run", proposeCitable, lacking);
      assert.deepEqual(
        [!refused.ok && refused.code, !refused.ok && refused.facts],
        ["quote_absent", [{ name: "reason", code: "read_in_part", owner: "@civicsmith/slice-content" }]],
      );
      assert.equal(await w.refused("run", proposeCitable, { ...lacking, quote: "fee is 40" }), "accepted");
      assert.equal((await mark(w, document, PAGE(1))).standing.attested, false);
      const page = await mark(w, document, PAGE(0));
      assert.equal(page.standing.attested, true, "the page the member confirmed");

      ocr.say("page 0", ["The fee is 90"]);
      await w.again(document, [0]);
      const region = await mark(w, document, { ...PAGE(0), rect: [0, 700, 600, 800] });
      const read = await w.done("ann", readContent, named(region));
      assert.deepEqual([read.text.words, read.standing.attested], ["The fee is 90", false]);
      const other = { document, place: PAGE(0), quote: "fee is 90" };
      assert.equal(await w.refused("ann", markCitable, other), "quote_absent");
      const kept = await w.done("ann", readContent, named(page));
      assert.deepEqual([kept.text.words, kept.standing.attested], ["The fee is 40", true]);
    },
  "an attestation is refused by name": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(TWO);
    const piece = await mark(w, document, PARA(0));
    const { text } = await w.done("ann", readContent, named(piece));
    const shown = "digest" in text ? text.digest : "";
    const refused = (asked: object) =>
      w.refused("ann", attestText, { ...named(piece), shown, compared: LOOKED, ...asked } as never);
    assert.equal(await refused({ address: "0".repeat(64) }), "content_unknown");
    assert.equal(await refused({ shown: "0".repeat(64) }), "words_changed");
    assert.equal(await refused({ compared: " " }), "words_malformed");
    const scan = await w.read(pdf([SCAN]));
    const image = await mark(w, scan, { kind: "image", ref: "the picture", page: 0, rect: [0, 0, 600, 800] });
    assert.equal(await refused(named(image)), "nothing_to_attest");
    const long = await w.read(Array.from({ length: 11 }, () => "word ".repeat(2_000)).join("\n\n"));
    const over = await mark(w, long, null);
    const { text: head } = await w.done("ann", readContent, named(over));
    assert.equal(await refused({ ...named(over), shown: "digest" in head ? head.digest : "" }), "attesting_over");
    await attest(w, "ann", piece);
    assert.equal(await refused({}), "attested_already");
    await w.hold(sha256Of(bytesOf(TWO)));
    assert.equal(await refused({}), "document_not_in_use");
    assert.equal(await w.refused("run", attestText, { ...named(piece), shown, compared: "x" }), "assistant_fenced");
  },
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a withdrawn attestation stays readable, raises nothing, and is its author's alone to withdraw": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(TWO);
    const piece = await attest(w, "bo", await mark(w, document, PARA(0)));
    const [made] = (await w.done("ann", readContent, named(piece))).attestations;
    const asked = { attestation: String(made?.attestation), reason: "I had the wrong page" };
    assert.equal(await w.refused("ann", withdrawAttestation, asked), "attestation_unknown");
    assert.equal(await w.refused("bo", withdrawAttestation, { ...asked, reason: "" }), "words_malformed");
    const paid = { ...asked, reason: "https://db.example.com/?q=jane doe" };
    assert.equal(await w.refused("bo", withdrawAttestation, paid), "words_malformed");
    const withdrawn = await w.done("bo", withdrawAttestation, asked);
    assert.equal(withdrawn.withdrawn?.reason, asked.reason);
    assert.equal(await w.refused("bo", withdrawAttestation, asked), "attestation_withdrawn");
    const read = await w.done("ann", readContent, named(piece));
    assert.deepEqual([read.standing.attested, read.attestations], [false, [withdrawn]]);
    assert.equal((await attest(w, "bo", piece)).standing.attested, true);
  },
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "an attestation of a document its author may no longer see answers as one that is not held": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(TWO);
    const piece = await attest(w, "bo", await mark(w, document, PARA(0)));
    const [made] = (await w.done("bo", readContent, named(piece))).attestations;
    const limited = { documents: [document], projects: [DUES], reason: "it was given in confidence" };
    await w.done("ann", limitToProjects, limited as never);
    const asked = { attestation: String(made?.attestation), reason: "I had the wrong page" };
    assert.equal(await w.refused("bo", withdrawAttestation, asked), "attestation_unknown");
    const [kept] = (await w.done("ann", readContent, named(piece))).attestations;
    assert.equal(kept?.withdrawn, null);
  },
  // canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  // canon:jzrssh — When the chain moves, an attestation becomes stale and is not deleted
  "a new reading by another engine marks what rested on the earlier stale, and one that comes back makes it current":
    async (state, env) => {
      const ocr = fakeOcr();
      const w = await world(state, env, { ocr });
      const document = await scanned(w, ocr);
      const piece = await attest(w, "bo", await mark(w, document, PAGE(0)));
      const image = await mark(w, document, { kind: "image", ref: "the picture", page: 0, rect: [0, 0, 600, 800] });
      const typed = await w.done("ann", typePart, { document, place: PAGE(0), typed: "The lease is 40 dollars" });
      assert.deepEqual([piece.how, piece.machineRead, piece.standing.mayClaim], ["ocr", true, "B"]);
      await w.again(document);
      assert.equal((await w.done("ann", readContent, named(piece))).stale, false);
      const first = ocr.state.engine;
      ocr.state.engine = { ...first, version: "9.9.9" };
      ocr.say("page 0", ["The lease is 48 dollars"]);
      await w.again(document, [0, 1]);
      const stale = await w.done("ann", readContent, named(piece));
      assert.deepEqual([stale.stale, stale.current, stale.standing.attested], [true, false, false]);
      assert.equal(stale.text.words, "The lease is 40 dollars");
      assert.equal(stale.attestations[0]?.stale, true);
      for (const one of [image, typed]) assert.equal((await w.done("ann", readContent, named(one))).stale, false);
      const now = await mark(w, document, PAGE(0));
      assert.notEqual(now.address, piece.address);
      const told = staleAfter(w.contents, null, 10);
      assert.deepEqual(
        told.stale.map((one) => one.address),
        [piece.address],
      );
      assert.ok(Number(told.next) >= Date.UTC(2026, 0));
      const shown = "digest" in stale.text ? stale.text.digest : "";
      const again = { ...named(piece), shown, compared: LOOKED };
      assert.equal(await w.refused("ann", attestText, again), "content_stale");
      const own = value(await survivesIn(w.contents, await w.as("ann"), named(piece), id(document)));
      assert.equal(own.grade, "C");
      ocr.state.engine = first;
      ocr.say("page 0", ["The lease is 40 dollars"]);
      await w.again(document, [0, 1]);
      const back = await w.done("ann", readContent, named(piece));
      assert.deepEqual([back.stale, back.current, back.standing.attested], [true, true, false]);
      assert.equal((await attest(w, "bo", piece)).standing.attested, true);
      ocr.state.engine = { ...first, version: "9.9.9" };
      await w.again(document, [0, 1]);
      const twice = staleAfter(w.contents, told.next, 10).stale.map((one) => one.address as string);
      assert.deepEqual(twice.sort(), [now.address, piece.address].sort());
    },
  // canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
  "one reading told of again with another chain marks what rested on its earlier one, whichever pages are told": async (
    state,
    env,
  ) => {
    const ocr = fakeOcr();
    const w = await world(state, env, { ocr });
    const { piece, reading, earlier, later } = await twoChains(w, ocr);
    const again = { before: { reading, chain: earlier }, now: { reading, chain: later }, pages: [1] };
    tell(w, piece.document, again);
    const read = await w.done("ann", readContent, named(piece));
    assert.deepEqual([read.stale, read.attestations[0]?.stale], [true, true]);
    const { next, stale } = staleAfter(w.contents, null, 10);
    assert.deepEqual(
      stale.map((one) => one.address),
      [piece.address],
    );
    tell(w, piece.document, { ...again, before: again.now, pages: [0, 1] });
    assert.deepEqual(staleAfter(w.contents, next, 10).stale, []);
  },
  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  "a reading that holds no text and takes the earlier one's place marks what rested on that": async (state, env) => {
    const ocr = fakeOcr();
    const w = await world(state, env, { ocr });
    const { piece, reading, earlier } = await twoChains(w, ocr);
    tell(w, piece.document, { before: { reading, chain: earlier }, now: { reading, chain: null }, pages: null });
    const read = await w.done("ann", readContent, named(piece));
    assert.deepEqual([read.stale, read.attestations[0]?.stale], [true, true]);
  },
  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  "a text cleared marks what was cited from it then, and the next reading, which comes as a first, marks it no more":
    async (state, env) => {
      const ocr = fakeOcr();
      const w = await world(state, env, { ocr });
      const { piece, reading, earlier, later } = await twoChains(w, ocr);
      const typed = await w.done("ann", typePart, { document: piece.document, place: PAGE(0), typed: "40 dollars" });
      const blank = await mark(w, await w.read(pdf([{}], "blank")), null);
      assert.deepEqual([blank.chain, blank.current], [null, true]);
      tell(w, piece.document, { before: { reading, chain: earlier }, now: null, pages: null });
      const read = await w.done("ann", readContent, named(piece));
      assert.deepEqual([read.stale, read.attestations[0]?.stale], [true, true]);
      assert.equal((await w.done("ann", readContent, named(typed))).stale, false);
      const { next, stale } = staleAfter(w.contents, null, 10);
      assert.deepEqual(
        stale.map((one) => one.address),
        [piece.address],
      );
      tell(w, piece.document, { before: null, now: { reading, chain: later }, pages: null });
      assert.deepEqual(staleAfter(w.contents, next, 10).stale, []);
      tell(w, blank.document, { before: { reading, chain: null }, now: null, pages: null });
      assert.equal((await w.done("ann", readContent, named(blank))).stale, true, "a whole that holds no text");
    },
});
