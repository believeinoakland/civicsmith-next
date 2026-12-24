// How bytes are kept and become documents, through the package's own functions, which every route in calls.
import assert from "node:assert/strict";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sha256 } from "@civicsmith/kernel-grammar";
import { type Observation, receiptsOf } from "@civicsmith/kernel-provenance";
import type { Actor } from "@civicsmith/kernel-store";
import { fileKey } from "@civicsmith/kernel-store";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import {
  actor,
  at,
  bytesOf,
  DAY,
  DUES,
  HOUR,
  MINUTE,
  SCHEDULER,
  TIPS,
  value,
  type Who,
  type World,
} from "@civicsmith/world";
import {
  filesArrived,
  gradeOf,
  type InformationId,
  type PaidReader,
  rawFiles,
  registerPaidReader,
} from "../../contract.ts";
import {
  type FetchedHow,
  type Filed,
  type Filing,
  file,
  fileCitation,
  secondSighting,
  told,
} from "../../src/filing.ts";
import { keepGradesFrom } from "../../src/grade.ts";
import { giveUp, keepStream, kindOf, putWhole } from "../../src/keep.ts";
import { arrivalRows, docRow, limitsOf, purposeRows } from "../../src/sight.ts";
import { capturingOf, stateOf, world } from "./world.ts";

const MiB = 1_048_576;
const ann = actor("ann");
const PAGE = "https://records.example.gov/minutes/12";

type Fetched = { readonly signedIn?: boolean; readonly unprotected?: boolean; readonly archivedAt?: Instant };
/** What a fetch of the system's states, as a member asked for it there and then. */
function fetchOf(w: World, address: string, by: Actor, { signedIn = false, archivedAt }: Fetched = {}) {
  const made = {
    retrievedFrom: address,
    onBehalfOf: by,
    directedBy: { directed: "none" },
    signedInAs: signedIn ? "member" : null,
  } as const;
  const locator = { locator: "address", address } as const;
  const observed: Observation =
    archivedAt === undefined
      ? { route: "direct", locator, fetch: made, servedBy: "records.example.gov", hostAlone: true, otherOrigins: [] }
      : { route: "archive", locator, fetch: made, archive: "Internet Archive", archivedAt };
  const through = { route: archivedAt === undefined ? "publisher" : "archive" } as FetchedHow["transport"]["through"];
  const seen = { sent: [], presented: false, redirects: [], servedFrom: address, status: 200, headers: [] };
  const transport = { ...seen, through, at: at(w.clock.now()) };
  return { observed, transport };
}
const fetched = (w: World, by: Actor, how: Fetched = {}, address = PAGE): Partial<Filing> => {
  const { observed, transport } = fetchOf(w, address, by, how);
  const place = how.signedIn === true ? ({ site: "records.example.gov", whose: "member" } as never) : null;
  const validators = { etag: null, lastModified: null } as never;
  const unprotected = how.unprotected ?? false;
  return { observed, letter: null, fetched: { transport, validators, unprotected }, place, askedFor: [] };
};
const upload = (from: string): Observation => ({
  route: "upload",
  locator: { locator: "in_hand", custody: from },
  source: { source: "stated", giver: from },
});

/** Keeps and files a file as a route does: given by a clerk, at letter B, unless stated otherwise, so many milliseconds
 *  on. */
async function bring(w: World, who: Who, given: string | Uint8Array, over: Partial<Filing> = {}, passes = 1) {
  const state = stateOf(w);
  const ctx = await w.as(who);
  const bytes = typeof given === "string" ? bytesOf(given) : given;
  const kept = value(await keepStream(state, "a-test", new Response(bytes).body as never, 500 * MiB));
  const kind = value(await kindOf(state, kept, null, null));
  const by = over.by !== undefined ? over.by : ctx.caller;
  const filing: Filing = {
    kept,
    kind,
    name: "minutes.txt",
    mediaType: null,
    by,
    receivedBy: by,
    limitedTo: null,
    observed: upload("a clerk at the counter"),
    evidence: null,
    letter: { letter: "B", by: ctx.caller },
    fetched: null,
    weighing: null,
    askedFor: [],
    asked: null,
    ownAct: true,
    archiveSave: "declined",
    place: null,
    ...over,
  };
  w.clock.advance(passes);
  const done = state.transact(ctx, (tx) => file(state, tx, ctx, filing));
  if (!done.ok) giveUp(state, kept);
  return done;
}
const filed = async (...given: Parameters<typeof bring>): Promise<Filed> => value(await bring(...given));
const gradeFor = async (w: World, who: Who, document: Id<string>) =>
  value(gradeOf(capturingOf(w), await w.as(who), document));
const given = (w: World) => filesArrived(capturingOf(w), null, 100).files;

/** The captured files as the bucket holds them. */
const bucketOf = (w: World, env: CasesEnv) => {
  const key = (digest: Sha256Hex) => fileKey(w.filesName, "captured", digest);
  return {
    has: async (digest: Sha256Hex) => (await env.FILES.head(key(digest))) !== null,
    spoil: (digest: Sha256Hex, bytes: Uint8Array) => env.FILES.put(key(digest), bytes),
  };
};
/** The world over a bucket that a case may have fail, or meddle with, at a call it names. */
function overBucket(state: DurableObjectState, env: CasesEnv) {
  const on: { call: (name: string, key: string) => Promise<void> } = { call: async () => {} };
  const meddled = (target: object): object =>
    new Proxy(target, {
      get(held, name) {
        const usual = Reflect.get(held, name) as unknown;
        if (typeof usual !== "function") return usual;
        return async (...args: readonly unknown[]) => {
          await on.call(String(name), String(args[0]));
          const answer = (await Reflect.apply(usual, held, args)) as unknown;
          const isUpload = /MultipartUpload$/.test(String(name)) && typeof answer === "object" && answer !== null;
          return isUpload && "uploadPart" in answer ? meddled(answer) : answer;
        };
      },
    });
  const FILES = new Proxy(meddled(env.FILES) as R2Bucket, {
    // Taking an upload up again answers at once.
    get: (held, name) =>
      name === "resumeMultipartUpload"
        ? (key: string, id: string) => meddled(env.FILES.resumeMultipartUpload(key, id))
        : Reflect.get(held, name),
  });
  return { w: world(state, { ...env, FILES }), on };
}
/** Bytes of a size, no two pieces alike. */
const large = (size: number, seed: number): Uint8Array => {
  const words = new Uint32Array(Math.ceil(size / 4));
  for (let i = 0; i < words.length; i += 1) words[i] = Math.imul(i + seed, 2_654_435_761);
  return new Uint8Array(words.buffer, 0, size);
};

export const Cases = casesObject({
  "a large file is read whole from its pieces, made one across a cut-off, and told of once it is its digest's": async (
    storage,
    env,
  ) => {
    const { w, on } = overBucket(storage, env);
    const bucket = bucketOf(w, env);
    const bytes = large(18 * MiB, 1);
    const { document, capture } = await filed(w, "ann", bytes);
    const raw = rawFiles(capturingOf(w));
    // It is held and can be read, over the seam of two pieces too, before it is one; and nobody is told of it.
    assert.equal(value(await raw.size(capture)), bytes.length);
    assert.deepEqual(value(await raw.read(capture, 8 * MiB - 3, 6)), bytes.slice(8 * MiB - 3, 8 * MiB + 3));
    assert.deepEqual(value(await raw.read(capture, 18 * MiB - 2, 100)), bytes.slice(-2));
    assert.deepEqual(given(w), []);

    // The store fails at the second part; and later what it made is cut short before it is read back.
    let parts = 0;
    let spoiled = false;
    on.call = async (name, key) => {
      if (name === "uploadPart") {
        parts += 1;
        if (parts === 2) throw new Error("the bucket is away");
      }
      if (name === "get" && key.includes(capture) && !spoiled) {
        spoiled = true;
        await bucket.spoil(capture, bytes.slice(0, 100));
      }
    };
    await w.settle();
    assert.deepEqual(given(w), []);
    await w.pass(HOUR);
    // Three parts and the one that failed, then three again for the whole that was spoiled.
    assert.equal(parts, 7);
    const [told, ...more] = given(w);
    assert.deepEqual(more, []);
    assert.partialDeepStrictEqual(told, { document, capture, sound: true, is: "document", bytes: bytes.length });
    assert.equal(sha256(value(await raw.read(capture, 0, bytes.length))), capture);
    assert.equal(await bucket.has(sha256(bytes.slice(0, 8 * MiB))), false, "its pieces are gone");
  },

  "a file whose pieces no longer make it is told of as not sound, and as sound once its bytes come again": async (
    storage,
    env,
  ) => {
    const w = world(storage, env);
    const bytes = large(9 * MiB, 2);
    const { document, capture } = await filed(w, "ann", bytes);
    await bucketOf(w, env).spoil(sha256(bytes.slice(0, 8 * MiB)), large(8 * MiB, 3));
    await w.settle();
    assert.deepEqual(
      given(w).map((one) => [one.document, one.sound]),
      [[document, false]],
    );
    const again = await filed(w, "bo", bytes);
    assert.equal(again.document, document);
    await w.settle();
    const last = given(w);
    assert.deepEqual(
      last.map((one) => [one.document, one.sound]),
      [[document, true]],
    );
    assert.equal(sha256(value(await rawFiles(capturingOf(w)).read(capture, 0, bytes.length))), capture);
  },

  "what no row names is cleared, and nothing is filed on bytes that are being cleared": async (storage, env) => {
    const { w, on } = overBucket(storage, env);
    const bucket = bucketOf(w, env);
    const state = stateOf(w);
    await w.ready();
    // Kept and never filed: it stands for a day, for whoever is about to file it.
    const unfiled = value(await putWhole(state, bytesOf("never filed")));
    await w.settle();
    assert.equal(await bucket.has(unfiled.digest), true);
    await w.pass(DAY + MINUTE);
    assert.equal(await bucket.has(unfiled.digest), false);

    // Given up, it goes at once; and while the store fails to take it away, the same bytes are not taken in.
    const text = "given up, and brought again";
    giveUp(state, value(await putWhole(state, bytesOf(text))));
    on.call = async (name) => {
      if (name === "delete") throw new Error("the bucket is away");
    };
    await w.settle();
    assert.equal((await putWhole(state, bytesOf(text))).ok, false);
    on.call = async () => {};
    await w.pass(2 * MINUTE);
    const { document, capture } = await filed(w, "ann", text);
    await w.pass(2 * DAY);
    assert.equal(await bucket.has(capture), true);

    // A purge tells nobody, and what it left behind goes by the next day.
    await w.purge(document);
    await w.pass(DAY + MINUTE);
    assert.equal(await bucket.has(capture), false);
  },

  "one circle of readers and one bringer have one document, and nobody is told of another's": async (storage, env) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const limited = (projects: readonly Id<string>[]) => ({ limitedTo: projects });
    const first = await filed(w, "ann", "a letter", limited([TIPS]));
    const same = await filed(w, "ann", "a letter", limited([TIPS]));
    assert.deepEqual([same.document, same.confirmed, same.receipt], [first.document, "same_bytes", false]);
    // What is stated of a bringing stands on its receipt alone, so another statement is kept beside the first.
    await filed(w, "ann", "a letter", { ...limited([TIPS]), observed: upload("another clerk") });
    assert.deepEqual(
      receiptsOf(state.given.provenance, await w.as("ann"), first.capture).map(
        ({ source }) => source?.source === "stated" && source.giver,
      ),
      ["a clerk at the counter", "another clerk"],
    );
    const others = [
      await filed(w, "bo", "a letter", limited([TIPS])),
      await filed(w, "ann", "a letter", limited([TIPS, DUES])),
      await filed(w, "cy", "a letter"),
    ];
    assert.deepEqual(
      others.map((one) => one.confirmed),
      [null, null, null],
    );
    assert.equal(new Set([first, ...others].map((one) => one.document)).size, 4);
    const open = others[2]?.document;
    // Limiting what the team holds openly protects nothing, and records nothing.
    const refused = await bring(w, "bo", "a letter", limited([TIPS]));
    assert.partialDeepStrictEqual(refused, { ok: false, code: "held_openly", items: [open] });
    assert.equal(arrivalRows(state, String(open)).length, 1);
    assert.partialDeepStrictEqual(await bring(w, "cy", "another", limited([TIPS])), { code: "restriction_unseen" });
    const published = { ...limited([TIPS]), ...fetched(w, ann) };
    assert.partialDeepStrictEqual(await bring(w, "ann", "a page", published), { code: "public_not_limited" });

    // Another member's arrival, or another letter, is a receipt; the open document has them all, and no limited one's.
    const second = await filed(w, "dee", "a letter", {
      letter: { letter: "C", by: actor("dee") },
      note: "from a friend",
    });
    assert.deepEqual([second.document, second.receipt], [open, true]);
    const ctx = await w.as("dee");
    const receipts = receiptsOf(state.given.provenance, ctx, second.capture);
    assert.deepEqual(new Set(receipts.map((one) => one.document)), new Set([open]));
    assert.equal(arrivalRows(state, second.document).at(-1)?.note, "from a friend");
    // Each has its own place in the feed, and a second sighting none.
    await w.settle();
    assert.equal(given(w).length, 4);
  },

  "a grade is the strongest of what the call sees, each lowered or held down by how it came": async (storage, env) => {
    const w = world(storage, env);
    const marks = new Map<string, boolean | null>();
    const by = { by: ann };
    const page = await filed(w, "ann", "a page", { ...by, ...fetched(w, ann, { signedIn: true }) });
    // With nobody to keep marks, what came signed in is lowered.
    const lowered = { letter: "C", rests: "fetched", lowered: true, unprotected: false };
    assert.partialDeepStrictEqual(await gradeFor(w, "bo", page.document), lowered);
    const paid: PaidReader = (_document, arrival) => marks.get(arrival.at) ?? null;
    value(registerPaidReader(capturingOf(w), paid));
    assert.partialDeepStrictEqual(await gradeFor(w, "bo", page.document), lowered);
    marks.set(page.at, false);
    assert.partialDeepStrictEqual(await gradeFor(w, "bo", page.document), { letter: "B", lowered: false });
    marks.set(page.at, true);
    // An unprotected copy is no better, and a public one is never lowered by a paid one.
    const open = await filed(w, "ann", "a page", { ...by, ...fetched(w, ann, { unprotected: true }) });
    assert.deepEqual([open.document, open.receipt], [page.document, true]);
    assert.partialDeepStrictEqual(await gradeFor(w, "bo", page.document), {
      letter: "C",
      unprotected: true,
      lowered: false,
    });
    const publicly = await filed(w, "ann", "a page", { ...by, ...fetched(w, ann) });
    assert.equal(publicly.receipt, true);
    assert.partialDeepStrictEqual(await gradeFor(w, "bo", page.document), {
      letter: "B",
      rests: "fetched",
      by: null,
      lowered: false,
      unprotected: false,
      owed: ["timestamp"],
    });
    assert.equal((await filed(w, "ann", "a page", { ...by, ...fetched(w, ann) })).receipt, false);

    // What came by a member's own browser may be marked too, though nobody was signed in there.
    const own = await filed(w, "ann", "a result a member saved", {
      ...by,
      observed: {
        route: "own_browser",
        locator: { locator: "address", address: `${PAGE}/own` },
        source: {
          source: "own_browser",
          began: at(0),
          means: "saved_file",
          signedInAs: null,
          unprotected: false,
          copy: null,
        },
      },
    });
    marks.set(own.at, false);
    assert.partialDeepStrictEqual(await gradeFor(w, "bo", own.document), { letter: "B", lowered: false });
    marks.set(own.at, true);
    assert.partialDeepStrictEqual(await gradeFor(w, "bo", own.document), { letter: "C", lowered: true });

    // A file cut from an archive has the archive's letter, as it is now, and as it last was once the archive is gone.
    const c = { letter: { letter: "C", by: ann } } as const;
    const archive = await filed(w, "ann", "an archive", {
      ...c,
      askedFor: [{ question: null, project: TIPS, asker: ann, at: at(0) }],
    });
    const cut: Partial<Filing> = {
      observed: {
        route: "unpacked",
        container: archive.capture,
        containerDocument: archive.document,
        innerPath: "a/b.txt",
      },
      by: ann,
      letter: null,
      askedFor: "as_its_source",
    };
    const inner = await filed(w, SCHEDULER, "a file in it", cut);
    assert.partialDeepStrictEqual(await gradeFor(w, "bo", inner.document), {
      letter: "C",
      rests: "container",
      by: ann,
    });
    assert.deepEqual(
      purposeRows(stateOf(w), inner.document).map((one) => one.project),
      [TIPS],
    );
    // Its marks can't be told yet, and so hold it down too.
    const better = await filed(w, "bo", "an archive");
    assert.equal((await gradeFor(w, "bo", inner.document)).letter, "C");
    marks.set(better.at, false);
    assert.partialDeepStrictEqual(await gradeFor(w, "bo", inner.document), {
      letter: "B",
      rests: "container",
      by: "bo",
    });
    const state = stateOf(w);
    const ctx = await w.as("ann");
    state.transact(ctx, (tx) => {
      keepGradesFrom(tx, state, ctx, archive.document);
      return { ok: true, value: null };
    });
    await w.purge(archive.document);
    assert.partialDeepStrictEqual(await gradeFor(w, "bo", inner.document), {
      letter: "B",
      rests: "container",
      by: "bo",
    });
  },

  "arrivals of one document in one instant are each filed, at an instant of its own": async (storage, env) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const bo = actor("bo");
    const markup = "<!doctype html><title>Minutes</title><p>Item 1</p>";
    const page = await filed(w, "ann", markup, { ...fetched(w, ann, { unprotected: true }), partsAnew: true });
    const given = await filed(w, "cy", markup, {}, 0);
    const again = await filed(w, "cy", markup, {}, 0);
    const publicly = await filed(w, "bo", markup, { ...fetched(w, bo), partsAnew: true }, 0);
    const next = await filed(w, "dee", markup, {}, 1);
    const all = [page, given, again, publicly, next];
    assert.deepEqual([...new Set(all.map((one) => one.document))], [page.document]);
    assert.deepEqual(
      all.map((one) => one.receipt),
      [true, true, false, true, true],
    );
    const from = Date.parse(page.at);
    assert.deepEqual(
      all.map((one) => Date.parse(one.at) - from),
      [0, 1, 2, 3, 4],
    );
    const ctx = await w.as("cy");
    assert.deepEqual(
      receiptsOf(state.given.provenance, ctx, page.capture).map((one) => Date.parse(one.at) - from),
      [0, 1, 2, 3],
    );
    assert.partialDeepStrictEqual(await gradeFor(w, "cy", page.document), { letter: "B", unprotected: false });

    // A part served with one of them has that one's letter.
    const address = "https://records.example.gov/style.css";
    const came = arrivalRows(state, page.document).find((one) => one.at === publicly.at)?.receipt_at;
    assert(came != null);
    const part = await filed(w, "cy", "p { margin: 0 }", {
      letter: null,
      fetched: { unprotected: false },
      by: bo,
      observed: {
        route: "with_page",
        page: page.capture,
        pageDocument: page.document,
        pageArrival: { by: bo, at: came },
        locator: { locator: "address", address },
        retrievedFrom: address,
        servedBy: "records.example.gov",
        servedAt: page.at,
        archivedAt: null,
      },
    });
    assert.equal(arrivalRows(state, part.document)[0]?.through_arrival, publicly.arrival);
    assert.partialDeepStrictEqual(await gradeFor(w, "cy", part.document), { letter: "B", unprotected: false });
  },

  "every route is filed with the receipt its observation makes": async (storage, env) => {
    const w = world(storage, env);
    const state = stateOf(w);
    const now = () => at(w.clock.now());
    const page = await filed(w, "ann", "<!doctype html><title>Minutes</title><p>Item 1</p>", {
      ...fetched(w, ann),
      partsAnew: true,
    });
    assert.equal(docRow(state, page.document)?.page, true);
    const archivedAt = at(w.clock.now() - DAY);
    const team = { publisher: "Another team", publisherShown: true, edition: sha256("an edition") } as const;
    const made = fetchOf(w, PAGE, ann).observed as Extract<Observation, { readonly route: "direct" }>;
    const custody = { locator: "in_hand", custody: "handed in at the team's doorbell" } as const;
    const plain = { fetched: null, letter: null } as const;
    const routes: Record<string, Partial<Filing>> = {
      archive: fetched(w, ann, { archivedAt }),
      in_person: {
        observed: {
          route: "in_person",
          locator: custody,
          madeAt: archivedAt,
          deviceOrSetting: "a camera",
          attestation: "I made it",
        },
      },
      pulled: {
        observed: { route: "doorbell", locator: custody, source: { source: "unnamed_sender", receipt: "KNOCK-7" } },
      },
      imported: {
        observed: { route: "imported", locator: made.locator, fetch: null, ...team },
        letter: { letter: "C", by: null },
      },
      own_browser: {
        observed: {
          route: "own_browser",
          locator: { locator: "address", address: PAGE.replace("https:", "http:") },
          source: {
            source: "own_browser",
            began: archivedAt,
            means: "saved_file",
            signedInAs: null,
            unprotected: true,
            copy: null,
          },
        },
      },
      register_part: {
        ...plain,
        observed: {
          route: "register_part",
          locator: made.locator,
          fetch: null,
          servedBy: null,
          fromDocument: page.document,
          file: page.capture,
          fileOf: "file",
          inside: null,
          fileAt: archivedAt,
          dropped: ["owner"],
        },
      },
      with_page: {
        ...plain,
        fetched: { unprotected: true },
        observed: {
          route: "with_page",
          page: page.capture,
          pageDocument: page.document,
          pageArrival: { by: ann, at: page.at },
          locator: { locator: "address", address: "https://records.example.gov/style.css" },
          retrievedFrom: "https://records.example.gov/style.css",
          servedBy: "records.example.gov",
          servedAt: now(),
          archivedAt: null,
        },
      },
      redacted: {
        ...plain,
        observed: {
          route: "redacted",
          original: page.capture,
          originalDocument: page.document,
          made: "here",
          madeBy: ann,
          madeAt: now(),
          removed: [{ class: "personal_data", reason: "a home address" }],
        },
      },
    };
    const expected: Record<string, object> = {
      archive: { letter: "C", rests: "archived" },
      in_person: { letter: "B", rests: "in_person", by: "ann" },
      pulled: { letter: "B", rests: "member", by: "ann" },
      imported: { letter: "C", rests: "imported", by: null },
      own_browser: { letter: "C", rests: "member", by: "ann", unprotected: true },
      register_part: { letter: "B", rests: "register_part", by: null },
      with_page: { letter: "C", rests: "page", unprotected: true },
      redacted: { letter: "B", rests: "original" },
    };
    const documents = new Map<string, Id<string>>();
    for (const [route, over] of Object.entries(routes)) {
      const brought = await bring(w, "ann", `by ${route}`, over);
      assert.ok(brought.ok, `${route}: ${JSON.stringify(brought)}`);
      const one = brought.value;
      documents.set(route, one.document);
      assert.partialDeepStrictEqual(await gradeFor(w, "bo", one.document), expected[route] ?? {}, route);
    }

    // A file the system cuts from a limited archive is limited as that is, and its bringer's.
    const secret = await filed(w, "bo", "a limited archive", { limitedTo: [TIPS] });
    const cutFrom = { container: secret.capture, containerDocument: secret.document, innerPath: "a.txt" };
    const inner = await filed(w, SCHEDULER, "a file in that", {
      ...plain,
      observed: { route: "unpacked", ...cutFrom },
      by: actor("bo"),
    });
    assert.deepEqual(limitsOf(state, inner.document), [TIPS]);
    assert.partialDeepStrictEqual(gradeOf(capturingOf(w), await w.as("cy"), inner.document), {
      code: "document_unknown",
    });

    // A newer page of the address is told with the last one before it; the source saying it is unchanged is noted without a receipt.
    const newer = await filed(w, "ann", "the page as it is now", fetched(w, ann));
    const ctx = await w.as("ann");
    assert.partialDeepStrictEqual(told(state, ctx, newer), {
      outcome: "captured",
      earlier: documents.get("own_browser"),
    });
    const { transport, validators } = fetched(w, ann).fetched as FetchedHow;
    const arriving = { by: ann, asked: null, ownAct: true, askedFor: [] } as const;
    const unchanged = value(
      state.transact(ctx, (tx) =>
        secondSighting(state, tx, ctx, {
          ...arriving,
          document: newer.document,
          address: PAGE,
          signedIn: false,
          fetched: { transport, validators, unprotected: false },
          place: null,
        }),
      ),
    );
    // The member's choice for this capture holds, though the bytes came before without one.
    // canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
    const owed = async (document: Id<string>) => (await gradeFor(w, "bo", document)).owed.includes("archive_save");
    const address = "https://records.example.gov/minutes/13";
    const quiet = await filed(w, "ann", "a page that stays as it is", fetched(w, ann, {}, address));
    assert.equal(await owed(quiet.document), false);
    await filed(w, "ann", "a page that stays as it is", { ...fetched(w, ann, {}, address), archiveSave: "ask" });
    assert.equal(await owed(quiet.document), true);
    // Whoever sees the same bytes held for a project too is told no less of the open copy.
    await filed(w, "ann", "a page left with ann too", { by: ann, limitedTo: [TIPS] });
    const { document: both } = await filed(w, "ann", "a page left with ann too", { by: ann, ...fetched(w, ann) });
    for (const who of ["ann", "cy"] as const) assert((await gradeFor(w, who, both)).owed.includes("timestamp"), who);
    assert.notEqual(unchanged.at, newer.at);
    assert.partialDeepStrictEqual(told(state, ctx, unchanged), {
      outcome: "already_held",
      confirmed: "said_unchanged",
    });

    // A source with no bytes has no receipt, and is a citation.
    const why = "The clerk lets nobody copy it.";
    const weighing = { weighing: { classification: "fact", criticality: "supporting" }, by: ann } as const;
    const cited = state.transact(ctx, (tx) => ({
      ok: true as const,
      value: fileCitation(state, tx, ctx, { ...arriving, source: { words: "Ledger 4" }, why, weighing }),
    }));
    const document: InformationId = value(cited);
    assert.partialDeepStrictEqual(await gradeFor(w, "bo", document), { letter: "C", rests: "cited_only", owed: [] });
  },
});
