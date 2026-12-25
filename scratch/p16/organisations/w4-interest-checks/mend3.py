R='/home/user/w4-interest-checks/'
def sub(p,pairs):
    s=open(R+p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:90])
        s=s.replace(a,b)
    open(R+p,'w').write(s)
sub('packages/substrate/money/src/handle.ts',[('  MoneyFact,\n  PositionReader','  MoneyFact,\n  MoneyFactId,\n  PositionReader')])
sub('packages/substrate/interest-checks/contract.ts',[
('''// checks and their versions, whether each is switched on for a project, the false-alarm rate each was measured at, and
// what they noticed, whom they counted and where a run did not read everything. What a check raises reaches members
''','''// checks and their versions, whether each is switched on for a project, the false-alarm rate each was measured at, what
// they noticed and whom they counted. What a check raises reaches members
'''),
('''/** The kinds of record this package holds, each with its export class: checks with their switches and gates, and
 *  their results with whom they counted and whom they did not read whole, to administrators alone. Read by the slice
 *  that exports or shares a pack. */''','''/** The kinds of record this package holds, each with its export class: checks with their switches and gates, and
 *  their results with whom they counted, to administrators alone. Read by the slice that exports or shares a pack. */'''),
(''' *  the checks over what the record already holds, fetching nothing, and holds their results, idempotently), a pass
 *  that works within its budget at a firing and resumes where it stopped at the next, due again at once when lines or
 *  sectors changed''',''' *  the checks over what the record already holds, fetching nothing, and holds their results, idempotently), a pass
 *  that reads all that the record holds of whomever a check leads to, however much, so that what a call may not see
 *  never leaves unchecked what it may; that works within its budget at a firing and resumes where it stopped at the
 *  next, however far through one person; due again at once when lines or
 *  sectors changed'''),
('''// canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing
export const startInterestChecks''','''// canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const startInterestChecks'''),
('''/** A check version whose last completed run did not read everything the record holds: the entities of whom it read the
 *  first 500 lines, events or money facts at one end and not the rest, so that what rests on the rest was not checked.
 *  An entity is named only where the call itself may see more than 500, and what led the check to it, since to anyone
 *  else it would tell of what they may not see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:m3nb22 — A count is a disclosure
export type CheckCut = { readonly check: CheckId; readonly version: number; readonly of: readonly EntityId[] };

''',''),
('''is the last result's key: it tells what that result does, counts nothing withheld, and names nothing the call may
 *  not see, as what else its events were found to say. Every page says of whom the checks shown did not read all that
 *  is held (`cut`), whether or not they noticed anything. */''','''is the last result's key: it tells what that result does, counts nothing withheld, and names nothing the call may
 *  not see, as what else its events were found to say. */'''),
('  Page<CheckNoticed> & { readonly cut: readonly CheckCut[] },\n','  Page<CheckNoticed>,\n'),
('import type { Entities, EntityId, Page, PositionMalformed }','import type { Entities, Page, PositionMalformed }'),
])
p='packages/substrate/interest-checks/test/workers/checks.cases.ts'
s=open(R+p).read()
def cut(a,b,new):
    global s
    assert s.count(a)==1,(s.count(a),a); i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
cut('/** Whose facts the checks say','/** A participant\'s arguments','')
s=s.replace('  type CheckCut,\n','')
T1='''  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "however much is held of one person that a reader may not see, what they may see is checked, over as many firings as it takes":
    async (s) => {
      const w = await world(s);
      const [pat, firm] = [await entity(w, "person", "Pat Lee"), await entity(w, "institution", "Paving Co")];
      const basis = { passage: onPage(document(w, true)) };
      for (let n = 0; n < 501; n += 1) {
        // Each is its own request in production; a timer lets the object commit what it has written.
        if (n % 20 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
        await line(w, pat, firm, { valid: days(null, null), basis });
      }
      const post = await line(w, pat, firm, { valid: days(null, null) });
      const vote = await voted(w, pat, await event(w, "vote", "2021-06-01", [firm]));
      const [from, to] = [{ line: "holds", sector: null }, { eventRole: "voted" }];
      const check = (await gated(w, { from, to, join: null, order: null, hops: 0 })) as CheckId;
      const all = () =>
        value(checkNoticedBy(w.checks, w.ctx.ann, { project: PROJECT_A, check, version: 1, after: null, limit: 500 }));
      w.clock.tick = 400;
      await fireOnce(w);
      w.clock.tick = 0;
      const partway = all();
      assert.deepEqual([partway.items.length, partway.next, partway.items[0]?.counted], [500, null, null]);
      w.clock.advance(1000);
      await fireOnce(w);
      const done = all();
      assert.equal(done.items[0]?.counted, 1);
      assert.equal(
        value(
          checkNoticedBy(w.checks, w.ctx.ann, { project: PROJECT_A, check, version: 1, after: done.next, limit: 500 }),
        ).items.length,
        2,
      );
      assert.deepEqual(
        (await noticed(w, w.ctx.bo, PROJECT_B)).map((one) => [one.derivation, one.counted]),
        [[[post, vote.id], 1]],
      );
    },

'''
cut('''  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:m3nb22 — A count is a disclosure
  "a check says of whom''','''  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a result that holds only by a sector''',T1)
T2='''  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a result of an event canceled and held again between runs was found, for each reader, by the statuses they see":
    async (s) => {
      const w = await world(s);
      const [pat, firm] = [await entity(w, "person", "Pat Lee"), await entity(w, "institution", "Paving Co")];
      await line(w, pat, firm, { valid: days("2018-01-01", "2020-12-31") });
      const vote = await voted(w, pat, await event(w, "vote", "2021-06-01", [firm]));
      const [from, to] = [{ line: "holds", sector: null }, { eventRole: "voted" }];
      await gated(w, { from, to, join: null, order: DOOR.order, hops: 0 });
      const hidden = document(w, true);
      const limited = { datedFact: (await dated(w, hidden, "2021-06-01")).id, passage: onPage(hidden) };
      const testimony = (basis: string) => ({ testimony: { basis, date: null } });
      const status = (said: string, attestation: object) =>
        wrote(w, setStatus, { event: vote.id, status: said, attestation });
      const fired = async () => {
        const at = new Date(w.clock.now()).toISOString();
        await fireOnce(w);
        w.clock.advance(3_600_000);
        return at;
      };
      const found = async () => [
        (await noticed(w)).map((one) => one.found),
        (await noticed(w, w.ctx.bo, PROJECT_B)).map((one) => one.found),
      ];
      const first = await fired();
      await status("canceled", testimony("It was called off."));
      await status("scheduled", testimony("It was not."));
      await fired();
      assert.deepEqual(await found(), [[first], [first]], "no run found it canceled");
      await status("canceled", testimony("It was called off after all."));
      await status("scheduled", limited);
      await fired();
      assert.deepEqual(await found(), [[first], []]);
      await status("scheduled", testimony("It was held."));
      const again = await fired();
      assert.deepEqual(await found(), [[first], [again]]);
    },

'''
i=s.index('  // canon:p80hn5 — A fact from a public document follows that document\'s visibility\n  "an order judged by the day of an event')
s=s[:i]+T2+s[i:]
open(R+p,'w').write(s)
