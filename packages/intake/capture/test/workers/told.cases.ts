import assert from "node:assert/strict";
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { flagOn } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type ArrivalId,
  addressServings,
  arrivalNamed,
  arrivalsOf,
  arrivalsUntold,
  broughtByMember,
  type Captured,
  type CaptureFeedPosition,
  type CapturePage,
  type DocumentFiling,
  documentCourse,
  documentFacts,
  documentsAt,
  documentsBrought,
  documentsDue,
  documentsSeen,
  factsChanged,
  filesArrived,
  gradeOf,
  type InformationId,
  madeFrom,
  markChanged,
  markDue,
  markUnprotected,
  type ObservationNoted,
  observationsOf,
  outOfUseSince,
  recordSourceStatus,
  stateContentHash,
  tiesOf,
  transportOf,
  useJudged,
  WORDS_MAX,
  waitingFiles,
  waitingReady,
  weighDocument,
} from "../../contract.ts";
import {
  actor,
  archived,
  at,
  bytesOf,
  codeOf,
  DAY,
  DUES,
  fetched,
  filing,
  given,
  id,
  ownBrowser,
  part,
  place,
  redacted,
  SCHEDULER,
  started,
  TIPS,
  unpacked,
  value,
  type World,
} from "./world.ts";

const PAGE = "https://city.example.org/lease?b=2&a=1";
const limited = (over: Partial<DocumentFiling> = {}) => given({ limitedTo: [TIPS], ...over });
const done = { ok: true, value: true } as const;
/** A feed read to its end, by pages of one. */
const readAll = (
  read: (after: CaptureFeedPosition | null) => { next: CaptureFeedPosition | null; of: readonly string[] },
) => {
  const all: string[] = [];
  for (let after: CaptureFeedPosition | null = null; ; ) {
    const { next, of } = read(after);
    if (of.length === 0) return { all, after };
    assert.equal(of.length, 1);
    all.push(...of);
    after = next;
  }
};
const changedIn = (w: World) =>
  readAll((after) => {
    const { changed, next } = factsChanged(w.capturing, after, 1);
    return { next, of: changed.map(({ document }) => document) };
  });
const dueIn = (w: World) =>
  readAll((after) => {
    const { due, next } = documentsDue(w.hold, after, 1);
    return { next, of: due.map(({ document }) => document) };
  });

export const Cases = casesObject({
  // canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "what is held of a document is told whole without a sight, and under one only what the call may see": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const both = [TIPS, DUES];
    const box = await w.captured("ann", "an archive", given({ limitedTo: both, name: "box.zip" }));
    const cut = await w.captured(
      SCHEDULER,
      "one",
      unpacked(box, "one.txt", { name: "one.txt", mediaType: "text/plain" }),
    );
    const copy = await w.captured("ann", "a copy", redacted(w, "ann", box));
    const knock = filing(
      {
        route: "doorbell",
        locator: { locator: "in_hand", custody: "left at the door" },
        source: { source: "unnamed_sender", receipt: "KNOCK-7" },
      },
      { letter: "C", note: "Look at page 4." },
    );
    await w.again("bo", "a copy", { ...knock, name: "tip.pdf" });
    await w.again("bo", "a copy", fetched(w, "bo", PAGE));

    const facts = documentFacts(w.capturing, [cut.document, id("INFO-2026-none"), copy.document]);
    assert.deepEqual(facts[1], null);
    assert.deepEqual([facts[0]?.name, [...(facts[0]?.limitedTo ?? [])].sort()], ["one.txt", [...both].sort()]);
    const { entered, ...rest } = facts[2] ?? assert.fail("the copy is held");
    const { document } = copy;
    assert.deepEqual(rest, {
      document,
      name: "tip.pdf",
      address: PAGE,
      addressCut: false,
      state: "collected",
      limitedTo: null,
    });
    assert.equal(entered, arrivalsOf(w.capturing, document)[0]?.at);
    assert.throws(() => documentFacts(w.capturing, Array(201).fill(document)), TypeError);

    // Bo joined one of the two projects, and dee none.
    const [bo, dee] = [await w.as("bo"), await w.as("dee")];
    const asBo = documentsSeen(w.hold, bo, [cut.document, copy.document]);
    assert.deepEqual([asBo[0]?.limitedTo, asBo[0]?.cutFrom, asBo[0]?.mediaType], [[TIPS], box.document, "text/plain"]);
    assert.equal(asBo[1]?.redactedFrom, box.document);
    const [hidden, asDee] = documentsSeen(w.hold, dee, [cut.document, copy.document]);
    assert.equal(hidden, null);
    assert.deepEqual(asDee, {
      ...rest,
      entered,
      capture: copy.capture,
      bytes: 6,
      uncaptured: null,
      mediaType: null,
      note: "Look at page 4.",
      weighing: { classification: "fact", criticality: "supporting", by: null },
      grade: value(gradeOf(w.capturing, dee, document)),
      source: null,
      heldFrom: null,
      cutFrom: null,
      servedWith: null,
      redactedFrom: null,
      redacted: { withheld: [{ class: "contact", reason: "a private number" }], made: "here", leftOut: [] },
    });
  },

  // canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  "a document is out of use since it came, and once it was in use since it was told out of it again": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const { document } = await w.captured("ann", "minutes", given());
    const since = () => value(outOfUseSince(w.capturing, ann, document));
    const judged = (code: string | null) => {
      if (code === null) w.here.heldFor.delete(document);
      else w.here.heldFor.set(document, code);
      w.pass(DAY);
      useJudged(w.capturing, [document, document, id("INFO-2026-none") as never]);
    };
    const came = arrivalsOf(w.capturing, document)[0]?.at;
    w.here.heldFor.set(document, "awaiting_check");
    assert.equal(since(), came);
    judged("scanner_down");
    assert.equal(since(), came);
    judged(null);
    assert.equal(since(), null);
    assert.deepEqual(dueIn(w).all, [document]);
    // The record says it is out before that is told here; and so long as it is told no other thing, that day stands.
    w.here.heldFor.set(document, "threat_found");
    assert.equal(since(), at(w.now()));
    judged("threat_found");
    const out = at(w.now());
    judged("altered");
    assert.equal(since(), out);
    assert.equal(documentsSeen(w.hold, ann, [document])[0]?.heldFrom, "altered");
    // What can't be read is no word on either.
    judged("uses_unreadable");
    assert.equal(since(), null);
    judged("altered");
    assert.equal(since(), out);
    const secret = await w.captured("ann", "in confidence", limited());
    assert.equal(codeOf(outOfUseSince(w.capturing, await w.as("cy"), secret.document)), "document_unknown");
  },

  // canon:rwrmga — Every submission carries its classification and its criticality
  // canon:yyjr09 — Classify material as fact, analysis or judgment
  "a member weighs a document with a reason, every weighing is kept, and its course tells who did what": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const first = { classification: "analysis", criticality: "supporting" } as const;
    const weighing = { classification: "judgment", criticality: "crucial" } as const;
    const over = { member: actor("bo"), weighing: { ...first, by: actor("bo") } };
    const stated = archived(w, "bo", PAGE, w.now() - DAY, over);
    const { document } = await w.captured(SCHEDULER, "a page", {
      ...stated,
      observed: {
        ...stated.observed,
        fetch: {
          retrievedFrom: `https://web.archive.org/web/2020id_/${PAGE}`,
          onBehalfOf: actor("bo"),
          directedBy: { directed: "act", kind: "request", act: id("REQ-1") },
          signedInAs: null,
        },
      } as DocumentFiling["observed"],
    });
    const weigh = (who: string, reason = "It is the author's view.", of: Id<string> = document) =>
      w.call(who, weighDocument, { document: of, weighing, reason });
    const secret = await w.captured("ann", "in confidence", limited());
    assert.equal(codeOf(await weigh("cy", "x", secret.document)), "document_unknown");
    for (const reason of [" ", "https://db.example.com/?q=jane+doe"])
      assert.equal(codeOf(await weigh("cy", reason)), "words_malformed");
    assert.equal(codeOf(await weigh("cy", "x".repeat(WORDS_MAX + 1))), "words_malformed");
    assert.equal(codeOf(await weigh("eve")), "capability_missing");
    const wrong = { classification: "rumor", criticality: "crucial" } as never;
    assert.equal(
      codeOf(await w.call("cy", weighDocument, { document, weighing: wrong, reason: "x" })),
      "arguments_malformed",
    );

    const [bo, dee] = [await w.as("bo"), await w.as("dee")];
    assert.deepEqual(documentsSeen(w.hold, dee, [document])[0]?.weighing, { ...first, by: "bo" });
    w.pass(1000);
    assert.deepEqual(value(await weigh("cy")).written.weighing, { ...weighing, by: "cy" });
    const weighedAt = at(w.now());
    assert.deepEqual(documentsSeen(w.hold, dee, [document])[0]?.weighing, { ...weighing, by: "cy" });
    const [came] = arrivalsOf(w.capturing, document);
    // The same bytes from their publisher are worth more, and who brought them isn't named.
    await w.again("cy", "a page", fetched(w, "cy", PAGE));
    const better = arrivalsOf(w.capturing, document)[1]?.at;
    assert.deepEqual(documentCourse(w.hold, dee, document), [
      { did: "captured", at: came?.at, by: SCHEDULER, onBehalfOf: "bo", letter: "C" },
      { did: "weighed", at: weighedAt, by: "cy", weighing, reason: "It is the author's view." },
      { did: "graded", at: better, by: null, letter: "B", because: "second_sighting" },
    ]);
    assert.equal(documentCourse(w.hold, await w.as("cy"), secret.document), null);
    assert.equal(documentCourse(w.hold, bo, secret.document)?.length, 1);
  },

  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  "a page of which a part came unprotected is at C from then on, and its course dates it once": async (state, env) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const { document } = await w.captured("ann", "a page", fetched(w, "ann", PAGE));
    for (let i = 0; i < 2; i += 1) value(w.act(ann, (tx) => (markUnprotected(w.hold, tx, document), done)));
    const { letter, unprotected } = value(gradeOf(w.capturing, ann, document));
    assert.deepEqual([letter, unprotected], ["C", true]);
    const [, ...since] = documentCourse(w.hold, ann, document) ?? [];
    assert.deepEqual(
      since.map((one) => (one.did === "graded" ? [one.letter, one.because] : one)),
      [["C", "part_unprotected"]],
    );
  },

  // canon:wb1a0r — Observation
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  // canon:m3nb22 — A count is a disclosure
  "the observations of a document are read newest first, by page, and name nobody": async (state, env) => {
    const w = await started(state, env);
    const { document } = await w.captured("ann", "a page", fetched(w, "ann", PAGE));
    const other = await w.captured("ann", "another", given());
    await w.again("bo", "another", given());
    await w.again("bo", "another", given());
    await w.again("bo", "a page", fetched(w, "bo", PAGE));
    await w.again("bo", "a page", archived(w, "bo", PAGE, w.now() - DAY));
    const knock = { route: "doorbell", locator: { locator: "in_hand", custody: "left at the door" } } as const;
    const sent = { ...knock, source: { source: "unnamed_sender", receipt: "KNOCK-7" } } as const;
    await w.again("cy", "a page", filing(sent, { letter: "C", note: "Look at page 4." }));
    const box = await w.captured("ann", "an archive", given());
    await w.again(SCHEDULER, "a page", unpacked(box));

    const read = (after: string | null, limit: number, who = "dee", of: Id<string> = document) =>
      w.call(who, observationsOf, { document: of, after, limit });
    const whole = value(await read(null, 200));
    const note = "Look at page 4.";
    const arrivals = arrivalsOf(w.capturing, document);
    assert.deepEqual(whole, {
      items: [
        { at: arrivals[4]?.at, route: "unpacked", note: null, confirmed: "same_bytes" },
        { at: arrivals[3]?.at, route: "doorbell", note, confirmed: "same_bytes" },
        { at: arrivals[2]?.at, route: "archive", note: null, confirmed: "same_bytes" },
        { at: arrivals[1]?.at, route: "publisher", note: null, confirmed: "same_bytes" },
      ],
      next: null,
    });
    const items = [];
    for (let after: string | null = null, more = true; more; ) {
      const page: CapturePage<ObservationNoted> = value(await read(after, 0));
      items.push(...page.items);
      after = page.next;
      more = after !== null;
    }
    assert.deepEqual(items, whole.items);
    // A position is good in the read that gave it alone.
    const elsewhere = value(await read(null, 1, "dee", other.document)).next;
    for (const after of ["", "x", "12", "-1", elsewhere])
      assert.equal(codeOf(await read(after, 1)), "position_malformed", String(after));
  },

  // canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
  // canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
  "what stands at an address is found by any spelling of it, the last served first": async (state, env) => {
    const w = await started(state, env);
    const spelled = "https://CITY.example.org:443/lease?a=1&b=2#top";
    const asked = at(w.now());
    const one = await w.captured("ann", "the first text", fetched(w, "ann", PAGE));
    const two = await w.captured("bo", "the second text", fetched(w, "bo", spelled, { asked }));
    const old = await w.captured("bo", "an older text", archived(w, "bo", PAGE, w.now() - 30 * DAY));
    const said = await w.captured("cy", "a printout", given({}, "a neighbor", PAGE));
    const own = await w.captured("cy", "from a browser", ownBrowser(PAGE, "member"));
    await w.captured("cy", "rows", part(null));
    await w.again("ann", "the first text", fetched(w, "ann", PAGE));
    assert.deepEqual(
      documentsAt(w.capturing, spelled),
      [one, own, said, two, old].map(({ document }) => document),
    );
    assert.deepEqual(documentsAt(w.capturing, "https://city.example.org/"), []);

    const servings = addressServings(w.hold, { address: PAGE });
    const seen = servings.map(({ document, by, signedIn }) => [document, by, signedIn]);
    assert.deepEqual(seen, [
      [one.document, "publisher", false],
      [own.document, "stated", null],
      [said.document, "stated", null],
      [two.document, "publisher", false],
      [one.document, "publisher", false],
      [old.document, "archive", false],
    ]);
    assert.deepEqual(servings[3], {
      document: two.document,
      capture: two.capture,
      address: spelled,
      cut: false,
      at: two.served?.at,
      by: "publisher",
      directedBy: { directed: "none" },
      signedIn: false,
    });
    assert.deepEqual(addressServings(w.hold, { document: one.document }), [servings[0], servings[4]]);

    const by = (since: number, address = PAGE) => broughtByMember(w.capturing, address, at(since));
    const when = Date.parse(asked);
    assert.deepEqual([by(when), by(when + 1), by(0, "https://city.example.org/")], [true, false, false]);
  },

  // canon:g38qjw — The change feed is emitted from the first version
  "a document stands once in each feed, at its last change, and a second sighting puts it in both": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const [a, b, c] = [
      await w.captured("ann", "a", given()),
      await w.captured("ann", "b", given()),
      await w.captured("ann", "c", given()),
    ].map(({ document }) => document) as [InformationId, InformationId, InformationId];
    assert.deepEqual([changedIn(w).all, dueIn(w).all], [[], []]);
    value(w.act(ann, (tx) => (markChanged(w.hold, tx, a), markDue(w.hold, tx, b), done)));
    await w.again("bo", "c", given());
    assert.deepEqual(
      [changedIn(w).all, dueIn(w).all],
      [
        [a, c],
        [b, c],
      ],
    );
    const { after } = changedIn(w);
    assert.deepEqual(factsChanged(w.capturing, after, 200), { changed: [], next: after });
    value(w.act(ann, (tx) => (markChanged(w.hold, tx, a), done)));
    assert.deepEqual(
      factsChanged(w.capturing, after, 200).changed.map(({ document }) => document),
      [a],
    );
    assert.deepEqual(changedIn(w).all, [c, a]);
    assert.throws(() => w.act(ann, (tx) => (markDue(w.hold, tx, id("INFO-2026-none")), done)), TypeError);
  },

  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  // canon:32mpwv — A publisher's withdrawal is a separate axis from the lifecycle state
  "each change or removal found at a source flags what cites the document, one that follows another too": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const [ann, scheduler] = [await w.as("ann"), await w.as(SCHEDULER)];
    const { document } = await w.captured("ann", "a page", fetched(w, "ann", PAGE));
    const reading = await w.reading(document);
    type Status = Parameters<typeof recordSourceStatus>[4];
    const say = (status: Status, only?: "status" | "flag") =>
      value(w.act(scheduler, (tx) => recordSourceStatus(w.capturing, tx, scheduler, document, status, only))).flagged;
    assert.deepEqual([say("unchanged"), say("unwatchable")], [[], []]);
    assert.equal(value(flagOn(w.start.record, ann, reading)), null);
    assert.deepEqual([say("modified"), say("modified"), say("removed")], [[reading], [reading], [reading]]);
    assert.equal(value(flagOn(w.start.record, ann, reading))?.later.length, 2);
    const [seen] = documentsSeen(w.hold, ann, [document]);
    assert.deepEqual(
      [seen?.source, seen?.state],
      [{ status: "removed", at: at(w.now()), since: at(w.now()) }, "collected"],
    );
    assert.deepEqual(changedIn(w).all, [document]);
    const stands = () => documentsSeen(w.hold, ann, [document])[0]?.source?.status;
    assert.deepEqual([say("modified", "flag"), stands()], [[reading], "removed"]);
    assert.deepEqual([say("modified", "status"), stands()], [[], "modified"]);
    const secret = await w.captured("ann", "in confidence", limited());
    const cy = await w.as("cy");
    const refused = w.act(cy, (tx) => recordSourceStatus(w.capturing, tx, cy, secret.document, "removed"));
    assert.equal(codeOf(refused), "document_unknown");
  },

  // canon:e395cv — An information item's source status
  // canon:m3nb22 — A count is a disclosure
  "a source says when it was last told of and since when it has stood so, a change anew with another version": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const { document } = await w.captured("ann", "a page", fetched(w, "ann", PAGE));
    const [second, third] = [id("INFO-2026-second"), id("INFO-2026-third")];
    type Status = Parameters<typeof recordSourceStatus>[4];
    const calls: readonly (readonly [Status, Id<string> | undefined, number, true?])[] = [
      ["removed", undefined, 0],
      ["removed", undefined, 0],
      ["modified", second, 2],
      ["modified", second, 2],
      ["modified", third, 4],
      ["modified", undefined, 5],
      ["modified", undefined, 6],
      ["unchanged", undefined, 7],
      ["unchanged", undefined, 7],
      ["modified", third, 9],
      ["modified", third, 10, true],
      ["removed", undefined, 11],
      ["removed", undefined, 12, true],
    ];
    const told: Instant[] = [];
    for (const [day, [status, served, since, isAnew]] of calls.entries()) {
      const found = { by: "a watch", ...(served && { served }), ...(isAnew && { isAnew: () => true }) };
      value(w.act(ann, (tx) => recordSourceStatus(w.capturing, tx, ann, document, status, undefined, found)));
      told.push(at(w.now()));
      const [seen] = documentsSeen(w.hold, ann, [document]);
      assert.deepEqual(seen?.source, { status, at: told[day], since: told[since] }, `day ${day}`);
      w.pass(DAY);
    }
  },

  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  "a change or a removal that a follow and a watch both find flags what cites the document once, and the next again":
    async (state, env) => {
      const w = await started(state, env);
      const ann = await w.as("ann");
      const { document } = await w.captured("ann", "a page", fetched(w, "ann", PAGE));
      const reading = await w.reading(document);
      type Found = NonNullable<Parameters<typeof recordSourceStatus>[6]>;
      const tell = (by: string, version: string | null, only?: "flag", more: Partial<Found> = {}) => {
        const found = { by, ...(version !== null && { served: id(`INFO-2026-${version}`) }), ...more };
        const status = version === null ? "removed" : "modified";
        const said = w.act(ann, (tx) => recordSourceStatus(w.capturing, tx, ann, document, status, only, found));
        return value(said).flagged.length;
      };
      assert.deepEqual([tell("follow", "second"), tell("watch", "second")], [1, 0]);
      assert.deepEqual([tell("watch", "third"), tell("follow", "third")], [1, 0]);
      // What one of them tells again is another by its own looks, and the other then finds that one.
      assert.deepEqual([tell("watch", "third"), tell("follow", "third")], [1, 0]);
      // One told late ends nothing of what stands, and is itself told once.
      assert.deepEqual([tell("watch", "late", "flag"), tell("follow", "late", "flag")], [1, 0]);
      assert.deepEqual([tell("watch", null, "flag"), tell("follow", null, "flag")], [1, 0]);
      assert.deepEqual([tell("other", "third"), tell("other", "late")], [0, 1]);
      assert.deepEqual([tell("follow", null), tell("watch", null)], [1, 0]);
      assert.deepEqual([tell("other", null, undefined, { isAnew: () => true }), tell("watch", null)], [1, 0]);
      assert.deepEqual([tell("watch", "third"), tell("follow", "third"), tell("watch", null)], [1, 0, 1]);
      // Whether it is another is judged from when its source showed the one told, not from when that was told.
      const then = at(w.now() - DAY);
      const isAnew = (last: Instant) => last === then;
      assert.deepEqual(
        [tell("follow", "waited", undefined, { at: then }), tell("watch", "waited", undefined, { isAnew })],
        [1, 1],
      );
      const flag = value(flagOn(w.start.record, ann, reading));
      assert.equal(flag?.later.length, 11);
    },

  // canon:d69vjg — Bytes the record already holds produce no new document; the upload is a second sighting
  // canon:d5fzkw — Source and disclosure
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "each arrival tells how it came, and whether the archive it was cut from was the team's own copy": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const original = await w.captured("ann", "the whole box", given());
    const made = await w.captured("bo", "a covered box", redacted(w, "ann", original, { member: actor("bo") }));
    const inner = await w.captured(SCHEDULER, "an inner box", unpacked(made));
    const deep = await w.captured(SCHEDULER, "deep", unpacked(inner));
    const sent = await w.captured("cy", "a box somebody sent", ownBrowser(PAGE, "member"));
    await w.again("ann", "a box somebody sent", redacted(w, "ann", original));
    const other = await w.captured(SCHEDULER, "other", unpacked(sent));
    const register = await w.captured("ann", "a register", fetched(w, "ann", PAGE));
    const rows = await w.captured(SCHEDULER, "rows", part(register));

    const ways = (one: Captured) =>
      arrivalsOf(w.capturing, one.document).map(({ by, came, from, fromCopy, signedIn }) => [
        by,
        came,
        from,
        fromCopy,
        signedIn,
      ]);
    assert.deepEqual(ways(made), [["ann", "redacted", original.document, null, false]]);
    assert.deepEqual(ways(deep), [[null, "unpacked", inner.document, true, false]]);
    assert.deepEqual(ways(sent)[0], ["cy", "own_browser", null, null, true]);
    // The box somebody sent came both signed in and not, so of what lay in it that can't be told.
    assert.deepEqual(ways(other), [[null, "unpacked", sent.document, false, null]]);
    assert.deepEqual(arrivalsOf(w.capturing, id("INFO-2026-none")), []);
    // Somebody sends the inner box too: what was cut from it is no longer from the team's copy alone.
    const again = await w.again("cy", "an inner box", given());
    assert.equal(ways(deep)[0]?.[3], false);

    assert.deepEqual(madeFrom(w.capturing, original.document), [{ document: made.document, as: "redacted" }]);
    const source = original.document;
    assert.deepEqual(
      new Set(tiesOf(w.capturing, [source])),
      new Set([made, sent].map(({ document }) => ({ document, source, way: "redacted" }))),
    );
    assert.deepEqual(madeFrom(w.capturing, made.document), [{ document: inner.document, as: "unpacked" }]);
    assert.deepEqual(madeFrom(w.capturing, register.document), [{ document: rows.document, as: "register_part" }]);
    const arrived = arrivalsOf(w.capturing, inner.document)[1];
    assert.equal(arrived?.arrival, again.arrival);
    assert.deepEqual(arrivalNamed(w.capturing, again.arrival as ArrivalId), { document: inner.document, arrived });
    assert.equal(arrivalNamed(w.capturing, id("ARRV-2026-none")), null);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "bytes that came once more from a limited document are told of, at any depth, and by no arrival": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const box = await w.captured("ann", "a box", given());
    const inner = await w.captured(SCHEDULER, "an inner box", unpacked(box));
    const file = await w.captured(SCHEDULER, "a file", unpacked(inner));
    const secret = await w.captured("ann", "a closed box", limited());
    const closed = await w.captured("ann", "a closed file", limited());
    await w.again(SCHEDULER, "a box", unpacked(secret));
    await w.again(SCHEDULER, "a file", unpacked(closed));
    await w.again(SCHEDULER, "a file", unpacked(closed, "again.txt"));
    const untold = (of: Captured) => [...arrivalsUntold(w.capturing, of.document)].sort();
    assert.deepEqual(untold(file), [secret.document, closed.document].sort());
    assert.deepEqual([untold(inner), untold(box), untold(secret)], [[secret.document], [secret.document], []]);
    assert.equal(arrivalsOf(w.capturing, file.document).length, 1);
    // By which way it came is told of the very one it came from, and not of what lies above that.
    assert.deepEqual(
      new Set(tiesOf(w.capturing, [file.document])),
      new Set([inner, closed].map(({ document }) => ({ document: file.document, source: document, way: "unpacked" }))),
    );
  },

  // canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
  // canon:ceh9dm — A question the viewer may not see is withheld whole from the list
  // canon:m3nb22 — A count is a disclosure
  "whose captures and what for are listed as the call may see them, and nothing says what was left out": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const [open, hidden] = [await w.question(), await w.question("ann", [DUES])];
    const forTips = { question: open, project: TIPS };
    const a = await w.captured("ann", "a", given({ purpose: forTips }));
    // Bo may see neither this document nor the question that the next was also asked for.
    const b = await w.captured("ann", "b", given({ limitedTo: [DUES], purpose: { question: open, project: null } }));
    await w.again("ann", "a", given({ purpose: { question: null, project: DUES } }));
    await w.again("ann", "a", given({ purpose: { question: hidden, project: TIPS } }));
    await w.again("ann", "a", given({ purpose: { question: null, project: TIPS } }));
    const byRun = { directedBy: { directed: "act", kind: "sweep", act: id("SWEEP-1") } } as const;
    const c = await w.captured(SCHEDULER, "c", fetched(w, "bo", PAGE, { fetch: byRun, member: actor("bo") }));
    const copy = await w.captured("ann", "covered", redacted(w, "bo", a));

    const [bo, ann, cy] = [await w.as("bo"), await w.as("ann"), await w.as("cy")];
    type Of = Parameters<typeof documentsBrought>[2];
    const list = (ctx: typeof bo, of: Of = null, after: string | null = null, limit = 200) =>
      value(documentsBrought(w.hold, ctx, of, "collected", after, limit));
    const ids = (page: ReturnType<typeof list>) => page.items.map(({ document }) => document);
    assert.deepEqual(list(bo), {
      items: [
        {
          document: a.document,
          by: "ann",
          onBehalfOf: null,
          askedFor: [
            { question: open, project: TIPS, asker: "ann" },
            { question: null, project: TIPS, asker: "ann" },
          ],
        },
        { document: c.document, by: SCHEDULER, onBehalfOf: "bo", askedFor: [] },
        { document: copy.document, by: "ann", onBehalfOf: null, askedFor: [] },
      ],
      next: null,
    });
    assert.equal(list(ann).items[0]?.askedFor.length, 4);
    // One page after another, the last says that nothing more follows, whatever was passed over.
    const first = list(bo, null, null, 1);
    const second = list(bo, null, first.next, 1);
    const third = list(bo, null, second.next, 1);
    assert.deepEqual([first, second, third].flatMap(ids), ids(list(bo)));
    assert.equal(third.next, null);
    assert.deepEqual(
      ids(list(ann, { member: actor("ann") })),
      [a, b, copy].map(({ document }) => document),
    );
    assert.deepEqual(ids(list(ann, { member: actor("bo") })), [c.document]);
    assert.deepEqual(ids(list(cy, { project: DUES })), [a.document]);
    assert.deepEqual(
      [ids(list(bo, { question: open })), ids(list(cy, { question: open }))],
      [[a.document], [a.document, b.document]],
    );
    for (const of of [{ project: DUES }, { question: hidden }, { question: a.document }])
      assert.equal(codeOf(documentsBrought(w.hold, bo, of, null, null, 9)), "purpose_unknown");
    assert.deepEqual(value(documentsBrought(w.hold, bo, null, "verified", null, 9)), { items: [], next: null });
    const observations = value(await w.call("bo", observationsOf, { document: a.document, after: null, limit: 1 }));
    for (const after of ["x", "7", observations.next])
      assert.equal(codeOf(documentsBrought(w.hold, bo, null, null, after, 9)), "position_malformed");
  },

  // canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
  "what was observed at each fetch with a receipt is kept whole, and nothing of what was not fetched": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const served = { headers: [{ name: "etag", value: '"1"' }], sent: [{ name: "accept", value: "*/*" }] };
    const stated = fetched(w, "ann", PAGE, { served });
    const { document, capture } = await w.captured("ann", "a page", stated);
    const old = archived(w, "ann", PAGE, w.now() - DAY);
    await w.again("ann", "a page", given());
    await w.again("ann", "a page", old);
    const ann = await w.as("ann");
    assert.deepEqual(value(transportOf(w.capturing, ann, document)), [stated.transport, old.transport]);
    const [came] = arrivalsOf(w.capturing, document);
    const picture = place("https://city.example.org/seal.png");
    const own = fetched(w, "ann", picture.address).transport;
    const seal = await w.captured(
      "ann",
      "a picture",
      filing(
        {
          route: "with_page",
          page: capture,
          pageDocument: document,
          pageArrival: { by: actor("ann"), at: came?.at as Instant },
          locator: picture,
          retrievedFrom: picture.address,
          servedBy: "city.example.org",
          servedAt: at(w.now()),
          archivedAt: null,
        },
        { transport: own },
      ),
    );
    assert.deepEqual(value(transportOf(w.capturing, ann, seal.document)), [own]);
    assert.deepEqual(madeFrom(w.capturing, document), [{ document: seal.document, as: "with_page" }]);
    const secret = await w.captured("ann", "in confidence", limited());
    assert.equal(codeOf(transportOf(w.capturing, await w.as("cy"), secret.document)), "document_unknown");
    assert.deepEqual(value(transportOf(w.capturing, ann, secret.document)), []);
  },

  // canon:djfzcv — Structured content travels as a normalized dataset with that dataset's content hash
  "a content's hash is stated of a document in use alone": async (state, env) => {
    const w = await started(state, env);
    const scheduler = await w.as(SCHEDULER);
    const { document, capture } = await w.captured("ann", "a table", given());
    const say = (of: Id<string>) =>
      w.act(scheduler, (tx) => stateContentHash(w.capturing, tx, scheduler, of, { of: "dataset", digest: capture }));
    w.here.heldFor.set(document, "awaiting_check");
    assert.equal(codeOf(say(document)), "document_not_in_use");
    assert.equal(codeOf(say(id("INFO-2026-none"))), "document_unknown");
    w.here.heldFor.clear();
    assert.equal(value(say(document)), true);
    assert.match(w.held().document?.join() ?? "", new RegExp(`"content_of":"dataset","content_digest":"${capture}"`));
  },

  // canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
  // canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
  "a file that waits is no arrival until it is filed, and goes when it is let go but where the record holds it": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const waits = waitingFiles(w.capturing);
    const arrivals = () => {
      const { files, next } = filesArrived(w.capturing, null, 200);
      assert.equal(next, files.at(-1)?.position ?? null);
      return files.map(({ capture, document }) => [capture, document]);
    };
    const { document, capture } = await w.captured("ann", "a flyer", given());
    const { capture: tip } = await w.keep("a tip");
    assert.equal(codeOf(await waits.put(capture, bytesOf("a tip"))), "digest_mismatch");
    for (const [digest, words] of [
      [capture, "a flyer"],
      [tip, "a tip"],
    ] as const)
      assert.deepEqual(await waits.put(digest, bytesOf(words)), done);
    assert.deepEqual(arrivals(), [[capture, document]]);
    for (const digest of [capture, tip]) assert.deepEqual(await waits.drop(digest as Sha256Hex), done);
    assert.equal(waitingReady(w.hold, tip), null);
    w.pass(2 * DAY);
    await w.settle();
    assert.deepEqual([w.kept.known(tip), w.kept.known(capture)?.capture], [null, capture]);
  },
});
