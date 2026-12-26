// What a member decides of a candidate where its two sides stand, and what that makes of the marks beside each side.
import assert from "node:assert/strict";
import { type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { recordObservation, withdrawObservation } from "@civicsmith/slice-content";
import * as L from "@civicsmith/slice-contradiction";
import { reopenQuestion } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { asked, DAY, DIFFERS, WEEK, world } from "./support.ts";

export const Cases = casesObject({
  // canon:034d87 — Duty, in a contradiction
  // canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
  "two claims of the team's that a member says conflict are a duty, marked on both, that nobody can dismiss": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const candidate = await w.flag(one.side, other.side);
    const shown = await w.shown(candidate, "dee");
    assert.deepEqual([shown.weight, shown.state, shown.joined], ["duty", "open", null]);
    assert.deepEqual([shown.a.words, shown.b.words].sort(), [one.claim, other.claim].sort());
    assert.deepEqual([shown.a.by, shown.a.document, shown.a.date], ["ann", null, null]);
    assert.equal("member" in shown.raised && shown.raised.member, "ann");
    for (const side of [one.side, other.side])
      assert.deepEqual(await w.marks(side, "dee"), [{ candidate, mark: "in_tension" }]);
    for (const as of ["same_fact", "not_same_matter", "real_not_pursued"] as const)
      assert.equal(await w.refused("ann", C.dismissLead, { candidate, as, words: null }), "not_a_lead");
    // Put side by side again, the other way round, it is the same one, and nothing is written.
    const again = await w.done("bo", C.flagCandidate, { a: other.side, b: one.side, reason: "They still do." });
    assert.deepEqual(again, { candidate, already: true });
    assert.deepEqual(
      (await w.history(candidate)).map((act) => act.did),
      ["raised"],
    );
  },

  // canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
  // canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
  "a difference nothing shows softens the mark and leaves the duty, and one that something shows ends it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const candidate = await w.flag(one.side, other.side);
    const before = await w.shown(candidate);
    const first = await w.done("bo", C.sayHowTheyDiffer, { ...DIFFERS, candidate });
    assert.deepEqual([first.weight, first.state, first.resolved], ["duty", "explained", null]);
    assert.deepEqual(
      [first.difference?.shown, first.difference?.by, first.difference?.words],
      [false, "bo", DIFFERS.words],
    );
    const [mark] = await w.marks(asked(before.a));
    assert.equal(mark?.mark, "explained");
    assert.equal(mark?.mark === "explained" && mark.said, "of 2024");

    const report = await w.read("The office's figure of 40,000 dollars was for 2024.\n");
    const shownBy = [{ passage: { document: report, place: null } }];
    const respects = [{ respect: "time_or_occasion", accepted: null, shownBy }] as const;
    const second = await w.done("cy", C.sayHowTheyDiffer, { ...DIFFERS, candidate, respects });
    assert.equal(second.state, "resolved");
    assert.equal(second.resolved?.kind, "differ");
    assert.equal(second.resolved?.by, "cy");
    const evidence = second.difference?.respects[0]?.shownBy[0];
    assert.equal(evidence !== undefined && "passage" in evidence && evidence.passage.document, report);
    const [qualified] = await w.marks(asked(before.b));
    assert.equal(qualified?.mark, "qualified");
    assert.equal(qualified?.mark === "qualified" && qualified.said, "of 2025");
    assert.equal(await w.refused("ann", C.sayHowTheyDiffer, { ...DIFFERS, candidate }), "candidate_closed");

    // canon:abaztj — A contradiction settled or dismissed on the spot can be reopened by a member, with a reason
    const back = await w.done("ann", C.reopenCandidate, { candidate, reason: "The report is of another office." });
    assert.deepEqual([back.state, back.difference, back.resolved], ["open", null, null]);
    assert.deepEqual(await w.marks(one.side), [{ candidate, mark: "in_tension" }]);
    assert.deepEqual(
      (await w.history(candidate)).map((act) => [act.did, act.by]),
      [
        ["reopened", "ann"],
        ["said_to_differ", "cy"],
        ["said_to_differ", "bo"],
        ["raised", "ann"],
      ],
    );
    assert.equal(await w.refused("ann", C.reopenCandidate, { candidate, reason: "Again." }), "nothing_to_reopen");
  },

  // canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
  "a question the team concluded shows a difference while that conclusion stands, and a fact only where it differs":
    async (state, env) => {
      const w = await world(state, env);
      const place = await w.entity("office", "the north pier");
      const { one, other } = await w.apart({ about: [place] });
      const candidate = await w.flag(one.side, other.side);
      const say = (shownBy: readonly C.EvidenceAsked[], respect: L.Respect = "subject") =>
        ({ ...DIFFERS, candidate, respects: [{ respect, accepted: null, shownBy }] }) as const;
      const unasked = await w.open("Are these two offices?");
      for (const [shownBy, respect] of [
        [[{ question: unasked }], "subject"],
        [[{ question: "INQ-2026-aaaaaaaaaaaaaaaa" }], "subject"],
        [[{ fact: "document_date" }], "time_or_occasion"],
        [[{ fact: "entities" }], "scope"],
        [[{ passage: { document: "INFO-2026-aaaaaaaaaaaaaaaa", place: null } }], "subject"],
      ] as const)
        assert.equal(await w.refused("ann", C.sayHowTheyDiffer, say(shownBy, respect)), "shows_nothing");
      const fact = (await w.shown(candidate)).facts.find((each) => each.what === "entities");
      assert.equal(fact?.same, false);
      const done = await w.done("ann", C.sayHowTheyDiffer, say([{ fact: "entities" }]));
      assert.equal(done.state, "resolved");
    },

  // canon:0fk9vy — A coordinate offered to dissolve a conflict is itself a claim that needs evidence
  "what a side says never shows that the two differ, though the team concluded it": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const candidate = await w.flag(one.side, other.side);
    await w.settled(one.question);
    for (const question of [one.question, other.question]) {
      const respects = [{ respect: "scope", accepted: null, shownBy: [{ question }] }] as const;
      const refused = await w.refused("ann", C.sayHowTheyDiffer, { ...DIFFERS, candidate, respects });
      assert.equal(refused, "shows_nothing");
    }
    assert.equal((await w.shown(candidate)).state, "open");
  },

  // canon:gmrm05 — A difference stated with evidence resolves in one act; without it, the candidate is explained, not yet shown
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  // canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
  "a duty is only explained again once what showed the difference is reopened, withdrawn, out of use or purged, and the packages above hear of it":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const candidate = await w.flag(one.side, other.side);
      const heard = async (since: L.ContradictionPosition | null, wait = 2 * DAY) => {
        if (wait === 0) await w.settle();
        else await w.pass(wait);
        const { changes } = L.contradictionsChangedAfter(w.contradictions, since, 100);
        return changes.map((change) => [change.candidate, change.state]);
      };
      const now = () => {
        let last: L.ContradictionPosition | null = null;
        for (;;) {
          const { next } = L.contradictionsChangedAfter(w.contradictions, last, 100);
          if (next === last) return last;
          last = next;
        }
      };
      const shows = async (evidence: C.EvidenceAsked) => {
        const respects = [{ respect: "time_or_occasion", accepted: null, shownBy: [evidence] }] as const;
        const done = await w.done("ann", C.sayHowTheyDiffer, { ...DIFFERS, candidate, respects });
        assert.equal(done.state, "resolved");
        const since = now();
        // Nothing is told again of what stands as it was told.
        assert.deepEqual(await heard(since), []);
        return since;
      };
      const explained = [[candidate, "explained"]];
      const years = async () => (await w.claims("Were they two years?", "They were two years.")).question;

      const first = await years();
      await w.settled(first);
      let since = await shows({ question: first });
      const { seen } = await w.done("ann", readQuestion, { question: first });
      await w.done("ann", reopenQuestion, { question: first, seen, reason: "It is unsure.", acknowledged: [] });
      assert.equal((await w.shown(candidate)).state, "explained");
      assert.deepEqual(await heard(since, 0), explained);
      // Concluded again, it shows it again, and that is told too.
      since = now();
      await w.settled(first);
      assert.deepEqual(await heard(since, 0), [[candidate, "resolved"]]);
      since = now();
      await w.cleared({ form: "bundle", bundle: first } as never);
      assert.deepEqual(await heard(since), explained);

      const account = await w.done("ann", recordObservation, {
        words: "The two ledgers are of two years.",
        observedAt: "2026-05-01",
        where: null,
        basis: "I read both.",
        relays: null,
        project: null,
        draft: null,
      });
      since = await shows({ passage: { document: account.observation, place: null } });
      await w.done("ann", withdrawObservation, { observation: account.observation, reason: "I am not sure." });
      assert.deepEqual(await heard(since), explained);

      const words = "The ledger closes a year on 30 June.\n";
      const ledger = await w.read(words);
      since = await shows({ passage: { document: ledger, place: null } });
      w.verdicts.set(sha256(new TextEncoder().encode(words)), ["Win.Test"]);
      assert.deepEqual(await heard(since, WEEK), explained);
      assert.equal((await w.shown(candidate)).state, "explained");
    },

  // canon:77cw21 — "One of them is wrong" names which side and a written reason
  // canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
  // canon:y69pab — A candidate is append-only
  "a side found wrong is stale with who said so and why, and stays so once its version is rejected": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const candidate = await w.flag(one.side, other.side);
    const { a } = await w.shown(candidate);
    const isA = a.words === one.claim;
    const wrong = isA ? "a" : "b";
    const done = await w.done("bo", C.sayOneIsWrong, { candidate, wrong, reason: "The clerk left a line out." });
    assert.equal(done.state, "resolved");
    assert.equal(done.resolved?.kind === "corrected" && done.resolved.error, null);
    const stale = async () => {
      const [mark, ...more] = await w.marks(one.side, "dee");
      assert.equal(more.length, 0);
      assert.equal(mark?.mark, "stale");
      return mark?.mark === "stale" ? [mark.reason, mark.by] : [];
    };
    assert.deepEqual(await stale(), ["The clerk left a line out.", "bo"]);
    assert.deepEqual(await w.marks(other.side), []);
    await w.move(one.question, "first", "rejected");
    await w.settle();
    assert.deepEqual(await stale(), ["The clerk left a line out.", "bo"]);
    assert.deepEqual((await w.shown(candidate)).held, { a: !isA, b: isA });
    await w.done("ann", C.reopenCandidate, { candidate, reason: "No line was left out." });
    assert.deepEqual(await w.marks(one.side), [{ candidate, mark: "in_tension" }]);
  },

  // canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
  // canon:y69pab — A candidate is append-only
  "a duty stands whatever becomes of its sides, and one act of a member still ends it": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const candidate = await w.flag(one.side, other.side);
    const start = L.contradictionsChangedAfter(w.contradictions, null, 100).next;
    await w.move(one.question, "first", "rejected");
    await w.settle();
    const shown = await w.shown(candidate);
    assert.deepEqual([shown.weight, shown.state], ["duty", "open"]);
    assert.equal(Number(shown.held.a) + Number(shown.held.b), 1);
    const { changes } = L.contradictionsChangedAfter(w.contradictions, start, 100);
    assert.deepEqual(
      changes.map((change) => [change.candidate, change.state, change.held]),
      [[candidate, "open", shown.held]],
    );
    assert.equal(await w.refused("ann", C.askForRespects, { candidate }), "side_not_held");
    assert.equal(
      await w.refused("ann", C.takeUpCandidate, {
        candidate,
        around: "a",
        words: "Which holds?",
        drafted: null,
        project: null,
        about: [],
        acknowledged: [],
        limited: false,
      }),
      "side_not_held",
    );
    // Accepted again, it is held again, and the same candidate stands.
    await w.move(one.question, "first", "accepted");
    await w.settle();
    assert.deepEqual((await w.shown(candidate)).held, { a: true, b: true });
    await w.move(one.question, "first", "rejected");
    const wrong = shown.a.words === one.claim ? "a" : "b";
    const done = await w.done("ann", C.sayOneIsWrong, { candidate, wrong, reason: "We rejected it." });
    assert.equal(done.state, "resolved");
  },

  // canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
  // canon:66rnpb — Lead, in a contradiction
  "anything with a source on one side is a lead: dismissed for the team with one of three reasons, and brought back":
    async (state, env) => {
      const w = await world(state, env);
      const { one } = await w.apart();
      const report = await w.passage(await w.read("The harbor office paid 90,000 dollars.\n"));
      const candidate = await w.flag(one.side, report);
      const shown = await w.shown(candidate);
      assert.deepEqual([shown.weight, shown.waitsFor, shown.asking], ["lead", [], []]);
      assert.deepEqual(await w.marks(report), [{ candidate, mark: "lead" }]);
      assert.equal(await w.refused("ann", C.sayHowTheyDiffer, { ...DIFFERS, candidate }), "only_a_lead");
      assert.equal(await w.refused("ann", C.sayOneIsWrong, { candidate, wrong: "a", reason: "It is." }), "only_a_lead");
      assert.equal(await w.refused("ann", C.sayNoDifference, { candidate, reason: "None." }), "not_plurality");
      const dismissed = await w.done("bo", C.dismissLead, {
        candidate,
        as: "real_not_pursued",
        words: "Not this year.",
      });
      assert.equal(dismissed.state, "dismissed");
      assert.deepEqual(
        [dismissed.dismissed?.as, dismissed.dismissed?.by, dismissed.dismissed?.words],
        ["real_not_pursued", "bo", "Not this year."],
      );
      assert.deepEqual(await w.marks(report), []);
      assert.equal(
        await w.refused("ann", C.dismissLead, { candidate, as: "same_fact", words: null }),
        "candidate_closed",
      );
      // A member who says again that they conflict reopens it, and it is the same one.
      assert.equal(await w.flag(one.side, report, "cy"), candidate);
      const back = await w.shown(candidate);
      assert.deepEqual([back.state, back.weight, back.dismissed], ["open", "lead", null]);
      assert.deepEqual(
        (await w.history(candidate)).map((act) => act.did),
        ["reopened", "dismissed", "raised"],
      );
    },

  // canon:qwvnyq — Resolving is a member's attributed act, never silent, and never deletes or edits either side
  // canon:gmn2hs — A candidate is shown only to a member who may see both sides
  "an act is refused by its own code, and writes nothing": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const candidate = await w.flag(one.side, other.side);
    const say = { ...DIFFERS, candidate };
    const refused = (who: Parameters<typeof w.refused>[0], given: object) =>
      w.refused(who, C.sayHowTheyDiffer, { ...say, ...given });
    const respect = (name: string) => ({ respect: name as L.Respect, accepted: null, shownBy: [] });
    assert.equal(await refused("ann", { respects: [] }), "respect_unknown");
    assert.equal(await refused("ann", { respects: [respect("weighing")] }), "respect_unknown");
    assert.equal(await refused("ann", { respects: [respect("scope"), respect("scope")] }), "respect_unknown");
    assert.equal(
      await refused("ann", { respects: [{ ...respect("scope"), accepted: `proposal-${"0".repeat(32)}` }] }),
      "recommendation_unknown",
    );
    assert.equal(await refused("ann", { words: null }), "words_missing");
    assert.equal(await refused("ann", { words: " " }), "text_malformed");
    assert.equal(await refused("ann", { words: "Two\nlines." }), "text_malformed");
    assert.equal(await refused("ann", { said: { a: null, b: "Two\nlines." } }), "text_malformed");
    assert.equal(await refused("ann", { said: { a: "x".repeat(201), b: null } }), "text_malformed");
    const place = { kind: "doc-para", ref: "¶9", para: 8 };
    const report = await w.read("One paragraph.\n");
    const cited = { ...respect("scope"), shownBy: [{ passage: { document: report, place } }] };
    // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
    assert.deepEqual(await w.ask("ann", C.sayHowTheyDiffer, { ...say, respects: [cited] }), {
      ok: false,
      code: "place_outside",
      items: [report],
      outside: { code: "extent_outside", field: "para", value: 8, figure: 1 },
    });
    const shown = (document: string, where: JsonValue) => ({
      respects: [{ ...respect("scope"), shownBy: [{ passage: { document, place: where } }] }],
    });
    assert.equal(await refused("ann", shown(report, { kind: "nowhere" })), "place_malformed");
    const threat = "A file with something in it.\n";
    w.verdicts.set(sha256(new TextEncoder().encode(threat)), ["Win.Test"]);
    const held = await w.read(threat);
    assert.deepEqual(await w.ask("ann", C.sayHowTheyDiffer, { ...say, ...shown(held, null) }), {
      ok: false,
      code: "document_not_in_use",
      items: [held],
      heldFor: "scan_hold",
    });
    const { observation } = await w.done("ann", recordObservation, {
      words: "I counted them.",
      observedAt: "2026-05-01",
      where: null,
      basis: "I stood there.",
      relays: null,
      project: null,
      draft: null,
    });
    await w.done("ann", withdrawObservation, { observation, reason: "I am not sure." });
    const withdrawn = await w.ask("ann", C.sayHowTheyDiffer, { ...say, ...shown(observation, null) });
    assert.deepEqual(withdrawn.ok ? null : [withdrawn.code, withdrawn.items], ["observation_withdrawn", [observation]]);
    assert.equal(await refused("ann", { candidate: "CTD-2026-aaaaaaaaaaaaaaaa" }), "candidate_unknown");
    assert.equal(await w.refused("ann", C.sayOneIsWrong, { candidate, wrong: "a", reason: "" }), "text_malformed");
    assert.equal(await w.refused("ann", C.reopenCandidate, { candidate, reason: "Why not." }), "nothing_to_reopen");
    for (const who of ["run", "scheduler"] as const) assert.notEqual(await refused(who, {}), "accepted");
    assert.equal(await refused("unsigned", {}), "not_a_session");
    w.here.idle.add("bo");
    assert.equal(await refused("bo", {}), "capability_missing");
    assert.deepEqual(
      (await w.history(candidate)).map((act) => act.did),
      ["raised"],
    );
  },

  // canon:7mtpmt — What is never compared
  // canon:qbpers — A contradiction is conditional: two assertions conflict only if they cannot both hold in the same respect
  "only what is held can be put side by side, and not one thing said once": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const report = await w.read("The harbor office paid 90,000 dollars.\n\nIt paid them in May.\n");
    const [all, first, second] = [await w.passage(report), await w.passage(report, 0), await w.passage(report, 1)];
    const flag = (a: L.SideAsked, b: L.SideAsked, reason = "They conflict.") =>
      w.refused("ann", C.flagCandidate, { a, b, reason });
    await w.version(one.question, "second", "Another claim, not accepted.");
    await w.version(one.question, "third", null);
    await w.move(one.question, "third", "accepted");
    const claim = (version: string) => ({ claim: { question: one.question, version } });
    for (const side of [claim("second"), claim("third"), claim("none"), { amount: "MNY-2026-aaaaaaaaaaaaaaaa" }])
      assert.equal(await flag(side, other.side), "side_unknown");
    const named = await w.ask("ann", C.flagCandidate, { a: other.side, b: claim("none"), reason: "They conflict." });
    assert.deepEqual(named.ok ? [] : named.facts, [{ name: "side", value: "b" }]);
    assert.equal(await flag(one.side, one.side), "sides_one");
    assert.equal(await flag(all, first), "sides_one");
    const same = await w.claims("What did it cost?", one.claim);
    assert.equal(await flag(one.side, same.side), "sides_one");
    const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
    const amount = { amount: await w.paid(report, "$90,000", town, firm) };
    const rule = await w.law(report);
    for (const read of [amount, rule])
      assert.deepEqual([await flag(read, first), await flag(read, second)], ["sides_one", "accepted"]);
    assert.equal(await flag(one.side, first, " "), "text_malformed");
    assert.equal(await flag(one.side, first, "Two\nlines."), "text_malformed");
    assert.equal(await flag(first, second), "accepted");
  },
});
