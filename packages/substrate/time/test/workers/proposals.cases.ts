// The assistant's proposals in time: held apart and labeled until a member takes one up, as proposed, edited or in the
// member's own words, which performs what it proposes as the member's act.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptTimeProposal, datedFactsFor, proposeToTime, readEvent } from "../../contract.ts";
import {
  act,
  datedFact,
  document,
  entity,
  event,
  onPage,
  refusedWith,
  requestId,
  UNHELD_PROPOSAL,
  value,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:ab57jr — Machine words are labeled as the machine's until a member keeps them
  // canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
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
    assert.match(String(rel.made), /^rel-/);
    const due = await propose(5, { deadline: { rule: "minutes_due", anchor: meeting.id, office: null } });
    assert.deepEqual(
      await wrote(w, acceptTimeProposal, { proposal: due, taken: { uptake: "as_proposed" } }),
      { made: null },
      "a deadline is adopted by its owner",
    );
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
});
