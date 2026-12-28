// The library of templates: what is offered and to whom it is told, what a version says of itself, and the label that it
// needs competent review before filing.
import assert from "node:assert/strict";
import { readBundle } from "@civicsmith/kernel-record";
import { askHold, transact } from "@civicsmith/kernel-store";
import { newDraftId } from "@civicsmith/kernel-work";
import { ACTION_PACKAGE } from "@civicsmith/slice-action";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ArgsOf, DAY, HOUR, id, value, type Who, type World } from "@civicsmith/world";
import {
  FILING_TEMPLATES_PACKAGE,
  FILING_TEMPLATES_TEAM_TEXTS,
  readTemplate,
  removeTemplateWords,
  retireTemplate,
  reviewTemplate,
  type TemplateActId,
  type TemplateFor,
  type TemplateReview,
  templates,
  templatesFor,
  templateWrote,
  useTemplate,
  writeTemplate,
} from "../../contract.ts";
import { type TextGiven, templatesOf, textsOf, words, world } from "./world.ts";

/** The test profile's starter letters: one that a lawyer reviewed whole and found no concerns, and one nobody did. */
const [CLEARED, UNREVIEWED] = ["TPL-test-records-request", "TPL-test-bylaw-complaint"] as const;
type Asked = ArgsOf<typeof writeTemplate>;
type New = Exclude<Asked["of"], { readonly template: string }>;
const fresh = (title: string, of: Partial<New> = {}): New => ({
  ...{ title, kind: "records_request", use: "send", purpose: null, profiles: null, ...of },
});
/** Has a member write a version of a template. */
const write = (w: World, of: Asked["of"], more: Partial<Asked> = {}, who: Who = "bo") =>
  w.ask(who, writeTemplate, { ...{ of, words: words("Send it."), notes: null, from: null, inUse: true }, ...more });
const read = async (w: World, template: string, who: Who = "bo") => value(await w.ask(who, readTemplate, { template }));
const labels = async (w: World, template: string) =>
  (await read(w, template)).versions.map(({ version, needsReview }) => [version, needsReview]);
type Review = ArgsOf<typeof reviewTemplate>;
const LAWYER = { named: "Dee Example", of: "Marlow Commons Legal Society", credential: "solicitor" };
const review = (w: World, template: string, version: number, more: Partial<Review> = {}) =>
  w.ask("bo", reviewTemplate, {
    ...{ template, version, by: LAWYER, asLawyer: true, found: "no_concerns", whole: true },
    ...{ looked: words("The whole text."), says: null, ...more },
  });
/** States a text of ann's that somebody approved, as far as a test says nothing else. */
const letter = (w: World, more: Partial<TextGiven> = {}): string => {
  const texts = textsOf(w);
  const text = String(id(`OUTG-${String(texts.size + 1).padStart(16, "0")}`));
  const own = { by: "ann", template: null };
  texts.set(text, { wrote: [own], approved: true, starterBorn: false, seenBy: null, ...more });
  return text;
};

type Answer = {
  readonly ok: boolean;
  readonly code?: string;
  readonly facts?: readonly { readonly value?: unknown }[];
};
const actOf = (given: unknown): string => String((given as { readonly act: TemplateActId }).act);
const codeOf = (answer: Answer): string => answer.code ?? "accepted";

export const Cases = casesObject({
  // canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
  "a template carries the label where it began, at whatever remove, as a starter one, and not where it began as nothing":
    async (state, env) => {
      const w = world(state, env);
      const nothing = value(await write(w, fresh("From nothing")));
      // A lawyer cleared the starter letter it is made from: what is made of that is another text, which none has read.
      const once = value(await write(w, fresh("Once"), { from: { template: CLEARED, version: 1 } }));
      const twice = value(await write(w, fresh("Twice"), { from: once }));
      const begun = letter(w, { starterBorn: true });
      const thrice = value(await write(w, fresh("Through a text"), { from: { text: begun } }));
      const own = letter(w);
      const ofOwn = value(await write(w, fresh("Of our own text"), { from: { text: own } }));
      // A version made of a starter letter gives the label to those after it, and not to those before.
      value(await write(w, { template: nothing.template }, { from: { template: UNREVIEWED, version: 1 } }));
      value(await write(w, { template: nothing.template }));
      assert.deepEqual(
        [await labels(w, nothing.template), await labels(w, ofOwn.template)],
        [
          [
            [3, true],
            [2, true],
            [1, false],
          ],
          [[1, false]],
        ],
      );
      for (const { template } of [once, twice, thrice]) assert.deepEqual(await labels(w, template), [[1, true]]);
      assert.deepEqual([await labels(w, CLEARED), await labels(w, UNREVIEWED)], [[[1, false]], [[1, true]]]);
    },

  // canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
  "the label comes off by a lawyer's review of the whole that found no concerns, and returns by a later one or one of that day":
    async (state, env) => {
      const w = world(state, env);
      const { template } = value(await write(w, fresh("Ours"), { from: { template: UNREVIEWED, version: 1 } }));
      const labeled = async (of: string) => (await read(w, of)).template.needsReview;
      /** What each review in turn leaves, `later` after the one before it. */
      const walk: readonly (readonly [later: number, Partial<Review>, label: boolean])[] = [
        [0, { asLawyer: false, by: "me" }, true],
        [0, { asLawyer: false }, true],
        [0, { whole: false }, true],
        [0, {}, false],
        // Another day in Greenwich, and the same one still in the team's zone.
        [17 * HOUR, { found: "comment", whole: false }, true],
        [0, {}, true],
        [DAY, {}, false],
        [DAY, { found: "concerns", asLawyer: false }, false],
        [0, { found: "changes_asked", by: "me" }, true],
        [DAY, { by: "me" }, false],
      ];
      for (const [later, asked, label] of walk) {
        w.clock.advance(later);
        value(await review(w, template, 1, asked));
        assert.equal(await labeled(template), label, JSON.stringify(asked));
      }
      value(await write(w, { template }));
      assert.deepEqual(await labels(w, template), [
        [2, true],
        [1, false],
      ]);
      // Of a starter one the profile's reviews and the team's are read together: its lawyer's was in August.
      value(await review(w, CLEARED, 1, { found: "concerns" }));
      value(await review(w, UNREVIEWED, 1));
      assert.deepEqual([await labeled(CLEARED), await labeled(UNREVIEWED)], [true, false]);
    },

  // canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
  // canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
  "each version in use is offered, for its own kind and purpose alone, until the template is retired": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { template } = value(await write(w, fresh("Ours")));
    value(await write(w, { template }, { inUse: false }));
    value(await write(w, { template }));
    const offered = (of: Partial<TemplateFor> = {}) =>
      templatesFor(templatesOf(w), {
        ...{ use: "send", kind: "records_request", purpose: "action" },
        ...of,
      } as TemplateFor).map((one) => [one.template, ...one.versions.map(({ version }) => version)]);
    assert.deepEqual(offered(), [
      [template, 3, 1],
      [CLEARED, 1],
    ]);
    const fix = value(await write(w, fresh("An offer", { purpose: "chance_to_fix" })));
    // One made from it is offered for the same, as nobody said otherwise.
    const next = value(await write(w, fresh("Another offer"), { from: fix }));
    assert.deepEqual(offered({ purpose: "chance_to_fix" }), [
      [fix.template, 1],
      [next.template, 1],
    ]);
    const brief = value(await write(w, fresh("For counsel", { use: "brief" }), { from: fix }));
    assert.deepEqual(offered({ use: "brief" }), [[brief.template, 1]]);
    assert.equal((await read(w, brief.template)).template.purpose, null);

    const using = (version: number, inUse: boolean) => w.ask("bo", useTemplate, { template, version, inUse });
    assert.equal(value(await using(3, false)).template.latest, 1);
    value(await using(2, true));
    assert.deepEqual(offered()[0], [template, 2, 1]);
    const why = words("The law changed.");
    const { template: ended } = value(await w.ask("bo", retireTemplate, { template, reason: why }));
    assert.deepEqual([ended.retired?.by, ended.retired?.why.words, ended.latest], ["bo", why.words, null]);
    assert.deepEqual(offered(), [[CLEARED, 1]]);
    assert.deepEqual(
      (await read(w, template)).versions.map((one) => [one.inUse, (one.words as { words: string }).words]),
      [
        [false, "Send it."],
        [false, "Send it."],
        [false, "Send it."],
      ],
    );
    for (const refused of [
      using(1, true),
      write(w, { template }),
      w.ask("bo", retireTemplate, { template, reason: why }),
    ])
      assert.equal(codeOf(await refused), "template_retired");
  },

  // canon:7j4qch — The starter set of templates is Civicsmith's own, not a member's work
  "a starter letter is Civicsmith's to change: the team reviews it, and makes its own from it": async (state, env) => {
    const w = world(state, env);
    const template = CLEARED;
    for (const answer of [
      await write(w, { template }),
      await w.ask("bo", useTemplate, { template, version: 1, inUse: false }),
      await w.ask("bo", retireTemplate, { template, reason: words("Ours is better.") }),
    ])
      assert.equal(codeOf(answer), "template_starter");
    const { versions } = await read(w, template);
    const [held] = versions;
    assert.deepEqual(
      [held?.by, held?.contributors, held?.reviews.map(({ act, asLawyer, found }) => [act, asLawyer, found])],
      [{ named: "Ada Example" }, [{ named: "Ben Example" }], [[null, true, "no_concerns"]]],
    );
    assert.deepEqual([held?.approvedBy, held?.sources.length, held?.inUse], ["Cy Example", 1, true]);
  },

  // canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
  "a version keeps its words, notes and reviews, and names all who had a hand in it or in what it was made from":
    async (state, env) => {
      const w = world(state, env);
      const from = { template: CLEARED, version: 1 };
      const { template } = value(await write(w, fresh("Ours"), { from, notes: words("Say which records.") }));
      const said = { ...LAWYER, found: "concerns" as const, says: words("Name the act.") };
      value(await review(w, template, 1, { found: said.found, says: said.says }));
      value(await write(w, { template }, { words: words("Send all of it.") }, "cy"));
      const wrote = [
        { by: "dee", template: { template: UNREVIEWED, version: 1, digest: null } },
        { by: "ann", template: null },
      ];
      const hidden = letter(w, { wrote, seenBy: "ann" });
      const third = { from: { text: hidden } };
      value(await write(w, { template }, third, "ann"));

      const { versions } = await read(w, template);
      const seen = versions.map((one) => [one.by, one.from, one.contributors]);
      const profile = [{ named: "Ada Example" }, { named: "Ben Example" }];
      assert.deepEqual(seen, [
        // Who may not see the text learns that there is one, and nothing of which or whose.
        ["ann", { withheld: true }, ["bo", ...profile, "cy"]],
        ["cy", null, ["bo", ...profile]],
        ["bo", from, profile],
      ]);
      const [toAnn] = (await read(w, template, "ann")).versions;
      assert.deepEqual([toAnn?.from, toAnn?.contributors], [{ text: hidden }, ["bo", ...profile, "cy", "dee"]]);
      const first = versions[2];
      const [reviewed] = first?.reviews ?? [];
      assert.deepEqual(
        [(first?.words as { words: string }).words, (first?.notes as { words: string }).words, first?.at !== null],
        ["Send it.", "Say which records.", true],
      );
      const shown = reviewed as TemplateReview & { says: { words: string }; looked: { words: string } };
      assert.deepEqual(
        [shown.by, shown.recordedBy, shown.found, shown.looked.words, shown.says.words],
        [LAWYER, "bo", "concerns", "The whole text.", "Name the act."],
      );
      // Once its act is expunged the professional's name goes with what they said, and what they found stays.
      const acts = [String(reviewed?.act), actOf(first?.words)];
      const stands = () => acts.map((act) => templateWrote(templatesOf(w), act));
      assert.deepEqual(stands(), [
        { on: template, stands: true },
        { on: template, stands: true },
      ]);
      const ctx = await w.as("ann");
      const by = { producedBy: { component: ACTION_PACKAGE.name, version: "0.1.0" }, actor: ctx.caller };
      const { store } = w.holds(ACTION_PACKAGE);
      const removed = await askHold(store, { form: "bundle", bundle: template }, (hold) =>
        value(
          transact(store, by, (tx) => ({
            ok: true as const,
            value: removeTemplateWords(templatesOf(w), tx, ctx, acts, { ground: { ground: "unlawful_to_hold" }, hold }),
          })),
        ),
      );
      assert.deepEqual([removed, stands().map((one) => one?.stands)], [null, [false, false]]);
      const after = await read(w, template);
      const gone = after.versions[2];
      assert.deepEqual(
        [gone?.reviews[0]?.by, gone?.reviews[0]?.found, gone?.inUse, after.template.title],
        [{ named: null, of: null, credential: null }, "concerns", false, null],
      );
      // Words expunged come back by no act: that version is offered no more, and nothing is made from it.
      const back = await w.ask("bo", useTemplate, { template, version: 1, inUse: true });
      const made = await write(w, fresh("Again"), { from: { template, version: 1 } });
      assert.deepEqual([codeOf(back), codeOf(made)], ["words_removed", "template_unknown"]);
    },

  // canon:s8rx2c — Filing template
  // canon:372vkk — The three risk tiers and what Civicsmith prepares at each
  "what can't be kept as a template is refused, with what was wrong of it": async (state, env) => {
    const w = world(state, env);
    const letters = value(await write(w, fresh("A letter"))).template;
    const own = letter(w, { approved: false });
    const hidden = letter(w, { seenBy: "ann" });
    const cases: readonly (readonly [string, Asked["of"], Partial<Asked>?, Who?])[] = [
      ["title_taken", fresh("  a  LETTER ")],
      ["accepted", fresh("A letter", { kind: "bylaw_complaint" })],
      ["kind_unknown", fresh("Another", { kind: "a_dance" })],
      ["template_unknown", { template: "TPL-none" }],
      ["template_unknown", fresh("Another"), { from: { template: CLEARED, version: 2 } }],
      ["text_malformed", fresh("  ")],
      ["text_malformed", fresh("Another"), { words: words("é".repeat(32_769)) }],
      ["counsel_only", fresh("Another", { kind: "commitment_claim" })],
      ["accepted", fresh("A brief", { kind: "commitment_claim", use: "brief" })],
      ["arguments_malformed", fresh("Another", { use: "brief", purpose: "account" })],
      ["arguments_malformed", fresh("Another", { profiles: ["nowhere"] })],
      ["not_approved", fresh("Another"), { from: { text: own } }],
      ["text_unknown", fresh("Another"), { from: { text: hidden } }],
    ];
    for (const [code, of, more, who] of cases)
      assert.equal(codeOf(await write(w, of, more, who)), code, JSON.stringify(of));
    // Which has the title is told, by its id or by the name its profile gives it.
    const others = [await write(w, fresh("A LETTER")), await write(w, fresh("Request under the records act"))];
    assert.deepEqual(
      others.map((one) => (one.ok ? [] : [one.items ?? null, one.facts ?? null])),
      [
        [[letters], null],
        [null, [{ name: "template", value: CLEARED }]],
      ],
    );
    const blanks = await write(w, fresh("Another"), { words: words("{{team}} {{ team }} {{Act}} {{act}} {{x}}{{x}}") });
    assert.ok(!blanks.ok);
    assert.deepEqual(
      [blanks.code, (blanks as Answer).facts?.map((one) => one.value)],
      ["blank_unknown", [" team ", "Act", "x"]],
    );
    Object.assign(w.here.members.get("bo") ?? {}, { contributes: false });
    assert.equal(codeOf(await write(w, fresh("Another"))), "capability_missing");
  },

  // canon:20c81h — Certification of an output by a licensed professional, and court-petition templates, are not yet offered
  "no words to send are kept for a court, and a briefing for counsel is": async (state, env) => {
    const w = world(state, env, { jurisdiction: "oakland-alameda" });
    const of = { kind: "records_petition" };
    assert.equal(codeOf(await write(w, fresh("A petition", of))), "court_petition");
    value(await write(w, fresh("A briefing", { ...of, use: "brief" })));
  },

  // canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
  "the library is listed by kind and title, page after page, whatever is written meanwhile": async (state, env) => {
    const w = world(state, env);
    const made = await Promise.all(["b", "C", "a"].map(async (title) => value(await write(w, fresh(title))).template));
    const list = async (more: Partial<ArgsOf<typeof templates>> = {}) =>
      value(await w.ask("dee", templates, { kind: null, retired: false, after: null, limit: 200, ...more }));
    const kind = "records_request";
    const [b, c, a] = made;
    // A page goes on after the last one's end though what stood there is held no more.
    const purged = value(await write(w, fresh("ab"))).template;
    const ended = await list({ kind, limit: 2 });
    assert.equal(ended.items.at(-1)?.template, purged);
    await w.purge(purged);
    assert.deepEqual(
      (await list({ kind, after: ended.next })).items.map((one) => one.template),
      [b, c, CLEARED],
    );
    const first = await list({ kind, limit: 2 });
    assert.deepEqual(
      first.items.map((one) => one.template),
      [a, b],
    );
    value(await write(w, fresh("aa")));
    value(await w.ask("bo", retireTemplate, { template: String(b), reason: words("Old.") }));
    const rest = await list({ kind, after: first.next });
    assert.deepEqual([rest.items.map((one) => one.template), rest.next], [[c, CLEARED], null]);
    const whole = await list({ kind, retired: true });
    assert.deepEqual(
      whole.items.map((one) => one.title),
      ["a", "aa", "b", "C", "request under the records act"],
    );
    const all = (await list()).items.map((one) => [one.kind, one.origin]);
    assert.deepEqual(
      all,
      [...all].sort(([x = ""], [y = ""]) => (x < y ? -1 : x > y ? 1 : 0)),
    );
    const wrong = await w.ask("dee", templates, { kind, retired: false, after: "0".repeat(64), limit: 5 });
    assert.equal(codeOf(wrong), "position_malformed");
  },

  // canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
  "a search is given a template's name, words and notes, a retired one's too": async (state, env) => {
    const w = world(state, env);
    const draft = newDraftId(w.randomness);
    const says = {
      words: { words: "Send it.", drafted: { draft, edited: false } },
      notes: words("Short."),
    };
    const { template } = value(await write(w, fresh("A letter"), says));
    value(await w.ask("bo", retireTemplate, { template, reason: words("A better one stands.") }));
    const item = value(readBundle(w.holds(FILING_TEMPLATES_PACKAGE).record(), await w.as("ann"), template));
    const read = FILING_TEMPLATES_TEAM_TEXTS.find(({ type }) => type === item.type)?.read(item);
    assert.deepEqual(
      [String(item.state), read?.title, read?.parts],
      [
        ...["retired", "A letter"],
        [
          { part: "words", text: "Send it.", machineWritten: true },
          { part: "notes", text: "Short.", machineWritten: false },
        ],
      ],
    );
  },

  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  "the reason a template is retired for takes no mark of a machine's draft": async (state, env) => {
    const w = world(state, env);
    const { template } = value(await write(w, fresh("A letter")));
    const drafted = { draft: newDraftId(w.randomness), edited: true } as never;
    const reason = { words: "A better one stands.", drafted };
    assert.equal(codeOf(await w.ask("bo", retireTemplate, { template, reason })), "arguments_malformed");
    value(await w.ask("bo", retireTemplate, { template, reason: words("A better one stands.") }));
  },
});
