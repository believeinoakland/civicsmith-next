// Words removed for good, wherever this package holds them: by a member's act here, and by the same member's in another
// package whose words stand here too.
import assert from "node:assert/strict";
import { passageText } from "@civicsmith/intake-text";
import { asItCame, expungeDocument, removePassage } from "@civicsmith/intake-withholding";
import { type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { bundleHistory, RECORD_PACKAGE } from "@civicsmith/kernel-record";
import { askHold, type ExpungeGround, expunge, type HoldAnswer, sql } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { copiesEmptied, entryOf, takeBackEntry } from "@civicsmith/slice-action";
import { actionOf } from "@civicsmith/slice-action-keeping";
import { recordConsequence } from "@civicsmith/slice-breach-effects";
import { expungeObservation, type PieceAsked, recordObservation } from "@civicsmith/slice-content";
import {
  FILING_TEMPLATES_PACKAGE,
  readTemplate,
  reviewTemplate,
  writeTemplate,
} from "@civicsmith/slice-filing-templates";
import { addParticipant, holdEvent, readEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DAY, DUES, id, START, TIPS, value, type Who, type World } from "@civicsmith/world";
import { textKeepingOf } from "@civicsmith/world/intake-acquisition";
import { bring, withholdingOf } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
import { judged, officeOf, ruleOf } from "@civicsmith/world-determinations/cases";
import {
  compareCopy,
  expungeFromFilings,
  type FaceLine,
  FILINGS_PACKAGE,
  type FilingsActId,
  filingsExpungedUnderHold,
  type OutgoingShown,
  prepareText,
  recordSignatory,
  stakeCopies,
  type TextId,
} from "../../contract.ts";
import { publisherWordsCopied } from "../../src/expunge.ts";
import { approvalsHeld, reasonSlot, versionsHeld, whySlot } from "../../src/held.ts";
import { runIn } from "../../src/state.ts";
import { APPROVAL, LEAVING, TAKEN } from "../../src/tables.ts";
import { sentenceKey } from "../../src/values.ts";
import { keepProposal, keepSignature } from "../../src/write.ts";
import { findingOf, meetingIn } from "./cited.ts";
import { approved, prepared, revised, slotOf, stateOf, versionOf, writing } from "./kept.ts";
import { approve, givenTo, OWN, prepare, readAs, refusals, revise, says, send } from "./saying.ts";
import { actionsOf, filingsOf, opened, words, world, wrote } from "./world.ts";

/** A picture of one point, in which nothing is read. */
const PIXEL = Uint8Array.from(
  atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="),
  (letter) => letter.charCodeAt(0),
);

const UNLAWFUL: ExpungeGround = { ground: "unlawful_to_hold" };
const CONFIDENTIAL: ExpungeGround = { ground: "confidential" };
/** What shows the act that `oneOfEach` determines. */
const PASSAGE = "No lease was published in May.";
type What = Parameters<typeof expunging>[1];
function expunging(
  w: World,
  what: readonly ({ act: string } | { proposal: string })[],
  ground: ExpungeGround = UNLAWFUL,
  who: Who = "ann",
) {
  return w.ask(who, expungeFromFilings, { what, ground, reason: "It names a child." });
}
const everywhere = (w: World, text: string) => [
  ...w.keeps(FILINGS_PACKAGE, text),
  ...w.keeps(FILING_TEMPLATES_PACKAGE, text),
  ...w.keeps(RECORD_PACKAGE as never, text),
];
const removedOf = (w: World) => filingsExpungedUnderHold(filingsOf(w), null, 200).removed;
const letter =
  (w: World, says = "Please send every lease.") =>
  async (project: Id<string> | null = TIPS) =>
    prepared(w, await opened(w, await entity(w, "office", "Harbour Master"), {}, { project }), says);

/** Has the act that `oneOfEach` makes judged by the same rule, shown by other pieces. */
const judgedBy = (w: World, one: OneOfEach, shownBy: readonly PieceAsked[]) =>
  judged(
    w,
    {
      ...{ event: one.event, office: one.office, rule: one.rule, shownBy },
      findings: [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: one.question }],
    },
    "noncompliant",
  );

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a version goes from every slot, file, search text and earlier version of its bundle, and what went on stays": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master"));
    const mark = (says: string) => ({
      ...{ sentence: "0", as: "fact" as const, cites: [], resolved: { stands: words(says) } },
      covered: [{ for: "asserts_breach" as const, by: "list" as const, phrase: "zanzibar broke the law" }],
    });
    const text = await prepared(w, action, "Of zanzibar: {{account}}", {
      fills: [{ name: "account", value: "Seen in zanzibar.", from: "member", acts: [], through: [] }],
      marks: [mark("It only asks of zanzibar.")],
    });
    const first = versionOf(w, text, 1);
    assert.equal(first.words, "Of zanzibar: Seen in zanzibar.");
    const approval = await approved(w, text);
    await revised(w, text, "Please send every lease.");
    assert.ok(everywhere(w, "zanzibar").length > 1);

    value(await expunging(w, [{ act: first.act }]));
    assert.deepEqual(everywhere(w, "zanzibar"), []);
    assert.deepEqual(versionOf(w, text, 1), { act: first.act, words: null, blanks: { account: null } });
    assert.deepEqual(
      [slotOf(w, approval, "file"), slotOf(w, first.act, whySlot(0)), slotOf(w, first.act, reasonSlot(0, 0))],
      [null, null, null],
    );
    assert.equal(versionOf(w, text, 2).words, "Please send every lease.");
    const record = w.holds(FILINGS_PACKAGE).record();
    const history = value(bundleHistory(record, await w.as("ann"), text, 0, 50));
    assert.ok(history.expunged.length > 0, "a tombstone says that its history held something");
    // What is gone already is passed over, so that the act can be given again after a stop.
    value(await expunging(w, [{ act: first.act }]));
    assert.deepEqual(removedOf(w), []);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "a template's title, words and notes go, and a review with the professional it names": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const text = await prepared(w, await opened(w, office), "Please send every lease.");
    const { template, version } = value(
      await w.ask("bo", writeTemplate, {
        of: { title: "A zanzibar letter", kind: "records_request", use: "send", purpose: "action", profiles: null },
        ...{ words: words("Of zanzibar."), notes: words("As in zanzibar."), from: null, inUse: true },
      }),
    );
    const review = async (of: string) => {
      const by = { named: "Zoe of zanzibar", of: "zanzibar bar", credential: null };
      const said = { looked: words("All of it, in zanzibar."), says: words("Not in zanzibar.") };
      const asked = { template: of, version, by, asLawyer: true, found: "concerns" as const, whole: true, ...said };
      return String(value(await w.ask("bo", reviewTemplate, asked)).review.act);
    };
    const reviews = [await review(template), await review("TPL-test-bylaw-complaint")];
    const [first] = value(await w.ask("bo", readTemplate, { template })).versions;
    const act = (first?.words as { readonly act: string }).act;
    // Of a review of a starter letter, which is no bundle of the team's, the hold is asked of the whole store.
    w.here.hold = template;
    value(await expunging(w, [{ act }, ...reviews.map((review) => ({ act: review }))]));
    assert.deepEqual(everywhere(w, "zanzibar"), []);
    assert.deepEqual(
      removedOf(w).map(({ over, project, by, hold, ground }) => [over, project, by, hold, ground]),
      [
        [template, null, "ann", "in_place", "unlawful_to_hold"],
        [null, null, "ann", "in_place", "unlawful_to_hold"],
      ],
    );
    assert.equal(versionOf(w, text, 1).words, "Please send every lease.");
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "under a hold on one of several the confidential ground takes nothing, and another goes on and is told of": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const [free, held] = [await letter(w)(), await letter(w)()];
    const acts: What = [free, held].map((text) => ({ act: versionOf(w, text, 1).act }));
    for (const [hold, code] of [
      [held, "hold_in_place"],
      [null, "hold_unknown"],
    ] as const) {
      w.here.hold = hold;
      const refused = await expunging(w, acts, CONFIDENTIAL);
      assert.ok(!refused.ok);
      assert.deepEqual([refused.code, refused.items], [code, [hold === null ? free : held]]);
    }
    assert.deepEqual(
      [free, held].map((text) => versionOf(w, text, 1).words?.length),
      [24, 24],
    );
    w.here.hold = held;
    value(await expunging(w, acts));
    assert.deepEqual(
      [free, held].map((text) => versionOf(w, text, 1).words),
      [null, null],
    );
    const feed = filingsExpungedUnderHold(filingsOf(w), null, 200);
    assert.deepEqual(
      feed.removed.map(({ over, project, hold }) => [over, project, hold]),
      [[held, TIPS, "in_place"]],
    );
    assert.deepEqual(filingsExpungedUnderHold(filingsOf(w), feed.next, 200), { removed: [], next: feed.next });
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what the caller can't see, or what never held words, is not there; a member of no part in it is told so": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const text = await letter(w)(DUES);
    const act = { act: versionOf(w, text, 1).act };
    for (const what of [[act], [{ act: "no such act" }], [{ proposal: "no such" }], []]) {
      const refused = await expunging(w, what, UNLAWFUL, "bo");
      assert.ok(!refused.ok);
      const named = what.map((one) => Object.values(one)[0]);
      assert.deepEqual([refused.code, refused.items], ["nothing_there", named]);
    }
    assert.deepEqual(
      [
        await w.refused("cy", expungeFromFilings, {
          what: [act],
          ground: UNLAWFUL,
          reason: "https://example.org/a?q=b",
        }),
        await w.refused("cy", expungeFromFilings, { what: [act], ground: UNLAWFUL, reason: "  " }),
        await w.refused("cy", expungeFromFilings, {
          ...{ what: [act], reason: "They asked." },
          ground: { ground: "lawful_demand", demandKind: "a wish", demand: "A letter" },
        }),
        await w.refused("cy", expungeFromFilings, {
          ...{ what: [act], reason: "They asked.", ground: { ground: "court_order", order: " " } },
        }),
        await w.refused("cy", expungeFromFilings, { what: [act], ground: UNLAWFUL, reason: "So." }, { password: null }),
      ],
      ["text_malformed", "text_malformed", "demand_kind_unlisted", "ground_incomplete", "password_required"],
    );
    assert.equal(versionOf(w, text, 1).words, "Please send every lease.");
    value(await expunging(w, [act], UNLAWFUL, "cy"));
    assert.equal(versionOf(w, text, 1).words, null);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "a proposal goes with the reason that a resolved sentence keeps of it": async (state, env) => {
    const w = world(state, env);
    const proposal = "a proposal" as unknown as WorkProposalId;
    const covered = [{ for: "asserts_breach" as const, by: { proposal }, phrase: "It is of zanzibar." }];
    const action = await opened(w, await entity(w, "office", "Harbour Master"));
    const mark = {
      sentence: "0",
      as: "fact" as const,
      cites: [],
      resolved: { stands: words("It asks only.") },
      covered,
    };
    const text = await prepared(w, action, "Please send every lease.", { marks: [mark] });
    await writing(w, "ann", (held, tx, ctx) =>
      keepProposal(held, tx, ctx, {
        ...{ proposal, request: null },
        says: {
          ...{ text, version: 1 },
          sentences: [{ sentence: "Please.", for: "asserts_breach", why: "It is of zanzibar." }],
        },
      }),
    );
    value(await expunging(w, [{ proposal: String(proposal) }]));
    assert.deepEqual([everywhere(w, "zanzibar"), versionOf(w, text, 1).words], [[], "Please send every lease."]);
    value(await expunging(w, [{ proposal: String(proposal) }]));
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "words expunged in an action go from each blank and file that carries them, that blank alone open again": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const action = await opened(w, office);
    const held = async () => value(actionOf(actionsOf(w), await w.as("ann"), action));
    const says = { stake: words("We live in zanzibar.") };
    value(await wrote(w, action, { write: "says", set: "stake", says, seen: (await held()).seen, why: null }));
    const { stake, name } = await held();
    assert.ok(stake !== null);
    const fills = [
      { name: "reference" as const, value: "The zanzibar lease", from: [action], acts: [stake.act], through: [] },
      { name: "contact" as const, value: "The library", from: "member" as const, acts: [], through: [] },
    ];
    const text = await prepared(w, action, "On {{reference}}, by {{contact}}.", { fills });
    const filled = await approved(w, text);
    await revised(w, text, "Nothing of it here.");
    const line: FaceLine = { line: "stake", says: stake };
    const printing = await approved(w, text, { lines: [line] });
    const other = await approved(w, text, {}, null, "bo");
    const emptied = async (acts: readonly string[], ground: ExpungeGround = UNLAWFUL) =>
      copiesEmptied(actionsOf(w), await w.as("ann"), {
        action,
        acts,
        entries: [],
        ground,
        reason: "It names a child.",
      });
    value(await emptied([name.act]));
    assert.ok(slotOf(w, printing, "file") !== null, "an act whose words stand in none empties none");
    w.here.hold = text;
    const refused = await emptied([stake.act], CONFIDENTIAL);
    assert.ok(!refused.ok);
    assert.deepEqual([refused.code, refused.items], ["hold_in_place", [text]]);
    value(await emptied([stake.act]));

    assert.deepEqual(
      everywhere(w, "zanzibar").filter((table) => !table.includes("action")),
      [],
    );
    assert.deepEqual(
      [filled, printing].map((act) => slotOf(w, act, "file")),
      [null, null],
    );
    assert.ok(slotOf(w, other, "file")?.includes("Nothing of it here."));
    const { blanks, words: left } = versionOf(w, text, 1);
    assert.deepEqual(
      [left, blanks],
      ["On {{reference}}, by The library.", { reference: null, contact: "The library" }],
    );
    assert.deepEqual(
      removedOf(w).map(({ over, hold }) => [over, hold]),
      [[text, "in_place"]],
    );
  },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a passage of a document goes from every letter it filled, changed or not, sent or not, and each says so and stands":
    async (state, env) => {
      const w = world(state, env);
      const { office, document, determination } = await oneOfEach(w);
      const rests = [{ on: { determination }, as: "rests_on" }] as never;
      const action = await opened(w, office, { rests, tier: "file_freely" });
      const start = "What you did: {{act}} For {{contact}}.";
      const contact = "our post box";
      const told = "What you did: No lease was published in May.";
      const marks = [
        { sentence: told, as: "own_doing" as const, cites: [], resolved: { stands: words("We hold so.") } },
      ];
      const begun = (given = { fills: { contact }, marks }) => prepare(w, action, start, given);
      const actIn = ({ blanks }: OutgoingShown) => blanks.find((one) => one.name === "act");

      const sent = await begun();
      assert.deepEqual(actIn(sent), { name: "act", value: PASSAGE, from: [document] });
      await approve(w, sent.text);
      const copy = `Port Ellery Watch\n\nWhat you did: No lease was\npublished in May. For our post box.\n\nPage 1`;
      const went = await bring(w, copy);
      assert.equal((await send(w, sent.text, 1, went.document)).asApproved, true);

      // However often a member rewrites it, it is still known by the document.
      const changed = await begun();
      await revise(w, changed.text, start, { fills: { contact, act: "No zanzibar lease was published." } });
      const fills = { contact, act: "Nothing of zanzibar came out." };
      assert.deepEqual(actIn(await revise(w, changed.text, start, { fills })), {
        ...{ name: "act", value: fills.act, from: { changed: [document] } },
      });
      await approve(w, changed.text);
      // What a member writes by themself, where nothing was filled in, is theirs.
      const watched = "We watched, and nobody did.";
      const own = await prepare(w, action, start, { fills: { contact, act: watched } });
      assert.deepEqual(actIn(own), { name: "act", value: watched, from: "member" });
      const held = await begun();
      await approve(w, held.text);

      w.here.hold = held.text;
      await w.done("ann", expungeDocument, { document, ground: CONFIDENTIAL, reason: "It names a child." });
      await w.settle();
      for (const { text } of [sent, changed])
        for (const { version } of versionsHeld(stateOf(w), text))
          assert.deepEqual(versionOf(w, text, version).blanks, { act: null, contact }, `${text} ${version}`);
      // No locks are registered in this world, so a hold keeps it. It is shown to nobody meanwhile, and no new copy is
      // made of it.
      const waits = await readAs(w, held.text);
      const kept = versionOf(w, held.text, 1);
      assert.equal(slotOf(w, kept.act, "fill.act"), PASSAGE);
      assert.deepEqual(actIn(waits), { name: "act", value: null, why: "passage_removed", at: null });
      assert.deepEqual([waits.approvals[0]?.file, waits.approvals[0]?.left?.words.length], [null, 3]);
      assert.deepEqual(
        (await refusals(w, held.text)).map(({ code, blanks }) => [code, blanks]),
        [["blank_open", ["act"]]],
      );

      // The rest of a letter that was sent stays, with a place where the passage was and the day.
      const after = await readAs(w, sent.text);
      const place = { why: "passage_removed", at: at(w.clock.now()) } as const;
      assert.deepEqual(actIn(after), { name: "act", value: null, ...place });
      assert.deepEqual(
        [after.words.words, after.approvals.map((one) => [one.gone, one.file, one.takenBack]), after.approvedBy],
        [start, [["expunged", null, null]], ["ann"]],
      );
      const [left] = after.approvals.map((one) => one.left);
      assert.deepEqual(left?.words, ["What you did: ", place, " For our post box."]);
      assert.ok((left?.exhibits.length ?? 0) > 0, "what was printed with it stays");
      assert.deepEqual([after.sent?.version, after.asApproved], [1, "undetermined"]);
      // By the fingerprint alone a copy that somebody shows is told to be that letter.
      const same = async (words: string) =>
        (await w.done("ann", compareCopy, { text: sent.text, version: 1, words })).same;
      assert.deepEqual([await same(copy), await same(copy.replace("May", "June"))], [true, false]);
      const items = await w.items("ann", FILINGS_PACKAGE);
      assert.deepEqual(
        new Set(items.map((item) => `${item.subject.id} ${item.summary.code}`)),
        new Set(),
        "no approval counts of a letter that lost what it was approved with before it was sent",
      );

      w.here.hold = false;
      await w.pass(DAY);
      assert.equal(slotOf(w, kept.act, "fill.act"), null);
      // Nor is a digest left of a sentence that held it, by which its words could be guessed.
      for (const gone of [PASSAGE, "zanzibar", sentenceKey(told)]) assert.deepEqual(everywhere(w, gone), [], gone);
      assert.equal(actIn(await readAs(w, own.text))?.value, watched);
      assert.deepEqual(removedOf(w), []);
      assert.deepEqual(
        (await refusals(w, held.text)).map(({ code, blanks }) => [code, blanks]),
        [["blank_open", ["act"]]],
      );
      assert.deepEqual(actIn(await begun({ fills: { contact }, marks: [] })), {
        name: "act",
        value: null,
        why: "expunged",
      });
      // Nobody could see any more what was removed, so it keeps nobody from approving what a member writes in its place.
      const cites = { sentence: "It let a lease.", as: "fact" as const, cites: [{ determination }], resolved: null };
      const instead = { fills: { act: "You kept a lease back." }, marks: [cites] };
      const again = await revise(w, held.text, "What you did: {{act}} It let a lease.", instead);
      assert.deepEqual(
        [actIn(again), again.withheld],
        [{ name: "act", value: instead.fills.act, from: "member" }, false],
      );
      assert.deepEqual(await refusals(w, held.text), []);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a passage goes from the letter as it was sent once no hold keeps it, and another's from what that left, each with its day":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const other = "The harbour book shows none.";
      const book = await bring(w, other);
      const shownBy = [await passage(w, one.document, 1), await passage(w, book.document, 0)];
      const determination = await judgedBy(w, one, shownBy);
      const rests = [{ on: { determination }, as: "rests_on" }] as never;
      const action = await opened(w, one.office, { rests, tier: "file_freely" });
      const fills = { contact: "our post box" };
      const { text } = await prepare(w, action, "What you did: {{act}} For {{contact}}.", { fills });
      await approve(w, text);
      const letterhead = "Port Ellery Watch\n\nWhat you did: ";
      const went = await bring(w, `${letterhead}No lease was\npublished in May. ${other} For our post box.\n\nPage 1`);
      const { sent } = await send(w, text, 1, went.document);
      const words = async () => {
        const whole = { kind: "document", ref: "document" } as const;
        const read = value(passageText(textKeepingOf(w), await w.as("ann"), went.document, whole));
        return read.parts.map((part) => part.text).join("\n\n");
      };
      const removed = async () => value(entryOf(actionsOf(w), await w.as("ann"), sent?.entry)).passageRemoved;
      const came = sha256(went.bytes);

      w.here.hold = went.document;
      await w.done("ann", expungeDocument, {
        document: one.document,
        ground: CONFIDENTIAL,
        reason: "It names a child.",
      });
      await w.settle();
      assert.equal((await readAs(w, text)).blanks.find(({ name }) => name === "act")?.value, null);
      assert.ok((await words()).includes("published in May."), "a hold on the letter keeps it as it was sent");
      assert.equal(await removed(), null);

      w.here.hold = false;
      await w.pass(DAY);
      const today = () => at(w.clock.now()).slice(0, 10);
      const [first] = [today()];
      const note = (day: string) => `[A passage was removed here on ${day}.]`;
      assert.deepEqual(await removed(), { came, removedOn: [first] });
      assert.ok((await words()).endsWith(`${letterhead}${note(first)} ${other} For our post box.\n\nPage 1`));

      await w.pass(DAY);
      // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
      // As it stands where the run was stopped once the passage had gone and before that was kept here.
      const state_ = stateOf(w);
      const stopped = (hold: HoldAnswer) =>
        state_.transact(null, (tx) => {
          const [{ known = null } = {}] = state_.rows(sql`SELECT known FROM ${TAKEN}`);
          const row = { document: went.document, source: one.document, outgoing: text, known };
          value(expunge(tx, TAKEN, row, UNLAWFUL, "ann" as never, hold) as never);
          runIn(
            tx,
            sql`INSERT INTO ${LEAVING} (document, source, again_at, waited, asked) VALUES (${went.document}, ${one.document}, ${at(w.clock.now() + DAY)}, 0, 1)`,
          );
          return { ok: true as const, value: true };
        });
      await askHold(state_.given.store, { form: "bundle", bundle: text }, stopped);
      await w.done("ann", expungeDocument, {
        document: book.document,
        ground: CONFIDENTIAL,
        reason: "It names a child.",
      });
      await w.settle();
      const left = `${letterhead}${note(first)} ${note(today())} For our post box.\n\nPage 1`;
      assert.ok((await words()).endsWith(left));
      assert.deepEqual((await removed())?.removedOn, [first, today()]);
      const { asApproved, passageElsewhere } = await readAs(w, text);
      assert.deepEqual([asApproved, passageElsewhere], ["undetermined", []]);
      for (const gone of ["published in May", other]) assert.deepEqual(everywhere(w, gone), [], gone);

      // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
      // It was never sent: what came is forgotten, once no hold on the letter stops that for the one that is
      // confidential, as one does only before locks are registered.
      const comes = () => {
        const told = asItCame(withholdingOf(w), w.whole(), went.document);
        return told.ok ? (told.value?.came ?? null) : assert.fail(told.code);
      };
      w.here.hold = went.document;
      const reason = says("It never went out.").words;
      await w.done("ann", takeBackEntry, { entry: String(sent?.entry), reason });
      await w.pass(1000);
      const isStopped = comes() === came;
      w.here.hold = false;
      await w.pass(1000);
      assert.deepEqual([isStopped, comes() === came], [true, true], "asked again a day later");
      await w.pass(DAY);
      assert.equal(comes(), null);
      assert.ok((await words()).endsWith(left));
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:ej45e4 — A member sends by the venue's own means, and records the sending with the bytes sent
  "a passage goes from every place of what was sent, however its pages break it, and all else there stays, for a text recorded later too":
    async (state, env) => {
      const w = world(state, env);
      const { office, document, determination } = await oneOfEach(w);
      const rests = [{ on: { determination }, as: "rests_on" }] as never;
      const about = () => opened(w, office, { rests, tier: "file_freely" });
      const letters = [
        await prepare(w, await about(), "What you did: {{act}} Please answer."),
        await prepare(w, await about(), "We wrote before that {{act}} Nobody did."),
      ] as const;
      for (const { text } of letters) await approve(w, text);
      const [head, foot] = ["Port Ellery Watch, 3 Main Street", "Signed by hand: Ann, reference 42"];
      const file = (first: string, broken: string, other: string) =>
        [
          `${head}\n\nDear Harbour Master, what you did: ${first} Please\n\nPage 1 of 2\n\nanswer.\n\n${foot}`,
          `Copy to the Clerk. What you did: ${broken} Please answer.`,
          `We wrote before that ${other} Nobody did.`,
        ].join("\n\n");
      const went = await bring(w, file(PASSAGE, "No lease was\n\nPage 2 of 2\n\npublished in May.", PASSAGE));
      await send(w, letters[0].text, 1, went.document);
      await w.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: "It names a child." });
      await w.settle();
      const whole = { kind: "document", ref: "document" } as const;
      const words = async () => {
        const read = value(passageText(textKeepingOf(w), await w.as("ann"), went.document, whole));
        return read.parts.map((part) => part.text).join("\n\n");
      };
      const note = `[A passage was removed here on ${at(w.clock.now()).slice(0, 10)}.]`;
      const left = file(note, `${note}\n\nPage 2 of 2\n\n`, note).replace("\n\n Please", "\n\nPlease");
      assert.ok((await words()).endsWith(left), await words());
      await send(w, letters[1].text, 1, went.document);
      await w.pass(DAY);
      assert.ok((await words()).endsWith(left));
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "of a letter that nothing was read of, or that a machine alone read and otherwise than it was, its own words are left":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const other = "The harbour book shows none.";
      const book = await bring(w, other);
      const shownBy = [await passage(w, one.document, 1), await passage(w, book.document, 0)];
      const determination = await judgedBy(w, one, shownBy);
      const rests = [{ on: { determination }, as: "rests_on" }] as never;
      const sent = async (file: string | Uint8Array, name: string) => {
        const action = await opened(w, one.office, { rests, tier: "file_freely" });
        const { text } = await prepare(w, action, "What you did last year: {{act}} Please answer us in writing.");
        await approve(w, text);
        const went = await bring(w, file, { name });
        await send(w, text, 1, went.document);
        return went.document;
      };
      const letters = [await sent(PIXEL, "letter.png"), await sent("Port Ellery Watch", "letter.txt")];
      const left = async (document: string) => {
        const whole = { kind: "document", ref: "document" } as const;
        const read = value(passageText(textKeepingOf(w), await w.as("ann"), id(document), whole));
        return read.parts.map((part) => part.text).join("\n\n");
      };
      const note = `[A passage was removed here on ${at(w.clock.now()).slice(0, 10)}.]`;
      const expunged = async (document: string, before = async () => {}) => {
        await w.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: "It names a child." });
        await before();
        await w.settle();
        return Promise.all(letters.map(left));
      };
      // The copy that stands for a scan says what a machine had read in it.
      const scanned = async () => {
        const read = [
          ...["Port Ellery Watch\n\n", { machineRead: "What you did last year:" }, { of: id(one.document) }],
          { machineRead: "The harb0ur b00k sh0ws n0ne. Please answer us in writing." },
        ];
        const going = { document: id(letters[1] ?? "") as never, words: read };
        value(await removePassage(withholdingOf(w), await w.as("ann"), going));
      };
      const [picture = "", first = ""] = await expunged(one.document, scanned);
      assert.ok(picture.endsWith(`\n\nWhat you did last year: ${note} ${other} Please answer us in writing.`), picture);
      assert.ok(first.includes("The harb0ur b00k"), first);
      const [, second = ""] = await expunged(book.document);
      const own = `Port Ellery Watch\n\nWhat you did last year: ${note} ${note} Please answer us in writing.`;
      assert.ok(second.endsWith(own), second);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "what is known only later to be of a document gone already goes from what was sent in its turn": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const requires = await passage(w, one.document, 0);
    const resting = async (shownBy: readonly PieceAsked[]) => {
      const determination = await judgedBy(w, one, shownBy);
      const rests = [{ on: { determination }, as: "rests_on" }] as never;
      return opened(w, one.office, { rests, tier: "file_freely" });
    };
    const first = await prepare(w, await resting([requires]), "What you must do: {{act}}");
    await approve(w, first.text);
    const must = (await readAs(w, first.text)).blanks[0]?.value ?? assert.fail("nothing was filled in");
    const before = await bring(w, `Port Ellery Watch\n\n${must}`);
    const both = [await passage(w, one.document, 1), await passage(w, before.document, 1)];
    const second = await prepare(w, await resting(both), "We wrote: {{act}} Bye.");
    await approve(w, second.text);
    const went = await bring(w, `We wrote: ${PASSAGE} ${must} Bye.\n\nSigned: Ann`);
    await send(w, second.text, 1, went.document);
    const words = async () => {
      const whole = { kind: "document", ref: "document" } as const;
      const read = value(passageText(textKeepingOf(w), await w.as("ann"), went.document, whole));
      return read.parts.map((part) => part.text).join("\n\n");
    };
    const note = () => `[A passage was removed here on ${at(w.clock.now()).slice(0, 10)}.]`;
    const ending = (...said: string[]) => `We wrote: ${said.join(" ")} Bye.\n\nSigned: Ann`;
    await w.done("ann", expungeDocument, { document: one.document, ground: UNLAWFUL, reason: "It names a child." });
    await w.settle();
    const earlier = note();
    assert.ok((await words()).endsWith(ending(earlier, must)), await words());
    await w.pass(DAY);
    // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
    // As it stands where the run was stopped once the passage had gone, so that more is known before it is asked again.
    const state_ = stateOf(w);
    const [taken] = state_.rows(sql`SELECT * FROM ${TAKEN}`);
    const stopped = (hold: HoldAnswer) =>
      state_.transact(null, (tx) => {
        const row = {
          document: went.document,
          source: one.document,
          outgoing: second.text,
          known: taken?.known ?? null,
        };
        value(expunge(tx, TAKEN, row, UNLAWFUL, "ann" as never, hold) as never);
        runIn(
          tx,
          sql`INSERT INTO ${LEAVING} (document, source, again_at, waited, asked, known) VALUES (${row.document}, ${row.source}, ${at(w.clock.now() + DAY)}, 0, 1, ${row.known})`,
        );
        return { ok: true as const, value: true };
      });
    await askHold(state_.given.store, { form: "bundle", bundle: second.text }, stopped);
    await send(w, first.text, 1, before.document);
    await w.pass(DAY);
    assert.ok((await words()).endsWith(ending(earlier, note())), await words());
  },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "words out of a letter that was recorded as sent only later go from what was sent with them, though it can't be told whose they are":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const book = await bring(w, "The harbour book shows none.");
      const requires = await passage(w, one.document, 0);
      const resting = async (shownBy: readonly PieceAsked[]) => {
        const determination = await judgedBy(w, one, shownBy);
        return opened(w, one.office, {
          rests: [{ on: { determination }, as: "rests_on" }] as never,
          tier: "file_freely",
        });
      };
      const both = [await passage(w, one.document, 1), await passage(w, book.document, 0)];
      const first = await prepare(w, await resting(both), "What you did: {{act}}");
      await approve(w, first.text);
      // What was filled from the book was left out as the letter went.
      const before = await bring(w, `Port Ellery Watch\n\n${PASSAGE}`);
      const second = await prepare(w, await resting([await passage(w, before.document, 1)]), "We wrote: {{act}} Bye.");
      await approve(w, second.text);
      const went = await bring(w, `We wrote: ${PASSAGE} Bye.\n\nSigned: Ann`);
      await send(w, second.text, 1, went.document);
      await send(w, first.text, 1, before.document);
      await w.done("ann", expungeDocument, { document: one.document, ground: UNLAWFUL, reason: "It names a child." });
      await w.settle();
      const whole = { kind: "document", ref: "document" } as const;
      const read = value(passageText(textKeepingOf(w), await w.as("ann"), went.document, whole));
      const words = read.parts.map((part) => part.text).join("\n\n");
      const note = `[A passage was removed here on ${at(w.clock.now()).slice(0, 10)}.]`;
      assert.ok(words.endsWith(`We wrote: ${note} Bye.\n\nSigned: Ann`), words);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "a few words that stand once more in a letter stay there, and the letter is told of as one that may hold them":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const few = "None is let.";
      const { document } = await bring(w, few);
      const determination = await judgedBy(w, one, [await passage(w, document, 0)]);
      const rests = [{ on: { determination }, as: "rests_on" }] as never;
      const { text } = await prepare(
        w,
        await opened(w, one.office, { rests, tier: "file_freely" }),
        "We saw: {{act}} Bye.",
      );
      await approve(w, text);
      const went = await bring(w, `We saw: ${few} Bye.\n\nThe porter said: ${few}`);
      await send(w, text, 1, went.document);
      await w.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: "It names a child." });
      await w.settle();
      const read = value(
        passageText(textKeepingOf(w), await w.as("ann"), went.document, { kind: "document", ref: "document" }),
      );
      const words = read.parts.map((part) => part.text).join("\n\n");
      const note = `[A passage was removed here on ${at(w.clock.now()).slice(0, 10)}.]`;
      assert.ok(words.endsWith(`We saw: ${note} Bye.\n\nThe porter said: ${few}`), words);
      assert.deepEqual((await readAs(w, text)).passageElsewhere, [went.document]);
    },

  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "of a letter approved and not sent no plain digest is left of what went, and one recorded as sent later is still told":
    async (state, env) => {
      const w = world(state, env);
      const { office, document, determination } = await oneOfEach(w);
      const rests = [{ on: { determination }, as: "rests_on" }] as never;
      const [partner, second] = [
        await entity(w, "institution", "The Tenants"),
        await entity(w, "institution", "The Pier"),
      ];
      const partners = [partner, second].map((of) => ({ role: words("signs with us"), of })) as never;
      const action = await opened(w, office, { rests, partners, tier: "file_freely" });
      const copies = ["What you did: No lease was published in May.", "Please send the zanzibar lease."] as const;
      const letters = [await prepare(w, action, "What you did: {{act}}"), await prepare(w, action, copies[1])];
      const digests: string[] = [];
      for (const { text } of letters) {
        const { approval } = await approve(w, text);
        const [held] = approvalsHeld(stateOf(w), text);
        const account = words("They wrote to us.");
        const fingerprint = approval.fingerprint ?? assert.fail("no fingerprint");
        const signed = { text, by: id(partner) as never, fingerprint, held: { account } };
        await writing(w, "ann", (kept, tx, ctx) => keepSignature(kept, tx, ctx, signed));
        digests.push(fingerprint, String(approval.stamp.sha256), String(held?.print.digest));
      }
      const compared = (at: 0 | 1) =>
        w.done("ann", compareCopy, { text: id(letters[at]?.text ?? ""), version: 1, words: copies[at] });
      assert.deepEqual([await compared(0), await compared(1)], [{ same: true }, { same: true }]);

      await w.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: "It names a child." });
      await w.settle();
      const { act } = letters[1]?.words ?? assert.fail("no words");
      value(await expunging(w, [{ act }]));
      for (const digest of digests) assert.deepEqual(everywhere(w, digest), [], digest);
      for (const { text } of letters) {
        const { approvals, signatories } = await readAs(w, text);
        const told = [
          ...approvals.map((one) => one.stamp.sha256),
          ...[...approvals, ...signatories].map((one) => one.fingerprint),
        ];
        assert.deepEqual(told, [null, null, null]);
      }
      // Nobody learns by asking what a letter said that never went out.
      const untold = { same: "undetermined" };
      assert.deepEqual([await compared(0), await compared(1)], [untold, untold]);

      const went = await bring(w, copies[0]);
      const sent = await send(w, letters[0]?.text ?? "", 1, went.document);
      assert.deepEqual([sent.asApproved, await compared(0)], [true, { same: true }]);
      // canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
      const signs = (of: string, fingerprint: string) =>
        w.ask("ann", recordSignatory, { text: sent.text, of, fingerprint, held: { account: words("They wrote.") } });
      const [mine = "", , , theirs = ""] = digests;
      assert.deepEqual((await signs(second, theirs)).ok, false);
      value(await signs(second, mine));
      const signed = await readAs(w, sent.text);
      assert.deepEqual(
        [...signed.approvals, ...signed.signatories].map((one) => one.fingerprint),
        [mine, mine, mine],
      );
      // A copy put back without the secret can't tell, and never says no.
      stateOf(w).transact(null, (tx) => {
        runIn(tx, sql`UPDATE ${APPROVAL} SET print = replace(print, '"key":"', '"key":"lost')`);
        return { ok: true as const, value: true };
      });
      assert.deepEqual(await compared(0), untold);
    },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:343836 — A write over a stale base is never silently applied
  "a passage that a member puts in the place of their own words is known by its document, and none comes back by a page read before it went":
    async (state, env) => {
      const w = world(state, env);
      const { office, document, rule, determination } = await oneOfEach(w);
      const action = await opened(w, office, { tier: "file_freely" });
      const start = "What you did: {{act}}";
      const began = await prepare(w, action, start, { fills: { act: "We watched." } });
      const { seen } = value(actionOf(actionsOf(w), await w.as("ann"), action));
      const rests = { rests: [{ on: { determination }, as: "rests_on" }] } as never;
      value(await wrote(w, action, { write: "says", set: "rests", says: rests, seen, why: null }));
      const edited = "No lease was ever published in May.";
      const { blanks } = await revise(w, began.text, start, { fills: { act: edited } });
      assert.deepEqual(blanks, [{ name: "act", value: edited, from: { changed: [document] } }]);
      await approve(w, began.text);

      const given = await givenTo(w, action);
      await w.done("ann", expungeDocument, { document, ground: UNLAWFUL, reason: "It names a child." });
      const stale = (seen: string | null) =>
        w.refused("ann", prepareText, {
          ...{ action, purpose: OWN, states: says(start, { fills: { act: PASSAGE }, given: seen }) },
        });
      assert.deepEqual([await stale(given), await stale(null)], ["text_moved", "text_moved"]);

      // Purged before anything here has followed its expunging, it is shown to nobody all the same.
      await w.purge(document);
      const { approvals, blanks: open } = await readAs(w, began.text);
      assert.deepEqual(
        open.map((one) => one.value),
        [null],
      );
      assert.deepEqual(
        approvals.map((one) => [one.file, one.left?.words[0], one.left?.exhibits.map(({ piece }) => piece.document)]),
        [[null, "What you did: ", [rule.document]]],
      );
      // The rule's own paper goes too, so that nothing is left of what the determination rests on.
      await w.purge(rule.document);
      // Nobody could be asked to approve in the place of a member of whom it is withheld, since it is of all.
      const cites = [{ determination }];
      const marks = [{ sentence: "It let a lease.", as: "opinion" as const, cites, resolved: null }];
      await revise(w, began.text, "It let a lease.", { marks });
      assert.deepEqual(await refusals(w, began.text), []);
    },

  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  "a determination whose act's paper was purged is still cited, but by a member from whom something else of it is kept":
    async (state, env) => {
      const w = world(state, env);
      const office = await officeOf(w);
      const rule = await ruleOf(w, "contracts", office);
      const { id: event } = await w.done("ann", holdEvent, {
        ...{ kind: "discretion", status: "scheduled", where: null, concerns: [office], within: null },
        attestation: {
          testimony: {
            basis: "I was there.",
            date: { value: "2026-05-01", precision: "day", zone: "America/Halifax" },
          },
        },
      });
      const { asked } = await findingOf(w);
      const paper = await bring(w, PASSAGE);
      const shown = await passage(w, paper.document, 0);
      const resting = async (event: string) => {
        const determination = await judged(
          w,
          { event, office, rule, shownBy: [shown], findings: [asked] },
          "noncompliant",
        );
        // What the breach did, by the same paper.
        await w.done("ann", recordConsequence, {
          determination,
          states: {
            ...{ norm: rule.norm, portion: null, period: { from: null, to: null }, followsBy: null },
            affected: { is: "class", says: words("Everyone with a berth"), entity: null },
            measure: { in: "people" },
            extent: {
              state: "assessed",
              least: "10",
              most: "20",
              how: words("By the list."),
              restsOn: [{ piece: shown }],
            },
          },
        });
        const lets = "The office let a berth.";
        const action = await opened(w, office, { tier: "file_freely" });
        const marks = [{ sentence: lets, as: "opinion" as const, cites: [{ determination }], resolved: null }];
        return (await prepare(w, action, lets, { marks })).text;
      };
      const all = await resting(event);
      // Who took part in this one is known from a paper given in confidence, which bo isn't shown.
      const { event: other } = await meetingIn(w, "2026-05-01", [DUES]);
      const [attested] = (await w.done("ann", readEvent, { event: other })).attestations;
      await w.done("ann", addParticipant, {
        ...{ event: other, entity: await entity(w, "person", "Jane Doe"), role: "decider", vote: null },
        attestation: attested?.id ?? assert.fail("an event with no attestation"),
      });
      const part = await resting(other);

      await w.done("ann", expungeDocument, { document: paper.document, ground: UNLAWFUL, reason: "It names a child." });
      await w.purge(paper.document);
      const kept = await refusals(w, part, "bo");
      assert.deepEqual(
        kept.map(({ code }) => code),
        ["text_withheld"],
      );
      const [ann, bo] = [await readAs(w, part), await readAs(w, all, "bo")];
      assert.deepEqual([ann.withheld, bo.withheld], [false, false]);
      assert.ok(!JSON.stringify([bo, await readAs(w, part, "bo")]).includes(paper.document));
      assert.deepEqual([await refusals(w, all, "bo"), await refusals(w, part)], [[], []]);
    },

  // canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
  "a member's own account that was removed keeps nobody from approving a letter on what it showed": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const { observation, address } = await w.done("ann", recordObservation, {
      ...{ words: "Nobody posted it.", observedAt: "2026-05-01" },
      ...{ where: null, basis: "I stood there.", relays: null, project: null, draft: null },
    });
    const did = { document: observation, address: String(address) };
    const determination = await judgedBy(w, one, [did]);
    const rests = [{ on: { determination }, as: "rests_on" }] as never;
    const { text } = await prepare(w, await opened(w, one.office, { rests, tier: "file_freely" }), "Please send it.");
    assert.equal((await readAs(w, text)).exhibits.length, 2);
    await w.done("ann", expungeObservation, { observation, ground: UNLAWFUL, reason: "It names a child." } as never);
    await w.settle();
    const { exhibits, withheld } = await readAs(w, text);
    assert.deepEqual([exhibits.length, withheld], [1, false]);
    assert.deepEqual(await refusals(w, text), []);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "a project's stake goes from the stamps that carry it as it was then declared, and a publisher from its files":
    async (state, env) => {
      const w = world(state, env);
      const [tips, dues] = [await letter(w)(), await letter(w)(DUES)];
      const [then, since] = [at(START), at(START + 1000)] as readonly [Instant, Instant];
      const stamped = (text: TextId, when: Instant) => approved(w, text, {}, { says: "We rent there.", since: when });
      const [gone, later, elsewhere] = [
        await stamped(tips, then),
        await stamped(tips, since),
        await stamped(dues, then),
      ];
      const ctx = await w.as("ann");
      const empty = stakeCopies(filingsOf(w));
      value(await empty(ctx, TIPS, then, UNLAWFUL, ""));
      const stakes = (...acts: readonly FilingsActId[]) => acts.map((act) => slotOf(w, act, "stake"));
      assert.deepEqual(stakes(gone, later, elsewhere), [null, "We rent there.", "We rent there."]);
      assert.ok(slotOf(w, gone, "file") !== null, "the file does not say it");

      const theirs = (imported: string): FaceLine =>
        ({
          line: "discloses",
          what: { discloses: "another_team", finding: { imported }, work: { team: "harbor-watch" } },
        }) as never;
      const [one, two] = ["IMPE-2026-aaaaaaaaaaaaaaaa", "IMPE-2026-bbbbbbbbbbbbbbbb"];
      const files = [
        await approved(w, tips, { lines: [theirs(one)] }),
        await approved(w, dues, { lines: [theirs(two)] }),
      ];
      // Whoever removes it at import may see no text that names it: it goes all the same, and none is named to them.
      const dee = await w.as("dee");
      const names = publisherWordsCopied(stateOf(w));
      w.here.hold = tips;
      const of = { imported: id("IMPT-2026-aaaaaaaaaaaaaaaa") as never, edition: id(one) as never };
      assert.deepEqual(await names(dee, of, CONFIDENTIAL, "So."), { ok: false, code: "hold_in_place" });
      w.here.hold = false;
      value(await names(dee, of, CONFIDENTIAL, "So."));
      assert.deepEqual(
        files.map((act) => slotOf(w, act, "file") === null),
        [true, false],
      );
    },
});
