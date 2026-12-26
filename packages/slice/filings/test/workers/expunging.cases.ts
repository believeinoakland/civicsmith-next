// Words removed for good, wherever this package holds them: by a member's act here, and by the same member's in another
// package whose words stand here too.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { bundleHistory, RECORD_PACKAGE } from "@civicsmith/kernel-record";
import { type ExpungeGround, sql } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { copiesEmptied } from "@civicsmith/slice-action";
import { actionOf } from "@civicsmith/slice-action-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DAY, DUES, id, START, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  expungeFromFilings,
  type FaceLine,
  FILINGS_PACKAGE,
  type FilingsActId,
  filingsExpungedUnderHold,
  type OutgoingShown,
  stakeCopies,
  type TextId,
} from "../../contract.ts";
import { publisherWordsCopied } from "../../src/expunge.ts";
import { reasonSlot, versionsHeld, whySlot } from "../../src/held.ts";
import { TEMPLATE_VERSION } from "../../src/tables.ts";
import { keepProposal, keepReview, keepTemplateVersion } from "../../src/write.ts";
import { approved, prepared, revised, slotOf, stateOf, versionOf, writing } from "./kept.ts";
import { approve, prepare, readAs, refusals, revise, send } from "./saying.ts";
import { actionsOf, filingsOf, opened, words, world, wrote } from "./world.ts";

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
  ...w.keeps(RECORD_PACKAGE as never, text),
];
const removedOf = (w: World) => filingsExpungedUnderHold(filingsOf(w), null, 200).removed;
const letter =
  (w: World, says = "Please send every lease.") =>
  async (project: Id<string> | null = TIPS) =>
    prepared(w, await opened(w, await entity(w, "office", "Harbour Master"), {}, { project }), says);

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
    const made = await writing(w, "bo", (held, tx, ctx) => {
      const { template, version } = keepTemplateVersion(
        ...([held, tx, ctx] as const),
        {
          title: "A zanzibar letter",
          kind: "records_request" as never,
          use: "send",
          purpose: "action",
          profiles: null,
        },
        ...([
          {
            words: words("Of zanzibar."),
            notes: words("As in zanzibar."),
            from: null,
            starterBorn: false,
            inUse: true,
          },
        ] as const),
      );
      const review = (digest: never) =>
        keepReview(held, tx, ctx, {
          ...{ template, version, digest, asLawyer: true, found: "concerns", whole: true },
          professional: { named: "Zoe of zanzibar", of: "zanzibar bar", credential: null },
          ...{ looked: words("All of it, in zanzibar."), says: words("Not in zanzibar.") },
        });
      return { template, reviews: [review(null as never), review("a starter's" as never)] };
    });
    const [act] = stateOf(w)
      .rows(sql`SELECT act FROM ${TEMPLATE_VERSION} WHERE template = ${made.template}`)
      .map((row) => String(row.act));
    // Of a review of a starter letter, which is no bundle of the team's, the hold is asked of the whole store.
    w.here.hold = made.template;
    value(await expunging(w, [{ act: String(act) }, ...made.reviews.map((review) => ({ act: review }))]));
    assert.deepEqual(everywhere(w, "zanzibar"), []);
    assert.deepEqual(
      removedOf(w).map(({ over, project, by, hold, ground }) => [over, project, by, hold, ground]),
      [
        [made.template, null, "ann", "in_place", "unlawful_to_hold"],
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
    const mark = { sentence: "0", as: "fact" as const, cites: [], resolved: { claimsBreach: true as const }, covered };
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
      const begun = () => prepare(w, action, start, { fills: { contact } });
      const actIn = ({ blanks }: OutgoingShown) => blanks.find((one) => one.name === "act");

      const sent = await begun();
      assert.deepEqual(actIn(sent), { name: "act", value: PASSAGE, from: [document] });
      await approve(w, sent.text);
      const went = await bring(w, `What you did: ${PASSAGE} For our post box.`);
      assert.equal((await send(w, sent.text, 1, went.document)).asApproved, true);

      // However often a member rewrites it, it is still known by the document.
      const changed = await begun();
      await revise(w, changed.text, start, { fills: { contact, act: "No zanzibar lease was published." } });
      const fills = { contact, act: "Nothing of zanzibar came out." };
      assert.deepEqual(actIn(await revise(w, changed.text, start, { fills })), {
        ...{ name: "act", value: fills.act, from: { changed: [document] } },
      });
      await approve(w, changed.text);
      // So is what is stated in its place as a text begins.
      const own = await prepare(w, action, start, { fills });
      const held = await begun();

      w.here.hold = held.text;
      await w.done("ann", expungeDocument, { document, ground: CONFIDENTIAL, reason: "It names a child." });
      await w.settle();
      for (const { text } of [sent, changed, own])
        for (const { version } of versionsHeld(stateOf(w), text))
          assert.deepEqual(versionOf(w, text, version).blanks, { act: null, contact }, `${text} ${version}`);
      assert.equal(versionOf(w, held.text, 1).blanks.act, PASSAGE);

      const after = await readAs(w, sent.text);
      assert.deepEqual(actIn(after), { name: "act", value: null, why: "expunged" });
      assert.deepEqual(
        [after.words.words, after.approvals.map((one) => [one.gone, one.file, one.takenBack]), after.approvedBy],
        [start, [["expunged", null, null]], ["ann"]],
      );
      assert.deepEqual([after.sent?.version, after.asApproved], [1, "undetermined"]);
      const items = await w.items("ann", FILINGS_PACKAGE);
      assert.deepEqual(
        items.map((item) => [item.subject.id, item.summary.code]),
        [[changed.text, "approved_basis_moved"]],
      );

      w.here.hold = false;
      await w.pass(DAY);
      assert.equal(versionOf(w, held.text, 1).blanks.act, null);
      for (const gone of [PASSAGE, "zanzibar"]) assert.deepEqual(everywhere(w, gone), [], gone);
      assert.deepEqual(removedOf(w), []);
      assert.deepEqual(
        (await refusals(w, held.text)).map(({ code, blanks }) => [code, blanks]),
        [["blank_open", ["act"]]],
      );
      assert.deepEqual(actIn(await begun()), { name: "act", value: null, why: "expunged" });
      // Nobody could see any more what was removed, so it keeps nobody from approving what a member writes in its place.
      const cites = { sentence: "It broke the rule.", as: "fact" as const, cites: [{ determination }], resolved: null };
      const instead = { fills: { act: "You kept a lease back." }, marks: [cites] };
      const again = await revise(w, held.text, "What you did: {{act}} It broke the rule.", instead);
      assert.deepEqual(
        [actIn(again), again.withheld],
        [{ name: "act", value: instead.fills.act, from: "member" }, false],
      );
      assert.deepEqual(await refusals(w, held.text), []);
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
