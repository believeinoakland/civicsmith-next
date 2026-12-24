// What is told of a document: to a call, by what it sees, and to the packages that index documents, with no sight.
import assert from "node:assert/strict";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, bytesOf, DAY, DUES, id, MINE, TIPS, value, type Who, type World } from "@civicsmith/world";
import {
  arrivalsOf,
  broughtByMember,
  documentFacts,
  documentsAt,
  factsChanged,
  heldAt,
  heldCaptures,
  heldDocument,
  heldDocuments,
  type InformationId,
  newerDocuments,
  observationsOf,
  setAsideDocuments,
  stillWaiting,
  transportOf,
} from "../../contract.ts";
import { holdersOfBytes } from "../../src/held.ts";
import { insert, update } from "../../src/rows.ts";
import { ARRIVAL, ENTRY } from "../../src/tables.ts";
import { filed, served, stated } from "./filed.ts";
import { question } from "./questions.ts";
import { bring, capturingOf, heldForOf, stateOf, world } from "./world.ts";

const ann = actor("ann");
const PAGE = "https://records.example.gov/minutes/12";
const all = { after: null, limit: 100 } as const;
const NEVER_HELD = "INFO-zzzzzzzzzzzzzzzz";

const at_ = async (w: World, who: Who, of: string) =>
  (await w.done(who, heldAt, { at: of.startsWith("http") ? { address: of } : { capture: of }, ...all })).items;
const ids = (all: readonly { readonly document: InformationId }[]) => all.map((one) => one.document);

export const Cases = casesObject({
  "a document is told whole to who sees it, and to nobody else that it is there": async (storage, env) => {
    const w = world(storage, env);
    const project = { question: null, project: TIPS };
    const { document, bytes } = await bring(w, "a letter", { limitedTo: [TIPS, DUES], purpose: project });
    const capturing = capturingOf(w);
    const told = await w.done("bo", heldDocument, { document });
    assert.partialDeepStrictEqual(told, {
      document,
      capture: sha256(bytes),
      bytes: bytes.length,
      name: "minutes.txt",
      address: null,
      addressCut: false,
      state: "collected",
      setAside: null,
      weighing: { classification: "fact", criticality: "supporting", by: "ann" },
      grade: { letter: "B", rests: "member", by: "ann" },
      source: null,
      heldFrom: null,
      cutFrom: null,
      redacted: null,
      repeats: null,
      repeatedBy: 0,
    });
    // Each reader is shown the projects they see, and one who sees none is answered as for what was never held.
    assert.deepEqual(told.limitedTo, [TIPS]);
    assert.deepEqual((await w.done("ann", heldDocument, { document })).limitedTo?.length, 2);
    for (const asked of [document, NEVER_HELD, "nonsense"]) {
      assert.equal(await w.refused("dee", heldDocument, { document: asked }), "document_unknown");
      assert.equal(await w.refused("dee", observationsOf, { document: asked, ...all }), "document_unknown");
      assert.partialDeepStrictEqual(transportOf(capturing, await w.as("dee"), id(asked)), { code: "document_unknown" });
    }
    const open = await filed(w, "cy", "an open letter");
    const both = heldDocuments(capturing, await w.as("dee"), [document, open]);
    assert.deepEqual(
      both.map((one) => one?.document),
      [undefined, open],
    );

    // Out of use, it says why; and with no sight, its facts name every project.
    heldForOf(w).set(sha256(bytes), "threat_found");
    assert.equal((await w.done("bo", heldDocument, { document })).heldFrom, "threat_found");
    const [facts, none] = documentFacts(capturing, [document, id(NEVER_HELD)]);
    assert.deepEqual([...(facts?.limitedTo ?? [])].sort(), [TIPS, DUES].sort());
    assert.partialDeepStrictEqual(facts, { name: "minutes.txt", state: "collected", setAside: false });
    assert.equal(none, null);
    assert.throws(() => documentFacts(capturing, Array(201).fill(document)), RangeError);
  },

  "each further arrival is told as an observation, by no member's name, and to the packages above whole": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const capturing = capturingOf(w);
    const document = await filed(w, "ann", "the minutes", served(w, PAGE, "ann"));
    await filed(w, "bo", "the minutes", { note: "from a friend" });
    await filed(w, "cy", "the minutes", served(w, PAGE, "cy"));
    const first = await w.done("dee", observationsOf, { document, after: null, limit: 1 });
    const rest = await w.done("dee", observationsOf, { document, after: first.next, limit: 5 });
    assert.deepEqual(
      [...first.items, ...rest.items].map(({ route, note, confirmed }) => [route, note, confirmed]),
      [
        ["publisher", null, "same_bytes"],
        ["upload", "from a friend", "same_bytes"],
      ],
    );
    assert.equal(rest.next, null);
    // The document tells the first note that came with it, though it was held before that.
    // canon:jgsbj4 — The knocker's note travels with the capture as their words; their contact detail never leaves the inbox
    assert.equal((await w.done("dee", heldDocument, { document })).note, "from a friend");
    assert.equal(await w.refused("dee", observationsOf, { document, after: "0", limit: 5 }), "position_malformed");
    assert.deepEqual(
      arrivalsOf(capturing, document).map(({ by, came, from, signedIn }) => [by, came, from, signedIn]),
      [
        ["ann", "fetched", null, false],
        ["bo", "given", null, null],
        ["cy", "fetched", null, false],
      ],
    );
    assert.deepEqual(arrivalsOf(capturing, id(NEVER_HELD)), []);
    const fetches = value(transportOf(capturing, await w.as("dee"), document));
    assert.deepEqual(
      fetches.map((one) => one.servedFrom),
      [PAGE, PAGE],
    );
    // A second sighting is told of in the feed; and once more only when something changes again.
    const { changed, next } = factsChanged(capturing, null, 10);
    assert.deepEqual(ids(changed), [document]);
    assert.deepEqual(factsChanged(capturing, next, 10), { changed: [], next });
    assert.partialDeepStrictEqual(holdersOfBytes(stateOf(w), sha256(bytesOf("the minutes"))), [
      { document, as: "capture" },
    ]);
  },

  "the versions of an address stand by when each was last served, and a cut one is at none": async (storage, env) => {
    const w = world(storage, env);
    const capturing = capturingOf(w);
    const newer = newerDocuments(capturing);
    const day = async () => w.clock.advance(DAY);
    const first = await filed(w, "ann", "version one", served(w, PAGE, "ann"));
    await day();
    const second = await filed(w, "ann", "version two", served(w, `${PAGE}#top`, "ann"));
    await day();
    // What a member says was published there is a version by when it came in, and is newer than nothing.
    const said = await filed(w, "bo", "a printed version", stated(PAGE.replace("https", "http")));
    await day();
    const old = at(w.clock.now() - 30 * DAY);
    const archived = await filed(w, "cy", "version zero", served(w, PAGE, "cy", old));
    assert.deepEqual(ids(await at_(w, "dee", PAGE)), [said, second, first, archived]);
    assert.deepEqual(documentsAt(capturing, PAGE), [said, second, first, archived]);
    assert.deepEqual(
      (await at_(w, "dee", PAGE)).map((one) => one.by),
      ["stated", "publisher", "publisher", "archive"],
    );
    const zero = (await at_(w, "dee", PAGE)).at(-1);
    assert.deepEqual([zero?.at, zero?.last], [old, old]);
    assert.deepEqual([newer(archived), newer(first), newer(second), newer(said)], [[second, first], [second], [], []]);

    // The source goes back to its first text, which is now newer than what came between, and than nothing of itself.
    const printed = (await at_(w, "dee", PAGE)).find((one) => one.document === said);
    await filed(w, "ann", "version one", served(w, PAGE, "ann"));
    assert.deepEqual([newer(first), newer(second)], [[], [first]]);
    assert.deepEqual(newer(said), [first]);
    assert.deepEqual(ids(await at_(w, "dee", PAGE)), [first, said, second, archived]);
    // A stated copy's instants are when it came in, however often it comes again.
    await filed(w, "dee", "a printed version", stated(PAGE));
    assert.deepEqual(
      (await at_(w, "dee", PAGE)).find((one) => one.document === said),
      printed,
    );

    // One the call may not see is passed over, and the page is full all the same.
    const capture = sha256(bytesOf("in confidence"));
    await filed(w, "ann", "in confidence", { limitedTo: [TIPS] });
    const others = await filed(w, "cy", "in confidence");
    assert.deepEqual(ids(await at_(w, "dee", capture)), [others]);
    assert.equal((await at_(w, "dee", capture))[0]?.by, "no_address");
    assert.equal((await at_(w, "bo", capture)).length, 2);
    const page = await w.done("dee", heldAt, { at: { capture }, after: null, limit: 1 });
    assert.deepEqual([ids(page.items), page.next], [[others], null]);
    assert.deepEqual(await at_(w, "dee", "https://records.example.gov/nothing"), []);
    assert.equal(await w.refused("dee", heldAt, { at: { address: "nowhere" }, ...all }), "arguments_malformed");
    assert.deepEqual([newer(others), newer(id(NEVER_HELD))], [[], null]);

    // Cut back, an address no longer says which page it was.
    stateOf(w).transact(null, (tx) => {
      update(tx, ARRIVAL, { document: second }, { cut: true });
      return { ok: true, value: null };
    });
    assert.equal(newer(second), null);
    assert.deepEqual(documentsAt(capturing, PAGE), [first, said, archived]);
    assert.deepEqual(
      (await at_(w, "dee", PAGE)).filter((one) => one.cut).map((one) => one.document),
      [second],
    );
    assert.partialDeepStrictEqual(await w.done("dee", heldDocument, { document: second }), { addressCut: true });
  },

  "an act of a member's own is dated by when it was asked, and nothing else counts as one": async (storage, env) => {
    const w = world(storage, env);
    const capturing = capturingOf(w);
    await w.ready();
    const before = at(w.clock.now());
    w.clock.advance(DAY);
    const since = at(w.clock.now()).replace(".000Z", "Z") as Instant;
    await filed(w, "ann", "asked before", { ...served(w, PAGE, "ann"), asked: before });
    await filed(w, "ann", "swept", { ...served(w, PAGE, "ann"), asked: null, ownAct: false });
    assert.equal(broughtByMember(capturing, PAGE, since), false);
    await filed(w, "ann", "asked since", { ...served(w, PAGE, "ann"), asked: since });
    assert.equal(broughtByMember(capturing, PAGE, since), true);
    assert.equal(broughtByMember(capturing, `${PAGE}/other`, since), false);
  },

  "captures still held are listed by whose they are, each told only as the call may see it": async (storage, env) => {
    const w = world(storage, env);
    const asked = await question(w, "ann");
    const secret = await question(w, "ann", [MINE]);
    const askedFor = (question: Id<string> | null, project: Id<string> | null, asker = ann) => ({
      askedFor: [{ question, project, asker, at: at(w.clock.now()) }],
    });
    const list = async (who: Who, of: object | null, which = "held") =>
      (await w.done(who, heldCaptures, { of, which, ...all } as never)).items;
    const one = await filed(w, "ann", "one", { ...askedFor(asked, MINE), letter: { letter: "C", by: ann } });
    const two = await filed(w, "bo", "two", askedFor(null, MINE));
    const hidden = await filed(w, "ann", "three", { ...askedFor(asked, null), limitedTo: [TIPS] });
    const held = (rows: readonly { readonly held: { readonly document: InformationId } }[]) =>
      rows.map((row) => row.held.document);

    assert.deepEqual(held(await list("bo", null)), [one, two, hidden]);
    assert.deepEqual(held(await list("dee", null)), [one, two]);
    assert.deepEqual(held(await list("dee", { member: "ann" })), [one]);
    assert.deepEqual(held(await list("dee", { question: asked })), [one]);
    assert.deepEqual(held(await list("ann", { project: MINE })), [one, two]);
    assert.deepEqual(await list("dee", { member: "nobody-here" }), []);
    for (const of of [
      { project: MINE },
      { project: "PROJ-2026-dddddddddddddddd" },
      { question: secret },
      { question: one },
    ])
      assert.equal(await w.refused("dee", heldCaptures, { of, which: "held", ...all } as never), "purpose_unknown");
    // The half the call may not see is left out, and an entry of which it may see neither is left out whole.
    const [first, second] = await list("dee", null);
    assert.deepEqual(first?.askedFor, [{ question: asked, project: null, asker: "ann" }]);
    assert.deepEqual([second?.askedFor, second?.by, second?.onBehalfOf], [[], "bo", null]);
    assert.deepEqual(first?.notInABatch, ["contested_unread"]);

    // A file cut from an archive stands under it while the archive is listed too, and by itself once it isn't.
    const archive = await filed(w, "bo", "an archive");
    const state = stateOf(w);
    const cut = await filed(w, "bo", "a file in it", {
      observed: {
        route: "unpacked",
        container: sha256(bytesOf("an archive")),
        containerDocument: archive,
        innerPath: "a.txt",
      },
      letter: null,
    });
    state.transact(null, (tx) => {
      insert(tx, ENTRY, { document: archive, idx: 0, name: "a.txt", bytes: 1, state: "filed", filed_as: cut });
      return { ok: true, value: null };
    });
    assert.deepEqual(held(await list("dee", { member: "bo" })), [two, archive]);
    assert.equal(stillWaiting(capturingOf(w), [one, two, cut, id(NEVER_HELD)]), 3);
    await w.done("cy", setAsideDocuments, { documents: [archive, two], reason: "Both are drafts." });
    assert.deepEqual(held(await list("dee", { member: "bo" })), [cut]);
    assert.deepEqual(held(await list("dee", null, "set_aside")), [two, archive]);
    assert.equal(stillWaiting(capturingOf(w), [one, two, cut]), 2);
    assert.partialDeepStrictEqual(await w.done("dee", heldDocument, { document: cut }), { cutFrom: archive });
  },
});
