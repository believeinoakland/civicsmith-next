import json,re
def sub(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:70],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
X='packages/slice/export/'; R='packages/slice/restore/'
s=open(X+'src/items.ts').read()
i=s.index('export function producersOf'); 
s=s[:i]+'''export function producersOf(state: ExportState): readonly ItemProducerSpec[] {
  const producer = (kind: ItemKind<string>, toldTo: (ctx: CallContext) => readonly Told[]): ItemProducerSpec => {
    const { name } = kind.description;
    return {
      name,
      raises: [kind],
      read: async (ctx, after, limit) => {
        // As a call served does, so that what is left out is registered before anybody is told of it.
        state.isClosed = true;
        return paged(name, ctx.class === "interface" && ctx.session !== null ? toldTo(ctx) : [], after, limit);
      },
    };
  };
  return [
    // canon:pg8wrt — Every full export is recorded and every administrator is told
    producer(EXPORT_BEGUN, (ctx) => {
      if (!ctx.sight.administers) return [];
      const { placed, more } = newestExports(state, "begun_here");
      return placed.map(({ place, entry }) => ({ place, item: begunItem(entry, more) }));
    }),
    // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
    producer(LEADS_LEFT_OUT, ({ caller }) => {
      const { placed, more } = newestLeftOut(state, caller);
      return placed.map(({ place, notice }) => ({ place, item: leftOutItem({ state, caller }, notice, more) }));
    }),
  ];
}
'''
open(X+'src/items.ts','w').write(s)
OPS='import type { DryRunMismatch, Op, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";'
NOTICE='import type { ItemHold, ItemKind } from "@civicsmith/kernel-notice";\n'
sub(X+'contract.ts',[
(OPS,NOTICE+OPS),
('import { readMarkers as readMarkersImpl,','''import {
  EXPORT_BEGUN as EXPORT_BEGUNImpl,
  EXPORT_ITEMS as EXPORT_ITEMSImpl,
  LEADS_LEFT_OUT as LEADS_LEFT_OUTImpl,
} from "./src/items.ts";
import { readMarkers as readMarkersImpl,'''),
(''' *  composition root names it for (`nameExporter`); the team's captured and published files; the reader of the recorded
 *  producing team;''',''' *  composition root names it for (`nameExporter`); its hold on the catalog of items, bound with `EXPORT_ITEMS`; the
 *  team's captured and published files; the reader of the recorded producing team;'''),
('  readonly exporter: Exporter;\n  readonly captured','  readonly exporter: Exporter;\n  readonly items: ItemHold;\n  readonly captured'),
('/** Takes what export is given, provides every op below, and returns the handle, or refuses as `provideOp` does. Called\n *  once, at startup. */','/** Takes what export is given, provides every op below, registers the producers of `EXPORT_ITEMS`, and returns the\n *  handle, or refuses as `provideOp` does. Called once, at startup. */'),
('''/** Takes nothing, and answers the notice every administrator's queue shows: the newest exports, newest first, one from
 *  the moment it begins; the bound; and whether the log holds more. Admitted to an administrator's session alone. */''',
'''/** Takes nothing, and answers what every administrator is told: the newest exports, newest first, one from the moment it
 *  begins; the bound; and whether the log holds more. The queue shows each as an item (`EXPORT_BEGUN`), but for those
 *  the log brought with it from an earlier copy of the record, whose administrators were told there. Admitted to an
 *  administrator's session alone. */'''),
(''' *  was put back here, are not among them. Admits a member's own session, whether or not they administer. */''',
''' *  was put back here, are not among them. The queue shows each as an item (`LEADS_LEFT_OUT`). Admits a member's own
 *  session, whether or not they administer. */'''),
('''> = leftOutNoticesImpl;
''','''> = leftOutNoticesImpl;

// ---- the items a queue shows ----

/** What an item about an export begun says. Its summary tells the kind of the copy (`complete_begun` or
 *  `reduced_begun`); its detail, the reason given and that the newest exports alone are told of (`reason_given`), or
 *  that besides there are older ones (`reason_given_older_ones`). Each comes with the values `copy` (the kind), `began`,
 *  `by` (the operator it is recorded as), `reason`, `bound` (`NOTICES_MAX`) and `more`. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type ExportBegunCode = "complete_begun" | "reduced_begun" | "reason_given" | "reason_given_older_ones";

/** An export was begun here: a Noticed item of the team's installation, one an export, keyed by its id, from the moment
 *  it begins, told to the administrators and answered to them alone; the newest `NOTICES_MAX`. It offers `exportLog`,
 *  which holds them all. No project sets it aside. It is worked out as `exportNotices` is, but for exports taken from an
 *  earlier copy of the record, before it was put back here, which are not told of anew. */
// canon:pg8wrt — Every full export is recorded and every administrator is told
// canon:ztvy8h — The export notice is bounded to the newest entries
// canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
export const EXPORT_BEGUN: ItemKind<ExportBegunCode> = EXPORT_BEGUNImpl;

/** What an item about private leads left out says. Its summary tells that an export leaves out so many of the member's
 *  as things stand (`being_left_out`), which holds while the export may still be taken and what it carries of leads is
 *  not settled, so that one shared meanwhile still leaves; or that it left them out (`left_out`). Its detail tells that
 *  the newest exports alone are told of (`newest_told`), or that besides there are older ones that left out theirs
 *  (`newest_told_older_ones`). Each comes with the values `began`, `count`, `bound` (`NOTICES_MAX`) and `more`. */
export type LeadsLeftOutCode = "being_left_out" | "left_out" | "newest_told" | "newest_told_older_ones";

/** An export left out private leads of a member's: a Noticed item of the team's installation, one an export, keyed by its
 *  id, told and answered to that member alone, as `leftOutNotices` answers them. It tells neither the operator's reason
 *  nor anything of another member's, and a member nothing was left out of is answered no item. No project sets it aside. */
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
// canon:pg8wrt — Every full export is recorded and every administrator is told
export const LEADS_LEFT_OUT: ItemKind<LeadsLeftOutCode> = LEADS_LEFT_OUTImpl;

/** Export's kinds of item, which the composition root binds to the catalog. */
export const EXPORT_ITEMS: readonly [ItemKind<ExportBegunCode>, ItemKind<LeadsLeftOutCode>] = EXPORT_ITEMSImpl;
'''),
])
for p in (X,R):
    j=json.load(open(p+'package.json')); j['dependencies']['@civicsmith/kernel-notice']='workspace:*'
    j['devDependencies'].pop('@civicsmith/kernel-notice',None)
    j['dependencies']=dict(sorted(j['dependencies'].items()))
    open(p+'package.json','w').write(json.dumps(j,indent=2,ensure_ascii=False)+'\n')
    sub(p+'tsconfig.json',[('    {\n      "path": "../../kernel/ops"\n    },\n','    {\n      "path": "../../kernel/notice"\n    },\n    {\n      "path": "../../kernel/ops"\n    },\n')])
C9="// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first\n"
s=open(R+'src/let-in.ts').read()
i=s.index(C9+'export function letInNoticesRun(')
s=s[:i]+'''/** A naming as administrators are told of it, with its place in the log and its number among those of its export. */
type Naming = { readonly place: number; readonly n: number; readonly notice: LetInNotice };

/** The place that every naming comes before. */
export const FIRST = Number.MAX_SAFE_INTEGER;

/** The newest namings before a place, at most so many: every one the log holds, those of copies before this one
 *  included, or those made here alone. The op answers from it, and the queue. */
'''+C9+'''export function namingsBefore(
  state: RestoreState,
  whose: "all" | "made_here",
  before: number,
  limit: number,
): readonly Naming[] {
  const here = runAt(state.query, "completed");
  const completed = here.ok ? here.value.manifest.export : null;
  const rows = state.query(
    sql`SELECT l.*, (SELECT n.at FROM ${LET_IN} AS n WHERE n.write_order > l.write_order ORDER BY n.write_order LIMIT 1) AS next_at FROM ${LET_IN} AS l WHERE l.write_order < ${before} AND (${whose === "all" ? 1 : 0} = 1 OR l.export = ${completed}) ORDER BY l.write_order DESC LIMIT ${limit}`,
  );
  return rows.map((row) => {
    const member = row.member as Actor;
    // A link ends with the next naming, so whoever chose a password after it did so by another link.
    const entered = completed === row.export ? state.start.firstEntry.entered(member) : null;
    const isByThis =
      entered !== null && (row.next_at === null || Date.parse(entered) < Date.parse(String(row.next_at)));
    const notice = {
      export: row.export as ExportId,
      member,
      at: String(row.at) as LetInNotice["at"],
      by: row.by_actor as Actor,
      reason: String(row.reason),
      entered: isByThis ? entered : null,
    };
    return { place: Number(row.write_order), n: Number(row.n), notice };
  });
}

export function letInNoticesRun(
  state: RestoreState,
  ctx: CallContext,
): Outcome<{ readonly notices: readonly LetInNotice[] }, NotAnAdministrator> {
  if (!ctx.sight.administers) return refuse("not_an_administrator");
  return accept({ notices: namingsBefore(state, "all", FIRST, LOG_LISTED).map(({ notice }) => notice) });
}
'''
open(R+'src/let-in.ts','w').write(s)
open(R+'src/items.ts','w').write('''// What restore puts before members: to every administrator, each naming of who gets in first once a copy is put back.
import {
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { FirstInNamedCode, LetInNotice } from "../contract.ts";
import { FIRST, namingsBefore } from "./let-in.ts";
import { accept, must, refuse } from "./outcome.ts";
import type { RestoreState } from "./state.ts";
import { PACKAGE_NAME } from "./tables.ts";

const NAME = "first_in_named";

'''+C9+'''export const FIRST_IN_NAMED: ItemKind<FirstInNamedCode> = must(
  declareItemKind<FirstInNamedCode>({
    owner: PACKAGE_NAME,
    name: NAME,
    id: "restore-1",
    class: "noticed",
    setAside: false,
    aboutBody: false,
    machineWork: false,
    says: ["named", "entered", "reason_given"],
  }),
  `the kind of item ${NAME}`,
);
export const RESTORE_ITEMS = Object.freeze([FIRST_IN_NAMED] as const);

function namedItem(n: number, { export: id, member, at, by, reason, entered }: LetInNotice): Item {
  const on: ItemRef = { kind: "restoration", id };
  const values = { member, by, at, reason, entered };
  return {
    kind: FIRST_IN_NAMED,
    key: `${id}:${n}`,
    subject: { ...on, title: null },
    instances: [],
    // canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
    case: "installation",
    summary: { code: entered === null ? "named" : "entered", values },
    detail: { code: "reason_given", values },
    basis: { rests: [on], derivation: null },
    door: null,
    options: [],
    raised: { at },
    deadline: null,
    addressed: [{ to: "administrators" }],
  };
}

'''+C9+'''export const producerOf = (state: RestoreState): ItemProducerSpec => ({
  name: NAME,
  raises: [FIRST_IN_NAMED],
  read: async (ctx, after, limit) => {
    // A position is the place of the last naming answered.
    if (after !== null && !/^[1-9]\\d{0,14}$/.test(after)) return refuse("position_unknown" as string as ForeignCode);
    if (ctx.class !== "interface" || ctx.session === null || !ctx.sight.administers)
      return accept({ items: [], next: null });
    const found = namingsBefore(state, "made_here", after === null ? FIRST : Number(after), limit + 1);
    const page = found.slice(0, limit);
    return accept({
      items: page.map(({ n, notice }) => namedItem(n, notice)),
      next: found.length > limit ? String(page.at(-1)?.place) : null,
    });
  },
});
''')
sub(R+'src/start.ts',[
('// Starting restore: its ops provided and its handle made.','// Starting restore: its ops provided, its producer of items registered, and its handle made.'),
('import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";\n','import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";\nimport { registerItemProducer } from "@civicsmith/kernel-notice";\n'),
('import { judgeCopyRun } from "./judge.ts";\n','import { producerOf } from "./items.ts";\nimport { judgeCopyRun } from "./judge.ts";\n'),
('import { accept } from "./outcome.ts";','import { accept, must } from "./outcome.ts";'),
('  return accept(state as unknown as Restoring);','  must(registerItemProducer(start.items, producerOf(state)), "the producer of items");\n  return accept(state as unknown as Restoring);'),
])
sub(R+'contract.ts',[
(OPS,NOTICE+OPS),
('import { startRestore as startRestoreImpl } from "./src/start.ts";','import { FIRST_IN_NAMED as FIRST_IN_NAMEDImpl, RESTORE_ITEMS as RESTORE_ITEMSImpl } from "./src/items.ts";\nimport { startRestore as startRestoreImpl } from "./src/start.ts";'),
(" *  composition root names it for (`nameRestorer`); the team's captured, published and\n *  imported files;"," *  composition root names it for (`nameRestorer`); its hold on the catalog of items, bound with `RESTORE_ITEMS`; the\n *  team's captured, published and imported files;"),
('  readonly restorer: Restorer;\n','  readonly restorer: Restorer;\n  readonly items: ItemHold;\n'),
('/** Takes what restore is given, provides every op below, and returns the handle, or refuses as `provideOp` does. Called\n *  once, at startup, in every copy. */',
 '/** Takes what restore is given, provides every op below, registers the producer of `RESTORE_ITEMS`, and returns the\n *  handle, or refuses as `provideOp` does. Called once, at startup, in every copy. */'),
(''' *  administrator is told, with the reason (`letInNotices`). The act''',''' *  administrator is told, with the reason (`FIRST_IN_NAMED`, `letInNotices`). The act'''),
('''/** Takes nothing, and answers the notice every administrator's queue shows, the founder's too where another was named:
 *  the namings, newest first, at most `LOG_LISTED`. Admitted to an administrator's session alone. */''',
'''/** Takes nothing, and answers what every administrator is told, the founder too where another was named: the namings,
 *  newest first, at most `LOG_LISTED`. The queue shows each as an item (`FIRST_IN_NAMED`), but for those of a copy
 *  before this one, whose administrators were told there. Admitted to an administrator's session alone. */'''),
('''> = letInNoticesImpl;
''','''> = letInNoticesImpl;

/** What an item about a naming says: who was named to get in first (`named`), or, once they chose a password by the link
 *  of that naming, that they got in (`entered`); and in its detail the reason given (`reason_given`). Each comes with the
 *  values `member`, `by` (the operator it is recorded as), `at`, `reason` and `entered` (when, or `null`). */
export type FirstInNamedCode = "named" | "entered" | "reason_given";

/** An administrator was named to get in first, once a copy was put back here: a Noticed item of the team's installation,
 *  one a naming, told to the administrators, the founder among them where they still administer, and answered to them
 *  alone. It stays the same item once the one named has chosen a password. No project sets it aside. It is worked out as
 *  `letInNotices` is, but for the namings of a copy before this one, which are not told of anew; so there is none before
 *  a restoration is completed. */
'''+C9+'''// canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
export const FIRST_IN_NAMED: ItemKind<FirstInNamedCode> = FIRST_IN_NAMEDImpl;

/** Restore's kinds of item, which the composition root binds to the catalog. */
export const RESTORE_ITEMS: readonly [ItemKind<FirstInNamedCode>] = RESTORE_ITEMSImpl;
'''),
])
sub('packages/app/plane/src/compose.ts',[
('  EXPORT_PACKAGE,\n','  EXPORT_ITEMS,\n  EXPORT_PACKAGE,\n'),
('  RESTORE_PACKAGE,\n','  RESTORE_ITEMS,\n  RESTORE_PACKAGE,\n'),
('      exporter: kept(nameExporter(bound.store, EXPORT_PACKAGE.name)),\n','      exporter: kept(nameExporter(bound.store, EXPORT_PACKAGE.name)),\n      items: itemsOf(EXPORT_PACKAGE, EXPORT_ITEMS),\n'),
('      restorer: kept(nameRestorer(bound.store, RESTORE_PACKAGE.name)),\n','      restorer: kept(nameRestorer(bound.store, RESTORE_PACKAGE.name)),\n      items: itemsOf(RESTORE_PACKAGE, RESTORE_ITEMS),\n'),
])
sub('packages/edge/words/src/words/items.ts',[
('  step_overdue: {','''  export_begun: {
    name: "A copy of your team's record was begun",
    says: {
      complete_begun: "Whoever installed your team's Civicsmith began a complete copy of your team's record.",
      reduced_begun:
        "Whoever installed your team's Civicsmith began a reduced copy of your team's record, which leaves out who its sources are.",
      reason_given: "Only the newest {bound} copies are told of here. The reason given for this one: {reason}",
      reason_given_older_ones:
        "Only the newest {bound} copies are told of here, and there are older ones. The reason given for this one: {reason}",
    },
  },
  leads_left_out: {
    name: "A copy of your team's record leaves out leads of yours",
    says: {
      being_left_out:
        "A copy of your team's record is being taken. Leads of yours it would leave out, because you shared them with no project: {count}. One you share before it gets to them goes along.",
      left_out:
        "A copy of your team's record was begun. Leads of yours it left out, because you had shared them with no project: {count}. Keep your own copy of them if you need one.",
      newest_told: "Only the newest {bound} such copies are told of here.",
      newest_told_older_ones: "Only the newest {bound} such copies are told of here, and there are older ones.",
    },
  },
  first_in_named: {
    name: "Who gets in first now that your team's record was put back",
    says: {
      named:
        "Your team's record was put back here, and {member} was named to get in first, by whoever installed your team's Civicsmith.",
      entered:
        "Your team's record was put back here, and {member} got in first, named by whoever installed your team's Civicsmith.",
      reason_given: "The reason given: {reason}",
    },
  },
  step_overdue: {'''),
])
sub('packages/edge/words/test/say.test.ts',[
('    project_ownerless: ["project"],','    export_begun: ["bound", "reason"],\n    leads_left_out: ["count", "bound"],\n    first_in_named: ["member", "reason"],\n    project_ownerless: ["project"],'),
])
