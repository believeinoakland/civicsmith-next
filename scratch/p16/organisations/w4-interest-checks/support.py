import re
R='/home/user/w4-interest-checks/packages/substrate/'
s=open(R+'organisations/test/workers/support.ts').read()
def r(a,b):
    global s
    if isinstance(a,re.Pattern):
        s,n=a.subn(lambda m:b,s); assert n==1,(a.pattern[:60],n)
    else:
        assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
i=s.index('import assert'); s='''// Helpers shared by the cases run in workerd: a store over the case's own object; the record with a package of documents
// (team-wide in the corpus); the ops kernel with callers admitted through it; entities, traverse, time, money and
// organisations started over them as the composition root would, with money's line reader filled from organisations; the
// scheduler; and the checks over all of these.
'''+s[i:]
r(re.compile(r"/\*\* Records a paid payment[\s\S]*?\n\}\n\n(?=/\*\* Fires)"),'')
r(re.compile(r"/\*\* Gives an entity an identifier[\s\S]*?\n\}\n\n"),'')
r(re.compile(r"/\*\* Holds an event of the kind given attested by a dated fact of a document[\s\S]*?\n\}\n\n"),'')
r(re.compile(r"\n/\*\* A request id in the form[\s\S]*$"),'')
r('  type DimensionsReader,\n','')
r('import { bindWorkPackage, createWork, type WorkRequestId } from','import { bindWorkPackage, createWork } from')
r('import { CONTRACTS_PACKAGE } from "@civicsmith/substrate-contracts";\n','')
r('  addIdentifier,\n','')
r('  type MoneyFactId,\n',''); r('  recordFact,\n','')
r(re.compile(r'import \{\n  type Binding,[\s\S]*?\} from "\.\./\.\./contract\.ts";\n'),'''import {
  lineReader,
  ORGANISATIONS_PACKAGE,
  ORGANISATIONS_WORK_KINDS,
  type Organisations,
  recordLine,
  registerHypothesisTest,
  startOrganisations,
} from "@civicsmith/substrate-organisations";
import {
  INTEREST_CHECKS_PACKAGE,
  type InterestChecks,
  type InterestChecksStart,
  registerPositionReader,
  startInterestChecks,
} from "../../contract.ts";
''')
r(re.compile(r"/\*\* A made-up town: its zone[\s\S]*?\nfunction jurisdiction"),'''/** A made-up town, with its zone. */
const HARBOR = {
  id: "test-harbor",
  name: "Harbor Town (test)",
  covers: ["Harbor Town"],
  test: true,
  time_zone: { value: ZONE, status: "researched", basis: "TEST" },
};

function jurisdiction''')
r('const T = "TEST";\n','')
r('  away: { caller: actor("ann"), class: "interface", actsFor: actor("ann"), session: null, away: true },\n  adminAway: { caller: actor("ada"), class: "interface", actsFor: actor("ada"), session: null, away: true },\n  assistant: { caller: actor("ai-1"), class: "assistant", actsFor: actor("ann"), session: null },\n','')
r(re.compile(r'export type Contexts = [\s\S]*?>;\n'),'export type Contexts = Readonly<\n  Record<"ann" | "bo" | "admin" | "invited" | "sessionless" | "scheduler", CallContext>\n>;\n')
r(re.compile(r"/\*\* Everything a case starts from\. \*/[\s\S]*?/\*\* Binds every package as the composition root would"),'''/** Everything a case starts from. */
export type World = {
  readonly clock: TestClock;
  readonly checks: InterestChecks;
  readonly organisations: Organisations;
  readonly time: Time;
  readonly caller: PackageOps;
  readonly scheduler: Scheduler;
  readonly docs: { readonly store: PackageStore; readonly hold: RecordHold };
  readonly ctx: Contexts;
  /** Ids time's hypothesis test calls a hypothesis. */
  readonly hypotheses: Set<string>;
  /** Actors the contribute reader says hold contribute. */
  readonly contributors: Set<string>;
  /** Each caller's position in a project, by `caller project`, as `kernel/authority` would answer it. */
  readonly positions: Map<string, ReturnType<PositionReader>>;
};

export type Options = {
  /** Registers time's hypothesis test, and the checks' position reader (each `true` unless said otherwise). */
  readonly hypothesisTest?: boolean;
  readonly positionReader?: boolean;
  readonly before?: (checks: InterestChecks, start: InterestChecksStart) => void;
};

/** Binds every package as the composition root would''')
r('and starts organisations. */','and starts the checks. */')
r('options.holds ?? (async () => false)','async () => false')
r(re.compile(r'  const heldFor = new Map[\s\S]*?  const ops = createOps'),'  value(registerUseReader(record, () => ({ use: "released" })));\n  value(registerPassageReader(record, () => ({ ok: true, within: "inside" })));\n  const ops = createOps')
r(re.compile(r'/\*\* The bound the passage reader could not check[\s\S]*?\n\};\n\n'),'') if '/** The bound the passage reader could not check' in s else None
r('  const { time_zone: _zone, ...zoneless } = HARBOR;\n  const current = jurisdiction(options.zone === false ? zoneless : HARBOR);\n','  const current = jurisdiction(HARBOR);\n')
r('  const reader = dimensionsReader(dimensions);\n',''); r('PACKAGE)), reader));','PACKAGE)), dimensionsReader(dimensions)));')
r('  value(registerTimeHypothesisTest(time, () => false));\n','  const hypotheses = new Set<string>();\n  if (options.hypothesisTest !== false) value(registerTimeHypothesisTest(time, (id) => hypotheses.has(id)));\n')
r('  const covers = new Map<string, string>();\n  const start: OrganisationsStart = {','  const organisations = value(\n    startOrganisations({')
r('    contribute: (ctx) => contributors.has(ctx.caller),\n    cover: (member) => covers.get(member) ?? null,\n    clock,\n  };\n  const organisations = value(startOrganisations(start));\n','    contribute: (ctx) => contributors.has(ctx.caller),\n    cover: () => null,\n    clock,\n  }),\n  );\n')
r(re.compile(r'  const hypotheses = new Set<string>\(\);\n  const sources[\s\S]*?(?=  const positions: World)'),'''  value(registerHypothesisTest(organisations, () => false));
  const start: InterestChecksStart = {
    store: value(bindPackage(store, INTEREST_CHECKS_PACKAGE)),
    ops: value(bindOpsPackage(ops, INTEREST_CHECKS_PACKAGE)),
    record: value(bindRecordPackage(record, stores.meaning, INTEREST_CHECKS_PACKAGE, [])),
    scheduler: value(bindSchedulerPackage(scheduler, INTEREST_CHECKS_PACKAGE)),
    entities,
    time,
    money,
    organisations,
    contribute: (ctx) => contributors.has(ctx.caller),
    clock,
  };
  const checks = value(startInterestChecks(start));
''')
r('registerPositionReader(organisations, (ctx','registerPositionReader(checks, (ctx')
r('options.before?.(organisations, start)','options.before?.(checks, start)')
r('        ORGANISATIONS_PACKAGE.name,\n        MONEY_PACKAGE.name,\n        TIME_PACKAGE.name,\n        ENTITIES_PACKAGE.name,\n        TRAVERSE_PACKAGE.name,\n        CONTRACTS_PACKAGE.name,\n','        INTEREST_CHECKS_PACKAGE.name,\n        ORGANISATIONS_PACKAGE.name,\n        TIME_PACKAGE.name,\n        ENTITIES_PACKAGE.name,\n')
for k in ['away','adminAway','assistant']: r(f'    {k}: value(await admitCaller(ops, "{k}")),\n','')
r(re.compile(r'    database: store,\n[\s\S]*?    positions,\n  \};'),'    clock,\n    checks,\n    organisations,\n    time,\n    caller,\n    scheduler,\n    docs: { store: docsStore, hold: docsHold },\n    ctx,\n    hypotheses,\n    contributors,\n    positions,\n  };')
s=s.replace('  type HoldCheck,\n','').replace('  type Money,\n','').replace('export const pkg','const pkg').replace('export const actor','const actor').replace('export const ZONE','const ZONE').replace('  type Entities,\n','')
open(R+'interest-checks/test/workers/support.ts','w').write(s)
# the cases that are new
p=R+'interest-checks/test/workers/checks.cases.ts'; t=open(p).read()
assert t.rstrip().endswith('});')
t=t.rstrip()[:-3]+'''
  // canon:m3nb22 — A count is a disclosure
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a position and when a result was found tell a reader only of what they may see, and so does the order by it": async (
    s,
  ) => {
    const w = await world(s);
    const firm = await entity(w, "institution", "Paving Co");
    const [pat, kim] = [await entity(w, "person", "Pat Lee"), await entity(w, "person", "Kim Ray")];
    const ended = { valid: days("2018-01-01", "2020-12-31") };
    const [posted, held] = [await line(w, pat, firm, ended), await line(w, kim, firm, ended)];
    const hidden = document(w, true);
    const limited = { datedFact: (await dated(w, hidden, "2021-06-01")).id, passage: onPage(hidden) };
    const vote = await wrote(w, holdEvent, {
      kind: "vote",
      status: "scheduled",
      attestation: limited,
      where: null,
      concerns: [],
      within: null,
    });
    const taken = async (by: string | undefined) => {
      await wrote(w, addParticipant, { ...taking(vote, pat, "voted"), attestation: by });
      await wrote(w, addParticipant, { ...taking(vote, firm, "party"), attestation: by });
    };
    await taken(vote.attestations[0]?.id);
    const open = await voted(w, kim, await event(w, "vote", "2021-07-01", [firm]));
    const [from, to] = [{ line: "holds", sector: null }, { eventRole: "voted" }];
    const check = (await gated(w, { from, to, join: null, order: DOOR.order, hops: 0 })) as CheckId;
    const first = new Date(w.clock.now()).toISOString();
    await fireOnce(w);
    const [patsOwn, kims] = [
      [posted, vote.id],
      [held, open.id],
    ];
    const told = (items: readonly CheckNoticed[]) => items.map((one) => [one.derivation, one.found]);
    const latest = (ctx: typeof w.ctx.ann, project: typeof PROJECT_A, after: string | null = null, limit = 10) =>
      checkNoticedBy(w.checks, ctx, { project, check, version: 1, after, limit });
    const one = value(latest(w.ctx.ann, PROJECT_A, null, 1));
    assert.deepEqual(told(await noticed(w, w.ctx.bo, PROJECT_B)), [[kims, first]]);
    // Whichever of the two Ann's first page ends at, Bo is refused hers, or answered nothing after his own.
    const pats = JSON.stringify({ check, derivation: patsOwn, version: 1 });
    assert.equal(value(latest(w.ctx.ann, PROJECT_A, pats)).items.length + 1, one.next === pats ? 2 : 1);
    refusedWith(latest(w.ctx.bo, PROJECT_B, pats), "position_malformed");

    w.clock.advance(3_600_000);
    const testimony = { testimony: { basis: "I was there.", date: "2021-06-01" } };
    const known = new Set(vote.attestations.map(({ id }) => id));
    const attested = await wrote(w, attest, { event: vote.id, attestation: testimony });
    await taken(attested.attestations.find(({ id }) => !known.has(id))?.id);
    const second = new Date(w.clock.now()).toISOString();
    await fireOnce(w);
    const inOrder = [
      [patsOwn, second],
      [kims, first],
    ];
    assert.deepEqual(told(value(latest(w.ctx.bo, PROJECT_B)).items), inOrder, "the latest that Bo is told of");
    assert.deepEqual(new Map(told(await noticed(w)) as never), new Map([[patsOwn, first], [kims, first]] as never));
    const page = await looked<unknown, Page<CheckNoticed>, string>(
      w,
      checkResults,
      { project: PROJECT_B, after: null, limit: 1 },
      w.ctx.bo,
    );
    const derivation = page.items[0]?.derivation;
    assert.deepEqual(JSON.parse(page.next ?? ""), { check, derivation, version: 1 });
    const begun = value(latest(w.ctx.bo, PROJECT_B, null, 1));
    assert.deepEqual(told(value(latest(w.ctx.bo, PROJECT_B, begun.next, 1)).items), [[kims, first]]);
    refusedWith(checkNoticedBy(w.checks, w.ctx.bo, { project: PROJECT_B, check, version: 2, after: null, limit: 1 }), "check_unknown");

    w.clock.advance(3_600_000);
    await fireOnce(w);
    assert.deepEqual(told(value(latest(w.ctx.bo, PROJECT_B)).items), inOrder, "it stays while each run raises it");
  },

  // canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
  "a second start over the same holds is refused, the position reader is filled once, and what the checks hold is for administrators":
    async (s) => {
      let again: unknown = null;
      const w = await world(s, {
        before: (_checks, start) => {
          again = startInterestChecks(start);
        },
      });
      assert.deepEqual(again, {
        ok: false,
        code: "registration_refused",
        kernel: "scheduler",
        kernelCode: "consumer_name_taken",
      });
      refusedWith(
        registerPositionReader(w.checks, () => null),
        "slot_closed",
      );
      const late = await world(s, { positionReader: false });
      await looked(late, interestChecks, {});
      refusedWith(
        registerPositionReader(late.checks, () => null),
        "slot_closed",
      );
      assert.deepEqual(CHECK_EXPORT_CLASSES, {
        interest_check: "administrators_only",
        check_result: "administrators_only",
      });
    },
});
'''
t=t.replace('  recordCheckGate,\n  switchCheck,\n}','  recordCheckGate,\n  registerPositionReader,\n  startInterestChecks,\n  switchCheck,\n}').replace('  refusedWith,\n  world,\n  wrote,\n}','  refusedWith,\n  value,\n  world,\n  wrote,\n}')
open(p,'w').write(t)
