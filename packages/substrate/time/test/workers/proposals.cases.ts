// The assistant's proposals in time: held apart and labeled until a member takes one up, as proposed, edited or in the
// member's own words, which performs what it proposes as the member's act.
import assert from "node:assert/strict";
import type { RunId } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptTimeProposal,
  datedFactsFor,
  eventsFor,
  markDatedFactsStale,
  openTimeProposals,
  proposeToTime,
  readEvent,
  setAsideTimeProposal,
} from "../../contract.ts";
import {
  act,
  datedFact,
  document,
  entity,
  event,
  failUptakes,
  onPage,
  PROJECT_A,
  refusedWith,
  requestId,
  UNHELD_PROPOSAL,
  value,
  world,
  wrote,
} from "./support.ts";

/** A date as a proposal of it is held. */
const PUBLISHED = { value: "2026-12-02", precision: "day", zone: "America/Los_Angeles" };

export const Cases = casesObject({
  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  "taking up a proposal of a date that its document's last reading no longer gives leaves the date marked stale":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const { id } = await datedFact(w, doc, "2026-11-04");
      await wrote(w, markDatedFactsStale, { document: doc, facts: [id] });
      const read = async () => value(await act(w, datedFactsFor, { document: doc }));
      const [marked] = await read();
      assert.ok(marked?.stale !== undefined);
      const proposal = { datedFact: { passage: marked.passage, kind: marked.kind, value: marked.value } };
      const asked = { request: requestId(1), proposal };
      const proposed = value(await act(w, proposeToTime, asked, w.ctx.assistant)).proposal;
      const taken = await wrote(w, acceptTimeProposal, { proposal: proposed, taken: { uptake: "as_proposed" } });
      assert.equal(taken.made, id, "the date held already");
      assert.deepEqual(
        (await read()).map((fact) => fact.stale),
        [marked.stale],
      );
    },

  // canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
  // canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
  // canon:6kg9g3 — Who does what in time and events: the member, the system and the assistant
  // canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
  "a proposal is held apart until a member takes it up, which performs it as the member's act": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const council = await entity(w, "body", "Harbor Council");
    const proposed = { datedFact: { passage: onPage(doc, 1), kind: "published", value: "2026-12-02" } };
    const propose = async (n: number, proposal: unknown) =>
      value(await act(w, proposeToTime, { request: requestId(n), proposal }, w.ctx.assistant)).proposal;
    const published = await propose(1, proposed);
    assert.deepEqual(
      value(await act(w, datedFactsFor, { document: doc })),
      [],
      "nothing is in the record until taken up",
    );
    refusedWith(
      await act(w, acceptTimeProposal, { proposal: published, taken: { uptake: "as_proposed" } }, w.ctx.assistant),
      "assistant_fenced",
    );
    const taken = await wrote(w, acceptTimeProposal, { proposal: published, taken: { uptake: "as_proposed" } });
    const facts = value(await act(w, datedFactsFor, { document: doc }));
    assert.deepEqual([taken.made, facts[0]?.kind], [facts[0]?.id, "published"]);
    refusedWith(
      await act(w, acceptTimeProposal, { proposal: published, taken: { uptake: "as_proposed" } }),
      "proposal_unknown",
      "taken up once",
    );
    assert.deepEqual(
      facts.map((fact) => fact.drawnFor),
      [[{ proposal: published }]],
    );
    const hearing = await propose(2, {
      event: { kind: "hearing", passage: onPage(doc, 2), concerns: [council] },
    });
    const edited = await wrote(w, acceptTimeProposal, {
      proposal: hearing,
      taken: {
        uptake: "edited",
        content: { event: { kind: "meeting", passage: onPage(doc, 2), concerns: [council] } },
      },
    });
    const held = value(await act(w, readEvent, { event: edited.made }));
    assert.deepEqual([held.kind, held.concerns], ["meeting", [council]]);
    assert.deepEqual(
      [held.attestations.map((one) => one.by), held.when],
      [
        [{ datedFact: facts[0]?.id, passage: onPage(doc, 2) }],
        { value: "2026-12-02", precision: "day", zone: "America/Los_Angeles" },
      ],
      "the passage is cited through the document's dated fact, which gives the when, never as testimony",
    );
    const meeting = await event(w);
    const person = await entity(w, "person", "Sam Ortiz");
    const present = await propose(3, {
      participant: { event: meeting.id, entity: person, role: "present", passage: onPage(doc, 3) },
    });
    const part = await wrote(w, acceptTimeProposal, { proposal: present, taken: { uptake: "as_proposed" } });
    const attended = value(await act(w, readEvent, { event: meeting.id }));
    assert.deepEqual(
      attended.participants.map((p) => [p.id, p.entity]),
      [[part.made, person]],
    );
    assert.deepEqual(
      attended.attestations.find((one) => one.id === attended.participants[0]?.attestation)?.by,
      { datedFact: facts[0]?.id, passage: onPage(doc, 3) },
      "a participant taken up cites the passage through the document's dated fact",
    );
    const other = await event(w, "vote");
    const within = await propose(4, {
      relation: { from: other.id, to: meeting.id, kind: "within", passage: onPage(doc, 4) },
    });
    const rel = await wrote(w, acceptTimeProposal, {
      proposal: within,
      taken: {
        uptake: "own_words",
        content: { relation: { from: other.id, to: meeting.id, kind: "within", passage: onPage(doc, 4) } },
      },
    });
    assert.match(String(rel.made), /^EVR-/);
    const due = await propose(5, { deadline: { rule: "minutes_due", anchor: meeting.id, office: null } });
    assert.deepEqual(
      await wrote(w, acceptTimeProposal, { proposal: due, taken: { uptake: "as_proposed" } }),
      { made: null, cascade: { flagged: [], named: [], unreached: [] } },
      "a deadline is adopted by its owner",
    );
  },

  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  "the proposal a date was drawn for is told to who took it up, and to others only where it answers no request they may not see":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const made: string[] = [];
      for (const [n, request] of [requestId(1), null].entries()) {
        const proposal = { datedFact: { passage: onPage(doc, n + 1), kind: "published", value: "2026-12-02" } };
        const { proposal: id } = value(await act(w, proposeToTime, { request, proposal }, w.ctx.assistant));
        await wrote(w, acceptTimeProposal, { proposal: id, taken: { uptake: "as_proposed" } });
        made.push(id);
      }
      const drawnFor = async (ctx = w.ctx.ann) =>
        value(await act(w, datedFactsFor, { document: doc }, ctx)).map((fact) => fact.drawnFor);
      assert.deepEqual(await drawnFor(), [[{ proposal: made[0] }], [{ proposal: made[1] }]]);
      assert.deepEqual(await drawnFor(w.ctx.bo), [[], [{ proposal: made[1] }]]);
    },

  // canon:3c03sk — Proposal
  "proposals of one request, or of none, are each held under their own id, and taking one up leaves the others": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const days = ["2026-12-02", "2026-12-03", "2026-12-04"];
    const ids: string[] = [];
    for (const [n, day] of days.entries()) {
      const request = n < 2 ? requestId(1) : null;
      const proposal = { datedFact: { passage: onPage(doc, n + 1), kind: "published", value: day } };
      ids.push(value(await act(w, proposeToTime, { request, proposal }, w.ctx.assistant)).proposal);
    }
    assert.equal(new Set(ids).size, 3);
    // Taken up last first, so each is shown to have kept its own content past the others.
    for (const taken of [2, 1, 0]) {
      await wrote(w, acceptTimeProposal, { proposal: ids[taken], taken: { uptake: "as_proposed" } });
      assert.deepEqual(
        value(await act(w, datedFactsFor, { document: doc }))
          .map((one) => one.value.value)
          .sort(),
        days.slice(taken),
      );
    }
  },

  // canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
  "a proposal naming what is not held or seen is refused, and so is an acceptance of none": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const hidden = document(w, true);
    const propose = (proposal: unknown, ctx = w.ctx.assistant) =>
      act(w, proposeToTime, { request: requestId(9), proposal }, ctx);
    refusedWith(
      await propose({
        participant: {
          event: "EVT-2026-zzzzzzzzzzzzzzzz",
          entity: "ENT-2026-0001",
          role: "present",
          passage: onPage(doc, 1),
        },
      }),
      "event_unknown",
    );
    const meeting = await event(w);
    refusedWith(
      await propose({
        participant: { event: meeting.id, entity: "ENT-2026-9999", role: "present", passage: onPage(doc, 1) },
      }),
      "entity_unknown",
    );
    refusedWith(
      await propose({ datedFact: { passage: onPage(hidden, 1), kind: "published", value: "2026-12-02" } }, w.ctx.bo),
      "passage_unknown",
    );
    refusedWith(await propose({ guess: {} }), "arguments_malformed");
    refusedWith(await act(w, proposeToTime, { request: "nine", proposal: {} }, w.ctx.assistant), "arguments_malformed");
    refusedWith(
      await act(w, acceptTimeProposal, { proposal: UNHELD_PROPOSAL, taken: { uptake: "as_proposed" } }),
      "proposal_unknown",
    );
    refusedWith(
      await act(w, acceptTimeProposal, { proposal: requestId(9), taken: { uptake: "as_proposed" } }),
      "arguments_malformed",
      "an acceptance names a proposal, never its request",
    );
    refusedWith(
      await act(
        w,
        acceptTimeProposal,
        { proposal: UNHELD_PROPOSAL, taken: { uptake: "as_proposed" } },
        w.ctx.sessionless,
      ),
      "not_a_member",
    );
    const held = value(
      await propose({ datedFact: { passage: onPage(doc, 1), kind: "published", value: "2026-12-02" } }),
    ).proposal;
    refusedWith(
      await act(w, acceptTimeProposal, {
        proposal: held,
        taken: {
          uptake: "edited",
          content: { datedFact: { passage: onPage(doc, 1), kind: "published", value: "2026-12-32" } },
        },
      }),
      "date_malformed",
    );
    refusedWith(
      await act(w, acceptTimeProposal, {
        proposal: held,
        taken: {
          uptake: "edited",
          content: { event: { kind: "meeting", passage: onPage(doc, 1), concerns: ["ENT-2026-9999"] } },
        },
      }),
      "entity_unknown",
    );
    refusedWith(
      await act(w, acceptTimeProposal, {
        proposal: held,
        taken: {
          uptake: "edited",
          content: {
            relation: { from: meeting.id, to: "EVT-2026-zzzzzzzzzzzzzzzz", kind: "answers", passage: onPage(doc, 1) },
          },
        },
      }),
      "event_unknown",
    );
    refusedWith(
      await act(
        w,
        acceptTimeProposal,
        {
          proposal: held,
          taken: {
            uptake: "edited",
            content: { datedFact: { passage: onPage(hidden, 1), kind: "published", value: "2026-12-02" } },
          },
        },
        w.ctx.bo,
      ),
      "passage_unknown",
    );
    refusedWith(
      await act(w, acceptTimeProposal, {
        proposal: held,
        taken: { uptake: "edited", content: { event: { kind: "meeting", passage: onPage(doc, 1), concerns: [] } } },
      }),
      "part_unknown",
      "a document with no dated fact attests nothing, and is never taken up as testimony",
    );
    await datedFact(w, doc, "2026-12-02");
    const council = await entity(w, "body", "Harbor Council");
    w.hypotheses.add(council);
    refusedWith(
      await act(w, acceptTimeProposal, {
        proposal: held,
        taken: {
          uptake: "edited",
          content: { event: { kind: "meeting", passage: onPage(doc, 1), concerns: [council] } },
        },
      }),
      "hypothesis_cited",
    );
  },

  // canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a member finds a request's open proposals, labeled; one of a hidden document is neither found nor decided by a member outside":
    async (s) => {
      const w = await world(s);
      const send = async (request: string | null, proposal: unknown, ctx = w.ctx.assistant) =>
        value(await act(w, proposeToTime, { request, proposal }, ctx)).proposal;
      const open = async (request: string | null, after: string | null = null, limit = 10, ctx = w.ctx.ann) =>
        value(await act(w, openTimeProposals, { request, after, limit }, ctx));
      const secret = { datedFact: { passage: onPage(document(w, true), 1), kind: "published", value: PUBLISHED } };
      const plain = { datedFact: { passage: onPage(document(w), 1), kind: "published", value: PUBLISHED } };
      const first = await send(requestId(1), secret);
      const second = await send(requestId(1), plain, w.ctx.ann);
      const again = await send(null, plain);
      assert.notEqual(again, second, "the same sent again is held again, under its own id");
      assert.deepEqual((await open(requestId(1))).items, [
        {
          id: first,
          request: requestId(1),
          proposal: secret,
          by: "ai-1",
          machine: true,
          at: (await open(null)).items[0]?.at,
        },
        {
          id: second,
          request: requestId(1),
          proposal: plain,
          by: "ann",
          machine: false,
          at: (await open(null)).items[1]?.at,
        },
      ]);
      const ids = async (...asked: Parameters<typeof open>) => {
        const { items, next } = await open(...asked);
        return [items.map((one) => one.id), next];
      };
      assert.deepEqual(await ids(null, null, 2), [[first, second], second]);
      assert.deepEqual(await ids(null, second, 2), [[again], null]);
      assert.deepEqual(await ids(null, null, 10, w.ctx.bo), [[second, again], null], "neither listed nor counted");
      refusedWith(
        await act(w, openTimeProposals, { request: null, after: first, limit: 1 }, w.ctx.bo),
        "position_malformed",
      );
      refusedWith(await act(w, openTimeProposals, { request: null, after: null, limit: 0 }), "arguments_malformed");
      for (const taken of [{ uptake: "as_proposed" }, { uptake: "edited", content: plain }])
        refusedWith(
          await act(w, acceptTimeProposal, { proposal: first, taken }, w.ctx.bo),
          "proposal_unknown",
          taken.uptake,
        );
      value(await act(w, acceptTimeProposal, { proposal: first, taken: { uptake: "as_proposed" } }));
      assert.deepEqual(await ids(null), [[second, again], null], "one decided is no longer open");
      const aside = (proposal: string, reason: string | null, ctx = w.ctx.ann) =>
        act(w, setAsideTimeProposal, { proposal, reason }, ctx);
      const third = await send(null, secret);
      refusedWith(await aside(third, null, w.ctx.bo), "proposal_unknown", "one of a hidden document");
      refusedWith(await aside(third, null, w.ctx.assistant), "assistant_fenced");
      refusedWith(await aside(third, null, w.ctx.sessionless), "not_a_member");
      refusedWith(await aside(third, " "), "arguments_malformed");
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      refusedWith(await aside(third, "https://db.example.com/?q=jane doe"), "text_malformed");
      // As long as `parseSettingAside` takes it, counted in code points and not in units.
      const reason = `Read wrong. ${"\u{1F4DC}".repeat(1_100)}`;
      const kept = value(await aside(second, ` ${reason} `)).written;
      assert.deepEqual(kept, { proposal: second, by: "ann", at: kept.at, reason });
      for (const decided of [first, second]) refusedWith(await aside(decided, null), "proposal_unknown");
      assert.deepEqual(await ids(null), [[again, third], null], "one set aside is no longer open");
      assert.equal(value(await aside(third, null)).written.reason, null);
      // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
      const taking = { proposal: second, taken: { uptake: "as_proposed" } };
      value(await act(w, acceptTimeProposal, taking));
      refusedWith(await act(w, acceptTimeProposal, taking), "proposal_unknown");
      const apart = async (ctx = w.ctx.ann, about: readonly string[] | null = null) =>
        value(
          await act(w, openTimeProposals, { request: null, after: null, limit: 10, aside: true, about }, ctx),
        ).items.map((one) => [one.id, one.aside?.by, one.aside?.reason, one.taken?.by]);
      const ofSecond = [second, "ann", reason, "ann"];
      assert.deepEqual(await apart(), [ofSecond, [third, "ann", null, undefined]]);
      assert.deepEqual(await apart(w.ctx.bo), [ofSecond], "nothing of a hidden document");
      // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
      const context = { kind: "project", item: PROJECT_A } as const;
      const inRun = { ...w.ctx.assistant, run: { id: "RUN-1" as RunId, context } };
      const over = await send(null, plain, inRun);
      assert.deepEqual(await ids(null, null, 10, w.ctx.bo), [[again], null], "told to its project alone");
      refusedWith(await aside(over, null, w.ctx.bo), "proposal_unknown");
      value(await aside(over, "Not ours."));
      const ofRun = [over, "ann", "Not ours.", undefined];
      assert.deepEqual([await apart(w.ctx.ann, [PROJECT_A]), await apart(w.ctx.bo, [PROJECT_A])], [[ofRun], []]);
    },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "two acceptances at once make one act, and an act whose uptake is not kept is not kept either": async (s) => {
    const w = await world(s);
    const doc = document(w);
    await datedFact(w, doc, "2026-12-02");
    const council = await entity(w, "body", "Harbor Council");
    const person = await entity(w, "person", "Sam Ortiz");
    const meeting = await event(w);
    const other = await event(w, "vote");
    const later = document(w);
    const proposals = [
      { datedFact: { passage: onPage(later, 1), kind: "published", value: "2026-12-03" } },
      { event: { kind: "hearing", passage: onPage(doc, 2), concerns: [council] } },
      { participant: { event: meeting.id, entity: person, role: "present", passage: onPage(doc, 3) } },
      { relation: { from: other.id, to: meeting.id, kind: "within", passage: onPage(doc, 4) } },
      { deadline: { rule: "minutes_due", anchor: meeting.id, office: null } },
    ];
    const held = async () => ({
      facts: value(await act(w, datedFactsFor, { document: later })).length,
      events: value(
        await act(w, eventsFor, { entity: council, kinds: null, from: null, to: null, after: null, limit: 10 }),
      ).items.length,
      meeting: value(await act(w, readEvent, { event: meeting.id })),
    });
    for (const proposal of proposals) {
      const id = value(await act(w, proposeToTime, { request: null, proposal }, w.ctx.assistant)).proposal;
      const accept = () => act(w, acceptTimeProposal, { proposal: id, taken: { uptake: "as_proposed" } });
      const before = await held();
      const mend = failUptakes(s);
      await assert.rejects(accept(), TypeError);
      mend();
      assert.deepEqual(await held(), before, `nothing of the act stands: ${Object.keys(proposal)}`);
      const both = await Promise.all([accept(), accept()]);
      assert.deepEqual(both.map((one) => (one.ok ? "taken" : one.code)).sort(), ["proposal_unknown", "taken"]);
    }
    const after = await held();
    assert.deepEqual([after.facts, after.events, after.meeting.participants.length], [1, 1, 1]);
  },
});
