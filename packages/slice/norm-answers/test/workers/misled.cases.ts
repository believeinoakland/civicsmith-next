// What a few acts in turn could make of the evidence, whether by a slip or on purpose: a paper laid only to end a hold, a
// paper laid as what it isn't, a look whose words are given anew, and what of these a reader outside is told.
import assert from "node:assert/strict";
import { markDatedFactsStale, mergeEvents, readEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import { leaveOut, normStatement } from "../../contract.ts";
import { anew, checked, onPage, onScan, reader, scan } from "./scans.ts";
import {
  begun,
  contract,
  eventAlso,
  eventOn,
  expunge,
  foundThere,
  type Lays,
  laid,
  laying,
  leaving,
  questionOf,
  read,
  whyOf,
} from "./support.ts";
import { answersOf, world } from "./world.ts";

type W = Parameters<typeof answersOf>[0];
type Of = Awaited<ReturnType<typeof begun>>["of"];
const price = (w: W, document: string, as = "signed_contract", marks = [0]) => laying(w, document, as, 1, marks);
const paperOf = async (w: W, text: string) => String((await bring(w, text)).document);
const statedOut = async (w: W, of: Of, kept: string | null = null) => {
  const out = normStatement(answersOf(w), await w.as("ann"), of, (document) => document !== kept);
  return out.ok ? out.value.states.worked.states.is : out.code;
};

export const Cases = casesObject({
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "a paper that ends the hold of a removal ends it only while it stands, and only for whoever may be shown it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
    await laid(w, of, "over_limit", await price(w, paper));
    const amended = await paperOf(w, "Signed anew.\n\nThe total price is £72,000.");
    await laid(w, of, "over_limit", await price(w, amended));
    await expunge(w, amended);
    await w.pass(1000);
    assert.deepEqual(whyOf(await read(w, of), "over_limit"), ["evidence_removed"]);
    // A paper that says nothing, laid and left out again, leaves what the removal left.
    const idle = await paperOf(w, "Signed at the quay.\n\nIt was a fine day.");
    const { laid: its } = await laid(w, of, "over_limit", await price(w, idle));
    const without = await w.done("ann", leaveOut, leaving(of, "over_limit", { laid: its }, "says_nothing"));
    assert.deepEqual([without.norm.reads, whyOf(without.norm, "over_limit")], ["undetermined", ["evidence_removed"]]);
    await w.pass(1000);
    assert.equal((await read(w, of)).reads, "undetermined", "noted, it is held still");
    // One that tells ends it, until that goes too.
    const fresh = await paperOf(w, "Signed in the hall, as the clerk attests.\n\nThe total price is £48,000.");
    assert.equal((await laid(w, of, "over_limit", await price(w, fresh))).norm.reads, "asked_nothing");
    assert.equal(await statedOut(w, of), "asked_nothing");
    assert.equal(await statedOut(w, of, fresh), "not_publishable", "what ended it may not go");
    await expunge(w, fresh);
    await w.pass(1000);
    assert.deepEqual(whyOf(await read(w, of), "over_limit"), ["evidence_removed"]);
  },

  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "a removal that changed nothing for one event holds the other's question still once the two are one": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    await laid(w, of, "over_limit", await price(w, paper));
    const [one, two] = [
      await paperOf(w, "Signed anew.\n\nThe total price is £72,000."),
      await paperOf(w, "Signed once more.\n\nThe total price is £72,000."),
    ];
    const note = await paperOf(w, "The signed page was filed on 3 March 2026.");
    const twin = { ...of, event: await eventOn(w, note, "2026-03-03") };
    // For the twin both say the same; for the other one stands against the first paper.
    await w.done("ann", leaveOut, leaving(twin, "over_limit", { document: note }, "says_nothing"));
    for (const document of [one, two]) await laid(w, twin, "over_limit", await price(w, document));
    await laid(w, of, "over_limit", await price(w, one));
    await expunge(w, one);
    await w.pass(1000);
    assert.deepEqual(whyOf(await read(w, of), "over_limit"), ["evidence_removed"]);
    assert.equal(whyOf(await read(w, twin), "over_limit")?.includes("evidence_removed"), false);
    await w.done("ann", mergeEvents, { keep: of.event, absorb: twin.event, reason: "They are one signing." });
    await w.pass(1000);
    const joined = await read(w, of);
    assert.equal(whyOf(joined, "over_limit")?.includes("evidence_removed"), true, String(whyOf(joined, "over_limit")));
  },

  // canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
  "a contract laid as what it isn't is passed over neither while it stands so nor once it is left out for that": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    await laid(w, of, "over_limit", await price(w, paper));
    const other = await paperOf(w, "Signed anew.\n\nThe total price is £72,000.");
    await laid(w, of, "over_limit", await price(w, other));
    // As a memorandum it would count for less than a contract, and it isn't one.
    const { norm, laid: its } = await laid(w, of, "over_limit", await price(w, other, "officers_memorandum", []));
    assert.deepEqual([norm.reads, whyOf(norm, "over_limit")], ["undetermined", ["not_that_document"]]);
    const left = await w.done("ann", leaveOut, leaving(of, "over_limit", { laid: its }, "other_kind"));
    assert.deepEqual([left.norm.reads, questionOf(left.norm, "over_limit")?.unread], ["undetermined", [other]]);
  },

  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  "an item of the minutes left out on a member's word is told though another item of them is laid": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of } = await begun(w);
    const minutes = await paperOf(
      w,
      "Minutes of the sitting of 24 February 2026. Confirmed.\n\nItem 7: contract with Dray and Sons, approved, 5 votes to 0.\n\nItem 8: contract with Dray and Sons, rejected, 2 votes to 3.",
    );
    const day = await passage(w, minutes, 0);
    const item = async (para: number) =>
      ({ ...(await laying(w, minutes, "confirmed_minutes", para, [0])), day }) as never as Lays;
    const told = async () => {
      const stated = normStatement(answersOf(w), await w.as("ann"), of, null);
      return stated.ok ? stated.value.states.leftOut.map(({ document, says }) => [document, says.words]) : stated.code;
    };
    const { laid: its } = await laid(w, of, "approved_first", await item(1));
    await laid(w, of, "approved_first", await item(2));
    await w.done("ann", leaveOut, leaving(of, "approved_first", { laid: its }, "another_act", "It is the quay's."));
    assert.deepEqual(await told(), [[minutes, "It is the quay's."]]);
    await laid(w, of, "approved_first", await item(1));
    assert.deepEqual(await told(), [], "laid again, it is left out no more");
  },

  // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
  "a look given other words hides nothing that the first one found, and left out it says whose word that is": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, `${contract("£72,000")}\n\n24-118\n\nDray and Sons\n\nLot 9`);
    const as = async (document: string, kind: string, marks = [0]) => ({
      ...{ document, as: kind, dated: null },
      marks: await Promise.all(marks.map((one) => passage(w, document, one))),
    });
    const listing = async (n: number, text: string) =>
      (await capture(w, `https://minutes.port-ellery.example/entry/${n}`, `Calendar of sittings.\n\n${text}`)).document;
    const calendar = await listing(1, "3 January 2017\n\n5 May 2020\n\n10 March 2026");
    const minutes = await paperOf(
      w,
      "Minutes of the sitting of 5 May 2020. Confirmed.\n\nItem 1: 24-118, approved.\n\nItem 2: the roof.",
    );
    const silent = await paperOf(
      w,
      "Minutes of the sitting of 5 May 2020. Confirmed, second book.\n\nItem 1: the roof of the hall.",
    );
    const look = async (number: number, held: string, more: object[] = []) =>
      ({
        lays: "look",
        listed: [await as(calendar, "calendar_of_sittings"), ...more],
        held: [{ day: "2020-05-05", of: await as(held, "confirmed_minutes") }],
        terms: [
          { term: "contract_number", piece: await passage(w, paper, number) },
          { term: "other_party", piece: await passage(w, paper, 4) },
        ],
      }) as never as Lays;
    const put = async (lays: Lays) => laid(w, of, "approved_first", lays);
    const first = await put(await look(3, minutes));
    assert.deepEqual(whyOf(first.norm, "approved_first"), ["named_unread"]);
    const second = await put(await look(5, minutes));
    assert.deepEqual(whyOf(second.norm, "approved_first"), ["named_unread"], "by the lot's number nothing is found");
    const out = (its: unknown, why: string) =>
      w.done("ann", leaveOut, leaving(of, "approved_first", { laid: its }, why));
    const found = (its: unknown) => foundThere(w, leaving(of, "approved_first", { laid: its }, "says_nothing"));
    assert.deepEqual(await found(first.laid), [
      "reads_there",
      [minutes],
      { reason: "search_found_it", words: "Item 1: 24-118, approved.", para: 1 },
    ]);
    // While the first look stands, its words find the item in the second's papers too. They may be of a document that the
    // call may not see, so no paper is told of, and no words.
    assert.deepEqual(await found(second.laid), ["reads_there", [], { reason: "search_found_it" }]);
    await out(first.laid, "another_act");
    const { norm } = await out(second.laid, "says_nothing");
    assert.equal(questionOf(norm, "approved_first")?.leftOut[1]?.checked, false, "a vote stands in what it looked at");
    // Another calendar, laid without the words that show it to be one, tells of a sitting whose minutes nobody has.
    const more = [await as(await listing(2, "10 May 2021"), "calendar_of_sittings", [])];
    const third = await put(await look(3, silent, more));
    assert.equal(whyOf(third.norm, "approved_first")?.includes("record_incomplete"), true);
    assert.deepEqual(questionOf(third.norm, "approved_first")?.reads?.missing, ["2021-05-10"]);
  },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  "a day that a paper gave and gives no more isn't excused by another day that the same paper gave before it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    await laid(w, of, "over_limit", await price(w, paper));
    await eventAlso(w, of.event, paper, "2026-03-05");
    const { attestations } = await w.done("ann", readEvent, { event: of.event });
    const facts = attestations.flatMap(({ by }) => ("datedFact" in by ? [String(by.datedFact)] : []));
    await w.done("ann", markDatedFactsStale, { document: paper, facts: [String(facts.at(-1))] });
    const reads = async () => {
      const stated = normStatement(answersOf(w), await w.as("ann"), of, null);
      return stated.ok ? stated.value.states.from.by.act : stated.code;
    };
    assert.equal(await reads(), null);
    await eventAlso(w, of.event, paper, "2026-03-06");
    assert.deepEqual(await reads(), { first: "2026-03-03", last: "2026-03-06" });
  },

  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "a better paper of which a page wasn't read ends no hold; and a term that a record was searched by is missed once it can't be read":
    async (state, env) => {
      const engine = reader(["Signed.", "The total price is £48,000.", ""]);
      const w = world(state, env, { ocr: engine.client });
      const { of, contract: note } = await begun(w, "The page was signed on 3 March 2026.");
      await w.done("ann", leaveOut, leaving(of, "over_limit", { document: note }, "says_nothing"));
      const memo = (sum: string) => paperOf(w, `This is the officer's memorandum.\n\nThe total price is ${sum}.`);
      const [one, two] = [await memo("£48,000"), await memo("£72,000")];
      for (const document of [one, two])
        await laid(w, of, "over_limit", await price(w, document, "officers_memorandum"));
      await expunge(w, two);
      await w.pass(1000);
      assert.equal(whyOf(await read(w, of), "over_limit")?.includes("evidence_removed"), true);
      const { document } = await bring(w, scan());
      for (const page of [0, 1]) await checked(w, await onPage(w, document, page));
      const parted = await laid(w, of, "over_limit", await onScan(w, document));
      assert.deepEqual(whyOf(parted.norm, "over_limit"), ["read_in_part", "evidence_removed", "better_wanted"]);
      // One that gives a term and may be of the minutes is left out like any other.
      const filed = await paperOf(w, "The page was filed on 3 March 2026.\n\nMinutes of the sitting. Confirmed.");
      await eventAlso(w, of.event, filed, "2026-03-03");
      const calendar = await paperOf(w, "Calendar of sittings.\n\n5 May 2020");
      const lays = {
        lays: "look",
        listed: [
          { document: calendar, as: "calendar_of_sittings", dated: null, marks: [await passage(w, calendar, 0)] },
        ],
        held: [],
        terms: [
          { term: "contract_number", piece: await onPage(w, document, 0) },
          { term: "other_party", piece: await passage(w, filed, 0) },
        ],
      } as never as Lays;
      const looked = await laid(w, of, "approved_first", lays);
      assert.deepEqual(questionOf(looked.norm, "approved_first")?.unread, [filed]);
      const { norm } = await w.done(
        "ann",
        leaveOut,
        leaving(of, "approved_first", { document: filed }, "says_nothing"),
      );
      assert.deepEqual(questionOf(norm, "approved_first")?.unread, []);
      engine.say(["Sealed.", "The total price is £48,000.", "It is folded."]);
      await anew(w, document);
      assert.deepEqual(questionOf(await read(w, of), "approved_first")?.unread, [document]);
    },
});
