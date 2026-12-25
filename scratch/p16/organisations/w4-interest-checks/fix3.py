exec(open('/tmp/claude-0/s/952222146101/scratchpad/organisations/w4-interest-checks/fix1.py').read().split("edit('interest-checks/src/told.ts'")[0])
edit('../edge/words/src/words/acts.ts',[('define_detector: ["Write a check on money", "Nothing is checked by it until it is switched on."','define_detector: ["Write a check on money", "It runs in every project, and what it finds is shown once its reliability is recorded."')])
edit('interest-checks/contract.ts',[
('''whether the second must follow the first, and within how many days (or `null`); and''','''whether the second must follow the first, and within how many days, counted on local days (or `null`); and'''),
(''' of it, it is the present; and where events were merged, and it can't be told which of the attestations that the
 *  call sees says whom the event concerns, it is the latest that it may be. Shown only where the call may see every
 *  input, and an event's saying what it was matched by. Held''',''' of it, it is the present; and since it can't be told which attestation says whom an event concerns, once others
 *  that the call is told of were merged into it, it is the latest that it may be by those that the call sees, for
 *  every reader alike. Shown only where the call may see every input, and an event's saying what it was matched by. One
 *  match that several lines, or several chains of them, lead to is told once, by the first that the call sees, the
 *  shortest before the others and then in the order recorded; so what is held that the call may not see changes nothing
 *  of what it is told. Held'''),
('''only where the call may see every input cited and the
 *  document each sector the check read rests on, never from''','''only where the call may see every input cited and
 *  each sector asked is the one that governs by the acts it sees, never from'''),
])
edit('interest-checks/test/workers/checks.cases.ts',[
('import { addParticipant, attest, chooseGoverning, type Event, holdEvent, setStatus } from "@civicsmith/substrate-time";',
'import {\n  addParticipant,\n  attest,\n  chooseGoverning,\n  type Event,\n  holdEvent,\n  mergeEvents,\n  setStatus,\n} from "@civicsmith/substrate-time";'),
('''  // canon:j328nb — This dimension's sensitive tables''','''  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a match that several lines lead to is told once, by the first a reader sees, whatever is held that they may not see":
    async (s) => {
      const w = await world(s);
      const [pat, kim, xan] = [
        await entity(w, "person", "Pat Lee"),
        await entity(w, "person", "Kim Ray"),
        await entity(w, "person", "Xan Moss"),
      ];
      const [town, firm] = [await entity(w, "body", "Town of Harbor"), await entity(w, "institution", "Paving Co")];
      const hidden = document(w, true);
      const limited = { basis: { passage: onPage(hidden) } };
      const related = { kind: "related_to", capacity: null, valid: days(null, null) };
      const contracts = { ...related, kind: "contracts_with" };
      await wrote(w, setSector, { entity: town, sector: "government", basis: null });
      const post = await line(w, pat, town, { valid: days("2018-01-01", "2020-12-31") });
      const voted_ = await voted(w, xan, await event(w, "vote", "2021-06-01", [firm]));
      const early = await line(w, town, firm, { ...contracts, ...limited });
      const contract = await line(w, town, firm, contracts);
      const [one, two] = [await line(w, pat, kim, related), await line(w, kim, xan, related)];
      await gated(w, { from: DOOR.from, to: { eventRole: "voted" }, join: DOOR.join, order: DOOR.order, hops: 2 });
      await fireOnce(w);
      const told = async () => [await noticed(w), await noticed(w, w.ctx.bo, PROJECT_B)];
      const [anns = [], bos = []] = await told();
      assert.deepEqual(
        [anns, bos].map((items) => items.map((item) => item.derivation)),
        [[[post, one, two, voted_.id, early]], [[post, one, two, voted_.id, contract]]],
      );

      w.clock.advance(3_600_000);
      const direct = await line(w, pat, xan, { ...related, ...limited });
      await fireOnce(w);
      const [shorter, same] = await told();
      assert.deepEqual(
        shorter?.map((item) => item.derivation),
        [[post, direct, voted_.id, early]],
      );
      assert.deepEqual(same, bos, "a shorter way that Bo may not see");

      await wrote(w, setSector, { entity: town, sector: "nonprofit", basis: onPage(hidden) });
      w.clock.advance(3_600_000);
      await fireOnce(w);
      assert.deepEqual(await told(), [[], bos], "a sector that Bo may not see set");

      await wrote(w, setSector, { entity: town, sector: "government", basis: onPage(hidden) });
      const datedFact = (await dated(w, hidden, "2021-06-01")).id;
      const attestation = { datedFact, passage: onPage(hidden) };
      await wrote(w, setStatus, { event: voted_.id, status: "canceled", attestation });
      w.clock.advance(3_600_000);
      await fireOnce(w);
      assert.deepEqual(await told(), [[], bos], "a cancellation that Bo may not see");
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "after a merge of events, when a result was found is the same whether or not an attestation is hidden from the reader":
    async (s) => {
      const w = await world(s);
      const pat = await entity(w, "person", "Pat Lee");
      const hidden = document(w, true);
      const datedFact = (await dated(w, hidden, "2021-06-01")).id;
      const pairs: (readonly [Event, Event])[] = [];
      for (const name of ["Paving Co", "Other Co"]) {
        const firm = await entity(w, "institution", name);
        await line(w, pat, firm, { valid: days("2018-01-01", "2020-12-31") });
        pairs.push([
          await voted(w, pat, await event(w, "vote", "2021-06-01", [firm])),
          await event(w, "vote", "2021-06-01", [firm]),
        ]);
      }
      const [[first], [second]] = pairs as [readonly [Event, Event], readonly [Event, Event]];
      await wrote(w, attest, { event: second.id, attestation: { datedFact, passage: onPage(hidden) } });
      const [from, to] = [{ line: "holds", sector: null }, { eventRole: "voted" }];
      await gated(w, { from, to, join: null, order: DOOR.order, hops: 0 });
      await fireOnce(w);
      const bos = async () =>
        new Map((await noticed(w, w.ctx.bo, PROJECT_B)).map((one) => [one.derivation[1] as string, one.found]));
      const begun = new Date(w.clock.now()).toISOString();
      assert.deepEqual([(await bos()).get(first.id), (await bos()).get(second.id)], [begun, begun]);
      w.clock.advance(3_600_000);
      for (const [keep, absorb] of pairs)
        await wrote(w, mergeEvents, { keep: keep.id, absorb: absorb.id, reason: "One vote." });
      const merged = new Date(w.clock.now()).toISOString();
      await fireOnce(w);
      assert.deepEqual([(await bos()).get(first.id), (await bos()).get(second.id)], [merged, merged]);
      // What the call is not told of moves nothing: another event, held by a limited document alone, is merged into one.
      w.clock.advance(3_600_000);
      const attestation = { datedFact, passage: onPage(hidden) };
      const unseen = { kind: "vote", status: "scheduled", attestation, where: null, concerns: [], within: null };
      const { id: absorb } = await wrote(w, holdEvent, unseen);
      await wrote(w, mergeEvents, { keep: first.id, absorb, reason: "One vote." });
      await fireOnce(w);
      assert.deepEqual([(await bos()).get(first.id), (await bos()).get(second.id)], [merged, merged]);
    },

  // canon:jwnkvm — A check is data-defined, naming line kinds and reaching at most two hops through "related to" and "associate of"
  "within so many days is counted on local days": async (s) => {
    const w = await world(s);
    const [pat, firm] = [await entity(w, "person", "Pat Lee"), await entity(w, "institution", "Paving Co")];
    const post = await line(w, pat, firm, { valid: days("2018-01-01", "2020-12-31") });
    const next = await voted(w, pat, await event(w, "vote", "2021-01-01", [firm]));
    await voted(w, pat, await event(w, "vote", "2021-01-02", [firm]));
    const [from, to] = [{ line: "holds", sector: null }, { eventRole: "voted" }];
    await gated(w, { from, to, join: null, order: { after: true, withinDays: 1 }, hops: 0 });
    await fireOnce(w);
    assert.deepEqual(
      (await noticed(w)).map((one) => one.derivation),
      [[post, next.id]],
    );
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "a version that another follows while a pass is under way is evaluated whole by that pass": async (s) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Paving Co");
    for (const name of ["Pat Lee", "Kim Ray", "Xan Moss"]) {
      const person = await entity(w, "person", name);
      await line(w, person, firm, { valid: days("2018-01-01", "2020-12-31") });
      await line(w, person, firm, { valid: days("2021-06-01", null) });
    }
    const holds = { line: "holds", sector: null };
    const condition = { from: holds, to: holds, join: null, order: DOOR.order, hops: 0 };
    const check = await gated(w, condition);
    await fireOnce(w);
    const whole = await noticed(w);
    assert.deepEqual(
      whole.map((one) => one.counted),
      [3, 3, 3],
    );
    w.clock.advance(3_600_000);
    w.clock.tick = 400;
    await fireOnce(w);
    w.clock.tick = 0;
    const defined = { check, name: "Check", condition, denominator: "people", reason: "It is so." };
    await wrote(w, defineCheck, defined);
    w.clock.advance(1000);
    await fireOnce(w);
    assert.deepEqual(await noticed(w), whole);
  },

  // canon:j328nb — This dimension's sensitive tables'''),
])
