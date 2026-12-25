import os
exec(open('/tmp/claude-0/s/952222146101/scratchpad/norms-pieces/w4-norms/fix1.py').read().split("sub('src/inforce.ts'")[0])
R='// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later\n'
os.chdir('/home/user/w4-norms/packages/substrate/norms/test/workers')
sub('sight.cases.ts',[
('''      const room = await norm(w, { kind: "standard", citation: "MHS 101", detail: { access: "reading_room" } }, doc);
      await portion(w, room, "1");
''','''      const detail = { access: "reading_room" };
      const period = { start: on("2020-01-01", page(doc, 0)), end: UNSTATED };
      const room = await norm(w, { kind: "standard", citation: "MHS 101", detail, period }, doc);
      await portion(w, room, "1");
'''),
('''        assert.deepEqual(read.knownThrough, [elsewhere]);
''','''        assert.deepEqual(read.knownThrough, [elsewhere]);
        const inForceThen = value(versionInForce(w.norms, ctx, { norm: room.id, date: "2026-06-10" }));
        assert.deepEqual([inForceThen.answer.answer, inForceThen.knownThrough], ["in_force", [elsewhere]]);
'''),
("  roleKinds,\n  withdrawFact,\n","  roleKinds,\n  versionInForce,\n  withdrawFact,\n"),
])
s=open('resting.cases.ts').read()
assert s.endswith("  },\n});\n")
s=s[:-len("});\n")]+'\n  '+R+'''  "a fact nobody outside the projects sees, for an event it names, leaves nothing behind": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const amending = await released(w, [whole(captured(w)), whole(doc)]);
    const amended = await norm(w);
    void amended;
    void amending;
  },
});
'''
# the norm that amends must not itself rest on the document, so the document is named by the relation's detail alone
s=s.replace('''    const amending = await released(w, [whole(captured(w)), whole(doc)]);
    const amended = await norm(w);
    void amended;
    void amending;
''','''    const text = captured(w);
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" }, text);
    const law = await norm(w);
    const carriesOut = async (event: string) =>
      value(
        await writeRelation(w.layers.policies, w.ctx.ann, {
          kind: roleKinds(w.norms).implements as never,
          from: { norm: policy.id, path: null },
          to: { norm: law.id, path: null },
          cites: whole(text),
          effective: { event: event as never },
          detail: { lone: whole(doc) } as never,
          reason: "It says so.",
          proposal: null,
        }),
      );
    await carriesOut((await hiddenEvent(w)).id);
    assert.deepEqual(resting(w, doc), []);
    await carriesOut((await event(w)).id);
    assert.deepEqual(resting(w, doc), [policy.id]);
''')
s=s.replace('import { normsResting, recordForce, recordKnownThrough, withdrawFact } from "../../contract.ts";','import {\n  normsResting,\n  recordForce,\n  recordKnownThrough,\n  roleKinds,\n  withdrawFact,\n  writeRelation,\n} from "../../contract.ts";')
s=s.replace("  captured,\n  norm,\n","  captured,\n  event,\n  hiddenEvent,\n  norm,\n").replace("  UNSTATED,\n","  UNSTATED,\n  value,\n")
open('resting.cases.ts','w').write(s)

os.chdir('/home/user/w4-norms/packages/substrate/norm-binding/test/workers')
s=open('resting.cases.ts').read()
s=s[:-len("});\n")]+'\n  '+R+'''  "an adoption nobody outside the projects sees, for the event it starts at, leaves nothing behind": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const law = await norm(w, { kind: "statute", issuer: { entity: board } }, doc);
    const code = await norm(w, { kind: "standard", citation: "MHS 1", detail: {} });
    const begins = await hiddenEvent(w);
    await wrote(w, recordAdoption, {
      norm: code.id,
      body: null,
      act: { norm: law.id },
      cites: page(doc, 0),
      from: { event: begins.id },
      detail: null,
      reason: "Adopted.",
    });
    assert.deepEqual(bindingResting(w.bindings)([doc], [PROJECT_A], [PROJECT_A]), []);
  },
});
'''
s=s.replace("captured, entity, norm, PROJECT_A,","captured, entity, hiddenEvent, norm, PROJECT_A,")
open('resting.cases.ts','w').write(s)
sub('binding.cases.ts',[('''  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  "an imposition binds''','''  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "an adoption whose event is dated only as by a day binds from that day": async (s) => {
    const w = await world(s);
    const { board, bylaw, code: standard } = await chain(w);
    const code = await standard("MHS 100");
    const by = await event(w, { value: "../2020-06-01", precision: "edtf", zone: "America/Halifax" } as never, "vote");
    await wrote(w, recordAdoption, {
      norm: code.id,
      body: null,
      act: { norm: bylaw.id },
      cites: bylaw.held.state === "text" ? bylaw.held.text[0] : null,
      from: { event: by.id },
      detail: null,
      reason: "Adopted some time before June 2020.",
    });
    assert.deepEqual(
      ["2020-05-31", "2020-06-01", "2025-01-01"].map((day) => bound(w, code, board, day).answer),
      ["undetermined", "binds", "binds"],
    );
    const [held] = value(adoptionsOf(w.bindings, w.ctx.ann, code.id));
    assert.deepEqual(held?.start, { first: null, last: "2020-06-01" });
  },

  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  "an imposition binds''')])
sub('proposals.cases.ts',[
('''    refusedWith(await propose(w, 1, proposedNorm(doc, { citation: " " })), "text_malformed");
''','''    refusedWith(await propose(w, 1, proposedNorm(doc, { citation: " " })), "text_malformed");
    refusedWith(await propose(w, 1, proposedNorm(doc, { citation: "Harbor Code\\n5" })), "text_malformed");
'''),
('''    assert.equal(value(await act(w, readNorm, { norm: made.made })).norm.citation, "P.E.B.L. § 13");
  },
''','''    assert.equal(value(await act(w, readNorm, { norm: made.made })).norm.citation, "P.E.B.L. § 13");
    const p2 = value(await propose(w, 2, proposedNorm(doc)));
    const adoption = { norm: made.made, act: { norm: made.made }, cites: whole(doc), why: "It says so." };
    const other = { taken: { uptake: "edited", content: { adoption } }, declaration: { from: { date: "2025-01-01" } } };
    refusedWith(await accept(w, p2, other), "arguments_malformed", "the act made is the one proposed");
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an adoption names the proposal it was taken up from only to a viewer who may see that proposal": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const [open, hidden] = [captured(w), captured(w, { restrictedTo: [PROJECT_A] })];
    const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} });
    const law = await norm(w, { issuer: { entity: board } }, open);
    const adoption = { norm: code.id, act: { norm: law.id }, cites: whole(hidden), why: "The draft says so." };
    const held = value(await propose(w, 1, { adoption }, w.ctx.ann));
    const content = { adoption: { ...adoption, cites: whole(open) } };
    value(await accept(w, held, { taken: { uptake: "edited", content }, declaration: { from: { date: "2025-01-01" } } }));
    const named = async (ctx = w.ctx.ann) =>
      value(await act(w, readNorm, { norm: code.id }, ctx)).whom.adoptions.map((one) => one.proposal);
    refusedWith(await act(w, readProposal, { proposal: held.proposal }, w.ctx.bo), "proposal_unknown");
    assert.deepEqual([await named(), await named(w.ctx.bo)], [[held.proposal], [null]]);
  },
'''),
])
os.chdir('/home/user/w4-norms/packages/substrate/standards/test/workers')
sub('edition.cases.ts',[('''  // canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
  "the lag is counted''','''  // canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
  "an adoption known only to have started by a day decides from that day": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const code = await standard(w);
    const by = await event(w, { value: "../2020-06-01", precision: "edtf", zone: "America/Halifax" }, "vote");
    const adopted = await adopt(w, code, await ordinance(w, board), { event: by.id });
    const at = (date: string) =>
      value(editionAt(w.standards, w.ctx.ann, { designation: "MHS 101", body: board, date }));
    assert.deepEqual(at("2020-05-31"), { answer: "undetermined", why: "start_undetermined", adoptions: [adopted.id] });
    const { id: standardId } = code;
    const decided = { answer: "edition", standard: standardId, edition: "2020", adoption: adopted.id, lagDays: null };
    assert.deepEqual(at("2020-06-01"), decided);
  },

  // canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
  "the lag is counted''')])
