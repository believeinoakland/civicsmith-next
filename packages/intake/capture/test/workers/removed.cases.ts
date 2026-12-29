import assert from "node:assert/strict";
import { namingOf } from "@civicsmith/intake-captured-files";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { receiptsOf, removedElsewhere } from "@civicsmith/kernel-provenance";
import { bundleHistory, CITES, flagOn, focusOf } from "@civicsmith/kernel-record";
import * as kernelStore from "@civicsmith/kernel-store";
import {
  bindPackage,
  declareTable,
  type ExpungeGround,
  openStore,
  parseActor,
  parseStoreName,
  run,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, takeCopy } from "@civicsmith/workers-test/copies";
import {
  type AddressShortened,
  arrivalNamed,
  arrivalsOf,
  arrivalsUntold,
  CAPTURE_PACKAGE,
  CAPTURE_READINGS,
  type Captured,
  captureLocked,
  captureRebuild,
  cutArrivals,
  documentCourse,
  documentFacts,
  documentsAt,
  documentsDue,
  documentsSeen,
  factsChanged,
  fileCitation,
  filesArrived,
  forgetCaptured,
  gradeOf,
  madeFrom,
  markUnprotected,
  observationsOf,
  openDocuments,
  registerPaidReader,
  setDocumentEdge,
  transportOf,
} from "../../contract.ts";
import {
  archived,
  at,
  DAY,
  DUES,
  fetched,
  filing,
  given,
  ownBrowser,
  part,
  place as placed,
  redacted,
  SCHEDULER,
  started,
  TIPS,
  transport,
  unpacked,
  value,
  type World,
} from "./world.ts";

const LONG = "https://paid.example.org/find/jane+doe?page=2";
const SHORT = "https://paid.example.org/find";
const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const forget = async (w: World, who: string, document: Id<string>, ground: ExpungeGround = UNLAWFUL) => {
  const ctx = await w.as(who);
  return value(
    await w.underHold(ctx, document, (tx, hold) => ({
      ok: true,
      value: forgetCaptured(w.hold, tx, ctx, document, ground, "It may not be held.", hold),
    })),
  );
};
/** Cuts back the address of an arrival of a document, the first unless another is named. */
const cut = async (w: World, who: string, document: Id<string>, kept: string, nth = 0): Promise<AddressShortened> => {
  const ctx = await w.as(who);
  const arrived = arrivalsOf(w.capturing, document)[nth]?.at as Instant;
  return value(
    await w.underHold(ctx, null, (tx, hold) => ({
      ok: true,
      value: cutArrivals(w.hold, tx, ctx, hold, document, arrived, kept),
    })),
  );
};
const text = (of: unknown): string => JSON.stringify(of);

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  "a document removed leaves the names of its arrivals and nothing else, here, in the record or in provenance": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const question = await w.question();
    const over = { limitedTo: [TIPS], note: "Look at page 4.", purpose: { question, project: TIPS } };
    const secret = await w.captured("ann", "the same", given({ ...over, letter: "C" }));
    const { document, capture } = secret;
    const twin = await w.captured("bo", "the same", given({ limitedTo: [TIPS] }));
    const other = await w.captured("ann", "another", given());
    value(
      w.act(
        ann,
        (tx) => (
          setDocumentEdge(w.hold, tx, ann, other.document, CITES, document, true, null), { ok: true, value: true }
        ),
      ),
    );

    w.here.hold = true;
    await assert.rejects(forget(w, "ann", document, { ground: "confidential" }), TypeError);
    assert.equal(documentFacts(w.capturing, [document])[0]?.name, "minutes.txt");
    const { removals, cutFrom } = await forget(w, "ann", document);
    assert.deepEqual([removals.length, cutFrom], [1, []]);

    const { gone_arrival: gone, ...held } = w.held();
    assert.deepEqual(gone, [text({ arrival: secret.arrival, document })]);
    assert.equal(text(held).includes(document), false);
    assert.deepEqual(arrivalNamed(w.capturing, secret.arrival), { document, arrived: null });
    assert.notEqual(value(flagOn(w.record, ann, other.document)), null);
    const history = value(bundleHistory(w.record, ann, document, 0, 100));
    assert.deepEqual([history.revisions, history.deletion === null], [[], false]);
    assert.deepEqual(
      receiptsOf(w.provenance, ann, capture).map((receipt) => receipt.document),
      [twin.document],
    );
    assert.equal(removedElsewhere(w.provenance, ann, twin.document)[0]?.ground, "unlawful_to_hold");
    assert.deepEqual(namingOf(w.files, capture), [{ document: twin.document, as: "document" }]);

    // The same bytes brought in again are a new arrival of a new document.
    const anew = await w.captured("ann", "the same", given({ limitedTo: [TIPS] }));
    assert.notEqual(anew.document, document);
    assert.deepEqual(arrivalNamed(w.capturing, secret.arrival), { document, arrived: null });

    // A source that was only cited has nothing in provenance.
    const weighing = { classification: "fact", criticality: "supporting" } as const;
    const none = { question: null, project: null };
    const cited = value(
      w.act(ann, (tx) => fileCitation(w.hold, tx, ann, { words: "a deed" }, "It is in a vault.", weighing, none)),
    );
    assert.deepEqual(await forget(w, "ann", cited.document), { cutFrom: [], removals: [] });
    assert.deepEqual(documentFacts(w.capturing, [cited.document]), [null]);
  },

  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:d5fzkw — Source and disclosure
  "what was cut or made from a document keeps what it had of it, at any depth, once that is removed": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const original = await w.captured("ann", "an original", given({ letter: "C" }));
    const box = await w.captured("ann", "a covered archive", redacted(w, "ann", original));
    const inner = await w.captured(SCHEDULER, "an archive within", unpacked(box));
    const file = await w.captured(SCHEDULER, "a file", unpacked(inner));
    // The covered archive's bytes came once more from one that was limited.
    const secret = await w.captured("bo", "a limited archive", given({ limitedTo: [TIPS] }));
    value(await w.file(SCHEDULER, "a covered archive", unpacked(secret)));

    const told = (of: Captured) => {
      const { letter, rests, by, lowered, unprotected } = value(gradeOf(w.capturing, ann, of.document));
      const [arrived] = arrivalsOf(w.capturing, of.document);
      return { letter, rests, by, lowered, unprotected, arrived, untold: arrivalsUntold(w.capturing, of.document) };
    };
    const all = [inner, file];
    const before = all.map(told);
    assert.deepEqual(
      before.map(({ letter, arrived, untold }) => [letter, arrived?.fromCopy, untold]),
      all.map(() => ["C", true, [secret.document]]),
    );
    assert.deepEqual((await forget(w, "ann", box.document)).cutFrom.toSorted(), [inner.document, file.document].sort());
    assert.deepEqual(all.map(told), before);
    assert.deepEqual(madeFrom(w.capturing, box.document), [{ document: inner.document, as: "unpacked" }]);
    // An archive that brings in the outer one once more is told of too, though what lay between is gone.
    const outer = await w.captured("ann", "an outer box", given());
    const middle = await w.captured(SCHEDULER, "a middle box", unpacked(outer));
    const deep = await w.captured(SCHEDULER, "a deep file", unpacked(middle));
    await forget(w, "ann", middle.document);
    value(await w.file(SCHEDULER, "an outer box", unpacked(secret)));
    assert.deepEqual(arrivalsUntold(w.capturing, deep.document), [secret.document]);
    // Where one of the ways it came by is gone, what that one told of stays, and so does what is made of it then.
    await forget(w, "bo", secret.document);
    assert.deepEqual(all.map(told), before);
    const late = await w.captured(SCHEDULER, "a late file", unpacked(inner, "late.txt"));
    assert.deepEqual([told(late).letter, told(late).arrived?.fromCopy], ["C", true]);
    await forget(w, "ann", inner.document);
    assert.deepEqual(told(file), before[1]);
    // The letter of a copy is the one its original had as it was made.
    const again = await w.captured("ann", "another original", given());
    const copy = await w.captured("ann", "its copy", redacted(w, "ann", again));
    await forget(w, "ann", again.document);
    assert.equal(told(copy).letter, "B");
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "an address is cut back wherever the member's own, or one signed in, kept it, and nowhere else": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const variant = "https://PAID.example.org/find/jane+doe?page=2#top";
    const served = {
      headers: [{ name: "etag", value: '"jane"' }],
      sent: [{ name: "referer", value: LONG }],
      redirects: [{ status: 302, from: `${SHORT}?q=jane+doe`, to: LONG }] as never,
    };
    const signed = {
      signedInAs: "team",
      directedBy: { directed: "act", kind: "request", act: "REQ-1" as Id<string> },
    } as const;
    const mine = await w.captured("ann", "a list", fetched(w, "ann", LONG, { served, name: "Jane Doe.html" }));
    const older = await w.captured("ann", "an older list", archived(w, "ann", LONG, w.now() - DAY));
    const byBrowser = await w.captured("ann", "from a browser", ownBrowser(variant, "member", { name: "find.html" }));
    const team = await w.captured(
      "bo",
      "for the team",
      fetched(w, "bo", LONG, { fetch: signed, place: { site: "paid.example.org", whose: "team" } }),
    );
    const open = await w.captured("bo", "in public", fetched(w, "bo", LONG));
    const elsewhere = await w.captured("ann", "another page", fetched(w, "ann", `${LONG}&all=1`));
    const box = unpacked(mine);
    const file = await w.captured(SCHEDULER, "a file of the list", box);
    const rows = part(team);
    const rowsKept = await w.captured("bo", "rows of it", {
      ...rows,
      observed: { ...rows.observed, locator: { locator: "address", address: LONG } } as never,
    });
    const course = w.held().changed;
    assert.deepEqual(course, []);

    const shortened = await cut(w, "ann", mine.document, SHORT);
    const gone = [mine, older, byBrowser, team, rowsKept].map(({ document }) => document);
    assert.deepEqual(
      { ...shortened, documents: shortened.documents.toSorted() },
      {
        address: LONG,
        kept: SHORT,
        documents: gone.toSorted(),
        wholeElsewhere: true,
      },
    );
    assert.deepEqual(documentsAt(w.capturing, LONG), [open.document]);
    assert.deepEqual(documentsAt(w.capturing, SHORT), []);
    assert.deepEqual(documentsAt(w.capturing, `${LONG}&all=1`), [elsewhere.document]);
    const facts = documentFacts(w.capturing, [mine.document, byBrowser.document]);
    assert.deepEqual(
      facts.map((one) => [one?.name, one?.address, one?.addressCut]),
      [
        [null, SHORT, true],
        ["find.html", SHORT, true],
      ],
    );
    // What the receipt of a file cut from one says of its origin may be cut too.
    assert.deepEqual(
      factsChanged(w.capturing, null, 200)
        .changed.map(({ document }) => document)
        .toSorted(),
      [...gone, file.document].toSorted(),
    );

    const [kept] = value(transportOf(w.capturing, ann, mine.document));
    assert.deepEqual(kept, transport(SHORT, Date.parse(mine.served?.at ?? "")));
    const through = value(transportOf(w.capturing, ann, older.document))[0]?.through;
    assert.equal(through?.route === "archive" && through.original, SHORT);
    // Nothing of the longer one is left in a row or a receipt of these, nor in that of a file cut from one.
    const own = Object.values(w.held())
      .flat()
      .filter((row) => [...gone, file.document].some((one) => row.includes(one)));
    const receipts = [mine, older, byBrowser, team, file].flatMap(({ capture }) =>
      receiptsOf(w.provenance, ann, capture),
    );
    assert.equal(receipts.length, 5);
    for (const one of [...own, ...receipts.map(text)]) assert.equal(/jane/i.test(one), false, one);
    assert.equal(text(receiptsOf(w.provenance, ann, open.capture)).includes(LONG), true);
    assert.equal(text(value(transportOf(w.capturing, ann, open.document))).includes(LONG), true);
  },

  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "what was cut or made from a document that was limited once stays its projects', opened or removed": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const focus = ({ document }: Captured) => value(focusOf(w.start.record, document));
    const box = await w.captured("ann", "an archive", given({ limitedTo: [TIPS] }));
    const copy = await w.captured("ann", "its open copy", redacted(w, "ann", box));
    const before = await w.captured(SCHEDULER, "one", unpacked(box));
    value(
      w.act(ann, (tx) => {
        openDocuments(w.hold, tx, ann, [box.document], "They agreed.", null);
        return { ok: true, value: true };
      }),
    );
    const after = await w.captured(SCHEDULER, "two", unpacked(box, "two.txt"));
    const deep = await w.captured(SCHEDULER, "three", unpacked(after, "three.txt"));
    const all = [box, copy, before, after, deep];
    assert.deepEqual(
      all.map(focus),
      all.map(() => [TIPS]),
    );
    for (const { document } of [box, after, deep]) await forget(w, "ann", document);
    assert.deepEqual(
      all.map(focus),
      all.map(() => [TIPS]),
    );
    await w.purge(box.document);
    assert.deepEqual([copy, before].map(focus), [[TIPS], [TIPS]]);
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a mark reaches the receipt of a file whose archive is held no more, and another's that is marked too": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const box = await w.captured("ann", "an archive", fetched(w, "ann", LONG));
    const inner = await w.captured(SCHEDULER, "an archive within", unpacked(box));
    const file = await w.captured(SCHEDULER, "a file", unpacked(inner));
    await forget(w, "ann", inner.document);
    await w.again("bo", "an archive", ownBrowser(LONG, null));
    const marked = new Set<string>(["bo"]);
    value(registerPaidReader(w.capturing, (_document, { by }) => marked.has(by)));
    const { documents, wholeElsewhere } = await cut(w, "ann", box.document, SHORT);
    assert.deepEqual([documents, wholeElsewhere], [[box.document], false]);
    const rows = Object.values(w.held()).flat();
    assert.deepEqual(
      rows.filter((row) => /jane/i.test(row)),
      [],
    );
    for (const one of receiptsOf(w.provenance, ann, file.capture)) assert.equal(/jane/i.test(text(one)), false);
    // A mark at the page itself leaves it at its address, and what led there goes.
    const plain = await w.captured(
      "ann",
      "a page",
      fetched(w, "ann", SHORT, {
        served: { redirects: [{ status: 302, from: `${SHORT}?q=jane`, to: SHORT }] as never },
      }),
    );
    assert.deepEqual((await cut(w, "ann", plain.document, SHORT)).documents, []);
    assert.deepEqual(documentsAt(w.capturing, SHORT), [plain.document]);
    assert.equal(value(transportOf(w.capturing, ann, plain.document))[0]?.redirects.length, 0);

    // What the longer one was named after, what it led to, and what was made from it, keep nothing of it.
    const other = "https://paid.example.org/";
    const run = { directed: "act", kind: "run", act: "RUN-1" as Id<string> } as const;
    const varied = { from: LONG, changed: [{ was: "jane+doe", now: "roe" }] };
    const list = await w.captured("ann", "a new list", fetched(w, "ann", LONG, { name: "jane doe.html" }));
    const own = await w.captured(
      "ann",
      "made",
      fetched(w, "ann", other, { fetch: { directedBy: { ...run, varied } } }),
    );
    const led = { servedFrom: LONG, redirects: [{ status: 302, from: other, to: LONG }] as never };
    const short = await w.captured(
      "ann",
      "led there",
      fetched(w, "ann", other, { fetch: { retrievedFrom: LONG }, served: led }),
    );
    const within = await w.captured(SCHEDULER, "led there within", unpacked(short));
    assert.equal((await cut(w, "ann", list.document, SHORT)).wholeElsewhere, false);
    assert.deepEqual(documentsAt(w.capturing, other).toSorted(), [own.document, short.document].toSorted());
    const left = [...Object.values(w.held()).flat(), ...filesArrived(w.capturing, null, 200).files.map(text)];
    // The receipt of `own` still says from which address the run made its own, which `cutReceiptAddress` leaves there.
    for (const { capture } of [list, short, within]) left.push(...receiptsOf(w.provenance, ann, capture).map(text));
    assert.deepEqual(
      left.filter((row) => /jane/i.test(row)),
      [],
    );
    await assert.rejects(cut(w, "ann", plain.document, SHORT, 7), TypeError);
  },

  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  "an archive that holds itself is one document, with the letter it came with": async (state, env) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const box = await w.captured("ann", "a box of itself", given());
    await w.again(SCHEDULER, "a box of itself", unpacked(box, "itself.zip"));
    assert.equal(value(gradeOf(w.capturing, ann, box.document)).letter, "B");
    const file = await w.captured(SCHEDULER, "a file", unpacked(box));
    assert.deepEqual(arrivalsOf(w.capturing, file.document)[0]?.fromCopy, false);
    await forget(w, "ann", box.document);
    assert.equal(value(gradeOf(w.capturing, ann, file.document)).letter, "B");
  },

  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a file is asked of no mark of its own once its archive, said not to be paid, is gone": async (state, env) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const signed = { directedBy: { directed: "none" }, signedInAs: "member" } as const;
    const place = { site: "paid.example.org", whose: "own" } as const;
    const box = await w.captured("ann", "an archive", fetched(w, "ann", LONG, { fetch: signed, place }));
    const file = await w.captured(SCHEDULER, "a file", unpacked(box));
    value(registerPaidReader(w.capturing, (document) => (document === box.document ? false : null)));
    const note = () => value(gradeOf(w.capturing, ann, file.document));
    assert.deepEqual([note().letter, note().lowered], ["B", false]);
    await forget(w, "ann", box.document);
    assert.deepEqual([note().letter, note().lowered], ["B", false]);
  },

  // canon:eamk94 — A paid-service result is capped one rank below a public capture of the same page
  // canon:xvmk0h — A source's records are exempt from purge and never leak
  "what was cut from an archive or served with a page stays lowered with it, by whatever came to it last, once it is gone":
    async (state, env) => {
      const w = await started(state, env);
      const ann = await w.as("ann");
      const marked = new Set<string>();
      // Of an arrival that is held no more, and that nobody marked, a reader can tell nothing.
      const reader = (document: Id<string>) =>
        marked.has(document) ? true : documentFacts(w.capturing, [document])[0] === null ? null : false;
      value(registerPaidReader(w.capturing, reader));
      const boxed = async (name: string, inside = given()) => {
        const box = await w.captured("ann", name, inside);
        const inner = await w.captured(SCHEDULER, `within ${name}`, unpacked(box));
        return [box, inner, await w.captured(SCHEDULER, `within what is within ${name}`, unpacked(inner))] as const;
      };
      const letters = (...files: readonly Captured[]) =>
        files.map(({ document }) => {
          const { letter, lowered } = value(gradeOf(w.capturing, ann, document));
          return lowered ? `${letter} lowered` : letter;
        });

      const [paid, inner, file] = await boxed("a paid archive");
      const [plain, , unmarked] = await boxed("an archive");
      const [both, , open] = await boxed("an archive that is public too");
      await w.again("bo", "an archive that is public too", fetched(w, "bo", "https://city.example.org/a.zip"));
      const [leaky, , unsafe] = await boxed("an archive with a part");
      const [removed, , kept] = await boxed("an archive to be removed");
      const place = { site: "paid.example.org", whose: "own" } as const;
      const signed = { directedBy: { directed: "none" }, signedInAs: "member" } as const;
      const page = await w.captured("ann", "a page", fetched(w, "ann", LONG, { fetch: signed, place }));
      const address = "https://paid.example.org/seal.png";
      const served = {
        route: "with_page",
        page: page.capture,
        pageDocument: page.document,
        pageArrival: { by: ann.caller, at: arrivalsOf(w.capturing, page.document)[0]?.at as Instant },
        locator: placed(address),
        retrievedFrom: address,
        servedBy: "paid.example.org",
        servedAt: at(w.now()),
        archivedAt: null,
      } as const;
      const seal = await w.captured("ann", "a seal", filing(served, { place }));
      assert.deepEqual(letters(file, unmarked, open, unsafe, kept, seal), ["B", "B", "B", "B", "B", "B"]);

      for (const { document } of [paid, both, removed, page]) marked.add(document);
      value(w.act(ann, (tx) => (markUnprotected(w.hold, tx, leaky.document), { ok: true, value: true })));
      const after = ["C lowered", "C lowered", "B", "B", "C lowered", "C lowered", "C lowered"];
      // One told of as unprotected is marked, and unmarked, as any other.
      assert.deepEqual(letters(unsafe), ["C"]);
      marked.add(leaky.document);
      const all = () => letters(inner, file, unmarked, open, unsafe, kept, seal);
      assert.deepEqual(all(), after);
      for (const { document } of [paid, plain, both, leaky, page]) await w.purge(document);
      await forget(w, "ann", removed.document);
      // An expunging leaves nothing to ask of the one removed.
      marked.delete(removed.document);
      assert.deepEqual(all(), after);
      marked.delete(leaky.document);
      assert.deepEqual(letters(unsafe), ["C"]);
      await w.purge(inner.document);
      assert.deepEqual(letters(file), ["C lowered"]);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:m3nb22 — A count is a disclosure
  "whoever an archive is kept away from is told of a file of it as if it had come by no archive, until it is opened":
    async (state, env) => {
      const w = await started(state, env);
      const [ann, bo] = [await w.as("ann"), (w.here.keptAway.set("bo", [DUES]), await w.as("bo"))];
      const box = await w.captured("ann", "an archive", given({ limitedTo: [TIPS, DUES], letter: "B" }));
      const cutOf = (inside: string) => unpacked(box, inside, { limitedTo: [TIPS], member: ann.caller });
      const file = await w.captured("ann", "a file", given({ limitedTo: [TIPS], letter: "C" }));
      await w.again(SCHEDULER, "a file", cutOf("a.txt"));
      const only = await w.captured(SCHEDULER, "another file", cutOf("b.txt"));
      const told = async (who: string, { document }: Captured) => {
        const { letter, by } = value(gradeOf(w.capturing, await w.as(who), document));
        const { items } = value(await w.call(who, observationsOf, { document, after: null, limit: 9 }));
        const course = documentCourse(w.hold, await w.as(who), document)?.map((one) => "letter" in one && one.letter);
        return [letter, by, items.length, course];
      };
      assert.deepEqual(await told("ann", file), ["B", "ann", 1, ["C", "B"]]);
      assert.deepEqual(await told("bo", file), ["C", "ann", 0, ["C"]]);
      assert.deepEqual(await told("ann", only), ["B", "ann", 0, ["B"]]);
      assert.deepEqual(await told("bo", only), ["C", null, 0, ["C"]]);
      const other = await w.captured("ann", "another archive", given({ limitedTo: [TIPS, DUES], letter: "B" }));
      const last = await w.captured(SCHEDULER, "a last file", {
        ...cutOf("c.txt"),
        observed: unpacked(other).observed,
      });
      await w.purge(other.document);
      assert.deepEqual(await told("ann", last), ["B", "ann", 0, ["B"]]);
      assert.deepEqual(await told("bo", last), ["C", null, 0, ["C"]]);
      // Opened to the team, it is told of with all that its receipts state, as they are themselves.
      const open = (tx: Parameters<Parameters<typeof w.act>[1]>[0]) =>
        openDocuments(w.hold, tx, ann, [file.document], "They agreed.", null);
      value(w.act(ann, (tx) => (open(tx), { ok: true, value: true })));
      assert.deepEqual(await told("bo", file), await told("ann", file));
      assert.equal(receiptsOf(w.provenance, bo, file.capture).length, 2);
    },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "each table whose rows travel says which files they name, and a copy put back has every document due": async (
    state,
    env,
  ) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const one = await w.captured("ann", "minutes", given());
    const two = await w.captured("ann", "notes", given());
    const travelling = CAPTURE_PACKAGE.tables.filter(
      ({ exportClass }) => !["never", "leaves_locked"].includes(exportClass),
    );
    assert.deepEqual(
      Object.keys(CAPTURE_READINGS.tables),
      travelling.map(({ name }) => name),
    );
    const [row] = (w.held().document ?? []).map((held) => JSON.parse(held));
    assert.deepEqual(CAPTURE_READINGS.tables.document?.read(row, "corpus")?.names, [
      { held: "file", files: "captured", sha256: one.capture, size: 7 },
    ]);
    assert.deepEqual(
      CAPTURE_READINGS.tables.document?.read({ ...row, capture: null, bytes: null }, "corpus")?.names,
      [],
    );
    assert.equal(CAPTURE_READINGS.tables.document?.read({ ...row, bytes: "x" }, "corpus"), null);

    const { owner, rebuild } = captureRebuild(w.capturing);
    assert.equal(owner, CAPTURE_PACKAGE.name);
    assert.deepEqual(documentsDue(w.hold, null, 9).due, []);
    for (let i = 0; i < 2; i += 1) {
      for (let after = rebuild(null); after !== null; ) after = rebuild(after);
      assert.deepEqual(
        documentsDue(w.hold, null, 9).due.map(({ document }) => document),
        [one.document, two.document],
      );
    }
  },

  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  "in a copy put back a document says that a note was sent with it, and the note comes back with a part, but for what was removed":
    async (state, env) => {
      const old = await started(state, env);
      const knock = (receipt: string, note: string, limitedTo: Parameters<typeof given>[0] = {}) =>
        filing(
          {
            route: "doorbell",
            locator: { locator: "in_hand", custody: receipt },
            source: { source: "unnamed_sender", receipt },
          },
          { letter: "C", note, ...limitedTo },
        );
      const tip = await old.captured("ann", "a tip", knock("KNOCK-1", "Look at page 4."));
      await old.again("ann", "a tip", knock("KNOCK-2", "And at page 9."));
      const dues = await old.captured("ann", "of dues", knock("KNOCK-3", "For cy.", { limitedTo: [DUES] }));
      const gone = await old.captured("ann", "a slip", knock("KNOCK-4", "It is mine."));
      const purged = await old.captured("ann", "a list", knock("KNOCK-5", "Of names."));
      const plain = await old.captured("ann", "minutes", given());

      const offered = captureLocked(old.capturing);
      const before = offered.expungings();
      await old.purge(purged.document);
      const between = offered.expungings();
      assert.ok(between > before, "a purge of one document is counted");
      const words = (part: ReturnType<typeof offered.seen>) => part.map(({ row }) => row.words).sort();
      const ann = await old.as("ann");
      const part = offered.seen(ann);
      assert.deepEqual(words(part), ["And at page 9.", "For cy.", "It is mine.", "Look at page 4."]);
      assert.deepEqual(offered.seen({ ...ann, session: null, away: true }), part);
      assert.deepEqual(words(offered.seen(await old.as("bo"))), ["And at page 9.", "It is mine.", "Look at page 4."]);
      for (const [who, sees] of [["bo", true] as const, ["ai", false] as const, [SCHEDULER, false] as const]) {
        const ctx = await old.as(who);
        assert.deepEqual([offered.seesAny?.(ctx), offered.seen(ctx).length > 0], [sees, sees], who);
      }

      const copy = takeCopy(kernelStore, state, old.store, "@civicsmith/slice-export");
      await state.storage.deleteAll();
      const w = await started(state, env);
      putBack(kernelStore, w.store, "@civicsmith/slice-restore", copy);
      const told = async () => {
        const ctx = await w.as("bo");
        const seen = documentsSeen(w.hold, ctx, [tip.document, plain.document, dues.document]);
        const asked = { document: tip.document, after: null, limit: 9 };
        const { items } = value(await w.call("bo", observationsOf, asked));
        return [...seen.map((one) => (one === null ? "unseen" : one.note)), ...items.map(({ note }) => note)];
      };
      const notHere = { words: null };
      assert.deepEqual(await told(), [notHere, null, "unseen", notHere]);
      const back = captureLocked(w.capturing);
      assert.equal(back.expungings(), 0);
      assert.equal(back.seesAny?.(await w.as("ann")), false);
      await forget(w, "ann", gone.document);

      const [unread] = part.map((one) => ({ ...one, row: { ...one.row, since: "a later release" } }));
      assert.ok(unread);
      const opened = "2026-12-25T09:00:00.000Z" as Instant;
      assert.equal(back.putBack([...part, unread], opened), 1);
      assert.deepEqual(await told(), ["Look at page 4.", null, "unseen", "And at page 9."]);
      const held = w.held();
      assert.deepEqual([held.note?.length, held.noted?.length], [3, 3], "what was removed here stays gone");
      assert.equal(back.putBack(part, opened), 0);
      assert.deepEqual(w.held(), held);
      assert.equal(back.expungings(), 0, "the note of the slip was not here as that was removed");
      await forget(w, "ann", tip.document);
      assert.ok(back.expungings() > 0);
    },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a note kept before it was kept apart that one was sent is known to have been sent, and a source stands as it did":
    async (state, env) => {
      const name = value(parseStoreName(`team-${state.id.toString().toLowerCase()}`));
      const randomness = { fill: (bytes: Uint8Array): void => void crypto.getRandomValues(bytes) };
      const early = value(openStore(state.storage, name, { now: () => 0 }, randomness));
      const tables = CAPTURE_PACKAGE.tables
        .filter(({ name }) => name !== "noted" && name !== "source_told")
        .map((one) => value(declareTable({ ...one, migrations: one.migrations.slice(0, 1) } as never)));
      const store = value(bindPackage(early, { ...CAPTURE_PACKAGE, tables }));
      const note = tables.find((table) => table.name === "note") ?? assert.fail("there is no table of notes");
      const documents =
        tables.find((table) => table.name === "document") ?? assert.fail("there is no table of documents");
      const by = {
        producedBy: { component: CAPTURE_PACKAGE.name, version: "0.1.0" },
        actor: value(parseActor("ann")),
      };
      const insert = sql`INSERT INTO ${note} (arrival, document, words) VALUES ('an arrival', 'a document', 'Look.')`;
      value(transact(store, by, (tx) => run(tx, insert)));
      const stood = sql`INSERT INTO ${documents} (n, document, source_status, source_at, ever_limited) VALUES (1, 'a document', 'modified', 'then', 0)`;
      value(transact(store, by, (tx) => run(tx, stood)));
      const w = await started(state, env);
      assert.deepEqual(w.held().noted, [JSON.stringify({ arrival: "an arrival", document: "a document" })]);
      const [row] = w.held().document ?? [];
      assert.equal(JSON.parse(row ?? "{}").source_since, "then");
    },
});
