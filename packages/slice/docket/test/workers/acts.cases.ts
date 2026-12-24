// A filing as members see it, and what they do on it: who may end what the docket owes, what a redacted copy may stand
// for, and what is told of what was said before one did.
import assert from "node:assert/strict";
import { expungeDocument, limitToProjects, openToTeam } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, TIPS } from "@civicsmith/world";
import { placed, published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import {
  declineFiling,
  docketMovedAfter,
  type FilingStated,
  fileToDocket,
  filingFor,
  filings,
  filingsOwed,
  markPressure,
  readFiling,
  restateFiling,
  takeBackFiling,
} from "../../contract.ts";
import { fileIn } from "../../src/filing.ts";
import { State } from "../../src/state.ts";
import { ACT, FILING, MOVED, NOTE, REASON, SESSION, STATED } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { aCase, docketOf, fileOf, moves, NEIGHBOR, on, outcome, redacted, response, world, zipped } from "./world.ts";

const all = { case: null, stands: null, after: null, limit: 50 } as const;
const PLACING = "DPLC-2026-aaaaaaaaaaaaaaaa" as never;

export const Cases = casesObject({
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  "what the docket owes is ended by an owner alone, each act made on what was read": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const files = async (text: string, states: object, who = "bo") => {
      const { document } = await bring(w, text);
      return (await w.done(who, fileToDocket, { states: states as never, rests: on(document) })).filing;
    };
    const seenNow = async (filing: string) => ({ filing, seen: (await w.done("dee", readFiling, { filing })).seen });
    const reason = "It is another's.";
    const owed = await files("We disagree.", response(of));
    const read = await seenNow(owed);
    const other = { states: response(of, NEIGHBOR), why: reason, copy: null };
    assert.equal(await w.refused("bo", restateFiling, { ...read, ...other }), "owner_decides");
    assert.equal(await w.refused("bo", takeBackFiling, { ...read, reason }), "owner_decides");
    assert.equal(await w.refused("cy", takeBackFiling, { ...read, reason }), "not_the_filer");
    assert.equal(await w.refused("bo", declineFiling, { ...read, because: "redacted", reason }), "not_an_owner");
    for (const because of ["not_listed", "expunged"] as const)
      assert.equal(await w.refused("ann", declineFiling, { ...read, because, reason }), "must_be_listed");
    // Any member may correct what stays owed.
    const states = response(of, { contests: false });
    const corrected = await w.done("cy", restateFiling, { ...read, states, why: "They ask for nothing.", copy: null });
    assert.equal(corrected.stands.is, "to_place");
    assert.equal(await w.refused("ann", declineFiling, { ...read, because: "redacted", reason }), "filing_moved");
    const now = await seenNow(owed);
    assert.equal((await w.done("ann", declineFiling, { ...now, because: "redacted", reason })).stands.is, "declined");
    assert.equal(await w.refused("ann", takeBackFiling, { ...(await seenNow(owed)), reason }), "filing_settled");

    const order = { kind: "court_order", case: of, edition: 1, reason, received: "2026-12-22", origin: "By mail" };
    const ordered = await seenNow(await files("It is ordered.", { ...order, printed: null }));
    assert.equal(await w.refused("ann", declineFiling, { ...ordered, because: "redacted", reason }), "must_be_listed");
    const kept = await seenNow(
      await files("I live near.", response(of, { ...NEIGHBOR, where: { on: "record_only" } })),
    );
    assert.equal(await w.refused("ann", declineFiling, { ...kept, because: "not_listed", reason }), "filing_settled");
    assert.equal((await w.done("bo", takeBackFiling, { ...kept, reason })).stands.is, "taken_back");
  },

  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  // canon:343836 — A write over a stale base is never silently applied
  "a filing stands as its entry and the last act on it say, and is owed until it is listed or an owner ends it": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const one = await aCase(w);
    const docket = docketOf(w);
    const { document } = await bring(w, "We disagree.");
    const { filing } = await w.done("bo", fileToDocket, { states: response(one.case), rests: on(document) });
    const read = () => w.done("ann", readFiling, { filing });
    const told = async () => {
      const { stands, owed } = await read();
      return [stands, owed];
    };
    const { seen } = await read();
    await w.done("bo", markPressure, { filing, pressure: "legal", note: "They threaten a suit." });
    const goes = (its: string) => moves(w, filing, { did: "going_on", placing: PLACING, seen: its as never });
    assert.equal(goes(seen), "filing_moved");
    const now = (await read()).seen;
    assert.deepEqual([goes(now), goes(now)], ["accepted", "accepted"]);
    assert.deepEqual(await told(), [{ is: "placing", placing: PLACING }, true]);
    const during = { filing, seen: (await read()).seen, reason: "It is another's." };
    assert.equal(await w.refused("ann", takeBackFiling, during), "filing_settled");
    const other = "DPLC-2026-bbbbbbbbbbbbbbbb" as never;
    assert.equal(moves(w, filing, { did: "stopped", placing: other }), "accepted");
    assert.deepEqual(await told(), [{ is: "placing", placing: PLACING }, true]);
    assert.equal(moves(w, filing, { did: "stopped", placing: PLACING }), "accepted");
    assert.deepEqual(await told(), [{ is: "to_place" }, true]);

    // Stopped again, it isn't as it was the first time.
    const once = (await read()).seen;
    assert.equal(goes(once), "accepted");
    assert.equal(moves(w, filing, { did: "stopped", placing: PLACING }), "accepted");
    assert.equal(goes(once), "filing_moved");

    // Said before the entry is public, it isn't believed.
    assert.equal(goes((await read()).seen), "accepted");
    const by = (await w.as("ann")).caller;
    const isPlaced = { did: "placed", placing: PLACING, entry: 1, by, session: null } as const;
    assert.throws(() => moves(w, filing, isPlaced));
    await placed(w, one, { kind: "disclosure", shelf: "listed", says: "It came late.", captured: null });
    assert.deepEqual([moves(w, filing, isPlaced), moves(w, filing, isPlaced)], ["accepted", "accepted"]);
    assert.deepEqual(await told(), [{ is: "placed", entry: 1, takenBackBy: null }, false]);
    assert.equal((await read()).history.filter(({ did }) => did === "placed").length, 1);
    const owed = async () => (await filingsOwed(docket, await w.as("ann"), one.case, null, 1)).items;
    assert.deepEqual(await owed(), []);
    await placed(w, one, { kind: "take_back", shelf: "listed", entry: 1, reason: "It was listed twice." });
    assert.deepEqual(await told(), [{ is: "placed", entry: 1, takenBackBy: 2 }, true]);
    assert.deepEqual(
      (await owed()).map((due) => [due.filing, due.owed, due.from]),
      [[filing, true, "The Port Board"]],
    );
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a filing on a document the caller may not see is not there, in no list and no shorter page": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const docket = docketOf(w);
    const [open, closed] = [await bring(w, "We disagree."), await bring(w, "This is for you alone.")];
    await limit(w, closed.document, [TIPS]);
    const files = async (document: string) =>
      (await w.done("ann", fileToDocket, { states: response(of), rests: on(document) })).filing;
    const [seen, hidden] = [await files(open.document), await files(closed.document)];
    const page = async (who: string) => {
      const { items, next } = await w.done(who, filings, { ...all, limit: 1 });
      const due = await filingsOwed(docket, await w.as(who), of, null, 1);
      return [
        items.map(({ filing }) => filing),
        next !== null,
        due.items.map(({ filing }) => filing),
        due.next !== null,
      ];
    };
    assert.deepEqual(await page("dee"), [[seen], false, [seen], false]);
    assert.deepEqual(await page("bo"), [[hidden], true, [seen], true]);
    assert.equal(await w.refused("dee", readFiling, { filing: hidden }), "filing_unknown");
    assert.deepEqual(filingFor(docket, await w.as("dee"), hidden), { ok: false, code: "filing_unknown" });
    assert.deepEqual((await w.done("bo", readFiling, { filing: hidden })).bars, ["document_limited"]);
    // One that rests on an open document keeps that document open.
    const project = { documents: [open.document], projects: [TIPS], reason: "It was given in confidence." };
    assert.equal(await w.refused("ann", limitToProjects, project), "rests_elsewhere");
  },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a redacted copy that fewer may see takes no filing out of the others' sight": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const { document } = await bring(w, "The vote was held at a home.");
    await limit(w, document, [TIPS]);
    const copy = await redacted(w, document, "The vote was held.", "home_address", "as_original");
    await w.done("ann", openToTeam, { documents: [document], reason: "It is no secret now." });
    const states = outcome(of);
    const { filing } = await w.done("dee", fileToDocket, { states, rests: on(document) });
    const { seen } = await w.done("bo", readFiling, { filing });
    const narrower = { filing, seen, states, why: "A home stood in it.", copy };
    assert.equal(await w.refused("bo", restateFiling, narrower), "copy_not_fitting");
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  "one copy of two documents takes the place of either, and a filing is found by each document it rested on": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const one = await aCase(w);
    await published(w, one.about, { of: one.case });
    const [first, second] = [await bring(w, "A home. The vote."), await bring(w, "The vote. A home.")];
    const copy = await redacted(w, first.document, "The vote.");
    w.clock.advance(1000);
    assert.equal(await redacted(w, second.document, "The vote."), copy);
    const files = async (document: string, edition: number) => {
      const states = outcome(one.case, { edition });
      return { filing: (await w.done("bo", fileToDocket, { states, rests: on(document) })).filing, states };
    };
    const restates = async (filing: string, edition: number, of: string | null) => {
      const { seen } = await w.done("bo", readFiling, { filing });
      return { filing, seen, states: outcome(one.case, { edition }), why: "A home stood in it.", copy: of };
    };
    const [ofFirst, ofSecond] = [await files(first.document, 1), await files(second.document, 2)];
    await w.done("bo", restateFiling, await restates(ofFirst.filing, 1, copy));
    await w.done("bo", restateFiling, await restates(ofSecond.filing, 2, copy));
    const third = await bring(w, "The lease ended at a home.");
    const [covered, whole] = [await files(third.document, 1), await files(third.document, 2)];
    const itsCopy = await redacted(w, third.document, "The lease ended.");
    await w.done("bo", restateFiling, await restates(covered.filing, 1, itsCopy));
    // Whichever of the two is restated.
    for (const [filing, edition] of [
      [covered.filing, 2],
      [whole.filing, 1],
    ] as const)
      assert.equal(await w.refused("bo", restateFiling, await restates(filing, edition, null)), "filed_already");
  },

  // canon:yq4kcs — Only the submitter redacts its own material
  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  "a redacted copy takes the place of a document the team adds, and of nothing another sent": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const toCover = outcome(of, { printed: { is: "to_cover" } });
    const whole = await bring(w, "Dear neighbor, of a home. The vote was held.");
    const letter = await bring(w, "We disagree, at a home.");
    const [ofWhole, ofLetter] = [
      await redacted(w, whole.document, "Dear neighbor. The vote was held."),
      await redacted(w, letter.document, "We disagree."),
    ];
    const restates = async (document: string, states: FilingStated, copy: string, over: object = {}) => {
      const { filing } = await w.done("bo", fileToDocket, { states, rests: on(document) });
      const { seen } = await w.done("bo", readFiling, { filing });
      return { filing, seen, states: { ...states, ...over } as FilingStated, why: "A home stood in it.", copy };
    };
    const asked = await restates(whole.document, toCover, ofWhole, { printed: { is: "covered" } });
    assert.equal(await w.refused("bo", restateFiling, { ...asked, copy: ofLetter }), "copy_not_fitting");
    await w.done("bo", restateFiling, asked);
    const now = await w.done("bo", readFiling, { filing: asked.filing });
    assert.equal(now.document, ofWhole);
    assert.ok(!now.bars.includes("home_to_cover"));
    const original = { states: toCover, rests: on(whole.document) };
    assert.equal(await w.refused("dee", fileToDocket, original), "filed_already");
    const theirs = await restates(letter.document, response(of), ofLetter);
    assert.equal(await w.refused("ann", restateFiling, theirs), "copy_not_fitting");

    // The copy stays the project's and the document is opened: who doesn't see the filing isn't told that there is one.
    const alone = await bring(w, "The vote was held at a home.");
    await limit(w, alone.document, [TIPS]);
    const itsCopy = await redacted(w, alone.document, "The vote was held.", "home_address", "as_original");
    const closed = await restates(alone.document, toCover, itsCopy, { printed: { is: "covered" } });
    await w.done("bo", restateFiling, closed);
    await w.done("ann", openToTeam, { documents: [alone.document], reason: "It is no secret now." });
    assert.equal(await w.refused("dee", readFiling, { filing: closed.filing }), "filing_unknown");
    const again = { states: toCover, rests: on(alone.document) };
    assert.equal(await w.refused("bo", fileToDocket, again), "filed_already");
    await w.done("dee", fileToDocket, again);

    // Nor is it filed on one from the start; but a statement fetched signed in may leave out a key to that session.
    const { inPlaceOf, ...said } = response(of);
    const statement = { ...said, kind: "statement" } as unknown as FilingStated;
    const reaction = { ...said, ...NEIGHBOR, kind: "reaction", summary: null, homeDetails: undefined };
    const { homeDetails, ...elsewhere } = reaction;
    const files = (states: unknown, document: string) =>
      ({ states: states as FilingStated, rests: on(document) }) as const;
    for (const states of [response(of), statement, elsewhere])
      assert.equal(await w.refused("bo", fileToDocket, files(states, ofLetter)), "copy_not_fitting");
    const page = await bring(w, "We disagree. Session 4711. A home.");
    const [keyless, homeless] = [
      await redacted(w, page.document, "We disagree. A home.", "security"),
      await redacted(w, page.document, "We disagree. Session 4711."),
    ];
    assert.equal(await w.refused("bo", fileToDocket, files(statement, keyless)), "copy_not_fitting");
    const arrivals = s.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%intake_capture%_arrival'")
      .one();
    s.storage.sql.exec(`UPDATE "${String(arrivals.name)}" SET came = 'own_browser' WHERE document = ?`, page.document);
    assert.equal(await w.refused("bo", fileToDocket, files(statement, homeless)), "copy_not_fitting");
    assert.equal(await w.refused("bo", fileToDocket, files(response(of), keyless)), "copy_not_fitting");
    await w.done("bo", restateFiling, await restates(page.document, statement, keyless));
    // It may have been said before the edition was published, as no response to it can have come.
    const earlier = { received: "2026-12-19" };
    const speech = await bring(w, "The Board said so in public.");
    await w.done("bo", fileToDocket, files({ ...statement, ...earlier }, speech.document));
    const early = files(response(of, earlier), speech.document);
    assert.equal(await w.refused("bo", fileToDocket, early), "day_malformed");
  },

  // canon:yq4kcs — Only the submitter redacts its own material
  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  "what was taken out of an archive counts for a file cut from its copy, and a file of an archive never takes its place":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const { inPlaceOf, ...said } = response(of);
      const statement = { ...said, kind: "statement" } as unknown as FilingStated;
      const arrivals = s.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%intake_capture%_arrival'")
        .one();
      for (const removes of ["security", "home_address"]) {
        const whole = await bring(w, await zipped(bytesOf(`We disagree. ${removes}`)), { name: "page.txt.gz" });
        await w.settle();
        s.storage.sql.exec(
          `UPDATE "${String(arrivals.name)}" SET came = 'own_browser' WHERE document = ?`,
          whole.document,
        );
        const copy = await redacted(w, whole.document, await zipped(bytesOf(`We disagree, ${removes}.`)), removes);
        const files = { states: statement, rests: on(await fileOf(w, copy)) };
        if (removes === "security") await w.done("bo", fileToDocket, files);
        else assert.equal(await w.refused("bo", fileToDocket, files), "copy_not_fitting");
      }

      // The one file of what they sent, which the team makes the copy: all else of the archive would be left out.
      const text = "We disagree, and enclose this.";
      const { document } = await bring(w, await zipped(bytesOf(text)), { name: "letter.txt.gz" });
      await w.settle();
      const copy = await redacted(w, document, text);
      assert.equal(copy, await fileOf(w, document));
      const states = response(of);
      const { filing } = await w.done("bo", fileToDocket, { states, rests: on(document) });
      const { seen } = await w.done("bo", readFiling, { filing });
      const restates = { filing, seen, states, why: "It is shorter.", copy };
      assert.equal(await w.refused("ann", restateFiling, restates), "copy_not_fitting");
    },

  // canon:yq4kcs — Only the submitter redacts its own material
  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  "one copy of two statements stands for the one it leaves only a key out of, whichever was redacted first": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const { inPlaceOf, ...said } = response(of);
    const statement = { ...said, kind: "statement" } as unknown as FilingStated;
    const arrivals = s.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%intake_capture%_arrival'")
      .one();
    for (const [text, isKeyFirst] of [
      ["We disagree.", true],
      ["We disagree still.", false],
    ] as const) {
      const keyed = await bring(w, `${text} Session 4711.`);
      const homed = await bring(w, `${text} 12 Oak Street.`);
      for (const { document } of [keyed, homed])
        s.storage.sql.exec(`UPDATE "${String(arrivals.name)}" SET came = 'own_browser' WHERE document = ?`, document);
      const makes = [
        () => redacted(w, keyed.document, text, "security"),
        () => redacted(w, homed.document, text, "home_address"),
      ];
      const copies: string[] = [];
      for (const make of isKeyFirst ? makes : makes.reverse()) copies.push(await make());
      const [copy, same] = copies;
      assert.ok(copy !== undefined && copy === same);
      const restates = async (document: string) => {
        const { filing } = await w.done("bo", fileToDocket, { states: statement, rests: on(document) });
        const { seen } = await w.done("bo", readFiling, { filing });
        return { filing, seen, states: statement, why: "It is safer so.", copy };
      };
      assert.equal(await w.refused("bo", restateFiling, await restates(homed.document)), "copy_not_fitting");
      await w.done("bo", restateFiling, await restates(keyed.document));
    }
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what was said while a project alone saw a filing isn't opened by its redacted copy, and only the first document's purge takes the filing":
    async (s, env) => {
      const w = world(s, env);
      const { case: of } = await aCase(w);
      const order = await bring(w, "It is ordered of Jane Roe.");
      await limit(w, order.document, [TIPS]);
      const states = {
        kind: "court_order",
        case: of,
        edition: 1,
        reason: "It names Jane Roe.",
        received: "2026-12-22",
        origin: "By mail",
        printed: { is: "to_cover" },
      } as unknown as FilingStated;
      const { filing } = await w.done("ann", fileToDocket, { states, rests: on(order.document) });
      await w.done("ann", markPressure, { filing, pressure: "legal", note: "They threaten Jane Roe." });
      assert.equal(await w.refused("dee", readFiling, { filing }), "filing_unknown");
      const [first, second] = [
        await redacted(w, order.document, "It is ordered."),
        await redacted(w, order.document, "Ordered."),
      ];
      // An original no longer held is still known as the copy's.
      const removed = {
        document: order.document,
        ground: { ground: "unlawful_to_hold" },
        reason: "It may not be held.",
      };
      await w.done("ann", expungeDocument, removed as never);
      const restates = async (copy: string) => {
        const { seen } = await w.done("ann", readFiling, { filing });
        const again = { ...states, reason: "It binds the team.", printed: { is: "covered" } } as FilingStated;
        await w.done("ann", restateFiling, { filing, seen, states: again, why: "A name stood in it.", copy });
      };
      await restates(first);
      const told = async (who: string) => {
        const { history, pressure, document } = await w.done(who, readFiling, { filing });
        return [history.map(({ reason }) => reason), pressure?.kind, pressure?.note, document];
      };
      const [filed, note, why] = ["It names Jane Roe.", "They threaten Jane Roe.", "A name stood in it."];
      assert.deepEqual(await told("dee"), [[null, null, why], "legal", null, first]);
      assert.deepEqual(await told("ann"), [[filed, note, why], "legal", note, first]);

      await w.purge(first);
      assert.equal(await w.refused("dee", readFiling, { filing }), "filing_unknown");
      const { owed, bars, document } = await w.done("ann", readFiling, { filing });
      assert.deepEqual([owed, bars.includes("document_gone"), document], [true, true, null]);
      await restates(second);
      assert.equal((await w.done("dee", readFiling, { filing })).document, second);

      await w.purge(order.document);
      assert.deepEqual((await w.done("ann", filings, all)).items, []);
      const state = State.of(docketOf(w));
      for (const table of [FILING, ACT, STATED, REASON, NOTE, SESSION, MOVED])
        assert.deepEqual(state.rows(sql`SELECT * FROM ${table}`), []);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "what was said on a redacted copy that is purged is told to nobody, though the first document is open": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const { document } = await bring(w, "The vote was held at a home.");
    await limit(w, document, [TIPS]);
    const copy = await redacted(w, document, "The vote was held.", "home_address", "as_original");
    const { filing } = await w.done("bo", fileToDocket, { states: outcome(of), rests: on(document) });
    const seenNow = async () => ({ filing, seen: (await w.done("bo", readFiling, { filing })).seen });
    const secret = outcome(of, { says: "SECRET says", reason: "SECRET reason" });
    await w.done("bo", restateFiling, { ...(await seenNow()), states: secret, why: "SECRET why", copy });
    const declined = { ...(await seenNow()), because: "not_listed", reason: "SECRET end" } as const;
    await w.done("ann", declineFiling, declined);
    await w.done("ann", openToTeam, { documents: [document], reason: "It is no secret now." });
    assert.equal(await w.refused("dee", readFiling, { filing }), "filing_unknown");
    await w.purge(copy);
    const dee = await w.as("dee");
    const told = [
      await w.done("dee", readFiling, { filing }),
      (await w.done("dee", filings, all)).items,
      filingFor(docketOf(w), dee, filing),
    ];
    assert.ok(!JSON.stringify(told).includes("SECRET"));
    const { states, removed, stands, bars } = await w.done("dee", readFiling, { filing });
    assert.deepEqual([states, removed, stands.is, bars], [null, null, "declined", ["document_gone"]]);
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a link to a filing the caller may not see is neither told nor lost": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w, { people: ["Ada Voss"] });
    // The receipted one was taken back since, and its document limited.
    const state = State.of(docketOf(w));
    const ann = await w.as("ann");
    const [closed, resent] = [await bring(w, "Ada did it."), await bring(w, "She did it.")];
    const makes = (document: Id<string>, inPlaceOf: string | null) => {
      const on = { project: TIPS, document, item: null, came: null, suggestion: null, found: "member" } as const;
      const states = response(of, { inPlaceOf });
      const made = state.transact(ann, (tx) => accept(fileIn(state, tx, ann, { states, ...on })));
      return made.ok ? made.value : assert.fail("it is filed");
    };
    const received = makes(closed.document, null);
    const { seen: before } = await w.done("ann", readFiling, { filing: received });
    await w.done("ann", takeBackFiling, { filing: received, seen: before, reason: "It was listed wrongly." });
    await limit(w, closed.document, [TIPS]);
    const filing = makes(resent.document, received);
    const linkOf = async (who: string) => {
      const { states } = await w.done(who, readFiling, { filing });
      return states?.kind === "response" ? states.inPlaceOf : assert.fail("it is a response");
    };
    assert.deepEqual([await linkOf("ann"), await linkOf("dee")], [received, null]);
    for (const [who, inPlaceOf] of [
      ["dee", null],
      ["ann", received],
    ] as const) {
      const { seen } = await w.done(who, readFiling, { filing });
      const states = response(of, { inPlaceOf, origin: "Their letter" });
      await w.done(who, restateFiling, { filing, seen, states, why: "It was a letter.", copy: null });
      assert.equal(await linkOf("ann"), received);
    }
    // Corrected in whom it is from, it stands in place of nothing of another's, and nothing tells of the link.
    const { seen } = await w.done("dee", readFiling, { filing });
    const states = response(of, { from: { who: "subject", name: "Ada Voss" } });
    await w.done("dee", restateFiling, { filing, seen, states, why: "She sent it.", copy: null });
    assert.equal(await linkOf("ann"), null);
  },

  // canon:3r4djs — How responses are found and placed after publication
  // canon:2ch1t7 — Pressure is evidence
  "what is done on a filing that others act on is told in order, and the filing keeps why": async (s, env) => {
    const w = world(s, env);
    const { case: of } = await aCase(w);
    const { document } = await bring(w, "We disagree.");
    const { filing } = await w.done("bo", fileToDocket, { states: response(of), rests: on(document) });
    const marks = (pressure: "legal" | null, note: string) => w.done("cy", markPressure, { filing, pressure, note });
    assert.equal((await marks(null, "There is none.")).pressure, null);
    assert.equal((await marks("legal", "They threaten a suit.")).pressure?.note, "They threaten a suit.");
    assert.equal((await marks(null, "They took it back.")).pressure, null);
    const { seen } = await w.done("ann", readFiling, { filing });
    await w.done("ann", takeBackFiling, { filing, seen, reason: "It is no response." });
    const moved: unknown[] = [];
    for (let after = null as Parameters<typeof docketMovedAfter>[1]; ; ) {
      const page = docketMovedAfter(docketOf(w), after, 1);
      if (page.moved.length === 0) break;
      for (const one of page.moved) moved.push(one.happened === "contests" ? one.stands : one.kind);
      after = page.next;
    }
    assert.deepEqual(moved, [true, "legal", null, false]);
    const { history } = await w.done("ann", readFiling, { filing });
    assert.deepEqual(
      history.map(({ did, reason }) => [did, reason]),
      [
        ["filed", "They answered us."],
        ["marked_pressure", "They threaten a suit."],
        ["unmarked_pressure", "They took it back."],
        ["taken_back", "It is no response."],
      ],
    );
  },
});
