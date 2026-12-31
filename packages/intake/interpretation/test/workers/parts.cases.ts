import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { releaseHold, standingHolds } from "@civicsmith/intake-file-safety";
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import { resolutionsFor } from "@civicsmith/substrate-entities";
import { datedFactsFor } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  documentsNaming,
  type InterpretedPart,
  interpretCited,
  interpretedParts,
  interpretPart,
  openPart,
  proposedParts,
  registerAbove,
  registerPurposeWords,
} from "../../contract.ts";
import { DAY, DUES, MINUTE, TIPS, world } from "./world.ts";

const agenda = (...items: readonly (readonly [string, string])[]) =>
  [
    "CITY COUNCIL",
    "Meeting Agenda",
    "Tuesday, March 3, 2026",
    ...items.flatMap(([subject, number]) => [`Subject: ${subject}`, "Recommendation: Receive", number]),
  ].join("\n");
const PAVING = "Street paving";
const TWO = agenda([PAVING, "25-0457"], ["Tree planting", "25-0458"]);
const WHOLE = { kind: "document", ref: "the document" };
const line = (n: number) => ({ kind: "doc-para", ref: `¶${n + 1}`, para: n });
const page = (n: number) => ({ kind: "pdf-page", ref: `p. ${n + 1}`, page: n });
const forProject = (project: Id<string> | null) => ({ question: null, project });
const NOTHING = forProject(null);
const stands = (part: InterpretedPart | undefined) =>
  Object.fromEntries((part?.kinds ?? []).map(({ kind, state }) => [kind, state]));
const WAITING = { stands: "waiting" };
type World = Awaited<ReturnType<typeof world>>;
const listed = async (w: World, document: string, who: "ann" | "cy" = "ann") =>
  (await w.done(who, interpretedParts, { document, after: null, limit: 9 })).items;
/** Brings in an agenda of the given text, reads it, and answers its id. */
async function read(w: World, text: string, limitedTo: readonly Id<string>[] | null = null) {
  const document = await w.bring(text, { limitedTo });
  await w.read(document, "text", text);
  return document;
}

export const Cases = casesObject({
  // canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
  // canon:9h9mg8 — From readings to entities
  // canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
  "a part a member opens has its names resolved and no dates drawn, and says nothing of who opened it": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const paving = await w.entity("contract", PAVING);
    const document = await read(w, TWO);
    assert.deepEqual(await listed(w, document), []);
    const opened = await w.done("cy", openPart, { document, part: WHOLE });
    assert.deepEqual([stands(opened), opened.for], [{ names: WAITING, agenda_files: WAITING }, []]);
    await w.settle();
    const [part] = await listed(w, document);
    assert.deepEqual(stands(part), {
      names: { stands: "done", found: 2, resolved: 1 },
      agenda_files: { stands: "done", found: 0, resolved: null },
    });
    assert.deepEqual(part?.for, []);
    const held = await w.done("ann", resolutionsFor, { document });
    assert.deepEqual(
      held.map((one) => ("entity" in one ? one.entity : one.reference.name)),
      [paving, "Tree planting"],
    );
    for (const [label, resolved] of [
      ["paving", true],
      ["planting", false],
    ] as const) {
      const { items } = await w.done("ann", documentsNaming, { names: { label }, after: null, limit: 9 });
      assert.deepEqual(
        items.map((one) => one.resolved),
        [resolved],
      );
    }
    assert.deepEqual(await w.done("ann", datedFactsFor, { document }), []);
  },
  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "a part asked for has its dates drawn for each request, and tells a request's reason to who sees all of it": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const document = await read(w, TWO);
    const asked = await w.done("ann", interpretPart, { document, part: WHOLE, for: forProject(TIPS) });
    const [reason] = asked.for;
    assert.ok(reason?.how === "asked" && reason.by === "ann" && reason.for.project === TIPS && reason.from === null);
    await w.settle();
    const [part] = await listed(w, document);
    assert.deepEqual(stands(part).dates, { stands: "done", found: 1, resolved: null });
    const [date] = await w.done("ann", datedFactsFor, { document });
    assert.deepEqual([date?.kind, date?.passage.extent.kind, date?.drawnFor.length], ["meeting", "doc-para", 1]);
    assert.match(JSON.stringify(date?.value), /2026-03-03/);
    assert.deepEqual((await listed(w, document, "cy"))[0]?.for, []);
    // Another request of what is done is given its dates too, and nothing else is done again.
    await w.done("cy", interpretPart, { document, part: WHOLE, for: forProject(DUES) });
    await w.settle();
    assert.equal((await w.done("ann", datedFactsFor, { document }))[0]?.drawnFor.length, 2);
    assert.equal((await listed(w, document))[0]?.for.length, 2);
    assert.equal((await listed(w, document, "cy"))[0]?.for.length, 1);
    // What one reason is refused keeps no other from its dates, and the part from being done.
    const finding = "FIND-2026-aaaaaaaaaaaaaaaa" as Id<string>;
    await interpretCited(w.interpreting, w.whole, { document, part: WHOLE as never, finding });
    await w.pass(DAY);
    assert.deepEqual(stands((await listed(w, document))[0]).dates, { stands: "done", found: 1, resolved: null });
    await w.done("ann", interpretPart, { document, part: WHOLE, for: NOTHING });
    await w.settle();
    assert.equal((await w.done("ann", datedFactsFor, { document }))[0]?.drawnFor.length, 3);
    assert.deepEqual(stands((await listed(w, document))[0]).dates, { stands: "done", found: 1, resolved: null });
  },
  // canon:9h9mg8 — From readings to entities
  "a name that stands twice at one place is told as resolved wherever it is found": async (state, env) => {
    const w = await world(state, env, { text: true });
    await w.entity("person", "Jane Doe");
    const roster = ["Staff Roster", ..."Doe Lee Young Marsh Doe".split(" ").map((one) => `Jane ${one}, City Clerk`)];
    const document = await w.bring("a roster");
    await w.read(document, "pdf", [roster.join("\n")]);
    await w.done("ann", openPart, { document, part: page(0) });
    await w.settle();
    const { items } = await w.done("ann", documentsNaming, { names: { label: "jane doe" }, after: null, limit: 9 });
    assert.deepEqual(
      items.map(({ resolved }) => resolved),
      [true],
    );
  },
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a part cited while its document is held has every kind that an agenda's parts have, once it is released": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const document = await read(w, TWO);
    w.threats.set(w.digests.get(document) ?? "", ["Eicar"]);
    await w.pass(9 * DAY);
    assert.equal((await w.ask("ann", openPart, { document, part: WHOLE })).ok, false);
    const finding = "FIND-2026-aaaaaaaaaaaaaaaa" as Id<string>;
    await interpretCited(w.interpreting, w.whole, { document, part: WHOLE as never, finding });
    const [hold] = (await w.done("ann", standingHolds, { after: null, limit: 9 })).items;
    const releasing = { hold: hold?.hold ?? "", reason: "It is the clerk's own file." };
    for (const who of ["ann", "bo"] as const) await w.done(who, releaseHold, releasing);
    await w.settle();
    const { names, agenda_files: files } = stands((await listed(w, document))[0]);
    assert.deepEqual([names?.stands, files], ["done", { stands: "done", found: 0, resolved: null }]);
  },
  // canon:gfac3f — A dated fact is one of a closed list of kinds
  "a document's own date is drawn at the place that states it, and for a part that holds it alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const policy = [
      "DEPARTMENTAL GENERAL ORDER",
      "K-03: USE OF FORCE",
      "Effective Date: January 5, 2025",
      "I. POLICY",
      "Members shall use the least force.",
    ].join("\n");
    const document = await read(w, policy);
    for (const [part, found] of [
      [line(4), 0],
      [line(2), 1],
    ] as const) {
      await w.done("ann", interpretPart, { document, part, for: NOTHING });
      await w.settle();
      const dates = await w.done("ann", datedFactsFor, { document });
      assert.deepEqual(
        dates.map(({ kind, passage }) => [kind, passage.extent]),
        found === 0 ? [] : [["effective", line(2)]],
      );
      const kept = (await listed(w, document)).find((one) => isDeepStrictEqual(one.part, part));
      assert.deepEqual(stands(kept).dates, { stands: "done", found, resolved: null });
    }
  },
  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  "a long request holds up no other member's, and what serves an objective's gap goes first": async (state, env) => {
    const w = await world(state, env, { text: true });
    const long = await read(w, `${TWO}\n${Array.from({ length: 30 }, (_, n) => `Note ${n}`).join("\n")}`);
    const [other, gap] = [await read(w, `${TWO}\nOther`), await read(w, `${TWO}\nGap`)];
    registerAbove(w.kinds, {
      measured: () => false,
      serves: (document) => (document === gap ? "objective_gap" : null),
    });
    const ask = (who: "ann" | "bo", document: string, part: JsonValue = WHOLE) =>
      w.done(who, interpretPart, { document, part, for: NOTHING });
    for (let n = 0; n < 30; n += 1) await ask("ann", long, line(9 + n));
    w.clock.advance(MINUTE);
    await ask("bo", other);
    await ask("ann", gap);
    await w.once();
    const isDone = async (document: string) =>
      (await w.done("ann", interpretedParts, { document, after: null, limit: 99 })).items.map(
        (one) => stands(one).names?.stands === "done",
      );
    assert.deepEqual([await isDone(other), await isDone(gap)], [[true], [true]]);
    assert.ok((await isDone(long)).includes(false));
  },
  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "a part is refused with what is wrong with its place, and without contribute, sight or a purpose the caller sees":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const document = await read(w, TWO, [TIPS]);
      const refused = async (who: "ann" | "bo" | "cy" | "dee", part: JsonValue, project: Id<string> | null = null) => {
        const answer = await w.ask(who, interpretPart, { document, part, for: forProject(project) });
        return answer.ok ? assert.fail("the part was taken") : answer;
      };
      const { code, facts } = await refused("ann", { ...line(0), para: "first" });
      assert.deepEqual([code, facts?.map(({ name }) => name)], ["place_malformed", ["field", "reason"]]);
      const outside = await refused("ann", line(99));
      assert.deepEqual(
        [outside.code, outside.items, outside.outside?.field, outside.outside?.value],
        ["place_outside", [document], "para", 99],
      );
      assert.equal((await refused("dee", WHOLE)).code, "capability_missing");
      assert.equal((await refused("cy", WHOLE)).code, "document_unknown");
      assert.equal((await refused("bo", WHOLE, DUES)).code, "purpose_unknown");
      assert.deepEqual(await listed(w, document), []);
    },
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a part cited before its document is read waits for that, and one its dates can't be given for says why": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const document = await w.bring(TWO);
    const finding = "FIND-2026-aaaaaaaaaaaaaaaa" as Id<string>;
    const cite = (part = WHOLE) => interpretCited(w.interpreting, w.whole, { document, part: part as never, finding });
    assert.deepEqual(await cite(), { ok: true, value: true });
    await w.settle();
    assert.deepEqual(stands((await listed(w, document))[0]), { names: WAITING, dates: WAITING });
    await w.read(document, "text", TWO);
    await w.settle();
    // No finding of that id cites the document, so time refuses each try.
    for (let n = 0; n < 2; n += 1) {
      assert.deepEqual(stands((await listed(w, document))[0]).dates, WAITING);
      w.clock.advance(21 * MINUTE);
      await w.settle();
    }
    const [part] = await listed(w, document);
    assert.deepEqual(stands(part), {
      names: { stands: "done", found: 2, resolved: 0 },
      dates: { stands: "not_done", why: "document_not_requested" },
      agenda_files: { stands: "done", found: 0, resolved: null },
    });
    assert.deepEqual(part?.for, [], "a finding the call can't see is no reason it is told");
    const outside = await cite(line(99) as never);
    assert.ok(!outside.ok && outside.code === "place_outside" && outside.bounds?.code === "extent_outside");
    await assert.rejects(
      interpretCited(w.interpreting, { ...w.whole, away: true } as never, {
        document,
        part: WHOLE as never,
        finding,
      }),
      TypeError,
    );
  },
  // canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
  "a document read again has its parts interpreted again, and what it no longer names is marked, but where text is missing":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      await w.entity("contract", PAVING);
      const file = await w.bring("two pages");
      const [first, second] = [agenda([PAVING, "25-0457"]), agenda(["Tree planting", "25-0458"])];
      const stale = async () =>
        (await w.done("ann", resolutionsFor, { document: file })).map(({ reference, stale }) => [
          reference.key,
          stale !== undefined,
        ]);
      await w.read(file, "pdf", [first, second], { partly: [1] });
      await w.done("ann", openPart, { document: file, part: WHOLE });
      await w.settle();
      assert.deepEqual(await stale(), [
        ["25-0457", false],
        ["25-0458", false],
      ]);
      const others = [agenda(["Parking", "25-0999"]), agenda(["Nothing about trees", "25-0777"])];
      await w.read(file, "pdf", others, { partly: [1], build: "b2" });
      assert.deepEqual(stands((await listed(w, file))[0]).names, WAITING);
      await w.settle();
      assert.deepEqual(stands((await listed(w, file))[0]).names, {
        stands: "not_done",
        why: "text_given_in_part",
      });
      assert.deepEqual(
        new Map((await stale()) as [string, boolean][]),
        new Map([
          ["25-0457", true],
          ["25-0458", false],
          ["25-0999", false],
          ["25-0777", false],
        ]),
      );
    },
  // canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
  "a place whose text wasn't read, and one of a kind of document nobody reads names of, are not told as holding none":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const plain = await read(w, "Nothing in particular is written here.");
      const scanned = await w.bring("a scan");
      await w.read(scanned, "pdf", [TWO, "none"], { missing: [1], pictures: [0] });
      const picture = { kind: "image", ref: "image on page 1", page: 0, rect: [10, 10, 60, 60], citedAs: "text" };
      const whys = async (document: string, part: JsonValue) => {
        await w.done("ann", interpretPart, { document, part, for: NOTHING });
        await w.settle();
        const all = await listed(w, document);
        const one = all.find((kept) => isDeepStrictEqual(kept.part, part));
        return Object.values(stands(one)).map((state) => (state.stands === "not_done" ? state.why : state.stands));
      };
      assert.deepEqual(await whys(plain, WHOLE), ["no_reader", "no_reader"]);
      assert.deepEqual(await whys(scanned, page(1)), ["no_text", "no_text", "no_text"]);
      assert.deepEqual(await whys(scanned, picture), ["no_text", "no_text", "no_text"]);
      w.picture(scanned, 0, "words of the picture");
      await w.settle();
      // A rectangle of a page that an engine read holds what its page names, whose things stand at the page.
      const whole = page(0);
      const rect = [72, 100, 200, 112] as const;
      const engine = await w.bring("another scan");
      const line = { text: "25-0457", confidence: { basis: "engine", value: 0.95 }, source: { ...whole, rect } };
      await w.read(engine, "pdf", [TWO], { machine: [0], lines: [line] as never });
      assert.deepEqual((await whys(engine, { ...whole, rect: [70, 98, 202, 114] })).slice(0, 2), ["done", "done"]);
      const [table] = await listed(w, engine);
      assert.deepEqual(stands(table).names, { stands: "done", found: 2, resolved: 0 });
      const [shown] = await listed(w, scanned);
      assert.deepEqual(shown?.part, picture, "the parts stand in the document's order");
      assert.deepEqual(stands(shown).names, { stands: "not_done", why: "text_given_in_part" });
    },
  "the parts of a document are answered a page at a time, in its order": async (state, env) => {
    const w = await world(state, env, { text: true });
    const document = await read(w, TWO);
    for (const part of [line(6), line(3), WHOLE]) await w.done("ann", openPart, { document, part });
    const seen: JsonValue[] = [];
    for (let after: string | null = null; ; ) {
      const asked: { document: string; after: string | null; limit: number } = { document, after, limit: 1 };
      const { items, next } = await w.done("assistant", interpretedParts, asked);
      seen.push(...items.map(({ part }) => part as unknown as JsonValue));
      if (next === null) break;
      after = next;
    }
    assert.deepEqual(seen, [WHOLE, line(3), line(6)]);
  },
  // canon:ekk9ac — What is interpreted in a document is what a member opens, cites or asks for, never everything up to a size
  "the parts that hold a project's words are proposed, those that hold the most first, and none is interpreted for it":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const document = await read(w, TWO);
      const asked = { document, for: forProject(TIPS), after: null, limit: 9 };
      const unread = await w.ask("bo", proposedParts, asked);
      assert.equal(!unread.ok && unread.code, "words_unreadable");
      const words = ["What did the paving of each street cost?", "Receive the subject"];
      registerPurposeWords(w.interpreting, () => words);
      const { items } = await w.done("bo", proposedParts, asked);
      assert.deepEqual(
        items.map(({ part, words: here, interpreted }) => [(part as { para?: number }).para, here, interpreted]),
        [
          [3, ["subject", "street", "paving"], false],
          [4, ["receive"], false],
          [6, ["subject"], false],
          [7, ["receive"], false],
        ],
      );
      assert.deepEqual(await listed(w, document), []);
      // A word that every part holds is found in each, and so are short ones.
      const budget = await read(w, Array.from({ length: 6 }, (_, n) => `Receive it, part ${n}`).join("\n"));
      const every = await w.done("bo", proposedParts, { ...asked, document: budget });
      assert.equal(every.items.length, 6);
      const hidden = await w.ask("bo", proposedParts, { ...asked, for: forProject(DUES) });
      assert.equal(!hidden.ok && hidden.code, "purpose_unknown");
    },
});
