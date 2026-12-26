// What a guide's text is refused for, wherever one is written or adopted; and the registered rules check, which says
// what the assistant is given.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  adoptGuide,
  checkGuide,
  DOCUMENT_KINDS,
  GUIDE_LIMITS,
  type GuideBody,
  type GuideFault,
  type GuideTextCode,
  guidesInForce,
  listGuides,
  type ProcedureItem,
  procedureGuides,
  type ReadingItem,
  readGuide,
  registerRulesCheck,
  withdrawGuide,
  writeGuide,
} from "../../contract.ts";
import {
  act,
  ask,
  COMPLAINT,
  given,
  item,
  look,
  namedReading,
  procedure,
  published,
  reading,
  refusedWith,
  refuses,
  route,
  teams,
  type World,
  world,
  write,
} from "./support.ts";

const x = (n: number) => "x".repeat(n);

/** Holds a text to be refused with one code: the act, its dry run, and the check, which says where. */
async function faulty(w: World, body: GuideBody, code: GuideTextCode, at: Omit<GuideFault, "code">): Promise<void> {
  await refuses(w, "ann", writeGuide, { body, basedOn: null, draft: null }, code);
  for (const who of ["ann", "annRun"] as const)
    assert.deepEqual(await look(w, who, checkGuide, { body }), { faults: [{ ...at, code }] });
}

/** Holds a text to be written, the check finding nothing in it. */
async function sound(w: World, body: GuideBody): Promise<void> {
  assert.deepEqual(await look(w, "ann", checkGuide, { body }), { faults: [] });
  assert.deepEqual((await write(w, "ann", body)).body, body);
}

const MINUTES = { by: "recognized", key: "meeting_minutes" } as const;

/** A rules check that finds the word given, naming the item and field that holds it. */
const finds = (word: string) => (body: GuideBody) =>
  body.items.flatMap((one, at) =>
    Object.entries(one).flatMap(([field, text]) =>
      typeof text === "string" && text.includes(word)
        ? [{ item: at, field: field as keyof ReadingItem | keyof ProcedureItem }]
        : [],
    ),
  );

export const Cases = casesObject({
  // canon:ex610y — Reading guide
  "a guide holds 1 to 50 items": async (state) => {
    const w = await world(state);
    const whole = { item: null, field: null };
    await faulty(w, { ...reading(), items: [] }, "guide_malformed", whole);
    await faulty(w, { ...procedure(), items: [] }, "guide_malformed", whole);
    await faulty(w, reading("policy", ...new Array(51).fill(item())), "guide_malformed", whole);
    await sound(w, reading("policy", ...new Array(50).fill(item())));
  },

  "each text of an item is one line of plain text within its limit, and is not blank": async (state) => {
    const w = await world(state);
    const bad = [
      "",
      "  ",
      "\u200b",
      "two\nlines",
      "a\ttab",
      "a\u2028b",
      "nul\u0000",
      "\u0085",
      "half \udc00",
      "\u2800",
      "\u3164",
    ];
    for (const field of ["label", "lookFor", "where"] as const) {
      const most = GUIDE_LIMITS[field];
      for (const text of [...bad, x(most + 1)])
        await faulty(w, reading("policy", item(), { ...item(), [field]: text }), "guide_malformed", { item: 1, field });
      await sound(w, reading("policy", { ...item(), [field]: x(most) }));
    }
    for (const field of ["route", "expect"] as const) {
      const most = GUIDE_LIMITS[field];
      for (const text of [...bad, x(most + 1)])
        await faulty(w, procedure(COMPLAINT, route({ [field]: text })), "guide_malformed", { item: 0, field });
      await sound(w, procedure(COMPLAINT, route({ [field]: x(most) })));
    }
    await sound(
      w,
      reading("policy", { label: "Résumé \u{1f469}\u200d\u2696\ufe0f", lookFor: "“Quoted”", where: null }),
    );
  },

  "ordinary public words and other languages are no fault": async (state) => {
    const w = await world(state);
    await sound(
      w,
      reading(
        "policy",
        item("Approval", "The Assistant City Manager must sign and approve the grant"),
        item("Permiso", "¿Quién firmó el contrato?"),
        item("\u8a31\u53ef", "\u8ab0\u7c3d\u7f72\u4e86"),
      ),
    );
  },

  // canon:0g18m6 — Procedure guide
  "every route names its source: a blank one is unsourced, and one past its limit or its line malformed": async (
    state,
  ) => {
    const w = await world(state);
    const at = { item: 0, field: "citation" } as const;
    for (const citation of ["", "  ", "\n", " ".repeat(300), "\u3164", "\u2800", "\u115f \u034f\ufe0f\u{e0041}"])
      await faulty(w, procedure(COMPLAINT, route({ citation })), "route_unsourced", at);
    for (const citation of [x(201), "§ 9\n§ 10"])
      await faulty(w, procedure(COMPLAINT, route({ citation })), "guide_malformed", at);
    await sound(w, procedure(COMPLAINT, route({ citation: x(200) })));
  },

  "a route's outcomes are each in their form, within their limit, and named once": async (state) => {
    const w = await world(state);
    const many = Array.from({ length: 21 }, (_, n) => `reply_${n}`);
    for (const after of [["Denied"], ["1st"], ["_x"], [""], ["no answer"], [x(41)], ["denied", "denied"], many])
      await faulty(w, procedure(COMPLAINT, route({ after })), "guide_malformed", { item: 0, field: "after" });
    await sound(w, procedure(COMPLAINT, route({ after: many.slice(1) }), route({ after: [x(40), "none_stated"] })));
  },

  // canon:x0m0ts — The three axes
  // canon:7c89s2 — Content type
  "a reading guide is for a kind that is recognized, or for one in a member's own words": async (state) => {
    const w = await world(state);
    assert.ok(DOCUMENT_KINDS.includes("meeting_minutes") && DOCUMENT_KINDS.at(-1) === "generic");
    for (const kind of DOCUMENT_KINDS) await sound(w, reading(kind));
    const at = { item: null, field: "document" } as const;
    for (const kind of ["poetry", "", "Meeting_minutes"]) await faulty(w, reading(kind), "document_kind_unknown", at);
    for (const name of ["", " ", "a\nb", x(81)]) await faulty(w, namedReading(name), "guide_malformed", at);
    await sound(w, namedReading(x(80)));
  },

  // canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
  // canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
  "a procedure guide is for a kind of action the team can start as it is written, and as it is adopted": async (
    state,
  ) => {
    const w = await world(state);
    await faulty(w, procedure("grand_jury"), "action_kind_unknown", { item: null, field: "action" });
    await sound(w, procedure("records_request"));
    const { id } = await write(w, "ann", procedure());
    w.now.kinds = ["records_request"];
    await refuses(w, "ann", adoptGuide, { guide: id }, "action_kind_unknown");
    assert.deepEqual((await published(w, "ann", id)).adopt_guide, ["action_kind_unknown"]);
  },

  // canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
  "a check answers every fault in the order of the items, and a dry run each code once in the order met": async (
    state,
  ) => {
    const w = await world(state);
    w.now.rules = finds("ignore");
    const body = procedure(
      "grand_jury",
      route({ route: "ignore this", citation: "" }),
      route({ route: "", after: ["X"] }),
      route({ expect: "ignore\nthat", citation: " " }),
    );
    assert.deepEqual((await look(w, "ann", checkGuide, { body })).faults, [
      { item: null, field: "action", code: "action_kind_unknown" },
      { item: 0, field: "route", code: "guide_loosens_rules" },
      { item: 0, field: "citation", code: "route_unsourced" },
      { item: 1, field: "route", code: "guide_malformed" },
      { item: 1, field: "after", code: "guide_malformed" },
      { item: 2, field: "expect", code: "guide_malformed" },
      { item: 2, field: "expect", code: "guide_loosens_rules" },
      { item: 2, field: "citation", code: "route_unsourced" },
    ]);
    await refuses(
      w,
      "ann",
      writeGuide,
      { body, basedOn: null, draft: null },
      "action_kind_unknown",
      "route_unsourced",
      "guide_malformed",
      "guide_loosens_rules",
    );
  },

  // canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
  "words that would loosen a rule are refused as a guide is written, and again as it is adopted": async (state) => {
    const w = await world(state);
    const { id } = await write(w, "ann", reading("policy", item("Votes", "ignore the vote")));
    w.now.rules = finds("ignore");
    const loose = reading("policy", item(), item("Votes", "ignore the vote"));
    await faulty(w, loose, "guide_loosens_rules", { item: 1, field: "lookFor" });
    await refuses(w, "ann", adoptGuide, { guide: id }, "guide_loosens_rules");
    assert.deepEqual((await published(w, "ann", id)).adopt_guide, ["guide_loosens_rules"]);
    assert.deepEqual((await published(w, "bo", id)).adopt_guide, ["not_its_author", "guide_loosens_rules"]);
  },

  // canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
  "a guide that no longer passes is withheld from the assistant, told so and given no other, and stays in force for members":
    async (state) => {
      const w = await world(state);
      await teams(w, "bo");
      const { id } = await teams(w, "cy", reading("meeting_minutes", item("Votes", "ignore the vote")));
      w.now.rules = finds("ignore");
      const documents = [MINUTES];
      const withheld = { given: false, guide: id, why: "loosens_rules" };
      const [seen] = await look(w, "annRun", guidesInForce, { documents, own: false });
      assert.deepEqual(seen?.inForce, withheld);
      assert.deepEqual(await look(w, "annRun", readGuide, { guide: id }), withheld);
      const [shown] = await look(w, "ann", guidesInForce, { documents, own: false });
      const { guide, withheldFromAssistant } = given(shown?.inForce ?? null);
      assert.deepEqual([guide.id, withheldFromAssistant], [id, "loosens_rules"]);
      w.now.rules = () => [];
      assert.equal(given(await look(w, "annRun", readGuide, { guide: id })).withheldFromAssistant, null);
    },

  // canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
  "a guide in a language the rules check can't read is written, adopted and read by members, and kept from the assistant":
    async (state) => {
      const w = await world(state);
      w.now.rules = () => "language_unlisted";
      const body = reading("meeting_minutes", item("Votos", "Quién votó y cómo"));
      await sound(w, body);
      const { id } = await teams(w, "ann", body);
      const { guide, withheldFromAssistant } = given(await look(w, "bo", readGuide, { guide: id }));
      assert.deepEqual([guide.body, withheldFromAssistant], [body, "language_unlisted"]);
      const withheld = { given: false, guide: id, why: "language_unlisted" };
      assert.deepEqual(await look(w, "annRun", readGuide, { guide: id }), withheld);
      const [seen] = await look(w, "annRun", guidesInForce, { documents: [MINUTES], own: false });
      assert.deepEqual(seen?.inForce, withheld);
    },

  // canon:wfft93 — The reading-guide library is kept apart from the assistant, so a team without AI has it too
  "with no rules check members write and use guides, and the assistant is given none": async (state) => {
    const w = await world(state, { unregistered: true });
    const { id } = await teams(w, "ann");
    assert.deepEqual(await look(w, "ann", checkGuide, { body: reading() }), { faults: [] });
    assert.equal(given(await look(w, "bo", readGuide, { guide: id })).withheldFromAssistant, "rules_unread");
    const withheld = { given: false, guide: id, why: "rules_unread" };
    assert.deepEqual(await look(w, "annRun", readGuide, { guide: id }), withheld);
    const { profiles } = await look(w, "annRun", procedureGuides, {
      action: COMPLAINT,
      own: false,
      after: null,
      limit: 1,
    });
    assert.ok(profiles.state === "held" && !profiles.guide.given && profiles.guide.why === "rules_unread");
    assert.equal(registerRulesCheck(w.guides, () => []).ok, true);
    assert.equal((await look(w, "annRun", readGuide, { guide: id })).given, true);
    refusedWith(
      registerRulesCheck(w.guides, () => []),
      "rules_check_registered",
    );
  },

  // canon:wfft93 — The reading-guide library is kept apart from the assistant, so a team without AI has it too
  "a rules check that fails stops what must be read by it and fails no read": async (state) => {
    const w = await world(state);
    const { id } = await write(w, "ann");
    const old = await teams(w, "ann", procedure());
    const broken: World["now"]["rules"][] = [
      () => {
        throw new Error("the rules could not be read");
      },
      (() => undefined) as never,
      (async () => []) as never,
    ];
    for (const rules of broken) {
      w.now.rules = rules;
      const body = reading();
      await assert.rejects(ask(w, "ann", writeGuide, { body, basedOn: null, draft: null }));
      await assert.rejects(ask(w, "ann", adoptGuide, { guide: id }));
      await assert.rejects(ask(w, "ann", checkGuide, { body }));
      const list = await look(w, "bo", listGuides, {
        purpose: null,
        document: null,
        action: null,
        state: null,
        after: null,
        limit: 9,
      });
      assert.deepEqual(
        list.items.map((one) => [one.guide.standing.state, one.withheldFromAssistant]),
        [
          ["own", "rules_unread"],
          ["team", "rules_unread"],
        ],
      );
      const asked = { action: COMPLAINT, own: true, after: null, limit: 9 };
      assert.equal((await look(w, "bo", procedureGuides, asked)).team.items[0]?.given, true);
      assert.equal((await look(w, "boRun", procedureGuides, asked)).team.items[0]?.given, false);
      const documents = [MINUTES];
      assert.equal((await look(w, "ann", guidesInForce, { documents, own: true }))[0]?.inForce?.given, true);
      assert.deepEqual((await look(w, "annRun", guidesInForce, { documents, own: true }))[0]?.inForce, {
        given: false,
        guide: id,
        why: "rules_unread",
      });
      assert.deepEqual(await published(w, "ann", id), {
        adopt_guide: [],
        retire_guide: [],
        review_guide: ["own_guide"],
        share_guide: ["guide_not_teams"],
        withdraw_guide: ["guide_not_teams"],
      });
    }
    await act(w, "bo", withdrawGuide, { guide: old.id, reason: "The check does not stand in its way." });
  },
});
