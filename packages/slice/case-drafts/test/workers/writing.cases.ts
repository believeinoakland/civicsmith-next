// Drafts started, listed, read and written: who may, what each write is held to, and what a part keeps of its writers.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { DUES, factsOf, leftOut, MINE, onFinding, SECOND, says, TIPS, world } from "./support.ts";

const DRAFT = `draft-${"0".repeat(32)}`;
const page = { after: null, limit: 10 };
const NOWHERE = "PROJ-2026-zzzzzzzzzzzzzzzz";

export const Cases = casesObject({
  // canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "whoever has joined lists and reads drafts, and to anybody else, an administrator included, there is none": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "The harbor lease" });
    const listed = await w.done("dee", C.drafts, { project: TIPS, ...page });
    assert.deepEqual(
      listed.items.map((one) => [one.draft, one.title, one.stands, one.startedBy, one.author, one.aside, one.readers]),
      [[draft, "The harbor lease", { as: "new_case" }, "bo", "bo", false, 0]],
    );
    assert.equal((await w.shown(draft, "run")).title, "The harbor lease");
    for (const who of ["cy", "eve", "hidden", "team"] as const) {
      const [there, nowhere] = [TIPS, NOWHERE].map((project) => w.ask(who, C.readDraft, { project, draft }));
      assert.deepEqual(await there, { ok: false, code: "draft_unknown" }, who);
      assert.deepEqual(await nowhere, await there);
      assert.equal(await w.refused(who, C.drafts, { project: TIPS, ...page }), "project_unknown");
      assert.equal(await w.refused(who, C.drafts, { project: NOWHERE, ...page }), "project_unknown");
    }
    assert.equal(await w.refused("ann", C.readDraft, { project: DUES, draft }), "draft_unknown");
    assert.equal(await w.refused("bo", C.readDraft, { project: "", draft }), "draft_unknown");
  },

  "drafts are listed the last changed first, a page at a time": async (state, env) => {
    const w = await world(state, env);
    const [a, b, c] = [await w.start(), await w.start(), await w.start()];
    await w.write(a, { area: "Port and harbor" });
    const first = await w.done("bo", C.drafts, { project: TIPS, after: null, limit: 2 });
    assert.deepEqual(
      first.items.map((one) => one.draft),
      [a, c],
    );
    const rest = await w.done("bo", C.drafts, { project: TIPS, after: first.next, limit: 2 });
    assert.deepEqual([rest.items.map((one) => one.draft), rest.next], [[b], null]);
    for (const after of ["nonsense", `${first.next}-1`, "00000000-1"])
      assert.equal(await w.refused("bo", C.drafts, { project: TIPS, after, limit: 2 }), "position_malformed");
    const least = await w.done("bo", C.drafts, { project: TIPS, after: null, limit: 0.5 });
    assert.equal(least.items.length, 1);
  },

  // canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
  "a draft is started and written by a member who has joined and holds contribute": async (state, env) => {
    const w = await world(state, env);
    const starting = { project: TIPS, case: null, title: null };
    assert.equal(await w.refused("cy", C.startDraft, starting), "project_unknown");
    assert.equal(await w.refused("eve", C.startDraft, starting), "project_unknown");
    assert.equal(await w.refused("bo", C.startDraft, { ...starting, title: "  " }), "text_malformed");
    assert.equal(await w.refused("bo", C.startDraft, { ...starting, title: "Two\nlines" }), "text_malformed");
    assert.equal(
      await w.refused("bo", C.startDraft, { ...starting, case: "CASE-2026-aaaaaaaaaaaaaaaa" }),
      "case_unknown",
    );
    const draft = await w.start();
    const parts = await w.puts(draft, { title: "Named" });
    w.here.idle.add("bo");
    assert.equal(await w.refused("bo", C.startDraft, starting), "capability_missing");
    assert.equal(await w.refused("bo", C.writeDraft, { project: TIPS, draft, parts }), "capability_missing");
    assert.equal(await w.refused("cy", C.writeDraft, { project: TIPS, draft, parts }), "draft_unknown");
    assert.equal(await w.refused("dee", C.writeDraft, { project: TIPS, draft, parts }), "accepted");
    for (const op of ["start_case_draft", "write_case_draft"]) {
      const answer = await w.atDoor("run", op, starting);
      assert.equal(answer.ok ? "" : answer.code, "assistant_fenced");
    }
  },

  // canon:343836 — A write over a stale base is never silently applied
  "two members write two parts at once, and nobody writes over words they have not seen": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "First" });
    const [bo, dee] = [
      await w.puts(draft, { title: "Bo's" }),
      await w.puts(draft, { area: "Port", title: "Dee's" }, "dee"),
    ];
    const wrote = await w.done("bo", C.writeDraft, { project: TIPS, draft, parts: bo });
    assert.equal(await w.refused("dee", C.writeDraft, { project: TIPS, draft, parts: dee }), "draft_moved");
    const { parts } = await w.shown(draft);
    assert.deepEqual([parts.title.words, parts.area.words], ["Bo's", null]);
    assert.equal(wrote.stamps[0]?.stamp, parts.title.stamp);
    const area = dee.filter(({ part }) => part === "area");
    await w.done("dee", C.writeDraft, { project: TIPS, draft, parts: area });
    const after = await w.shown(draft);
    assert.deepEqual([after.parts.area.by, after.parts.title.by, after.author], ["dee", "bo", "dee"]);
    const twice = [...area, ...area];
    assert.equal(await w.refused("dee", C.writeDraft, { project: TIPS, draft, parts: twice }), "arguments_malformed");
    assert.equal(await w.refused("dee", C.writeDraft, { project: TIPS, draft, parts: [] }), "arguments_malformed");
  },

  // canon:ypdwnb — The writer's and the publisher's own readings are left out of the list, counted, and the reason stated
  // canon:f70rm2 — An acknowledgment binds to one case, and an edited statement starts with none
  "a stamp moves with every change and never returns, and the writer is new only with the words": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await w.question("Was the lease put to a vote?");
    const draft = await w.start();
    const write = async (cites: readonly object[], text: string, who: "bo" | "dee") => {
      await w.write(draft, { left_out: { sentences: [says(text, { cites: cites as never })], exclusions: [] } }, who);
      const { left_out: part } = (await w.shown(draft)).parts;
      return { stamp: part.stamp, by: part.by };
    };
    const first = await write([], "We left out the minutes.", "bo");
    const same = await write([], "We left out the minutes.", "dee");
    assert.deepEqual(same, first);
    const recited = await write([onFinding(question)], "We left out the minutes.", "dee");
    assert.equal(recited.by, "bo");
    const back = await write([], "We left out the minutes.", "dee");
    const reworded = await write([], "We left out the agenda.", "dee");
    assert.equal(reworded.by, "dee");
    assert.equal(new Set([first, recited, back, reworded].map(({ stamp }) => stamp)).size, 4);
    await w.write(draft, { left_out: null });
    const { left_out: emptied } = (await w.shown(draft)).parts;
    assert.deepEqual([emptied.words, emptied.by, emptied.at, emptied.removed], [null, null, null, null]);
  },

  "every part is kept as it was given, and entries keep their keys": async (state, env) => {
    const w = await world(state, env);
    const [lease, vote] = [await w.question("Was it leased?"), await w.question("Was it voted on?")];
    const draft = await w.start();
    const related = [{ team: "Berkeley team", title: "The marina", address: "https://example.org/marina" }];
    await w.write(draft, {
      addressed: { to: " the Port Board ", for: "a public vote" },
      findings: [
        { role: "relied_on", question: lease },
        { role: "supporting", question: vote },
      ],
      account: [says("It was leased.", { as: "fact", cites: [onFinding(lease)] })],
      left_out: leftOut("We left out two things.", "The minutes", "The agenda"),
      disclosures: [{ says: "It is not settled.", of: { contradiction: "CONTRA-1" } }],
      people: [
        {
          key: null,
          name: "Ana Ruiz",
          basis: "act",
          told: { is: "by_name" },
          beside: null,
          cites: [{ to: "material", document: "INFO-1", capture: null }],
        },
      ],
      related_work: related,
      offices: [" (510) 555-0100 ", "150 Frank Ogawa Plaza"],
      why_this_subject: [says("Nobody else looked.", { as: "own_reason" })],
    });
    const { parts } = await w.shown(draft);
    assert.deepEqual(parts.addressed.words, { to: "the Port Board", for: "a public vote" });
    assert.deepEqual(parts.related_work.words, related);
    assert.deepEqual(parts.offices.words, ["(510) 555-0100", "150 Frank Ogawa Plaza"]);
    assert.deepEqual(parts.account.words?.[0]?.cites, [onFinding(lease)]);
    const keys = parts.findings.words?.map(({ key }) => key) ?? [];
    const [minutes, agenda] = parts.left_out.words?.exclusions ?? [];
    const [person] = parts.people.words ?? [];
    await w.write(draft, {
      findings: [
        { role: "relied_on", question: vote },
        { role: "supporting", key: String(keys[0]) },
      ],
      left_out: {
        sentences: [says("We left out one thing.", { cites: [{ to: "exclusion", key: String(agenda?.key) }] })],
        exclusions: [{ key: String(agenda?.key), what: "The agenda", why: "It was never posted." }],
      },
      people: [
        {
          key: String(person?.key),
          name: "Ana Ruiz",
          basis: "position",
          told: { is: "by_name" },
          beside: null,
          cites: [],
        },
      ],
      disclosures: [{ says: "It is still not settled.", of: { contradiction: "CONTRA-1" } }],
    });
    const now = (await w.shown(draft)).parts;
    assert.deepEqual(now.findings.words, [
      { key: keys[1], question: vote, role: "relied_on" },
      { key: keys[0], question: lease, role: "supporting" },
    ]);
    assert.equal(now.left_out.words?.exclusions[0]?.key, agenda?.key);
    assert.equal(now.people.words?.[0]?.key, person?.key);
    assert.equal(now.disclosures.words?.[0]?.key, parts.disclosures.words?.[0]?.key);
    // What was taken out can be neither cited nor given back.
    const gone = String(minutes?.key);
    const cited = [says("It rests on it.", { cites: [{ to: "exclusion", key: gone }] })];
    assert.equal(await w.refusedWrite(draft, { account: cited }), "cite_unknown");
    const back = { sentences: [], exclusions: [{ key: gone, what: "The minutes", why: "Again." }] };
    assert.equal(await w.refusedWrite(draft, { left_out: back }), "entry_unknown");
    for (const words of [
      { findings: [{ role: "relied_on", key: gone }] },
      { disclosures: [{ says: "It is.", key: gone }] },
      { people: [{ key: gone, name: "Ana Ruiz", basis: "act", told: { is: "by_name" }, beside: null, cites: [] }] },
    ] as const)
      assert.equal(await w.refusedWrite(draft, words), "entry_unknown");
  },

  "words outside their bounds, and things given twice, are refused and never cut": async (state, env) => {
    const w = await world(state, env);
    const question = await w.question("Was it leased?");
    const draft = await w.start();
    const { sentence, line, sentences, cites, findings, entries } = C.DRAFT_LIMITS;
    const long = [says("é".repeat(sentence))];
    assert.equal(await w.refusedWrite(draft, { account: long }), "accepted");
    const work = { team: "A team", title: "A case", address: "https://example.org" };
    const person = {
      key: null,
      name: "Ana Ruiz",
      basis: "act",
      told: { is: "by_name" },
      beside: null,
      cites: [],
    } as const;
    const levels = Array.from({ length: cites + 1 }, (_, n) => ({ to: "look", look: `look-${n}` }) as const);
    for (const words of [
      { account: [says("é".repeat(sentence + 1))] },
      { account: [says(" \u200b ")] },
      { account: [says("A bell\u0007 rang")] },
      { title: "x".repeat(line + 1) },
      { area: "Port\nand harbor" },
      { addressed: { to: "", for: "a vote" } },
      { left_out: { sentences: [], exclusions: [{ key: null, what: "The minutes", why: "" }] } },
      { disclosures: [{ says: " ", of: { calculation: "CALC-1" } }] },
      { related_work: [{ ...work, title: "" }] },
      { people: [{ ...person, name: "" }] },
      { offices: ["Suite 1\n150 Frank Ogawa Plaza"] },
    ] as const)
      assert.equal(await w.refusedWrite(draft, words), "text_malformed", JSON.stringify(words).slice(0, 60));
    for (const words of [
      { account: Array.from({ length: sentences + 1 }, () => says("One.")) },
      { account: [says("One.", { cites: levels })] },
      { account: [says("One.", { cites: [onFinding(question), onFinding(question)] })] },
      { findings: Array.from({ length: findings + 1 }, () => ({ role: "relied_on", question }) as const) },
      { findings: [1, 2].map(() => ({ role: "relied_on", question }) as const) },
      { left_out: leftOut("Two.", "The minutes", "The minutes") },
      { left_out: leftOut("Many.", ...Array.from({ length: entries + 1 }, (_, n) => `Thing ${n}`)) },
      { disclosures: [1, 2].map(() => ({ says: "It is.", of: { calculation: "CALC-1" } })) },
      { related_work: [work, work] },
      { people: [person, person] },
      { offices: ["(510) 555-0100", "(510) 555-0100"] },
    ] as const)
      assert.equal(await w.refusedWrite(draft, words), "too_many", JSON.stringify(words).slice(0, 60));
    // A draft longer than a case document may be is refused, though each part is within its bounds.
    const most = Array.from({ length: sentences }, () => says("漢".repeat(sentence)));
    const statements = { says: most, scope: most, what_changed: most, why_this_subject: most };
    assert.equal(await w.refusedWrite(draft, statements), "too_many");
    assert.equal(await w.refusedWrite(draft, { says: most }), "accepted");
    assert.equal((await w.shown(draft)).parts.says.words?.at(-1)?.text.length, sentence);
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a person's name holds no telephone number and no street address": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    for (const name of ["Ana Ruiz (510) 555-0142", "Ana Ruiz, 1221 Oak Street"]) {
      const people = [{ key: null, name, basis: "act", told: { is: "by_name" }, beside: null, cites: [] }] as const;
      assert.equal(await w.refusedWrite(draft, { people }), "text_malformed", name);
      const kept = C.textKept(w.caseDrafts, name, "name");
      assert.deepEqual(kept.ok ? kept : [kept.code, factsOf(kept)], ["text_malformed", { reason: "contact" }], name);
      assert.deepEqual(C.textKept(w.caseDrafts, ` ${name} `, "words"), { ok: true, value: name });
      // Nor may a title told in the place of a name hold one, or that name.
      for (const title of [name, "Director RUIZ, Ana", " "]) {
        const by = [
          { key: null, name: "Ana Ruiz", basis: "act", told: { is: "by_title", title }, beside: null, cites: [] },
        ];
        assert.equal(await w.refusedWrite(draft, { people: by as never }), "text_malformed", title);
      }
      // Whom a case is addressed to may be a person too.
      const addressed = { to: name, for: "a public vote" };
      assert.equal(await w.refusedWrite(draft, { addressed }), "text_malformed", name);
    }
    assert.equal(await w.refusedWrite(draft, { addressed: { to: "Ana Ruiz", for: "a vote" } }), "accepted");
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a guess at what is hidden, beside the hidden thing itself given back, is answered as any wrong one": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const hidden = await w.question("Who tipped us?", MINE);
    const other = await w.question("Who else knew?", MINE);
    const draft = await w.start({}, "ann");
    const calculation = (one: string) => ({ calculation: one });
    await w.write(
      draft,
      {
        account: [
          says("Somebody told us.", { cites: [onFinding(hidden)] }),
          says("They told us twice.", { cites: [onFinding(hidden)] }),
        ],
        people: [
          {
            key: null,
            name: "Ana Ruiz",
            basis: "act",
            told: { is: "by_name" },
            beside: null,
            cites: [onFinding(hidden)],
          },
        ],
        disclosures: [{ says: "It is open.", of: calculation("CALC-SECRET") }],
      },
      "ann",
    );
    w.copies.hidden.add("CALC-SECRET").add("CALC-OTHER");
    const { parts } = await w.shown(draft);
    const kept = { keep: { in: 0, cite: 0 } };
    for (const guess of [hidden, other, "INQ-2026-9999-no-such-question"]) {
      const cites = [kept, onFinding(guess)];
      const [ana] = parts.people.words ?? [];
      const people = [{ key: ana?.key, name: "Ana Ruiz", basis: "act", told: { is: "by_name" }, beside: null, cites }];
      assert.equal(await w.refusedWrite(draft, { account: [says("So.", { cites })] }), "cite_unknown", guess);
      assert.equal(await w.refusedWrite(draft, { people }), "cite_unknown", guess);
    }
    const key = parts.disclosures.words?.[0]?.key;
    for (const guess of ["CALC-SECRET", "CALC-OTHER"]) {
      const disclosures = [
        { says: "It is open.", key },
        { says: "It is.", of: calculation(guess) },
      ];
      assert.equal(await w.refusedWrite(draft, { disclosures }), "cite_unknown", guess);
    }
    // One place given twice is the same thing twice; that two places hold the same is not told.
    const both = (...cites: readonly object[]) => w.refusedWrite(draft, { account: [says("So.", { cites })] });
    assert.equal(await both(kept, kept), "too_many");
    assert.equal(await both(kept, { keep: { in: 1, cite: 0 } }), "accepted");
    assert.deepEqual((await w.shown(draft)).parts.account.words?.[0]?.cites, [{ unseen: true }, { unseen: true }]);
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what a member may not see is answered as unseen in its place, and nothing they cannot see is cited": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [open, hidden] = [await w.question("Was it leased?"), await w.question("Who tipped us?", MINE)];
    const draft = await w.start({}, "ann");
    await w.write(
      draft,
      {
        findings: [
          { role: "relied_on", question: open },
          { role: "supporting", question: hidden },
        ],
        account: [says("Somebody told us.", { cites: [onFinding(hidden), onFinding(open)] })],
        disclosures: [{ says: "It is open.", of: { calculation: "CALC-SECRET" } }],
        people: [
          {
            key: null,
            name: "Ana Ruiz",
            basis: "act",
            told: { is: "by_name" },
            beside: null,
            cites: [onFinding(hidden)],
          },
        ],
      },
      "ann",
    );
    w.copies.hidden.add("CALC-SECRET");
    const { parts } = await w.shown(draft, "bo");
    const unseen = { unseen: true };
    assert.deepEqual(
      parts.findings.words?.map(({ question, role }) => [question, role]),
      [
        [open, "relied_on"],
        [unseen, "supporting"],
      ],
    );
    assert.deepEqual(parts.account.words?.[0]?.cites, [unseen, onFinding(open)]);
    assert.deepEqual(parts.disclosures.words?.[0]?.of, unseen);
    assert.deepEqual(parts.people.words?.[0]?.cites, [unseen]);
    const never = "INQ-2026-9999-no-such-question";
    for (const question of [hidden, never]) {
      const findings = [{ role: "relied_on", question }] as const;
      assert.equal(await w.refusedWrite(draft, { findings }), "question_unknown");
      assert.equal(
        await w.refusedWrite(draft, { account: [says("So.", { cites: [onFinding(question)] })] }),
        "cite_unknown",
      );
    }
    const calculation = [says("So.", { cites: [{ to: "calculation", calculation: "CALC-SECRET" }] })];
    assert.equal(await w.refusedWrite(draft, { account: calculation }), "cite_unknown");
    const disclosures = [{ says: "It is.", of: { calculation: "CALC-SECRET" } }];
    assert.equal(await w.refusedWrite(draft, { disclosures }), "cite_unknown");
    const before = [says("As before.", { cites: [{ to: "previous_edition" }] })];
    assert.equal(await w.refusedWrite(draft, { account: before }), "cite_unknown");
    // Given back by their keys alone, both stay what they were.
    const [seen, other] = parts.findings.words ?? [];
    await w.write(draft, {
      findings: [
        { role: "relied_on", key: String(other?.key) },
        { role: "relied_on", key: String(seen?.key) },
      ],
      disclosures: [{ says: "It stays open.", key: String(parts.disclosures.words?.[0]?.key) }],
    });
    const whole = (await w.shown(draft, "ann")).parts;
    assert.deepEqual(
      whole.findings.words?.map(({ question }) => question),
      [hidden, open],
    );
    w.copies.hidden.clear();
    const { disclosures: disclosed } = (await w.shown(draft, "bo")).parts;
    assert.deepEqual(disclosed.words?.[0]?.of, { calculation: "CALC-SECRET" });
  },

  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a rule chosen reads as unseen to who may not see its determination, who keeps it by its key and can't guess at it":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start();
      const rule = { determination: "DETR-1", norm: "LAW-1", portion: "(b)" };
      const [hidden, whole] = [
        { ...rule, determination: "DETR-SECRET" },
        { ...rule, portion: null },
      ];
      await w.write(draft, { rules: [hidden, rule, whole] });
      const chosen = (await w.shown(draft)).parts.rules.words ?? [];
      assert.deepEqual(
        chosen.map((one) => one.rule),
        [hidden, rule, whole],
      );
      w.copies.hidden.add("SECRET");
      const [first, second] = (await w.shown(draft)).parts.rules.words ?? [];
      assert.deepEqual([first, second], [{ key: chosen[0]?.key, rule: { unseen: true } }, chosen[1]]);
      const kept = { key: String(first?.key) };
      for (const [rules, code] of [
        [[kept, hidden], "cite_unknown"],
        [[{ ...hidden, norm: "LAW-2" }], "cite_unknown"],
        [[rule, { key: String(second?.key) }], "too_many"],
        [[rule, rule], "too_many"],
        [[{ key: "entry-none" }], "entry_unknown"],
      ] as const)
        assert.equal(await w.refusedWrite(draft, { rules }), code);
      await w.write(draft, { rules: [rule, kept] });
      w.copies.hidden.clear();
      assert.deepEqual((await w.shown(draft)).parts.rules.words, [chosen[1], chosen[0]]);
    },

  // canon:343836 — A write over a stale base is never silently applied
  "a hidden cite is given back by the sentence and place it had, wherever its sentence goes": async (state, env) => {
    const w = await world(state, env);
    const [a, b] = [await w.question("Who tipped us?", MINE), await w.question("Who else knew?", MINE)];
    const draft = await w.start({}, "ann");
    const account = [says("The first.", { cites: [onFinding(a)] }), says("The second.", { cites: [onFinding(b)] })];
    const people = [
      { key: null, name: "Ana Ruiz", basis: "act", told: { is: "by_name" }, beside: null, cites: [onFinding(a)] },
    ] as const;
    await w.write(draft, { account, people }, "ann");
    const kept = (sentence: number) => [{ keep: { in: sentence, cite: 0 } }];
    await w.write(draft, {
      account: [
        says("One added."),
        says("The second, reworded.", { cites: kept(1) }),
        says("The first.", { cites: kept(0) }),
      ],
    });
    const { parts } = await w.shown(draft, "ann");
    assert.deepEqual(
      parts.account.words?.map(({ cites }) => cites),
      [[], [onFinding(b)], [onFinding(a)]],
    );
    for (const keep of [
      { in: 0, cite: 0 },
      { in: 9, cite: 0 },
      { in: 1, cite: 1 },
    ])
      assert.equal(await w.refusedWrite(draft, { account: [says("So.", { cites: [{ keep }] })] }), "keep_unknown");
    // One the member sees is named, never kept.
    const seen = { account: [says("So.", { cites: [{ keep: { in: 1, cite: 0 } }] })] };
    assert.equal(await w.refusedWrite(draft, seen, "ann"), "keep_unknown");
    const person = String(parts.people.words?.[0]?.key);
    await w.write(draft, {
      people: [{ key: person, name: "Ana Ruiz", basis: "tie", told: { is: "by_name" }, beside: null, cites: kept(0) }],
    });
    assert.deepEqual((await w.shown(draft, "ann")).parts.people.words?.[0]?.cites, [onFinding(a)]);
    // One not given back is dropped.
    await w.write(draft, { account: [says("The first.")] });
    assert.deepEqual((await w.shown(draft, "ann")).parts.account.words?.[0]?.cites, []);
  },

  // canon:1m777p — The acknowledgment is authored by the publisher, never prefilled
  // canon:581nzs — The assistant may draft the case's account and its drafting part's texts as labeled proposals, but never a member's reason
  "an owner alone writes the acknowledgment of bias, and no machine's draft stands where a member answers for it":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start();
      const own = { acknowledgment: [says("We expected carelessness.", { as: "own_reason" })] };
      assert.equal(await w.refusedWrite(draft, own), "not_an_owner");
      await w.write(draft, own, "ann");
      const began = { draft: DRAFT as never, edited: false };
      const words = {
        findings: [],
        rules: [],
        timeline_out: [],
        left_out: leftOut("All of it."),
        disclosures: [],
        people: [],
        person_facts: [],
        related_work: [],
        comments: [],
        offices: [],
        why_this_subject: [says("Because.")],
        acknowledgment: [says("We did.")],
      } as const;
      for (const part of await w.puts(draft, words, "ann")) {
        const marked = { project: TIPS, draft, parts: [{ ...part, began }] } as never;
        assert.equal(await w.refused("ann", C.writeDraft, marked), "never_drafted", part.part);
      }
    },

  // canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
  // canon:2d7jtz — A published case names a private person beside their race, ethnicity, sex, age or the like only where that is material to the case and its owners say why
  "a fact about people is material by a member's word with its reason, and an owner alone says why one is named beside it":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start();
      const cites = [onFinding(await w.question("Was she refused for her race?"))];
      const race = { key: null, fact: "Race", why: "The rule forbids refusing for it.", cites };
      const told = async (words: object) => w.toldOf(draft, words as never);
      const part = "person_facts";
      assert.deepEqual(await told({ person_facts: [{ ...race, why: " " }] }), {
        code: "text_malformed",
        part,
        field: "why",
        place: 0,
        reason: "blank",
      });
      const field = "findings";
      const idle = { code: "text_malformed", part, field, place: 0, reason: "blank" };
      assert.deepEqual(await told({ person_facts: [{ ...race, cites: [] }] }), idle);
      const twice = [race, { ...race, fact: "race", why: "Said again." }];
      assert.deepEqual(await told({ person_facts: twice }), { code: "too_many", part, place: 1 });
      await w.write(draft, { person_facts: [race] });
      const [held] = (await w.shown(draft)).parts.person_facts.words ?? [];
      assert.deepEqual([held?.fact, held?.why], [race.fact, race.why]);
      await w.write(draft, { person_facts: [{ ...race, key: String(held?.key), why: "It is what the rule is of." }] });
      assert.equal((await w.shown(draft)).parts.person_facts.words?.[0]?.key, held?.key);

      const jane = {
        key: null,
        name: "Jane Doe",
        basis: "act",
        told: { is: "by_name" },
        beside: null,
        cites: [],
      } as const;
      const beside = "She asks to be named.";
      assert.deepEqual(await told({ people: [{ ...jane, beside }] }), { code: "not_an_owner", part: "people" });
      await w.write(draft, { people: [jane] }, "ann");
      const key = String((await w.shown(draft)).parts.people.words?.[0]?.key);
      await w.write(draft, { people: [{ ...jane, key, beside }] }, "ann");
      // Whoever may write the draft writes the rest, but puts nobody else beside the owner's reason.
      const another = { people: [{ ...jane, key, beside, name: "Ann Lee" }] };
      assert.deepEqual(await told(another), { code: "not_an_owner", part: "people" });
      await w.write(draft, {
        people: [
          { ...jane, key, beside },
          { ...jane, name: "Ann Lee" },
        ],
      });
      assert.deepEqual(
        (await w.shown(draft)).parts.people.words?.map((one) => one.beside),
        [beside, null],
      );
    },

  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  "a part keeps the mark of a machine's draft through every edit, until it is emptied or another takes its place":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start();
      const put = async (text: string | null, began: object | null) => {
        const [part] = await w.puts(draft, { area: text });
        await w.done("bo", C.writeDraft, { project: TIPS, draft, parts: [{ ...part, began }] as never });
        return (await w.shown(draft)).parts.area.began;
      };
      const mark = (edited: boolean) => ({ draft: DRAFT, edited });
      assert.deepEqual(await put("Port", mark(false)), mark(false));
      assert.deepEqual(await put("Port", null), mark(false));
      assert.deepEqual(await put("Port and harbor", null), mark(true));
      assert.deepEqual(await put("Port", null), mark(true));
      const other = { draft: `draft-${"1".repeat(32)}`, edited: false };
      assert.deepEqual(await put("Harbor", other), other);
      assert.equal(await put(null, null), null);
      assert.equal(await put("Harbor", null), null);
      const parts = (await w.puts(draft, { title: "So" })).map((part) => ({
        ...part,
        began: { draft: "x", edited: 1 },
      }));
      const answer = await w.atDoor("bo", "write_case_draft", { project: TIPS, draft, parts });
      assert.equal(answer.ok ? "" : answer.code, "arguments_malformed");
    },

  // canon:vkwbhb — Framing under a bias statement stays in drafts and working products
  "a sentence is framed only under a statement in force for the project": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    const framedBy = { set: "BIAS-2026-aaaaaaaaaaaaaaaa", statement: "s0001" };
    const account = [says("They hid it.", { as: "commentary", framedBy })];
    assert.equal(await w.refusedWrite(draft, { account }), "framing_undeclared");
    const lens = await w.scrutiny(TIPS);
    assert.equal(await w.refusedWrite(draft, { account: [says("They hid it.", { framedBy: lens })] }), "accepted");
    assert.deepEqual((await w.shown(draft)).parts.account.words?.[0]?.framedBy, lens);
  },

  "a question, a level, an exclusion and the edition before are judged here, and of anything else the keeper is asked":
    async (state, env) => {
      const w = await world(state, env);
      w.copies.canTell = false;
      const question = await w.question("Was it leased?");
      const draft = await w.start();
      const cites = (cite: object) => ({ account: [says("So.", { cites: [cite as never] })] });
      assert.equal(await w.refusedWrite(draft, cites(onFinding(question))), "accepted");
      assert.equal(await w.refusedWrite(draft, cites({ to: "level", level: "internet" })), "accepted");
      for (const cite of [
        { to: "leg", question, leg: "l1" },
        { to: "look", look: "look-1" },
        { to: "outcome", carried: "act-1" },
        { to: "determination", determination: "DET-1" },
      ])
        assert.equal(await w.refusedWrite(draft, cites(cite)), "cite_unknown");
    },

  "a part written over is one act: its time is that of the change, and nothing else's moves": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "The lease" });
    const before = (await w.shown(draft)).parts;
    w.clock.advance(SECOND);
    await w.write(draft, { area: "Port" });
    const { parts, lastChange } = await w.shown(draft);
    assert.deepEqual(parts.title, before.title);
    assert.deepEqual([lastChange.what, lastChange.by, lastChange.at], ["words", { member: "bo" }, parts.area.at]);
  },

  // canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
  "a case carries only comments on this draft that still have their words": async (state, env) => {
    const w = await world(state, env);
    const [draft, other] = [await w.start(), await w.start()];
    w.copies.comments.add(`${draft} comment-1`).add(`${other} comment-2`);
    await w.write(draft, { comments: ["comment-1"] });
    assert.deepEqual((await w.shown(draft)).parts.comments.words, ["comment-1"]);
    const told = { code: "comment_unknown", part: "comments", place: 1 };
    assert.deepEqual(await w.toldOf(draft, { comments: ["comment-1", "comment-2"] }), told);
  },

  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a refusal tells the part, the place, the cite and the text at fault, and no figure that counts what is hidden":
    async (state, env) => {
      const w = await world(state, env);
      const [open, hidden] = [await w.question("Was it leased?"), await w.question("Who tipped us?", MINE)];
      const draft = await w.start();
      const { line, cites: most } = C.DRAFT_LIMITS;
      const fine = says("It was leased.");
      const looks = Array.from({ length: most + 1 }, (_, n) => ({ to: "look", look: `look-${n}` }) as const);
      const thing = { key: null, what: "The minutes", why: "It was never posted." };
      const person = {
        key: null,
        name: "Ana Ruiz",
        basis: "act",
        told: { is: "by_name" },
        beside: null,
        cites: [],
      } as const;
      const framedBy = { set: "BIAS-2026-aaaaaaaaaaaaaaaa", statement: "s0001" };
      for (const [words, told] of [
        [{ title: "x".repeat(line + 1) }, { code: "text_malformed", part: "title", size: line + 1, bound: line }],
        [{ area: "Port\nand harbor" }, { code: "text_malformed", part: "area", reason: "several_lines" }],
        [
          { addressed: { to: "", for: "So" } },
          { code: "text_malformed", part: "addressed", field: "to", reason: "blank" },
        ],
        [
          { account: [fine, says("A bell\u0007 rang")] },
          { code: "text_malformed", part: "account", place: 1, reason: "not_plain" },
        ],
        [
          { left_out: { sentences: [], exclusions: [thing, { ...thing, what: "The agenda", why: " " }] } },
          { code: "text_malformed", part: "left_out", place: 1, field: "why", reason: "blank" },
        ],
        [
          { left_out: { sentences: [], exclusions: [thing, thing] } },
          { code: "too_many", part: "left_out", field: "exclusions", place: 1 },
        ],
        [
          { people: [person, { ...person, name: "Bea Cole, 1221 Oak Street" }] },
          { code: "text_malformed", part: "people", place: 1, field: "name", reason: "contact" },
        ],
        [
          { account: [fine, says("So.", { cites: looks })] },
          { code: "too_many", part: "account", place: 1, size: most + 1, bound: most },
        ],
        [
          { account: [fine, says("So.", { cites: [onFinding(open), onFinding(hidden)] })] },
          { code: "cite_unknown", part: "account", place: 1, cite: 1 },
        ],
        [
          { account: [says("So.", { cites: [{ keep: { in: 0, cite: 0 } }] })] },
          { code: "keep_unknown", part: "account", place: 0, cite: 0 },
        ],
        [
          { findings: [{ role: "relied_on", question: hidden }] },
          { code: "question_unknown", part: "findings", place: 0 },
        ],
        [{ findings: [{ role: "relied_on", key: "entry-0" }] }, { code: "entry_unknown", part: "findings", place: 0 }],
        [{ account: [fine, says("So.", { framedBy })] }, { code: "framing_undeclared", part: "account", place: 1 }],
        [{ acknowledgment: [fine] }, { code: "not_an_owner", part: "acknowledgment" }],
      ] as const)
        assert.deepEqual(await w.toldOf(draft, words), told);
      // Which part has moved is told; of a draft past what a document may hold, its size would count hidden things.
      const [title] = await w.puts(draft, { title: "Named" });
      await w.write(draft, { title: "Another" });
      const moved = await w.ask("bo", C.writeDraft, {
        project: TIPS,
        draft,
        parts: title === undefined ? [] : [title],
      });
      assert.deepEqual([moved.ok ? "" : moved.code, factsOf(moved)], ["draft_moved", { part: "title" }]);
      const most_ = Array.from({ length: C.DRAFT_LIMITS.sentences }, () => says("漢".repeat(C.DRAFT_LIMITS.sentence)));
      const past = await w.toldOf(draft, { says: most_, scope: most_, what_changed: most_, why_this_subject: most_ });
      assert.deepEqual(Object.keys(past), ["code", "bound"]);
    },
});
