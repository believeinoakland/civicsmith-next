import re
from pathlib import Path
R=Path("/home/user/w4-norms-starts")
def sub(f,*prs):
    p=R/f; s=p.read_text()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a); s=s.replace(a,b)
    p.write_text(s)
B="packages/substrate/norm-binding/"
sub(B+"contract.ts",
("""// The norm itself, its words, its forces and relations, and when it was in force are `substrate/norms`'s. For now this
// contract only passes items on from `substrate/norms`: each is declared, explained, bound and started in that package,
// and this one keeps and starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Norms as NormBindings } from "@civicsmith/substrate-norms";

""","""// The norm itself, its words, its forces and relations, and when it was in force are `substrate/norms`'s. For now this
// package declares itself and is started, and has nothing of its own beyond that: every other item is passed on from
// `substrate/norms`, where it is declared, explained and bound, and where what it holds is kept. Whoever needs one of
// these items takes it from here, by this package's own handle.

import type { Outcome } from "@civicsmith/kernel-grammar";
import type { DryRunMismatch, OpNameTaken, OpNotOwned, PackageOps } from "@civicsmith/kernel-ops";
import type { RecordHold } from "@civicsmith/kernel-record";
import type { Clock, MeaningScope, OwnerReadings, PackageDeclaration, PackageStore } from "@civicsmith/kernel-store";
import type { Entities } from "@civicsmith/substrate-entities";
import type { Norms } from "@civicsmith/substrate-norms";
import type { Time } from "@civicsmith/substrate-time";
import { NORM_BINDING_PACKAGE as NORM_BINDING_PACKAGEImpl } from "./src/declare.ts";
import { NORM_BINDING_READINGS as NORM_BINDING_READINGSImpl } from "./src/readings.ts";
import { startNormBinding as startNormBindingImpl } from "./src/start.ts";

// ---- ids ----

/** The id of an adoption, an imposition or a benchmark declaration. For now it is that of any fact of
 *  `substrate/norms`'. */
export type { FactId as BindingFactId } from "@civicsmith/substrate-norms";

// ---- binding ----

/** What this package declares to the store and to ops: its name, the meaning scope and its dependencies. It has no
 *  table and no id kind yet: what the items below hold is in `substrate/norms`'. */
export const NORM_BINDING_PACKAGE: PackageDeclaration<MeaningScope> = NORM_BINDING_PACKAGEImpl;

/** What this package's rows name, for an export: no table yet, since it has none. The composition root registers it with
 *  the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const NORM_BINDING_READINGS: OwnerReadings = NORM_BINDING_READINGSImpl;

/** This package's handle: given by the composition root to the packages that ask whom a norm binds, and through which
 *  the slot below is filled. For now it is `substrate/norms`' own. */
export type NormBindings = Norms;

/** What this package is given at startup: its store handle; its holds on ops and the record; the handles of norms,
 *  entities and time; and the clock. It has no hold on work yet: `proposeToNorms`, which receives `NORMS_WORK_KIND`, is
 *  an op of `substrate/norms`, and `kernel/work` binds a kind only to the package whose op receives it. */
export type NormBindingStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly norms: Norms;
  readonly entities: Entities;
  readonly time: Time;
  readonly clock: Clock;
};

/** A registration with a kernel package, or in `substrate/norms`' slot, was refused; the detail names which package
 *  (`kernel`) and carries its code (`kernelCode`). */
export type RegistrationRefused = "registration_refused";

/** Takes what this package is given, and returns the handle, or refuses. It registers nothing and provides no op yet, so
 *  it refuses nothing: `substrate/norms`' `startNorms` does both for the items below. Called once, at startup, after
 *  `startNorms` and before the layers start. */
export const startNormBinding: (
  start: NormBindingStart,
) => Outcome<
  NormBindings,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> = startNormBindingImpl;

"""))
(R/B/"src").mkdir(exist_ok=True)
(R/B/"src/declare.ts").write_text('''// What this package declares to the store and to ops.
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";

function named(name: string): PackageName {
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`norm-binding: the package name ${name} is malformed`);
  return parsed.value;
}

export const NORM_BINDING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: named("@civicsmith/substrate-norm-binding"),
  scope: "meaning",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-time"),
    named("@civicsmith/substrate-norms"),
  ]),
});
''')
(R/B/"src/readings.ts").write_text('''// What this package's exported rows name, for whoever sends an export and whoever receives one.
import type { OwnerReadings } from "@civicsmith/kernel-store";
import { NORM_BINDING_PACKAGE } from "./declare.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const NORM_BINDING_READINGS: OwnerReadings = Object.freeze({
  owner: NORM_BINDING_PACKAGE.name,
  tables: Object.freeze({}),
  accounts: () => ({ items: [], texts: [] }),
});
''')
(R/B/"src/start.ts").write_text('''// Starting this package.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { NormBindingStart, NormBindings } from "../contract.ts";

/** Answers norms' own handle, by which norms serves what this package passes on. */
export function startNormBinding({ norms }: NormBindingStart): Outcome<NormBindings, never> {
  return { ok: true, value: norms };
}
''')
W='": "workspace:*"'
sub(B+"package.json",('''    "@civicsmith/substrate-norms": "workspace:*"
''','''    "@civicsmith/kernel-grammar": "workspace:*",
    "@civicsmith/kernel-ops": "workspace:*",
    "@civicsmith/kernel-record": "workspace:*",
    "@civicsmith/kernel-store": "workspace:*",
    "@civicsmith/substrate-entities": "workspace:*",
    "@civicsmith/substrate-norms": "workspace:*",
    "@civicsmith/substrate-time": "workspace:*"
'''))
ref=lambda p:'    {\n      "path": "%s"\n    }'%p
sub(B+"tsconfig.json",('"include": ["contract.ts"]','"include": ["contract.ts", "src"]'),
(ref("../norms"),",\n".join(map(ref,["../../kernel/grammar","../../kernel/ops","../../kernel/record","../../kernel/store","../entities","../norms","../time"]))))
sub(B+"CLAUDE.md",
("For now it is a name alone: it passes on 34 items of `substrate/norms`, and that package's handle as `NormBindings`. It has no code, keeps nothing and starts nothing. Why",
 "It is declared and started, and its users take its handle, `NormBindings`; but it has no table and no op yet: the other 35 items are passed on from `substrate/norms`, which holds their code, and the handle that `startNormBinding` answers is norms' own. Why"),
("## The contract\n\n","## The contract\n\n**Binding:** `NORM_BINDING_PACKAGE`, `NORM_BINDING_READINGS`, `NormBindingStart`, `startNormBinding`, `NormBindings`. "),
("""Two rules a change must keep, while it is a name:

1. An item is changed in `substrate/norms`, where it is declared, and never here.
2. The contract holds nothing but items passed on. By that the tests of `app/plane` know that there is nothing here to start.
""","""Two rules a change must keep, while items are passed on:

1. Such an item is changed in `substrate/norms`, where it is declared, and never here.
2. `NORMS_WORK_KIND` is bound for `substrate/norms`, whose op receives it, and so `NormBindingStart` has no `work`.
"""),
("with the types both use, such as `NormId`, `ProposalId`, `FactId`, `Target` and","with the types both use, such as `NormId`, `ProposalId`, `Target` and"),
("`NORMS_PACKAGE`, `NORMS_READINGS`, `NormsStart`, `startNorms`, `RegistrationRefused`, `withdrawFact`","`FactId`, which is `BindingFactId` here for an adoption, an imposition or a benchmark declaration, `withdrawFact`"),
("`substrate/norms`, for every item. No third","`substrate/norms`, for every item passed on. For what the start is given: `kernel/grammar`, `kernel/store`, `kernel/ops`, `kernel/record`, `substrate/entities`, `substrate/time`. No third"),
)
# plane
sub("packages/app/plane/src/compose.ts",
('import { NORMS_WORK_KIND, registerCommitmentsReader } from "@civicsmith/substrate-norm-binding";','''import {
  NORM_BINDING_PACKAGE,
  NORMS_WORK_KIND,
  registerCommitmentsReader,
  startNormBinding,
} from "@civicsmith/substrate-norm-binding";'''),
("""  kept(startLaw(opsOf(""","""  const bindings = kept(
    startNormBinding({
      ...holds(NORM_BINDING_PACKAGE),
      ...common,
      record: recordOf(NORM_BINDING_PACKAGE),
      norms,
      entities,
      time,
    }),
  );
  kept(startLaw(opsOf("""),
("registerCommitmentsReader(norms,","registerCommitmentsReader(bindings,"))
o=R/"packages/app/plane/src/own.ts"; s=o.read_text()
s=s.replace('import { NORMS_PACKAGE, NORMS_READINGS }','import { NORM_BINDING_PACKAGE, NORM_BINDING_READINGS } from "@civicsmith/substrate-norm-binding";\nimport { NORMS_PACKAGE, NORMS_READINGS }',1)
s=s.replace("  NORMS_PACKAGE,\n","  NORMS_PACKAGE,\n  NORM_BINDING_PACKAGE,\n",1).replace("  NORMS_READINGS,\n","  NORMS_READINGS,\n  NORM_BINDING_READINGS,\n",1)
o.write_text(s)
# restore
sub("packages/slice/restore/test/workers/whole.ts",
('import { NORMS_PACKAGE, NORMS_READINGS }','import { NORM_BINDING_PACKAGE, NORM_BINDING_READINGS } from "@civicsmith/substrate-norm-binding";\nimport { NORMS_PACKAGE, NORMS_READINGS }'),
("  [NORMS_PACKAGE, NORMS_READINGS],\n","  [NORMS_PACKAGE, NORMS_READINGS],\n  [NORM_BINDING_PACKAGE, NORM_BINDING_READINGS],\n"))
sub("packages/slice/restore/package.json",('    "@civicsmith/substrate-norms"','    "@civicsmith/substrate-norm-binding": "workspace:*",\n    "@civicsmith/substrate-norms"'))
sub("packages/slice/restore/test/workers/tsconfig.json",(ref("../../../../substrate/norms"),ref("../../../../substrate/norm-binding")+",\n"+ref("../../../../substrate/norms")))
# starter
T=R/"tools/world-norms"; (T/"src").mkdir(parents=True,exist_ok=True)
deps=["kernel/dimension","kernel/grammar","kernel/ops","kernel/provenance","kernel/record","kernel/store","kernel/work","substrate/entities","substrate/norm-binding","substrate/norms","substrate/time"]
(T/"package.json").write_text('''{
  "name": "@civicsmith/world-norms",
  "private": true,
  "type": "module",
  "exports": {
    ".": "./src/start.ts"
  },
  "scripts": {
    "typecheck": "tsc -b"
  },
  "dependencies": {
'''+",\n".join('    "@civicsmith/%s": "workspace:*"'%d.replace("/","-") for d in deps)+'''
  },
  "devDependencies": {
    "typescript": "7.1.2"
  }
}
''')
(T/"tsconfig.json").write_text('''{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "dist",
    "rootDir": "."
  },
  "include": ["src"],
  "references": [
'''+",\n".join('    { "path": "../../packages/%s" }'%d for d in deps)+'''
  ]
}
''')
(T/"src/start.ts").write_text('''// The one starter of `substrate/norms` and `substrate/norm-binding`, for every test's world: each over the holds the
// world gives it. A world says what is true in it, and takes the two handles; which of the two needs what stands here
// alone. It stands apart from `tools/world`, which rests on packages whose own tests start norms.
import type { DimensionHold } from "@civicsmith/kernel-dimension";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { PackageOps } from "@civicsmith/kernel-ops";
import type { Provenance } from "@civicsmith/kernel-provenance";
import type { BundleType, RecordHold } from "@civicsmith/kernel-record";
import type { Clock, MeaningScope, PackageDeclaration, PackageStore } from "@civicsmith/kernel-store";
import type { WorkHold, WorkKind } from "@civicsmith/kernel-work";
import type { Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import {
  NORM_BINDING_PACKAGE,
  type NormBindings,
  NORMS_WORK_KIND,
  startNormBinding,
} from "@civicsmith/substrate-norm-binding";
import { NORM_BUNDLE, NORMS_PACKAGE, type Norms, startNorms } from "@civicsmith/substrate-norms";
import type { Time } from "@civicsmith/substrate-time";

/** One of the two packages, as a world is asked for its holds. */
export type OfTheFamily = PackageDeclaration<MeaningScope>;

type Bundles = readonly BundleType[];
type Kinds = readonly WorkKind<JsonValue, JsonValue>[];

/** What a world gives. The first five make a package's own hold by its declaration, and each is asked at most once for
 *  each package. */
export type NormsFamilyGiven = {
  readonly storeOf: (of: OfTheFamily) => PackageStore;
  readonly opsOf: (of: OfTheFamily) => PackageOps;
  readonly recordOf: (of: OfTheFamily, bundles: Bundles) => RecordHold;
  readonly dimensionOf: (of: OfTheFamily) => DimensionHold;
  readonly workOf: (of: OfTheFamily, kinds: Kinds) => WorkHold;
  readonly provenance: Provenance;
  readonly entities: Entities;
  readonly time: Time;
  readonly jurisdiction: JurisdictionReader;
  readonly clock: Clock;
};

/** The two handles. `norms` is open for the layers' kinds: the world registers its layers, and then calls
 *  `openNorms`. */
export type NormsFamily = { readonly norms: Norms; readonly bindings: NormBindings };

const NORMS = { of: NORMS_PACKAGE, bundles: [NORM_BUNDLE], kinds: [NORMS_WORK_KIND as never] };
const BINDING = { of: NORM_BINDING_PACKAGE, bundles: [], kinds: [] };

/** What a start made; a refusal ends the test and shows itself whole. */
function made<T>(started: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string }): T {
  if (!started.ok) throw new Error(`the norms family was refused: ${JSON.stringify(started)}`);
  return started.value;
}

/** Starts the two over what a world gives, in the order the composition root starts them. */
export function startNormsFamily(given: NormsFamilyGiven): NormsFamily {
  const { storeOf, opsOf, recordOf, dimensionOf, workOf, ...rest } = given;
  const norms = made(
    startNorms({
      ...rest,
      store: storeOf(NORMS.of),
      ops: opsOf(NORMS.of),
      record: recordOf(NORMS.of, NORMS.bundles),
      dimension: dimensionOf(NORMS.of),
      work: workOf(NORMS.of, NORMS.kinds),
    }),
  );
  const bindings = made(
    startNormBinding({
      ...rest,
      store: storeOf(BINDING.of),
      ops: opsOf(BINDING.of),
      record: recordOf(BINDING.of, BINDING.bundles),
      norms,
    }),
  );
  return { norms, bindings };
}

/** The two declarations, for the lists a world keeps: what it binds, and what a package above depends on. */
export const NORMS_FAMILY: readonly OfTheFamily[] = [NORMS.of, BINDING.of];

/** The two with the bundles and the kinds of work that each one's holds are made with, for a world that makes its holds
 *  from lists of its own. */
export const NORMS_FAMILY_HOLDS: readonly {
  readonly of: OfTheFamily;
  readonly bundles: Bundles;
  readonly kinds: Kinds;
}[] = [NORMS, BINDING];
''')
sub("pnpm-workspace.yaml",('  - "tools/world"\n','  - "tools/world"\n  - "tools/world-norms"\n'))
sub("biome.json",('      "tools/world/**"\n','      "tools/world/**",\n      "tools/world-norms/**"\n'))
sub(".github/workflows/ci.yml",("(workers-test|world|template","(workers-test|world|world-norms|template"))
sub("docs/engineering/substrate/workflows/move-imports.mjs",('["tools/template", "tools/world"]','["tools/template", "tools/world", "tools/world-norms"]'))
I='"$TURBO_ROOT$/tools/world/**"'
for f in ["packages/ui/feed/turbo.json","tools/template/turbo.json"]: sub(f,(I,I+', "$TURBO_ROOT$/tools/world-norms/src/**"'))
sub("tools/template/test/workers/tsconfig.json",(ref("../../../workers-test/test/workers"),ref("../../../workers-test/test/workers")+",\n"+ref("../../../world-norms")))
sub("packages/ui/feed/test/workers/tsconfig.json",(ref("../../../../../tools/workers-test/test/workers"),ref("../../../../../tools/workers-test/test/workers")+",\n"+ref("../../../../../tools/world-norms")))
sub("tools/world/package.json",('    "@civicsmith/workers-test": "workspace:*"','    "@civicsmith/workers-test": "workspace:*",\n    "@civicsmith/world-norms": "workspace:*"'))
w=R/"tools/world/src/substrate-policies.ts"; s=w.read_text()
a=s.index("  const own = w.holds(NORMS_PACKAGE)"); b=s.index("  const laws = value(")
s=s[:a]+'''  const { norms, bindings } = startNormsFamily({
    storeOf: (of) => w.holds(of).store,
    opsOf: (of) => w.holds(of).ops,
    recordOf: (of, bundles) => w.holds(of).record(bundles),
    dimensionOf: (of) => dimensionOf(w, of),
    workOf: (of, kinds) => w.holds(of).work(kinds),
    provenance: provenanceOf(w),
    entities: entitiesOf(w),
    time: timeOf(w),
    jurisdiction: w.jurisdiction,
    clock: w.clock,
  });
'''+s[b:]
s=s[s.index("import { POLICIES"):]
s='import { type KindRegistration, openNorms, registerLayer } from "@civicsmith/substrate-norms";\n'+s
s=s.replace('import { dimensionOf','import { startNormsFamily } from "@civicsmith/world-norms";\nimport { dimensionOf',1)
s=s.replace("return { norms, laws","return { norms, bindings, laws").replace("export const lawsOf","/** Whom a norm binds, and what is proposed of norms. */\nexport const bindingsOf = (w: World) => started(w).bindings;\nexport const lawsOf")
s=s.replace("/** Norms and policies start together","/** Norms, whom they bind, and policies start together")
w.write_text(s)
# policies
P="packages/substrate/policies/"
sub(P+"test/workers/support.ts",
('import { NORMS_WORK_KIND } from "@civicsmith/substrate-norm-binding";','import type { NormBindings } from "@civicsmith/substrate-norm-binding";'),
("  NORM_BUNDLE,\n",""),("  type NormsStart,\n",""),("  startNorms,\n} from",'} from'),
('} from "@civicsmith/substrate-time";\n','} from "@civicsmith/substrate-time";\nimport { NORMS_FAMILY, startNormsFamily } from "@civicsmith/world-norms";\n'),
("  readonly norms: Norms;\n","  readonly norms: Norms;\n  readonly bindings: NormBindings;\n"),
("  readonly start: NormsStart;\n","  readonly start: Start;\n"),
("export type World = {","""/** What the core was given that the cases start a layer with. */
export type Start = {
  readonly ops: PackageOps;
  readonly entities: Entities;
  readonly jurisdiction: () => Jurisdiction;
};

export type World = {"""),
("norms: Norms, start: NormsStart) => void","norms: Norms, start: Start) => void"),
("""  const start: NormsStart = {
    store: value(bindPackage(store, NORMS_PACKAGE)),
    ops: value(bindOpsPackage(ops, NORMS_PACKAGE)),
    record: value(bindRecordPackage(kernel, stores.meaning, NORMS_PACKAGE, [NORM_BUNDLE])),
    dimension: value(bindDimensionPackage(dimensions, NORMS_PACKAGE)),
    work: value(bindWorkPackage(work, NORMS_PACKAGE.name, [NORMS_WORK_KIND as never])),
    provenance,
    entities,
    time,
    jurisdiction: () => current,
    clock,
  };
  const norms = value(startNorms(start));
""","""  const start: Start = {
    ops: value(bindOpsPackage(ops, NORMS_PACKAGE)),
    entities,
    jurisdiction: () => current,
  };
  const { norms, bindings } = startNormsFamily({
    storeOf: (of) => value(bindPackage(store, of)),
    opsOf: (of) => (of === NORMS_PACKAGE ? start.ops : value(bindOpsPackage(ops, of))),
    recordOf: (of, bundles) => value(bindRecordPackage(kernel, stores.meaning, of, bundles)),
    dimensionOf: (of) => value(bindDimensionPackage(dimensions, of)),
    workOf: (of, kinds) => value(bindWorkPackage(work, of.name, kinds)),
    provenance,
    entities,
    time,
    jurisdiction: () => current,
    clock,
  });
"""),
("dependsOn: [POLICIES_PACKAGE.name, NORMS_PACKAGE.name, TIME_PACKAGE.name, ENTITIES_PACKAGE.name],","dependsOn: [POLICIES_PACKAGE, ...NORMS_FAMILY, TIME_PACKAGE, ENTITIES_PACKAGE].map(({ name }) => name),"),
("    clock,\n    norms,\n    policies,","    clock,\n    norms,\n    bindings,\n    policies,"))
p=R/P/"test/workers/start.cases.ts"; s=p.read_text(); assert s.count("binds(w.norms,")==2
p.write_text(s.replace("binds(w.norms,","binds(w.bindings,"))
sub(P+"package.json",('    "@civicsmith/workers-test": "workspace:*",\n','    "@civicsmith/workers-test": "workspace:*",\n    "@civicsmith/world-norms": "workspace:*",\n'))
sub(P+"test/workers/tsconfig.json",(ref("../../../../../tools/workers-test/test/workers"),ref("../../../../../tools/workers-test/test/workers")+",\n"+ref("../../../../../tools/world-norms")))
(R/P/"turbo.json").write_text('''{
  "$schema": "https://turbo.build/schema.json",
  "extends": ["//"],
  "tasks": {
    "test": { "inputs": ["$TURBO_EXTENDS$", "$TURBO_ROOT$/tools/world-norms/src/**"] }
  }
}
''')
