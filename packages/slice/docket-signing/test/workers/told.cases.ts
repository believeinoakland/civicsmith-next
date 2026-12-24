import assert from "node:assert/strict";
import { CAPTURE_PACKAGE, cutPaidAddress, expungeDocument } from "@civicsmith/intake-capture";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { askHold, sql, transact } from "@civicsmith/kernel-store";
import { CASE_FORMAT, orderedWords } from "@civicsmith/slice-case-document";
import { cite } from "@civicsmith/slice-content";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, DAY, DUES, project, TIPS, value } from "@civicsmith/world";
import { carried, type Paper, placed, published } from "@civicsmith/world/editions";
import { arrivedAt, bring, capture, capturingOf } from "@civicsmith/world/intake-capture";
import { threatsOf } from "@civicsmith/world/intake-file-safety";
import { contentsOf, paragraph } from "@civicsmith/world/slice-content";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  beforeDeletion,
  citationsMoved,
  DOCKET_SIGNING_PACKAGE,
  deleteForCause,
  enterCourtOrder,
  type OrderAsked,
  publishedLane,
} from "../../contract.ts";
import { runIn } from "../../src/state.ts";
import { UNDER_WAY } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { aCase, files, itemsOf, response, sent, signs, stateOf } from "./signing.ts";
import { signingOf, world } from "./world.ts";

const PAGE = "https://port.example.org/minutes";
const OWNED = { projects: { [TIPS]: project(["ann", "bo"], ["cy"]), [DUES]: project(["ann"], ["dee"]) } };
const all = (of: string) => ({ case: of, after: null, limit: 50 });

export const Cases = casesObject({
  // canon:kmjrr7 — For a published case, only its owners are told, once, and the case is never altered
  "a newer copy that changes a quoted passage is told once, to the owners who may see it, and to nobody else": async (
    s,
    env,
  ) => {
    const w = world(s, env, OWNED);
    const first = await capture(w, PAGE, "The lease was approved.\n\nNobody voted.\n\nThe clerk signed.\n");
    const papers: Paper[] = [];
    for (const para of [0, 1]) {
      const { chain } = value(await cite(contentsOf(w), await w.as("ann"), first.document, paragraph(para)));
      papers.push({ ...first, para, chain });
    }
    const { question } = await concluded(w, "Was it put to a vote?", "It was not", first.document);
    const about = { project: TIPS, question, papers: [papers[0] as Paper] };
    const one = await published(w, about);
    const told = async (who: string) =>
      (await w.items(who, DOCKET_SIGNING_PACKAGE)).filter(({ kind }) => kind.id === "docket-4");
    assert.deepEqual(await told("ann"), []);

    // Moved within its page, a passage stands as it stood.
    await capture(w, PAGE, "Notice.\n\nThe lease was approved.\n");
    assert.deepEqual([await told("ann"), (await w.done("ann", citationsMoved, all(one.case))).items], [[], []]);
    const gone = await capture(w, PAGE, "This page was removed by its publisher on Friday.\n");
    const [item, ...others] = await told("ann");
    assert.deepEqual([others, item?.summary.code], [[], "not_found"]);
    const { items, untold } = await w.done("bo", citationsMoved, all(one.case));
    assert.deepEqual(untold, []);
    assert.deepEqual(items, [
      {
        edition: 1,
        document: first.document,
        newer: gone.document,
        quoted: "The lease was approved.",
        survives: { grade: "not_found" },
      },
    ]);
    assert.deepEqual(await told("cy"), []);
    assert.equal(await w.refused("cy", citationsMoved, all(one.case)), "not_an_owner");

    // The next edition quotes it again, beside another passage: the pair the owners were told of raises no second.
    await published(w, { ...about, papers: [papers[0] as Paper] }, { of: one.case });
    await w.settle();
    assert.deepEqual(await told("ann"), []);
    assert.equal((await w.done("ann", citationsMoved, all(one.case))).items.length, 1);
    // Nor does an edition that states the document by another fingerprint, as where a copy of it travels.
    const sealed = {
      ...(papers[0] as Paper),
      bytes: bytesOf("a sealed fingerprint"),
      quoted: "The lease was approved.",
    };
    await published(w, { ...about, papers: [sealed] }, { of: one.case });
    await w.settle();
    assert.deepEqual(await told("ann"), []);
    assert.equal((await w.done("ann", citationsMoved, all(one.case))).items.length, 1);
    // One published on a page that had moved already is compared with every copy since. A passage the record doesn't hold
    // as the case cites it can't be, and each page says of which document.
    const paper = await bring(w, "The clerk signed.\n");
    const other = await published(w, { ...about, papers: [papers[1] as Paper, paper] });
    await w.settle();
    assert.equal((await told("bo")).length, 2);
    const page = await w.done("bo", citationsMoved, { ...all(other.case), limit: 1 });
    const last = await w.done("bo", citationsMoved, { ...all(other.case), limit: 1, after: page.next });
    assert.deepEqual([page.items.length, last.items.length, last.next], [1, 1, null]);
    const why = [{ document: paper.document, why: "words_not_kept" }];
    assert.deepEqual([page.untold, last.untold], [why, why]);

    // A page seen again at another address, where a passage cited was served before, is told of too.
    const elsewhere = `${PAGE}/may`;
    const old = await capture(w, elsewhere, "The board met in May.\n");
    const { chain } = value(await cite(contentsOf(w), await w.as("ann"), old.document, paragraph(0)));
    const third = await published(w, { ...about, papers: [{ ...old, chain }] });
    const again = await capture(w, elsewhere, "This page was removed by its publisher on Friday.\n");
    assert.equal(again.document, gone.document);
    await w.pass(DAY);
    assert.equal((await w.done("bo", citationsMoved, all(third.case))).items.length, 1);
    assert.equal((await told("bo")).length, 3);
  },

  // canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
  "a cited page whose history can't be read any more, or that is out of use, is told to the owners once as undetermined":
    async (s, env) => {
      const w = world(s, env, OWNED);
      const papers: Paper[] = [];
      for (const address of [`${PAGE}?for=june`, `${PAGE}/july`]) {
        const paper = await capture(w, address, `The lease of ${address} was approved.\n`);
        const { chain } = value(await cite(contentsOf(w), await w.as("ann"), paper.document, paragraph(0)));
        papers.push({ ...paper, chain });
      }
      const [june, july] = papers as [Paper, Paper];
      const { question } = await concluded(w, "Was it put to a vote?", "It was not", june.document as never);
      const one = await published(w, { project: TIPS, question, papers });
      await w.settle();
      const told = async (who: string) =>
        (await w.items(who, DOCKET_SIGNING_PACKAGE))
          .filter(({ kind }) => kind.id === "docket-4")
          .map(({ summary, detail }) => [summary.code, summary.values.why, detail.code]);
      assert.deepEqual(await told("ann"), []);

      const ctx = await w.as("ann");
      const at = arrivedAt(w, june.document) as Instant;
      const { store } = w.holds(CAPTURE_PACKAGE);
      const as = { producedBy: { component: CAPTURE_PACKAGE.name, version: "1.0.0" }, actor: ctx.caller };
      value(
        await askHold(store, { form: "whole" }, (hold) =>
          transact(store, as as never, (tx) =>
            cutPaidAddress(capturingOf(w), tx, hold, ctx, june.document as never, at, null),
          ),
        ),
      );
      await w.pass(DAY);
      const unread = ["undetermined", "history_unread", "newer_copies_unknown"];
      assert.deepEqual([await told("ann"), await told("bo"), await told("cy")], [[unread], [unread], []]);

      // The scanner, at its weekly look, finds something in a file that was in use.
      threatsOf(w).set(sha256(july.bytes as Uint8Array), ["Eicar-Signature"]);
      await w.pass(8 * DAY);
      const newer = await capture(w, `${PAGE}/july`, "This page was removed by its publisher on Friday.\n");
      await w.pass(8 * DAY);
      assert.deepEqual(await told("ann"), [unread, ["undetermined", "not_in_use", "newer_copy"]]);
      const { items, untold, of } = await w.done("ann", citationsMoved, all(one.case));
      assert.deepEqual(
        items.map((its) => [its.document, its.newer, its.survives]),
        [
          [june.document, null, { grade: "undetermined", why: "history_unread" }],
          [july.document, newer.document, { grade: "undetermined", why: "not_in_use" }],
        ],
      );
      assert.deepEqual([untold, of], [[], "copies_you_may_see"]);
    },

  // canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
  "a cited page is told of at once where its newer copy is held, where it goes out of use, and where it is expunged, which its item then doesn't name":
    async (s, env) => {
      const w = world(s, env, OWNED);
      const text = (of: string) => `The lease of ${of} was approved.\n`;
      const papers: Paper[] = [];
      for (const of of ["may", "june", "july"]) {
        const paper = await capture(w, `${PAGE}/${of}`, text(of));
        const { chain } = value(await cite(contentsOf(w), await w.as("ann"), paper.document, paragraph(0)));
        papers.push({ ...paper, chain });
      }
      const [may, june, july] = papers as [Paper, Paper, Paper];
      const { question } = await concluded(w, "Was it put to a vote?", "It was not", may.document as never);
      const moved = await capture(w, `${PAGE}/june`, `Notice.\n\n${text("june")}`);
      const one = await published(w, { project: TIPS, question, papers });
      await w.settle();
      const told = async () =>
        (await itemsOf(w, "bo", "docket-4")).map(({ summary, basis: { rests, derivation } }) => [
          summary.values.why,
          derivation?.shown,
          rests.flatMap(({ kind, id }) => (kind === "document" ? [id] : [])),
        ]);
      assert.deepEqual(await told(), []);

      const held = "This page was removed by its publisher on Friday.\n";
      threatsOf(w).set(sha256(held), ["Eicar-Signature"]);
      const newer = await capture(w, `${PAGE}/may`, held);
      const ofMay = ["there_held", false, [may.document, newer.document]];
      assert.deepEqual(await told(), [ofMay]);

      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeDocument, { document: july.document, ground, reason: "It may not be held." });
      await w.settle();
      const ofJuly = ["not_held", false, []];
      assert.deepEqual(await told(), [ofMay, ofJuly]);
      assert.equal((await w.done("bo", citationsMoved, all(one.case))).items.length, 2);

      // The scanner, at its weekly look, finds something in a cited file whose newer copy was compared long since.
      threatsOf(w).set(sha256(june.bytes as Uint8Array), ["Eicar-Signature"]);
      await w.pass(8 * DAY);
      assert.deepEqual(await told(), [ofMay, ofJuly, ["not_in_use", false, [june.document, moved.document]]]);
    },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an item about a case whose title an order withholds says so in the title's place": async (s, env) => {
    const w = world(s, env, OWNED);
    const one = await aCase(w);
    await files(w, response(one.case), one.paper.document);
    const title = async () => (await itemsOf(w, "ann", "docket-2")).map(({ subject }) => subject.title);
    assert.deepEqual(await title(), ["The harbor lease"]);
    const paper = await bring(w, "It is ordered.\n");
    const orders = async (entry: number, part: object) => {
      const asked = {
        place: "court_order",
        case: one.case,
        editions: 1,
        document: paper.document,
        origin: "The county court",
        carries: false,
        printed: null,
        order: { effect: "seal", parts: [part] },
        says: "A court ordered it.",
        drafted: null,
        filing: null,
      } as unknown as OrderAsked;
      await w.done("ann", enterCourtOrder, sent(await signs(w, asked)));
      assert.deepEqual(await title(), [orderedWords({ case: one.case, entry }, CASE_FORMAT)]);
    };
    await orders(1, { part: "field", edition: 1, at: "title" });
    // Of what withholds something of a whole edition, it is the order that withholds the whole.
    await orders(2, { part: "edition" });
  },

  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "a placing that stopped is told to the owners, and to who signed": async (s, env) => {
    const w = world(s, env, OWNED);
    const paper = await bring(w, "The Board approved the lease.\n");
    const { question } = await concluded(w, "Was it put to a vote?", "It was not", paper.document);
    const one = await published(w, { project: TIPS, question, papers: [paper] });
    const state = stateOf(w);
    const at = state.instant();
    const insert = sql`INSERT INTO ${UNDER_WAY} (placing, case_id, entry, place, asked_sha256, sha256, signer, at, stopped, stopped_at) VALUES ('DPLC-1', ${one.case}, 1, 'take_back', 'a', 'b', 'cy', ${at}, 'entry_stale', ${at})`;
    state.transact(null, (tx) => accept(runIn(tx, insert)));
    const told = async (who: string) => (await itemsOf(w, who, "docket-3")).map(({ id, case: of }) => [id, of]);
    const mine = ["docket-3:DPLC-1", { kind: "project", id: TIPS }];
    assert.deepEqual([await told("cy"), await told("bo")], [[["docket-3:DPLC-1", null]], [mine]]);
    assert.deepEqual(await told("dee"), []);
  },

  // canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
  "the lane gives a case's editions and entries by the days, and nothing an order withholds": async (s, env) => {
    const w = world(s, env, OWNED);
    const paper = await bring(w, "The Board approved the lease.\n");
    const board = await entity(w, "body", "The Port Board");
    const about = [{ entity: board }] as never;
    const { question } = await concluded(w, "Was it put to a vote?", "It was not", paper.document, { about });
    const asked = { project: TIPS, question, papers: [paper] };
    const one = await published(w, asked);
    const from = { who: "other", name: "Someone" } as const;
    const receipt = { kind: "receipt", shelf: "listed", from, received: "2026-12-22", reason: "It names a person." };
    await placed(w, one, receipt as never);
    await placed(w, one, receipt as never);
    const lane = async (over: readonly string[], until: string | null = null) =>
      value(publishedLane(signingOf(w))(await w.as("dee"), { over: over as never, from: null, to: until }));
    const told = async () => (await lane([board])).map(({ id, kind }) => [id.split("#")[1], kind]);
    const [edition, first] = await lane([board]);
    assert.deepEqual([edition?.concerns, edition?.cites, edition?.lane], [[board], [], "what_we_did"]);
    assert.deepEqual([first?.kind, first?.when?.value], ["entry_receipt", "2026-12-22"]);
    assert.deepEqual([await lane(["ENT-2026-9999"]), await lane([board], "2026-12-21")], [[], []]);

    const captured = {
      sha256: carried(w, "The order."),
      sealed: false,
      copy: null,
      origin: "Served by hand",
      grade: null,
      archived: null,
    };
    const order = { effect: "seal", parts: [{ part: "entry", entry: 1 }] };
    const says = "A court ordered it sealed.";
    const entered = { kind: "court_order", shelf: "listed", captured: { ...captured, carried: false }, order, says };
    await placed(w, one, entered as never, "ann", { brings: paper.document });
    const rest = [
      ["entry-1", "entry_withheld"],
      ["entry-2", "entry_receipt"],
      ["entry-2", "response_received"],
      ["entry-3", "entry_court_order"],
    ];
    assert.deepEqual(await told(), [["edition-1", "edition_published"], ...rest]);
    // What the case is about is known still once its one edition is withheld whole, and once it is deleted.
    const whole = { effect: "seal", parts: [{ part: "edition" }] };
    await placed(w, one, { ...entered, captured: { ...captured, carried: false }, order: whole } as never, "ann", {
      brings: paper.document,
    });
    assert.deepEqual(await told(), [["edition-1", "edition_published"], ...rest, ["entry-4", "entry_court_order"]]);
    const deletion = {
      place: "deletion",
      case: one.case,
      what: { edition: 1 },
      ground: { unlawful: [sha256(paper.bytes)] },
      reason: "It held what may not be held.",
    } as const;
    const { seen } = await w.done("ann", beforeDeletion, deletion);
    await w.done("ann", deleteForCause, { ...sent(await signs(w, deletion)), seen });
    assert.deepEqual(await told(), [
      ["edition-1", "edition_published"],
      ["edition-1", "edition_deleted"],
      ...rest,
      ["entry-4", "entry_court_order"],
      ["entry-5", "entry_deletion"],
    ]);
  },
});
