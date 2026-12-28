// Which two things are put side by side, by each rule, and what an asking answers where a rule finds none.
import assert from "node:assert/strict";
import { expungeDocument, registerSentLetters, removePassage } from "@civicsmith/intake-withholding";
import * as L from "@civicsmith/slice-contradiction";
import { sayWhetherSame } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  asked,
  type CallerName,
  DAY,
  MINE,
  PARA,
  TAKING,
  TIPS,
  text,
  value,
  type World,
  world,
  ZONE,
} from "./support.ts";

const ask = async (w: World, about: L.AboutAsked | null = null, who: CallerName = "ann") => {
  const { pairs, keys } = await w.done(who, C.pairsToCompare, { keys: null, about });
  const report = (key: L.PairingKey) => keys.find((one) => one.key === key) as C.KeyReport;
  return { pairs: pairs as readonly C.Pair[], keys: keys as readonly C.KeyReport[], report };
};

/** A PDF whose first page is text and whose second is a picture, which nothing here reads. */
function halfScanned(words: string): Uint8Array {
  const stream = (dict: string, data: string) => `<< ${dict} /Length ${data.length} >>\nstream\n${data}\nendstream`;
  const page = (marks: number, resources: string) =>
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Contents ${marks} 0 R /Resources << ${resources} >> >>`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>",
    page(5, "/Font << /F 7 0 R >>"),
    page(6, "/XObject << /P 8 0 R >>"),
    stream("", `BT /F 12 Tf 40 700 Td (${words}) Tj ET`),
    stream("", "q 600 0 0 800 0 0 cm /P Do Q"),
    `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /FirstChar 32 /LastChar 126 /Widths [${"600 ".repeat(95)}] /ToUnicode 9 0 R >>`,
    stream(
      "/Type /XObject /Subtype /Image /Width 6 /Height 8 /ColorSpace /DeviceGray /BitsPerComponent 8",
      "x".repeat(48),
    ),
    stream(
      "",
      "/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapType 2 def 1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <20> <7E> <0020> endbfrange endcmap end end",
    ),
  ];
  let file = "%PDF-1.7\n";
  const rows = objects.map((object, n) => {
    const at = String(file.length).padStart(10, "0");
    file += `${n + 1} 0 obj\n${object}\nendobj\n`;
    return `${at} 00000 n \n`;
  });
  const size = objects.length + 1;
  const table = `xref\n0 ${size}\n0000000000 65535 f \n${rows.join("")}`;
  const end = `trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${file.length}\n%%EOF\n`;
  return new TextEncoder().encode(`${file}${table}${end}`);
}

export const Cases = casesObject({
  // canon:8qveea — Six rules bring two assertions together to be compared
  // canon:2kffvd — Pairing and judging are separate
  "the claims of two questions about one office are a pair, and each reader gets the same": async (state, env) => {
    const w = await world(state, env);
    const { one, other, office } = await w.apart();
    const { pairs, report } = await ask(w);
    assert.equal(pairs.length, 1);
    const [pair] = pairs;
    assert.deepEqual([pair?.key, pair?.through, pair?.roles], ["same_subject", { entity: office }, null]);
    assert.deepEqual([pair?.a.words, pair?.b.words].sort(), [one.claim, other.claim].sort());
    assert.deepEqual([pair?.candidate, pair?.noConflict], [null, null]);
    assert.deepEqual(await ask(w, null, "dee").then((read) => read.pairs), pairs);
    const { formed, truncated, none, ran } = report("same_subject");
    assert.deepEqual([formed, truncated, none, ran], [1, false, "not_judged", true]);
    // canon:6yqdpr — "No candidates" is never printed bare
    assert.equal(report("same_payment").none, "nothing_to_join");
    const { keys } = await w.done("ann", C.pairsToCompare, { keys: ["same_entity"], about: null });
    assert.deepEqual(
      keys.map((key) => [key.key, key.ran, key.none]),
      C.PAIRING_KEYS.map((key) => (key === "same_entity" ? [key, true, "nothing_to_join"] : [key, false, "not_run"])),
    );
    // canon:y69pab — A candidate is append-only
    const candidate = await w.flag(one.side, other.side);
    const after = await ask(w);
    assert.deepEqual([after.pairs[0]?.candidate, after.report("same_subject").none], [candidate, null]);
  },

  // canon:7mtpmt — What is never compared
  "a version not accepted is in no pair, and one rejected leaves it": async (state, env) => {
    const w = await world(state, env);
    const { one } = await w.apart();
    await w.version(one.question, "second", "The office paid nothing.");
    await w.settle();
    assert.equal((await ask(w)).pairs.length, 1);
    await w.move(one.question, "second", "accepted");
    await w.settle();
    assert.equal((await ask(w)).pairs.length, 2);
    await w.move(one.question, "first", "rejected");
    // Judged as it stands now, whether or not the consumer has caught up.
    assert.equal((await ask(w)).pairs.length, 1);
    await w.settle();
    assert.equal((await ask(w)).pairs.length, 1);
  },

  // canon:8qveea — Six rules bring two assertions together to be compared
  // canon:sgy3p3 — Two kinds of assertion are compared: what the team holds and what a source says
  "two sources that one question rests on in opposite roles are a pair, a rule among them, and a hunch is none": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const minutes = await w.read(text("The board let the pier without a vote.", "Nobody objected."));
    const code = await w.read(text("Every lease of a pier is put to a vote."), { name: "code.txt" });
    const rule = await w.law(code);
    const question = await w.open("Was the lease lawful?");
    await w.cite(question, { target: { kind: "standard", norm: rule.rule.norm, portion: "1" } });
    const place = { kind: "doc-para", ref: "¶1", para: 0 };
    await w.cite(question, { document: minutes, place }, { role: "cuts_against" });
    const second = { kind: "doc-para", ref: "¶2", para: 1 };
    await w.cite(question, { document: minutes, place: second }, { role: "cuts_against", hunch: true });
    await w.settle();
    const { pairs } = await ask(w, { question });
    assert.equal(pairs.length, 1);
    const [pair] = pairs;
    assert.deepEqual([pair?.key, pair?.through], ["opposite_roles", { question }]);
    const sides = pair === undefined ? [] : [pair.a, pair.b];
    const law = sides.find((side) => "rule" in side.side);
    assert.equal(law?.words, "Every lease of a pier is put to a vote.");
    assert.equal(law?.document?.title, "code.txt");
    const roles = pair?.roles;
    assert.equal(law === pair?.a ? roles?.a : roles?.b, "supports");
    // canon:qtt0qv — The judgment sees only the two sides and their immediate context
    if (pair === undefined) assert.fail("no pair");
    const [judged] = await w.done("run", C.pairsToJudge, {
      pairs: [{ key: "opposite_roles", a: asked(pair.a), b: asked(pair.b) }],
    });
    assert.equal(judged?.through, "Was the lease lawful?");
    assert.deepEqual([judged?.a.words, judged?.b.words], [pair.a.words, pair.b.words]);
    assert.deepEqual([judged?.a.role, judged?.b.role], [roles?.a, roles?.b]);
    assert.ok(judged !== null && !("date" in (judged?.a ?? {})) && !("kind" in (judged?.a ?? {})));
    for (const about of [{ norm: rule.rule.norm }, { document: minutes }, { document: code }])
      assert.equal((await ask(w, about)).pairs.length, 1);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a source read in part says so to whoever judges it, and one nobody read is judged by nobody": async (state, env) => {
    const w = await world(state, env);
    const { rule } = await w.law(await w.read("Every lease of a pier is put to a vote.\n"));
    const minutes = await w.read(halfScanned("The board let the pier without a vote."), { name: "minutes.pdf" });
    const damaged = await w.read("%PDF-1.7\nnothing of one", { name: "minutes.pdf" });
    const question = await w.open("Was the lease lawful?");
    await w.cite(question, { target: { kind: "standard", norm: rule.norm, portion: "1" } });
    for (const document of [minutes, damaged])
      await w.cite(question, { document, place: { kind: "document", ref: "document" } }, { role: "cuts_against" });
    await w.settle();
    const { pairs, keys } = await ask(w, { question });
    const report = keys.find(({ key }) => key === "opposite_roles");
    assert.deepEqual([report?.formed, report?.unread, report?.none], [2, 2, "not_judged"]);
    const other = (document: string) => {
      const pair = pairs.find(({ a, b }) => [a, b].some((side) => side.document?.id === document));
      if (pair === undefined) assert.fail("no pair");
      const { a, b } = pair;
      return { side: a.document?.id === document ? a : b, pair: { key: pair.key, a: asked(a), b: asked(b) } };
    };
    const [part, none] = [other(minutes), other(damaged)];
    assert.match(part.side.words ?? "", /without a vote/);
    assert.deepEqual([part.side.readInPart, none.side.readInPart], [true, true]);
    assert.deepEqual([none.side.words, none.side.wordsAbsent], [null, "not_read"]);
    const [judged, unjudged] = await w.done("run", C.pairsToJudge, { pairs: [part.pair, none.pair] });
    const sides = [judged?.a, judged?.b].map((side) => [side !== undefined && "rule" in side.side, side?.inPart]);
    assert.deepEqual(
      new Map(sides as [boolean, unknown][]),
      new Map<boolean, unknown>([
        [true, undefined],
        [false, true],
      ]),
    );
    assert.equal(unjudged, null);
    const quoted = { a: "The board let the pier", b: "The board let the pier" };
    const proposal = { pair: none.pair, label: "unrelated", quoted, reason: "It says nothing of a vote." } as const;
    assert.equal(await w.refused("ann", C.proposeJudgment, { request: null, proposal }), "pair_unformed");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:6yqdpr — "No candidates" is never printed bare
  "a judgment that nothing conflicts, given on text read in part, says so and leaves the pair to be judged": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { rule } = await w.law(await w.read("Every lease of a pier is put to a vote.\n"));
    const minutes = await w.read(halfScanned("The board let the pier."), { name: "minutes.pdf" });
    const question = await w.open("Was the lease lawful?");
    await w.cite(question, { target: { kind: "standard", norm: rule.norm, portion: "1" } });
    await w.cite(
      question,
      { document: minutes, place: { kind: "document", ref: "document" } },
      { role: "cuts_against" },
    );
    await w.settle();
    const [pair] = (await ask(w, { question })).pairs;
    if (pair === undefined) assert.fail("no pair");
    const named = { key: pair.key, a: asked(pair.a), b: asked(pair.b) };
    const quoted = { a: String(pair.a.words), b: String(pair.b.words) };
    const proposal = { pair: named, label: "unrelated", quoted, reason: "It says nothing of a vote." } as const;
    await w.done("ann", C.proposeJudgment, { request: null, proposal });
    const { pairs, report } = await ask(w, { question });
    assert.deepEqual([pairs[0]?.noConflict?.label, pairs[0]?.noConflict?.readInPart], ["unrelated", true]);
    assert.equal(report("opposite_roles").none, "not_judged");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a rule too long to be given and a passage two claims rest on say too that they were read in part": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const whole = { kind: "document", ref: "document" } as const;
    const long = await w.read(halfScanned("Every lease is put to a vote. ".repeat(40_000)), { name: "code.pdf" });
    const { rule } = await w.law(long, "1", whole);
    const question = await w.open("Was the lease lawful?");
    await w.cite(question, { target: { kind: "standard", norm: rule.norm, portion: "1" } });
    const lease = await w.read("The board let the pier.\n");
    await w.cite(question, { document: lease, place: whole }, { role: "cuts_against" });
    await w.settle();
    const { pairs, report } = await ask(w, { question });
    const side = [pairs[0]?.a, pairs[0]?.b].find((one) => one !== undefined && "rule" in one.side);
    assert.deepEqual([side?.words === null, side?.wordsAbsent, side?.readInPart], [true, "not_kept", true]);
    assert.equal(report("opposite_roles").unread, 1);

    const part = await w.read(halfScanned("The harbor office paid 40,000 dollars."), { name: "part.pdf" });
    const none = await w.read("%PDF-1.7\nnothing of one", { name: "none.pdf" });
    for (const [on, words] of [
      [part, "The harbor office paid 40,000 dollars."],
      [none, null],
    ] as const) {
      const one = await w.claims("What was paid?", "It paid 40,000 dollars.", { on });
      const other = await w.claims("Was it paid whole?", "It paid 90,000 dollars.", { on });
      const asks = { key: "same_passage", a: one.side, b: other.side } as const;
      const [judged] = await w.done("run", C.pairsToJudge, { pairs: [asks] });
      assert.deepEqual([judged?.through, judged?.throughInPart], [words, true]);
    }
  },

  // canon:8qveea — Six rules bring two assertions together to be compared
  "two claims that rest on one passage are a pair": async (state, env) => {
    const w = await world(state, env);
    const report = await w.read("The harbor office paid 40,000 dollars.\n");
    const one = await w.claims("What was paid?", "It paid 40,000 dollars.", { on: report });
    const other = await w.claims("Was it paid whole?", "It paid 90,000 dollars.", { on: report });
    const { pairs } = await ask(w);
    assert.equal(pairs.length, 1);
    assert.equal(pairs[0]?.key, "same_passage");
    const { through } = pairs[0] ?? {};
    assert.equal(through !== undefined && "passage" in through && through.passage.document, report);
    for (const about of [{ question: one.question }, { question: other.question }])
      assert.equal((await ask(w, about)).pairs.length, 1);
    assert.equal((await ask(w, { question: await w.open("Another?") })).pairs.length, 0);
  },

  // canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
  "two documents about one body are paired once they state different dates, and counted while they do not": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.entity("office", "HARBOR-7");
    const one = await w.read("The harbor office paid 40,000 dollars.\n");
    const other = await w.read("The harbor office paid 90,000 dollars.\n");
    for (const document of [one, other]) await w.names(document, "harbor office", "HARBOR-7");
    const question = await w.open("What was paid?");
    for (const document of [one, other]) await w.cite(question, { document, place: null });
    await w.settle();
    const count = async () => {
      const { report, pairs } = await ask(w);
      const { formed, unstated, none } = report("same_entity");
      return [pairs.length, formed, unstated, none];
    };
    assert.deepEqual(await count(), [0, 0, { date: 1, kind: 1, order: 0 }, "not_formed"]);
    await w.dated(one, question, "2026-03-01");
    assert.deepEqual(await count(), [0, 0, { date: 1, kind: 1, order: 0 }, "not_formed"]);
    await w.dated(other, question, "2026-04-01");
    const { pairs } = await ask(w);
    assert.deepEqual([pairs.length, pairs[0]?.key], [1, "same_entity"]);
    const dates = [pairs[0]?.a.date, pairs[0]?.b.date].map((date) =>
      date != null && "value" in date ? [date.value.value, date.of] : date,
    );
    assert.deepEqual(dates.sort(), [
      ["2026-03-01", "issued"],
      ["2026-04-01", "issued"],
    ]);
    // One that states several, none of them marked as its own, states none.
    await w.dated(other, question, "2026-05-01", "received");
    assert.deepEqual(await count(), [0, 0, { date: 1, kind: 1, order: 0 }, "not_formed"]);
    const shown = await w.shown(await w.flag(await w.passage(one), await w.passage(other)));
    const several = [shown.a.date, shown.b.date].filter((date) => date !== null && "undetermined" in date);
    assert.deepEqual(several, [{ undetermined: "several" }]);
  },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "two documents that only a text kept inside the team joins are a pair for a member, and for the assistant as if it named nobody":
    async (state, env) => {
      const w = await world(state, env);
      const entity = await w.entity("office", "HARBOR-7");
      const documents = [
        await w.read("The harbor office paid 40,000 dollars.\n"),
        await w.read("The harbor office paid 90,000 dollars.\n"),
      ] as const;
      const question = await w.open("What was paid?");
      for (const document of documents) {
        await w.names(document, "harbor office", "HARBOR-7");
        await w.cite(question, { document, place: null });
      }
      await w.dated(documents[0], question, "2026-03-01");
      await w.settle();
      // What is counted for want of a date tells of a joining as a pair does.
      const unstated = async (who: CallerName) => (await ask(w, null, who)).report("same_entity").unstated.date;
      assert.deepEqual([await unstated("ann"), await unstated("run")], [1, 1]);
      w.here.kept.add(documents[1]);
      assert.deepEqual([await unstated("ann"), await unstated("run")], [1, 0]);
      await w.dated(documents[1], question, "2026-04-01");
      const [pair] = (await ask(w, { entity })).pairs;
      if (pair === undefined) assert.fail("no pair");
      const named = { key: pair.key, a: asked(pair.a), b: asked(pair.b) };
      // A request may be handed to the assistant, and would name the joining.
      assert.equal(await w.refused("ann", C.askForJudgments, { pairs: [named] }), "pair_members_only");
      assert.deepEqual(w.requests, []);
      const read = await ask(w, null, "run");
      assert.deepEqual([read.pairs, read.report("same_entity").none], [[], "nothing_to_join"]);
      assert.deepEqual(await w.done("run", C.pairsToJudge, { pairs: [named] }), [null]);
      const quoted = { a: "paid", b: "paid" };
      const proposal = { pair: named, label: "unrelated", quoted, reason: "They are of two years." } as const;
      assert.equal(await w.refused("run", C.proposeJudgment, { request: null, proposal }), "pair_unformed");
      // Nor is it asked in which respects a candidate of the two may differ.
      const { candidate } = await w.done("ann", C.proposeJudgment, {
        request: null,
        proposal: { ...proposal, label: "world" },
      });
      if (candidate === null) assert.fail("not told");
      assert.equal(await w.refused("ann", C.askForRespects, { candidate }), "pair_members_only");
      assert.deepEqual(w.requests, []);
    },

  // canon:4d7cme — A run names its context: a question, a project, or the team's record alone
  "what is to be judged concerns the project in whose sight alone it is there, and is handed to no run elsewhere":
    async (state, env) => {
      const w = await world(state, env);
      const goesTo = async (pairs: readonly C.PairAsked[]) => {
        await w.done("ann", C.askForJudgments, { pairs });
        const ann = await w.as("ann");
        const may = [null, TIPS, MINE].map((project) => C.mayHandOver(w.acts, ann, project, { pairs }));
        return [w.requests.at(-1)?.subject, ...(await Promise.all(may))];
      };
      /** Two documents that a question sets against each other, both of the project named. */
      const pairIn = async (project: typeof MINE | null, office: string, also: readonly (typeof MINE)[] = []) => {
        const [paid, owes] = [
          await w.read(`The ${office} office paid.\n`),
          await w.read(`The ${office} office owes.\n`),
        ];
        if (project !== null) await w.limit(paid, [project, ...also]);
        const question = await w.open("Did it pay?", { project });
        await w.cite(question, { document: paid, place: PARA(0) });
        await w.cite(question, { document: owes, place: PARA(0) }, { role: "cuts_against" });
        await w.settle();
        return { key: "opposite_roles", a: await w.passage(paid, 0), b: await w.passage(owes, 0) } as const;
      };
      const open = await pairIn(null, "harbor");
      assert.deepEqual(await goesTo([open]), [null, true, true, true]);
      assert.deepEqual(await goesTo([open, await pairIn(MINE, "pier")]), [MINE, false, false, true]);
      // Limited to another project too whose material is kept from AI, a side is there for no run.
      const both = await pairIn(MINE, "quay", [TIPS]);
      const ann = await w.as("ann");
      const kept = { ...ann, sight: { ...ann.sight, keptAway: [TIPS] } } as typeof ann;
      const may = [ann, kept].map((ctx) => C.mayHandOver(w.acts, ctx, MINE, { pairs: [both] }));
      assert.deepEqual(await Promise.all(may), [true, false]);
    },

  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "a pair that something open joins, over a text kept inside the team, is told to the assistant as if nobody had judged it":
    async (state, env) => {
      const w = await world(state, env);
      const falseConflicts = { count: 0, of: 40 };
      C.registerMeasured(w.acts, () => ({ work: "judgment", falseConflicts, found: { count: 12, of: 20 } }));
      const [open, kept, third] = [
        await w.read("The harbor office paid.\n"),
        await w.read("The harbor office owes.\n\nSince May.\n"),
        await w.read("The harbor office pays in June.\n"),
      ];
      const b = await w.passage(kept, 0);
      /** A question that rests on a document and has the kept one against it; and the pair the two are by it. */
      const joining = async (document: string) => {
        const question = await w.open("Did it pay?");
        await w.cite(question, { document, place: PARA(0) });
        await w.cite(question, { document: kept, place: PARA(0) }, { role: "cuts_against" });
        await w.settle();
        return { question, pair: { key: "opposite_roles", a: await w.passage(document, 0), b } as const };
      };
      const { question: asking, pair } = await joining(open);
      const told = async (who: CallerName, candidate: string) => {
        const respects = [{ respect: "time_or_occasion", reason: "It owes since May." }] as const;
        return {
          compared: [await ask(w, null, who), await ask(w, { document: kept }, who)].map(({ keys, pairs }) => [
            keys,
            pairs,
          ]),
          judged: await w.done(who, C.pairsToJudge, { pairs: [pair] }),
          open: await w.done(who, C.openRecommendations, { request: null, after: null, limit: 9 }),
          fared: await w.done(who, C.howJudgmentsFared, { since: null }),
          recommended: await w.refused(who, C.recommendRespects, {
            request: null,
            proposal: { candidate: candidate as L.CandidateId, respects },
          }),
        };
      };
      const keep = () => w.here.keptIn.set(kept, (place) => place.kind !== "doc-para" || place.para === 1);
      keep();
      const never = await told("run", "CTD-2026-none");
      w.here.keptIn.delete(kept);
      const quoted = { a: "harbor office", b: "harbor office" };
      const proposal = { pair, label: "world", quoted, reason: "The two cannot both be so." } as const;
      const { candidate } = await w.done("run", C.proposeJudgment, { request: null, proposal });
      if (candidate === null) assert.fail("not told");
      const reason = "It owes since May.";
      const recommended = { candidate, respects: [{ respect: "time_or_occasion", reason }] } as const;
      await w.done("ann", C.recommendRespects, { request: null, proposal: recommended });
      await w.done("ann", C.dismissLead, { candidate, as: "same_fact", words: null });
      await w.done("ann", C.reopenCandidate, { candidate, reason: "It isn't settled." });
      await w.settle();
      keep();
      assert.deepEqual(await told("run", candidate), never);
      const [[, pairs] = []] = never.compared as [C.KeyReport[], C.Pair[]][];
      const [only, ...more] = pairs ?? [];
      assert.deepEqual([only?.candidate, only?.noConflict, only?.membersOnly, more], [null, null, true, []]);
      assert.ok(never.judged[0] !== null);
      assert.equal((await ask(w)).pairs[0]?.candidate, candidate);

      // The pair may be handed on, as something open joins it; the candidate may not, nor what it came to be told.
      const ann = await w.as("ann");
      const ofPair = await C.mayHandOver(w.acts, ann, null, { pairs: [pair] });
      assert.deepEqual([ofPair, await C.mayHandOver(w.acts, ann, null, { candidate })], [true, false]);
      assert.equal(await w.refused("ann", C.askForRespects, { candidate }), "pair_members_only");
      const { question } = await w.done("ann", C.takeUpCandidate, { ...TAKING, candidate });
      const run = await w.as("run");
      for (const one of [asking, question]) {
        assert.equal(await w.refused("run", C.contradictionQuestion, { question: one }), "not_a_contradiction");
        assert.equal(await C.contradictionOf(w.acts, run, one), null);
      }
      // Whoever proposes is answered the same, whether one stands or theirs was made.
      const answered = { candidate: null, proposal: null, already: null, membersOnly: true };
      const propose = async (of: C.PairAsked) =>
        w.done("run", C.proposeJudgment, { request: null, proposal: { ...proposal, pair: of } });
      const other = await joining(third);
      assert.deepEqual([await propose(pair), await propose(other.pair)], [answered, answered]);
      assert.equal((await w.ids({})).length, 2);
    },

  // canon:8qveea — Six rules bring two assertions together to be compared
  "two documents about one body that state different kinds are paired without a date, and two of one kind are not":
    async (state, env) => {
      const w = await world(state, env);
      await w.entity("office", "HARBOR-7");
      const paper = (matter: string) =>
        text("Order Paper", "Harbour Commission", "Attendance Check", `Matter: ${matter}`, "Proposal: Agree the lease");
      const staff = ["Ada Marsh", "Ben Ortiz", "Cora Lindqvist", "Dev Patel", "Eve Romano"].map(
        (name, n) =>
          `${name}, Deputy Clerk, ${name.toLowerCase().replace(" ", ".")}@portellery.example, (555) 010-000${n}`,
      );
      const first = await w.read(paper("The north pier"));
      const later = await w.read(paper("The south pier"));
      const directory = await w.read(text("City Clerk", "Staff Directory", ...staff));
      await w.names(first, "Order Paper", "HARBOR-7");
      await w.names(later, "Order Paper", "HARBOR-7");
      await w.names(directory, "City Clerk", "HARBOR-7");
      const question = await w.open("Who sits on it?");
      for (const document of [first, later, directory]) await w.cite(question, { document, place: null });
      await w.settle();
      const { pairs, report } = await ask(w);
      const kinds = pairs.map((pair) =>
        [pair.a.kind, pair.b.kind].map((kind) => kind !== null && "value" in kind && kind.value).sort(),
      );
      assert.deepEqual(kinds, [
        ["meeting_agenda", "staff_directory"],
        ["meeting_agenda", "staff_directory"],
      ]);
      assert.deepEqual(report("same_entity").unstated, { date: 1, kind: 0, order: 0 });
    },

  // canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
  "two dates whose spans overlap are in no order that can be told, which is counted by itself": async (state, env) => {
    const w = await world(state, env);
    await w.entity("office", "HARBOR-7");
    const documents = [await w.read("It paid 40,000 dollars.\n"), await w.read("It paid 90,000 dollars.\n")] as const;
    const question = await w.open("What was paid?");
    for (const document of documents) {
      await w.names(document, "it", "HARBOR-7");
      await w.cite(question, { document, place: null });
    }
    await w.dated(documents[0], question, { value: "2026-03", precision: "edtf", zone: ZONE });
    await w.dated(documents[1], question, "2026-03-14");
    await w.settle();
    const { report } = await ask(w);
    assert.deepEqual(report("same_entity").unstated, { date: 0, kind: 1, order: 1 });
  },

  // canon:d932kp — Two projects' conclusions that cannot both hold are paired, shown only once the test corpus holds such a case
  // canon:08rvry — Reconciling answers "consistent" or names each dimension that differs, never "contradiction"
  "two projects' conclusions, and two amounts for one payment, are counted and shown to nobody; a member may flag them":
    async (state, env) => {
      const w = await world(state, env);
      const question = await w.open("Was the lease lawful?");
      const report = await w.read("The office paid 40,000 dollars.\n");
      await w.cite(question, { document: report, place: null });
      for (const [name, claim] of [
        ["yes", "The lease was put to a vote."],
        ["no", "The lease was signed with no vote."],
      ] as const) {
        await w.version(question, name, claim);
        await w.move(question, name, "accepted");
      }
      const tips = await w.concludes(
        "PROJ-2026-aaaaaaaaaaaaaaaa" as never,
        question,
        "yes",
        "The lease was put to a vote.",
        "bo",
      );
      const dues = await w.concludes(
        "PROJ-2026-bbbbbbbbbbbbbbbb" as never,
        question,
        "no",
        "The lease was signed with no vote.",
        "cy",
      );
      const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
      const facts = [await w.paid(report, "$40,000", town, firm), await w.paid(report, "$90,000", town, firm)] as const;
      await w.pass(DAY);
      const all = await ask(w);
      assert.deepEqual(
        all.pairs.map((pair) => pair.key),
        [],
      );
      for (const key of C.KEYS_AWAITING_TEST) {
        const { formed, none } = all.report(key);
        assert.deepEqual([key, formed, none], [key, 1, "awaiting_test"]);
        const pair = { key, a: key === "same_question" ? tips : { amount: facts[0] }, b: dues };
        assert.deepEqual(await w.done("ann", C.pairsToJudge, { pairs: [pair] }), [null]);
      }
      // canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
      assert.equal((await ask(w, null, "bo")).report("same_question").none, "nothing_to_join");
      const shown = await w.shown(await w.flag({ amount: facts[0] }, { amount: facts[1] }));
      assert.deepEqual([shown.weight, [shown.a.words, shown.b.words].sort()], ["lead", ["$40,000", "$90,000"]]);
    },

  // canon:8qveea — Six rules bring two assertions together to be compared
  // canon:n8e337 — Figures that differ in standing or in date are stated as they are, and are never a contradiction for that alone
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  // canon:y69pab — A candidate is append-only
  "two amounts for one payment are a pair but where their standings or a member's word tell them apart, and those are counted":
    async (state, env) => {
      const w = await world(state, env);
      const town = await w.entity("body", "Port Ellery");
      const question = await w.open("What was paid?");
      let n = 0;
      /** Two amounts for one payment to a payee of their own, each read from a document of its own. */
      const two = async (
        standings: readonly (string | null)[] = [null, null],
        dates: readonly (string | null)[] = [null, null],
      ) => {
        n += 1;
        const firm = await w.entity("source", `Firm ${n}`);
        const facts: string[] = [];
        for (const [i, figure] of ["$1,204", "$12,040"].entries()) {
          const document = await w.read(`Final, of ${figure}, to firm ${n}.\n`);
          const [called, date] = [standings[i] ?? null, dates[i] ?? null];
          const passage = { document, extent: PARA(0) };
          const standing = called === null ? null : { standing: called, words: "Final", passage };
          if (date !== null) {
            await w.cite(question, { document, place: null });
            await w.dated(document, question, date);
          }
          facts.push(await w.paid(document, figure, town, firm, { standing }));
        }
        await w.settle();
        const stands = async () => {
          const { report } = await ask(w, { entity: firm });
          const { formed, toldApart, none } = report("same_payment");
          return [formed, toldApart, none];
        };
        const say = (same: boolean) => w.done("ann", sayWhetherSame, { facts, same, reason: "I asked the treasurer." });
        return { facts, stands, say };
      };
      const [pair, apart] = [
        [1, 0, "awaiting_test"],
        [0, 1, "told_apart"],
      ];
      const dates = ["2026-03-01", "2026-04-01"];
      assert.deepEqual(await (await two([null, null], dates)).stands(), pair, "nobody said, and dates alone");
      assert.deepEqual(await (await two(["preliminary", "final"])).stands(), apart, "two standings");
      assert.deepEqual(await (await two([null, "final"])).stands(), pair, "one standing alone");
      const other = await two();
      await other.say(false);
      assert.deepEqual(await other.stands(), apart, "two payments, as a member said");
      const later = await two([null, null], dates);
      await later.say(true);
      assert.deepEqual(await later.stands(), apart, "one, whose sources say which is the later");
      const one = await two();
      await one.say(true);
      assert.deepEqual(await one.stands(), pair, "one, and nothing says which is the later");
      const raised = await two();
      const [a = "", b = ""] = raised.facts;
      await w.flag({ amount: a }, { amount: b });
      await raised.say(false);
      assert.deepEqual(await raised.stands(), [1, 0, null], "a candidate already");
    },

  // canon:tnxf4b — The removal of cited material is never silent
  "two amounts that a letter told apart are a pair once its file gave way, and the count of it says so": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { withholding } = w.start;
    const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
    const source = await w.read("Final.\n");
    const letter = await w.read("Final.\n\nYours, the clerk.\n");
    value(registerSentLetters(withholding, (document) => document === letter));
    const passage = { document: letter, extent: PARA(0) };
    const facts: string[] = [];
    for (const [figure, called, at] of [
      ["$1,204", "final", passage],
      ["$12,040", "preliminary", null],
    ] as const) {
      const document = await w.read(`Preliminary, of ${figure}.\n`);
      const standing = { standing: called, words: "Final", passage: at ?? { document, extent: PARA(0) } };
      facts.push(await w.paid(document, figure, town, firm, { standing }));
    }
    await w.settle();
    const counted = async () => {
      const { formed, toldApart, removed } = (await ask(w, { entity: firm })).report("same_payment");
      return [formed, toldApart, removed];
    };
    assert.deepEqual(await counted(), [0, 1, undefined]);
    const gone = { document: source, ground: { ground: "unlawful_to_hold" }, reason: "It is of her health." } as const;
    await w.done("ann", expungeDocument, gone);
    const words = [{ of: source }, "Yours, the clerk.\n"];
    value(await removePassage(withholding, await w.as("scheduler"), { document: letter as never, words }));
    const on = new Date(w.clock.now()).toISOString().slice(0, 10);
    assert.deepEqual(await counted(), [1, 0, [{ went: "passage", document: letter, on }]]);
  },

  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what pairs are formed from keeps nothing read in a letter's old file, nor in a document expunged": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { withholding } = w.start;
    const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("office", "HARBOR-7")];
    const source = await w.read("The harbor office was paid.\n");
    const letter = await w.read("The harbor office was paid.\n\nYours, the clerk.\n");
    const other = await w.read("The harbor office was paid twice.\n");
    value(registerSentLetters(withholding, (document) => document === letter));
    const question = await w.open("Who was paid?");
    for (const document of [letter, other]) {
      await w.names(document, "harbor office", "HARBOR-7");
      await w.paid(document, "$1,204", town, firm);
      await w.cite(question, { document, place: null });
    }
    await w.settle();
    const kept = (document: string) =>
      ["held_leg", "held_concern", "held_amount"].filter((name) => {
        const [table] = state.storage.sql
          .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE ?", `%contradiction_acts%${name}`)
          .toArray();
        const rows = state.storage.sql.exec(`SELECT * FROM "${table?.name}"`).toArray();
        return rows.some((row) => Object.values(row).includes(document));
      });
    const all = ["held_leg", "held_concern", "held_amount"];
    assert.deepEqual([kept(letter), kept(other)], [all, all]);
    const why = { ground: { ground: "unlawful_to_hold" }, reason: "It is of her health." } as const;
    await w.done("ann", expungeDocument, { document: source, ...why });
    const words = [{ of: source }, "\n\nYours, the clerk.\n"];
    value(await removePassage(withholding, await w.as("scheduler"), { document: letter as never, words }));
    await w.settle();
    assert.deepEqual([kept(letter), kept(other)], [[], all]);
    await w.done("ann", expungeDocument, { document: other, ...why });
    await w.settle();
    assert.deepEqual(kept(other), []);
  },

  // canon:64jrjc — Pairing runs as a member, and never reveals that a hidden project holds a conflicting claim
  // canon:m3nb22 — A count is a disclosure
  "a claim kept to a private matter changes no answer of anybody who may not see it": async (state, env) => {
    const w = await world(state, env);
    const { office } = await w.apart();
    const seen = async () => {
      const { pairs, keys } = await ask(w, null, "bo");
      return { pairs, keys };
    };
    const before = await seen();
    const mine = "PROJ-2026-cccccccccccccccc" as never;
    const kept = await w.claims("What did they tell me?", "The office paid me.", { about: [office], project: mine });
    assert.deepEqual(await seen(), before);
    assert.equal((await ask(w)).pairs.length, 3);
    for (const about of [{ question: kept.question }, { project: mine }, { entity: "ENT-2026-aaaaaaaaaaaaaaaa" }])
      assert.equal(await w.refused("bo", C.pairsToCompare, { keys: null, about }), "about_unknown");
    assert.equal((await ask(w, { question: kept.question })).pairs.length, 2);
    assert.equal((await ask(w, { entity: office }, "bo")).pairs.length, 1);
  },

  // canon:hsjr9n — Pairing is bounded, and the bound and whether it truncated are stated
  "one rule answers fifty pairs at most and says that there are more": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "the harbor office");
    for (let i = 0; i < 11; i += 1) {
      await w.claims(`What was paid in year ${i}?`, `It paid ${i + 1},000 dollars.`, { about: [office] });
      await state.storage.sync();
    }
    const { pairs, report } = await ask(w, { entity: office });
    const { formed, truncated } = report("same_subject");
    assert.deepEqual([pairs.length, formed, truncated], [C.PAIRS_MAX, C.PAIRS_MAX, true]);
  },
});
