import assert from "node:assert/strict";
import { CAPTURE_PACKAGE, cutPaidAddress } from "@civicsmith/intake-capture";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { askHold, sql, transact } from "@civicsmith/kernel-store";
import { cite } from "@civicsmith/slice-content";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, project, SECOND, STRANGER, TIPS, value } from "@civicsmith/world";
import { carried, type Paper, placed, published } from "@civicsmith/world/editions";
import { arrivedAt, bring, capture, capturingOf } from "@civicsmith/world/intake-capture";
import { threatsOf } from "@civicsmith/world/intake-file-safety";
import { contentsOf, paragraph } from "@civicsmith/world/slice-content";
import { concluded } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { citationsMoved, DOCKET_PACKAGE, publishedLane, sendToDocket } from "../../contract.ts";
import { runIn, State } from "../../src/state.ts";
import { UNDER_WAY } from "../../src/tables.ts";
import { accept } from "../../src/values.ts";
import { nothingLate } from "./signing.ts";
import { docketOf, world } from "./world.ts";

const PAGE = "https://port.example.org/minutes";
const OWNED = { projects: { [TIPS]: project(["ann", "bo"], ["cy"]), [DUES]: project(["ann"], ["dee"]) } };
const all = (of: string) => ({ case: of, after: null, limit: 50 });

export const Cases = casesObject({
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
      (await w.items(who, DOCKET_PACKAGE)).filter(({ kind }) => kind.id === "docket-4");
    assert.deepEqual(await told("ann"), []);

    // Moved within its page, a passage stands as it stood.
    await capture(w, PAGE, "Notice.\n\nThe lease was approved.\n");
    assert.deepEqual([await told("ann"), (await w.done("ann", citationsMoved, all(one.case))).items], [[], []]);
    const gone = await capture(w, PAGE, "This page was removed by its publisher on Friday.\n");
    // It had not been read as it came, which spends no notice.
    assert.deepEqual(await told("ann"), []);
    await w.pass(DAY);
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
        (await w.items(who, DOCKET_PACKAGE))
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

  "what a stranger sent, and a placing that stopped, are told to the owners, and to who signed": async (s, env) => {
    const w = world(s, env, OWNED);
    const paper = await bring(w, "The Board approved the lease.\n");
    const { question } = await concluded(w, "Was it put to a vote?", "It was not", paper.document);
    const one = await published(w, { project: TIPS, question, papers: [paper] });
    nothingLate(w);
    const sent = {
      case: one.case,
      edition: 1,
      name: "The Port Board",
      handed: { text: "We disagree." },
      contact: null,
    };
    const claimed = await w.done(STRANGER, sendToDocket, { ...sent, as: "subject" });
    const other = await w.done(STRANGER, sendToDocket, { ...sent, as: "other", name: "Someone" });
    const acts = async (who: string) =>
      (await w.items(who, DOCKET_PACKAGE)).map(({ id, summary, door }) => [
        id.split(":")[1],
        summary.code,
        typeof door === "string" ? door : door?.map(({ op }) => op.name),
      ]);
    const waiting = new Map((await acts("bo")).map(([key, ...said]) => [key, said]));
    assert.deepEqual(
      [waiting.size, waiting.get(claimed.receipt), waiting.get(other.receipt)],
      [
        2,
        ["claimed_response_waits", ["file_to_docket", "set_claim_aside"]],
        ["submission_waits", ["file_to_docket", "discard_items"]],
      ],
    );
    assert.deepEqual(await acts("cy"), []);

    const state = State.of(docketOf(w));
    const at = state.instant();
    const insert = sql`INSERT INTO ${UNDER_WAY} (placing, case_id, entry, place, asked_sha256, sha256, signer, at, stopped, stopped_at) VALUES ('DPLC-1', ${one.case}, 1, 'take_back', 'a', 'b', 'cy', ${at}, 'entry_stale', ${at})`;
    state.transact(null, (tx) => accept(runIn(tx, insert)));
    const signs = (await w.items("cy", DOCKET_PACKAGE)).map(({ id, case: of }) => [id, of]);
    assert.deepEqual(signs, [["docket-3:DPLC-1", null]]);
    assert.equal((await acts("bo")).length, 3);
    assert.deepEqual(await acts("dee"), []);
  },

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
      value(publishedLane(docketOf(w))(await w.as("dee"), { over: over as never, from: null, to: until }));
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
    await placed(w, one, entered as never);
    const rest = [
      ["entry-1", "entry_withheld"],
      ["entry-2", "entry_receipt"],
      ["entry-2", "response_received"],
      ["entry-3", "entry_court_order"],
    ];
    assert.deepEqual(await told(), [["edition-1", "edition_published"], ...rest]);
    // What a deleted edition was about is told by another that stands, and by none where there is none.
    const ground = { is: "unlawful_to_hold" };
    const deletion = { kind: "deletion", shelf: "listed", ground, reason: "It held what may not be held." };
    await published(w, asked, { of: one.case });
    await placed(w, one, deletion as never);
    assert.deepEqual((await told()).slice(0, 3), [
      ["edition-1", "edition_published"],
      ["edition-1", "edition_deleted"],
      ["edition-2", "edition_published"],
    ]);
    await w.pass(SECOND);
    await placed(w, { ...one, edition: 2 }, deletion as never);
    assert.deepEqual(await told(), []);
  },
});
