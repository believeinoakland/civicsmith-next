exec(open('/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-analysis/mend.py').read().split("T='pack")[0])
D='packages/substrate/datasets/'
sub(D+'contract.ts',(" *  thing its row tells: who decided, whom it concerned, its day and its grade. */"," *  thing its row tells: its kind, who decided, whom it concerned, its day and its grade. */"))
sub(D+'test/workers/sets.cases.ts',
('import { addParticipant, attest, chooseGoverning, eventOf, setStatus, splitEvent } from "@civicsmith/substrate-time";',
'import {\n  addParticipant,\n  attest,\n  chooseGoverning,\n  eventOf,\n  holdEvent,\n  mergeEvents,\n  setStatus,\n  splitEvent,\n} from "@civicsmith/substrate-time";'),
("what states a decider, a subject, a day or a status in it","what states a kind, a decider, a subject, a day or a status in it"),
('''      assert.equal((await frozenOn("2026-02-13")).bo, false);
    },
''','''      assert.equal((await frozenOn("2026-02-13")).bo, false);

      // An act that a hidden document states to be a waiver, merged with one Bo reads as discretion.
      const read = await event(w, "discretion", "2026-02-14", [clerk]);
      const { fact } = await attested(w, read.id, "2026-02-14", true);
      const kept = await wrote(w, holdEvent, {
        kind: "waiver",
        status: "scheduled",
        attestation: { datedFact: fact, passage: null },
        where: null,
        concerns: [],
        within: null,
      });
      await wrote(w, linkUse, { obligation: power, event: kept.id, linked: true, reason: "it cites § 12" });
      await wrote(w, mergeEvents, { keep: kept.id, absorb: read.id, reason: "One act." });
      await wrote(w, setStatus, {
        event: kept.id,
        status: "scheduled",
        attestation: { testimony: { basis: "The notice says so.", date: null } },
      });
      const governing = read.attestations[0]?.id;
      await wrote(w, chooseGoverning, { event: kept.id, attestation: governing, reason: "The notice says so." });
      const told = await frozenOn("2026-02-14");
      assert.deepEqual([told.cells[0], told.cells[1], told.bo], [kept.id, "waiver", false]);
      const bos = value(eventOf(w.time, w.ctx.bo, kept.id));
      assert.deepEqual([bos.kind, bos.status], ["discretion", "scheduled"]);
    },
'''))
sub('packages/substrate/time/test/workers/sight.cases.ts',
('''  "a status and a where read as the latest the call may see states them, through a merge and a split": async (s) => {''',
'''  // canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
  "an event says by which attestation its kind is read, as the call may see it": async (s) => {
    const w = await world(s);
    const secret = await datedFact(w, document(w, true), "2026-12-01");
    const absorb = await event(w, "hearing");
    const keep = await wrote(w, holdEvent, {
      kind: "vote",
      status: "scheduled",
      attestation: { datedFact: secret.id, passage: null },
      where: null,
      concerns: [],
      within: null,
    });
    await wrote(w, mergeEvents, { keep: keep.id, absorb: absorb.id, reason: "One meeting." });
    const read = async (ctx = w.ctx.ann) => {
      const { kind, kindBy } = value(await act(w, readEvent, { event: keep.id }, ctx));
      return [kind, kindBy];
    };
    assert.deepEqual(await read(), ["vote", keep.attestations[0]?.id]);
    assert.deepEqual(await read(w.ctx.bo), ["hearing", absorb.attestations[0]?.id]);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a status and a where read as the latest the call may see states them, through a merge and a split": async (s) => {'''))
sub('packages/substrate/obligations/test/workers/powers.cases.ts',
('import { setStatus } from','import { mergeEvents, setStatus } from'),
('''        "entity_unknown",
      );
    },

  // canon:0sqc31''','''        "entity_unknown",
      );
      // Events that were each linked to one power, once merged, are one use of it.
      const again = await event(w, "waiver", "2026-02-10");
      value(await link(w, p.held, again.id));
      const all = { office: null, from: null, to: null, limit: 2 };
      assert.equal(value(heldUses(w.obligations, w.ctx.ann, all)).more, true);
      await wrote(w, mergeEvents, { keep: a.id, absorb: again.id, reason: "One waiver." });
      const merged = value(heldUses(w.obligations, w.ctx.ann, all));
      assert.deepEqual([merged.uses.map((u) => u.event), merged.more], [[b.id, a.id], false]);
    },

  // canon:0sqc31'''))
sub('packages/ui/subjects/test/subjects.test.ts',('  kind: "vote",\n  status: "scheduled",\n  statusBy: null,','  kind: "vote",\n  kindBy: null,\n  status: "scheduled",\n  statusBy: null,'))
sub('packages/found/calc/contract.ts',
("of one of the closed grammar's forms. `group` keeps the\n *  identifier the grammar has always had. */","of one of the closed grammar's forms. `group` keeps the\n *  identifier the grammar has always had. A share's `part` names a `select` whose `from` is the share's `whole`: a\n *  part that is no selection of its whole is refused as `recipe_invalid`. */"))
