import assert from "node:assert/strict";
import { voidText } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import { resolutionsFor } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  documentsNaming,
  type InterpretedPart,
  interpretedParts,
  interpretPart,
  type NameStated,
  openPart,
  statedReadings,
  stateReading,
  voidKind,
  withdrawStated,
} from "../../contract.ts";
import { DAY, MINUTE, type Who, type World, world } from "./world.ts";

const TEXT = [
  "CITY COUNCIL",
  "Meeting Agenda",
  "Tuesday, March 3, 2026",
  "Subject: Street paving",
  "Recommendation: Receive",
  "25-0457",
  "Heard from the Harbor Trust",
].join("\n");
const WHOLE = { kind: "document", ref: "the document" };
const NOTHING = { question: null, project: null };
const WAITING = { stands: "waiting" };
const NAMES = { stands: "done", found: 1, resolved: 0 };
const DATES = { stands: "done", found: 1, resolved: null };
const trust: NameStated = {
  kind: "institution",
  key: null,
  label: "Harbor Trust",
  place: { kind: "doc-para", ref: "¶7", para: 6 },
  quote: "the Harbor Trust",
  facts: {},
};

const read = async (w: World, document: Id<string>, text = TEXT) => w.read(document, "text", text);
const kindsOf = (part: InterpretedPart | undefined) => {
  const { names, dates } = Object.fromEntries((part?.kinds ?? []).map(({ kind, state }) => [kind, state]));
  return [names, dates];
};
const stands = async (w: World, document: string) =>
  kindsOf((await w.done("ann", interpretedParts, { document, after: null, limit: 9 })).items[0]);
const asked = { part: WHOLE, for: NOTHING };
const found = async (w: World) =>
  (await w.done("ann", documentsNaming, { names: { label: "harbor" }, after: null, limit: 9 })).items;
const stating = (w: World, document: string, who: Who = "ann") =>
  w.done(who, stateReading, { document, names: [trust], justification: "The clerk said so.\nI wrote it down." });
const entitiesOf = async (w: World, document: string) =>
  (await w.done("ann", resolutionsFor, { document })).flatMap((one) => ("entity" in one ? [one.entity] : []));

export const Cases = casesObject({
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a part waits while its document is out of use or its text is cleared, also in the midst of a run, and goes on after":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const document = await w.bring(TEXT);
      await read(w, document);
      await w.done("ann", interpretPart, { document, ...asked });
      // Out of use before its turn came.
      await w.alter(document);
      await w.settle();
      await w.mend(document);
      assert.deepEqual(await stands(w, document), [WAITING, WAITING]);
      await read(w, document);
      // Its text is cleared as a run is at its dates, which is no try of it, and nothing that run found is kept.
      let isCleared = false;
      w.meanwhile.done = () => {
        if (isCleared) return;
        isCleared = true;
        w.inTransaction((tx) => {
          voidText(w.landing(), tx, document);
          voidKind(w.kinds, tx, document);
        });
      };
      await w.settle();
      assert.ok(isCleared);
      assert.deepEqual(await stands(w, document), [WAITING, WAITING]);
      w.clock.advance(MINUTE);
      await read(w, document);
      await w.settle();
      assert.deepEqual(await stands(w, document), [NAMES, DATES]);
    },
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a part whose text was cleared late in a long run is interpreted once it is read again, with nobody's act": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const document = await w.bring(TEXT);
    await read(w, document);
    await w.done("ann", openPart, { document, part: WHOLE });
    await w.settle();
    await w.done("ann", interpretPart, { document, ...asked });
    w.meanwhile.done = () => {
      w.meanwhile.done = () => undefined;
      w.clock.advance(MINUTE);
      w.inTransaction((tx) => {
        voidText(w.landing(), tx, document);
        voidKind(w.kinds, tx, document);
      });
    };
    await w.settle();
    assert.deepEqual(await stands(w, document), [WAITING, WAITING]);
    w.clock.advance(MINUTE);
    await read(w, document);
    await w.settle();
    assert.deepEqual(await stands(w, document), [NAMES, DATES]);
  },
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  "a run that ends in the midst is tried three times, and once more when the part is asked for again": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const document = await w.bring(TEXT);
    await read(w, document);
    let tries = 0;
    await w.done("ann", interpretPart, { document, ...asked });
    w.meanwhile.done = () => {
      tries += 1;
      throw new Error("the program ended");
    };
    await w.settle();
    assert.deepEqual([tries, await stands(w, document)], [1, [NAMES, WAITING]]);
    await w.pass(DAY);
    assert.deepEqual([tries, await stands(w, document)], [3, [NAMES, { stands: "not_done", why: "reader-ended" }]]);
    w.meanwhile.done = () => undefined;
    await w.done("ann", interpretPart, { document, ...asked });
    await w.settle();
    assert.deepEqual(await stands(w, document), [NAMES, DATES]);
  },
  // canon:62xrte — A reading a caller carries in is the caller's assertion, with the caller's standing
  "a stated reading stands until who stated it withdraws it, and is told marked from then on": async (state, env) => {
    const w = await world(state, env, { text: true });
    const document = await w.bring(TEXT);
    const early = await w.ask("ann", stateReading, { document, names: [trust], justification: "The clerk." });
    assert.deepEqual(early, { ok: false, code: "text_waiting" });
    await read(w, document);
    const first = await stating(w, document);
    assert.equal(first.justification, "The clerk said so.\nI wrote it down.");
    const second = await stating(w, document, "bo");
    const blank = await w.ask("ann", withdrawStated, { stated: first.stated, reason: " " });
    assert.equal(!blank.ok && blank.code, "words_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    const reason = "https://records.example/search?q=trust";
    const malformed = { ok: false, code: "words_malformed" };
    assert.deepEqual(await w.ask("ann", withdrawStated, { stated: first.stated, reason }), malformed);
    const says = { document, names: [trust], justification: reason };
    assert.deepEqual(await w.ask("ann", stateReading, says), malformed);
    const others = await w.ask("bo", withdrawStated, { stated: first.stated, reason: "Wrong." });
    assert.deepEqual(others, { ok: false, code: "stated_unknown" });
    const gone = await w.done("ann", withdrawStated, { stated: first.stated, reason: "She was wrong." });
    assert.deepEqual([gone.withdrawn?.reason, gone.holds], ["She was wrong.", first.holds]);
    const again = await w.done("ann", withdrawStated, { stated: first.stated, reason: "Another reason." });
    assert.deepEqual(again, gone, "it is withdrawn once, for good");
    assert.deepEqual(
      (await found(w)).map((one) => one.stated?.reading),
      [second.stated],
    );
    const list = await w.done("assistant", statedReadings, { document, after: null, limit: 1 });
    assert.deepEqual(list.items, [second]);
    const rest = await w.done("assistant", statedReadings, { document, after: list.next, limit: 1 });
    assert.deepEqual([rest.items, rest.next], [[gone], null]);
    await w.alter(document);
    const held = await w.done("bo", withdrawStated, { stated: second.stated, reason: "Not mine to say." });
    assert.equal(held.holds, null, "nothing is quoted of a document out of use");
    assert.equal(held.withdrawn?.reason, "Not mine to say.");
  },
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "names a member stated are resolved once their document is in use and read": async (state, env) => {
    const w = await world(state, env, { text: true });
    const entity = await w.entity("institution", "Harbor Trust");
    const document = await w.bring(TEXT);
    await read(w, document);
    await stating(w, document);
    await w.alter(document);
    await w.settle();
    await w.mend(document);
    // Its quote is of nobody knows which bytes, until the document is read anew.
    const list = async () => (await w.done("ann", statedReadings, { document, after: null, limit: 9 })).items.length;
    assert.deepEqual([await found(w), await list()], [[], 0]);
    await read(w, document, TEXT.split("\n").slice(0, 6).join("\n"));
    await w.settle();
    // Where it stood are no words now, so that nobody can be asked who it is, and it is owed still.
    assert.deepEqual([(await found(w))[0]?.resolved, (await found(w))[0]?.stated?.still], [false, null]);
    w.clock.advance(MINUTE);
    await read(w, document);
    await w.settle();
    assert.deepEqual([(await found(w))[0]?.resolved, await entitiesOf(w, document)], [true, [entity]]);
  },
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "a copy put back finds names again, resolves those stated once more, and holds no part interpreted before": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { text: true });
    const entity = await w.entity("institution", "Harbor Trust");
    const document = await w.bring(TEXT);
    await read(w, document);
    await stating(w, document);
    const withdrawn = await stating(w, document, "bo");
    await w.done("bo", withdrawStated, { stated: withdrawn.stated, reason: "Twice." });
    await w.done("ann", openPart, { document, part: WHOLE });
    await w.settle();
    const paving = { names: { label: "paving" }, after: null, limit: 9 } as const;
    const before = [await found(w), (await w.done("ann", documentsNaming, paving)).items];
    w.putBack();
    const [stated, ...more] = await found(w);
    assert.deepEqual([stated?.resolved, more], [false, []]);
    assert.deepEqual(await stands(w, document), [undefined, undefined]);
    await w.done("ann", stateReading, { document, names: [trust], justification: "Again." });
    await w.settle();
    const kept = (await found(w)).filter((one) => one.stated?.reading === stated?.stated?.reading);
    assert.deepEqual([kept, (await w.done("ann", documentsNaming, paving)).items], before);
    assert.deepEqual(await entitiesOf(w, document), [entity]);
  },
});
