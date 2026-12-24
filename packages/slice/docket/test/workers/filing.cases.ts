import assert from "node:assert/strict";
import {
  approveRedaction,
  beginUpload,
  expungeDocument,
  putUploadPart,
  redactDocument,
} from "@civicsmith/intake-capture";
import { fileItem, inboxItem } from "@civicsmith/intake-sources";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, id, STRANGER, TIPS, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { concluded } from "@civicsmith/world/slice-inquiry";
import {
  declineFiling,
  docketMovedAfter,
  type FilingStated,
  fileFor,
  fileToDocket,
  filings,
  markPressure,
  readFiling,
  restateFiling,
  sendToDocket,
  takeBackFiling,
} from "../../contract.ts";
import { fileIn } from "../../src/filing.ts";
import { State } from "../../src/state.ts";
import { ACT, FILING, MOVED, NOTE, REASON, SESSION, STATED } from "../../src/tables.ts";
import { accept, refuse } from "../../src/values.ts";
import { docketOf, world } from "./world.ts";

async function aCase(w: World, people: readonly string[] = []) {
  const paper = await bring(w, "The Board approved the lease.\n");
  const { question } = await concluded(w, "Was it put to a vote?", "It was not", paper.document as never);
  return (await published(w, { project: TIPS, question, papers: [paper], people })).case;
}
const response = (of: string, over: object = {}) =>
  ({
    kind: "response",
    case: of,
    edition: 1,
    reason: "They answered us.",
    from: { who: "subject", name: "The Port Board" },
    received: "2026-12-22",
    origin: "A letter to the team",
    contests: true,
    namesPrivatePerson: false,
    where: { on: "public" },
    inPlaceOf: null,
    homeDetails: "none",
    ...over,
  }) as unknown as FilingStated & { readonly kind: "response" };
const NEIGHBOR = { from: { who: "other", name: "A neighbor" } };
const stated = {
  evidence: "document",
  letter: "B",
  weighing: { classification: "fact", criticality: "supporting" },
} as const;
const sends = async (w: World, of: string, over: object = {}) => {
  const letter = { case: of, edition: 1, as: "subject", name: "The Port Board", handed: { text: "We disagree." } };
  return (await w.done(STRANGER, sendToDocket, { ...letter, contact: null, ...over } as never)).receipt;
};
const statusOf = async (w: World, item: string) => (await w.done("dee", inboxItem, { item })).status;
const all = { case: null, stands: null, after: null, limit: 50 } as const;
/** What was refused, and what it names. */
const refusal = async (asked: Promise<unknown>) => {
  const { code, items } = (await asked) as { code: string; items?: readonly string[] };
  return [code, items];
};

/** A redacted copy of a document that the project may hold alone, approved for the whole team. */
const redacted = async (w: World, document: Id<string>, text: string, removes = "home_address") => {
  const bytes = bytesOf(text);
  const file = { sha256: sha256(bytes), bytes: bytes.length, name: "copy.txt", mediaType: null, limitedTo: null };
  const arrival = { came: "given", from: "me", where: null };
  const purpose = { question: null, project: null };
  const { upload } = await w.done("ann", beginUpload, { ...file, ...stated, arrival, purpose } as never);
  await w.done("ann", putUploadPart, { upload, index: 0, bytes });
  const removals = [{ place: { at: "page", page: 0 }, class: removes, reason: "A home." }];
  const copy = { made: "by_member", upload };
  const { redaction } = await w.done("ann", redactDocument, { document, removals, copy } as never);
  await w.settle();
  const { approved } = await w.done("ann", approveRedaction, {
    redaction,
    copyTo: "team",
    reason: "It is covered.",
  });
  await w.settle();
  return approved?.document ?? assert.fail("it was approved");
};

export const Cases = casesObject({
  "what was sent is filed once: by two at once, and wherever the instance was stopped": async (s, env) => {
    const w = world(s, env);
    const of = await aCase(w);
    const state = State.of(docketOf(w));
    const files = (item: string, over: object = {}) => ({ states: response(of, over), rests: { item, stated } });
    const both = async (item: string) => {
      const [one, two] = await Promise.all([
        w.done("bo", fileToDocket, files(item)),
        w.done("dee", fileToDocket, files(item)),
      ]);
      assert.equal(one.filing, two.filing);
      return one.filing;
    };

    const first = await sends(w, of);
    const filed = await both(first);
    const read = await w.done("dee", readFiling, { filing: filed });
    assert.deepEqual([read.found, read.item, read.owed, read.stands.is], ["sent", first, true, "to_place"]);
    assert.equal(await statusOf(w, first), "handled");

    // Stopped once its document was made: the same document is filed.
    const second = await sends(w, of, { handed: { text: "We still disagree." } });
    const ctx = await w.as("bo");
    const purpose = { question: null, project: null };
    const made = await fileItem(state.inbox?.response as never, ctx, second, { ...stated, purpose, limitedTo: null });
    assert.ok(made.ok);
    const { document } = made.value;
    const { filing: again } = await w.done("dee", fileToDocket, files(second));
    assert.equal((await w.done("dee", readFiling, { filing: again })).document, document);

    // Stopped before the inbox was told: it is answered as it was filed, and the inbox is told now.
    const third = await sends(w, of, { handed: { text: "For the last time." } });
    const its = await bring(w, "For the last time.");
    const on = { document: its.document, item: third, came: null, suggestion: null, found: "sent" } as const;
    const kept = state.transact(ctx, (tx) =>
      accept(fileIn(state, tx, ctx, { states: response(of), project: TIPS, ...on })),
    );
    assert.equal(await statusOf(w, third), "new");
    assert.equal((await w.done("cy", fileToDocket, files(third, { reason: "Mine." }))).filing, kept.ok && kept.value);
    assert.equal(await statusOf(w, third), "handled");
    assert.equal((await w.done("dee", filings, all)).items.length, 3);

    // Taken back, it is filed again from its document.
    const taken = { filing: filed, seen: read.seen, reason: "It was filed on the wrong day." };
    await w.done("ann", takeBackFiling, taken);
    const anew = await both(first);
    assert.notEqual(anew, filed);
    assert.equal((await w.done("dee", readFiling, { filing: anew })).document, read.document);
  },

  "a claim of standing is let go by an owner alone, and nothing sent is stranded by a refusal": async (s, env) => {
    const w = world(s, env);
    const of = await aCase(w);
    const claimed = await sends(w, of);
    const files = (item: string, over: object = {}) => ({ states: response(of, over), rests: { item, stated } });
    assert.equal(await w.refused("bo", fileToDocket, files(claimed, NEIGHBOR)), "owner_decides");
    assert.equal(await w.refused("ann", fileToDocket, files(claimed, { edition: 2 })), "submission_other");
    assert.equal(
      await w.refused("bo", fileToDocket, files(claimed, { where: { on: "record_only" } })),
      "must_be_listed",
    );
    const filed = await w.done("bo", fileToDocket, files(claimed));

    // The same again: a claim waits for an owner; what claims nothing, which nobody could discard now, is recorded.
    const again = await sends(w, of);
    assert.deepEqual(await refusal(w.ask("bo", fileToDocket, files(again))), ["filed_already", [filed.filing]]);
    assert.equal(await statusOf(w, again), "new");
    const unclaimed = await sends(w, of, { as: "other" });
    assert.equal(await w.refused("bo", fileToDocket, files(unclaimed)), "filed_already");
    assert.equal(await statusOf(w, unclaimed), "handled");
    assert.equal(await w.refused("bo", fileToDocket, files(unclaimed)), "submission_standing");

    const closed = await bring(w, "For the project alone.");
    await limit(w, closed.document, [TIPS]);
    const rests = { document: closed.document };
    assert.equal(await w.refused("dee", fileToDocket, { states: response(of), rests }), "document_unknown");
  },

  "what the docket owes is ended by an owner alone, each act made on what was read": async (s, env) => {
    const w = world(s, env);
    const of = await aCase(w);
    const files = async (text: string, states: object, who = "bo") => {
      const { document } = await bring(w, text);
      return (await w.done(who, fileToDocket, { states: states as never, rests: { document } })).filing;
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

  "a redacted copy takes the place of a document the team adds, and of nothing another sent": async (s, env) => {
    const w = world(s, env);
    const of = await aCase(w);
    const outcome = {
      kind: "outcome",
      case: of,
      edition: 1,
      reason: "It came.",
      outcome: "success",
      on: "2026-12-22",
      says: "The lease was put to a vote.",
      drafted: null,
      origin: "By mail",
      printed: { is: "to_cover" },
    } as unknown as FilingStated;
    const whole = await bring(w, "Dear neighbor, of a home. The vote was held.");
    const letter = await bring(w, "We disagree, at a home.");
    const [ofWhole, ofLetter] = [
      await redacted(w, whole.document, "Dear neighbor. The vote was held."),
      await redacted(w, letter.document, "We disagree."),
    ];
    const restates = async (document: string, states: FilingStated, copy: string, over: object = {}) => {
      const { filing } = await w.done("bo", fileToDocket, { states, rests: { document } });
      const { seen } = await w.done("bo", readFiling, { filing });
      return { filing, seen, states: { ...states, ...over } as FilingStated, why: "A home stood in it.", copy };
    };
    const asked = await restates(whole.document, outcome, ofWhole, { printed: { is: "covered" } });
    assert.equal(await w.refused("bo", restateFiling, { ...asked, copy: ofLetter }), "copy_not_fitting");
    await w.done("bo", restateFiling, asked);
    const now = await w.done("bo", readFiling, { filing: asked.filing });
    assert.equal(now.document, ofWhole);
    assert.ok(!now.bars.includes("home_to_cover"));
    const original = { states: outcome, rests: { document: whole.document } };
    assert.equal(await w.refused("dee", fileToDocket, original), "filed_already");
    const theirs = await restates(letter.document, response(of), ofLetter);
    assert.equal(await w.refused("ann", restateFiling, theirs), "copy_not_fitting");

    // Nor is it filed on one from the start; but a statement fetched signed in may leave out a key to that session.
    const { inPlaceOf, ...said } = response(of);
    const statement = { ...said, kind: "statement" } as unknown as FilingStated;
    const reaction = { ...said, ...NEIGHBOR, kind: "reaction", summary: null, homeDetails: undefined };
    const { homeDetails, ...elsewhere } = reaction;
    const files = (states: unknown, document: string) =>
      ({ states: states as FilingStated, rests: { document } }) as const;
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

  "what was said while a project alone saw a filing isn't opened by its redacted copy, and only the first document's purge takes the filing":
    async (s, env) => {
      const w = world(s, env);
      const of = await aCase(w);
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
      const { filing } = await w.done("ann", fileToDocket, { states, rests: { document: order.document } });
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

  "a name with a hyphen is found, and a link to a filing the caller may not see is neither told nor lost": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const of = await aCase(w, ["Ada Winston-Salem"]);
    const from = (name: string) => ({ from: { who: "subject", name } });
    const paper = await bring(w, "We disagree.");
    const files = (over: object) => ({ states: response(of, over), rests: { document: paper.document } });
    assert.equal(await w.refused("bo", fileToDocket, files(from("Jean-Luc"))), "not_named_in_case");
    await w.done("bo", fileToDocket, files(from("Ada Winston-Salem")));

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
  },

  "a filing made in another package's commit stands or falls with it, and what it moves is told in order": async (
    s,
    env,
  ) => {
    const w = world(s, env);
    const of = await aCase(w);
    const docket = docketOf(w);
    const state = State.of(docket);
    const { document } = await bring(w, "We disagree.");
    const bo = await w.as("bo");
    const inOne = (lands: boolean) =>
      state.transact(bo, (tx) => {
        const filed = fileFor(docket, tx, bo, response(of), id(document));
        assert.ok(filed.ok);
        return lands ? filed : refuse("filing_unknown");
      });
    inOne(false);
    assert.deepEqual((await w.done("bo", filings, all)).items, []);
    const filed = inOne(true);
    assert.ok(filed.ok);
    const { filing } = filed.value;
    const marks = (pressure: "legal" | null, note: string) => w.done("cy", markPressure, { filing, pressure, note });
    assert.equal((await marks(null, "There is none.")).pressure, null);
    assert.equal((await marks("legal", "They threaten a suit.")).pressure?.note, "They threaten a suit.");
    assert.equal((await marks(null, "They took it back.")).pressure, null);
    const { seen } = await w.done("ann", readFiling, { filing });
    await w.done("ann", takeBackFiling, { filing, seen, reason: "It is no response." });
    const moved: unknown[] = [];
    for (let after = null as Parameters<typeof docketMovedAfter>[1]; ; ) {
      const page = docketMovedAfter(docket, after, 1);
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
