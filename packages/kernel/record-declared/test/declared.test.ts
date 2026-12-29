// What packages declare and register as the record starts, each once and by whom it may; what a package keeps at a place
// of its own; and what the record is told once it serves, after which nothing more is declared. None of it touches
// storage, so it is tested in plain Node.
import assert from "node:assert/strict";
import { test } from "node:test";
import { declareIdKind, type Id, type IdKind, type ObjectTypeName, type Outcome } from "@civicsmith/kernel-grammar";
import { type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import {
  type BundleType,
  type CheckSpec,
  CITES,
  declareBundleType,
  declaredIn,
  declareMechanicalOperation,
  declarePackage,
  type FileReferencesReader,
  type FocusReader,
  holdDeclared,
  keepAt,
  keptAt,
  onProject,
  openDeclarations,
  openProjector,
  type Projector,
  projectorScopes,
  type RecordHold,
  type RecordKernel,
  type RecordPlace,
  type ReleaseJudge,
  type RestrictionJudge,
  type RowResolver,
  recordPlace,
  registerAuditCheck,
  registerCheck,
  registerEdgeKind,
  registerEveryProjectReader,
  registerFileReferences,
  registerFocusReader,
  registerProjectReader,
  registerReleaseJudge,
  registerRestrictionJudge,
  registerRowKind,
  registerTeamReader,
  registerUseReader,
  rowKinds,
  startingAt,
  type UseReader,
} from "../contract.ts";

function value<T, C extends string, D extends object>(outcome: Outcome<T, C, D>): T {
  if (!outcome.ok) assert.fail(`refused with ${outcome.code}`);
  return outcome.value;
}

function refusedWith<T, C extends string, D extends object>(outcome: Outcome<T, C, D>, code: C, label?: string): void {
  assert.deepEqual(outcome.ok ? { ok: true } : { ok: false, code: outcome.code }, { ok: false, code }, label);
}

const pkg = (name: string) => value(parsePackageName(`@civicsmith/${name}`));
const kindOf = (prefix: string): IdKind<string> => value(declareIdKind(prefix, "sequential", null, false));
const NOTE_ID = kindOf("NOTE");
const CASE_ID = kindOf("CASE");
const MEMO_ID = kindOf("MEMO");
const EVT_ID = kindOf("EVT");
const FACT_ID = kindOf("FACT");

const machine = { states: ["draft"], legacyStates: [], transitions: [], retired: [], lowest: "draft" };
const typeOf = (name: string, kind: IdKind<string>): BundleType =>
  value(
    declareBundleType(name as ObjectTypeName, kind, [
      { version: 1, headings: [], machine },
      { version: 2, headings: [], machine },
    ]),
  );
const NOTE = "note" as ObjectTypeName;
const CASE = "case" as ObjectTypeName;
const NOTE_TYPE = typeOf("note", NOTE_ID);
const MEMO_TYPE = typeOf("memo", MEMO_ID);

type Declaration = Pick<PackageDeclaration, "name" | "scope" | "idKinds">;
const NOTES: Declaration = { name: pkg("slice-notes"), scope: "corpus", idKinds: [NOTE_ID] };
const CASES: Declaration = { name: pkg("slice-cases"), scope: "project", idKinds: [CASE_ID] };
const MEMOS: Declaration = { name: pkg("slice-memos"), scope: "corpus", idKinds: [MEMO_ID] };
const EVENTS: Declaration = { name: pkg("substrate-events"), scope: "meaning", idKinds: [EVT_ID, FACT_ID] };
const RECORD = pkg("kernel-record");
const PROJECT = "PRJ-2026-0001" as Id<string>;

/** A record in which notes, team-wide, and cases, kept per project, are declared. */
function started(): { readonly record: RecordKernel; readonly notes: RecordHold; readonly cases: RecordHold } {
  const record = openDeclarations(RECORD);
  return {
    record,
    notes: value(declarePackage(record, NOTES, [NOTE_TYPE])),
    cases: value(declarePackage(record, CASES, [typeOf("case", CASE_ID)])),
  };
}

const check: CheckSpec<"found"> = {
  name: "a_check",
  invariant: 14,
  appliesTo: "every",
  scopes: ["corpus"],
  readsAcross: [],
  codes: ["found"],
  judge: () => [],
};
const audit = { ...check, judge: async () => [] };

test("a package is declared once, owning types no other package owns, of kinds it declared to the store", () => {
  const { record } = started();
  refusedWith(declarePackage(record, NOTES, [NOTE_TYPE]), "record_package_bound");
  const taken = declarePackage(record, MEMOS, [MEMO_TYPE, NOTE_TYPE]);
  refusedWith(taken, "type_taken");
  assert.equal(!taken.ok && taken.heldBy, "@civicsmith/slice-notes");
  refusedWith(declarePackage(record, MEMOS, [MEMO_TYPE, MEMO_TYPE]), "type_duplicated");
  refusedWith(declarePackage(record, MEMOS, [typeOf("memo", CASE_ID)]), "kind_not_declared");
  assert.ok(value(declarePackage(record, MEMOS, [MEMO_TYPE])));
  declaredIn(record);
  assert.throws(() => declarePackage(record, EVENTS, []), TypeError, "after the record serves");
});

// canon:xvg0vd — The store's recorded producing team governs
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
test("there is one reader of the team, of a project, of every project and of a document's use, registered at startup", () => {
  const { record } = started();
  const team = () => null;
  const use: UseReader = () => ({ use: "released" });
  const registering = [
    () => registerTeamReader(record, team),
    () => registerProjectReader(record, team),
    () => registerEveryProjectReader(record, () => []),
    () => registerUseReader(record, use),
  ];
  for (const register of [registerTeamReader, registerProjectReader, registerEveryProjectReader, registerUseReader])
    assert.throws(() => register(record, null as never), TypeError, "a reader that is no function");
  assert.deepEqual(
    registering.map((register) => value<true, string, object>(register())),
    [true, true, true, true],
  );
  assert.deepEqual(
    registering.map((register) => {
      const again: Outcome<true, string> = register();
      return again.ok ? null : again.code;
    }),
    ["team_reader_registered", "project_reader_registered", "project_reader_registered", "use_reader_registered"],
  );
  assert.ok(value(registerTeamReader(started().record, team)), "each record has its own");
  declaredIn(record);
  for (const register of registering) assert.throws(register, TypeError, "after the record serves");
});

// canon:8cyw13 — The vocabulary of edge kinds is closed
// canon:x3ec1n — The relationship vocabulary
test("an edge kind is registered once, by one package, with a name and a meaning; `cites` is the record's own", () => {
  const { record, notes, cases } = started();
  refusedWith(registerEdgeKind(notes, "Cites", "x"), "edge_kind_malformed");
  refusedWith(registerEdgeKind(notes, "derived_from", " "), "edge_kind_malformed");
  assert.equal(value(registerEdgeKind(notes, "derived_from", "made from it")), "derived_from");
  const taken = registerEdgeKind(cases, "derived_from", "another meaning");
  refusedWith(taken, "edge_kind_taken");
  assert.equal(!taken.ok && taken.heldBy, "@civicsmith/slice-notes");
  const own = registerEdgeKind(notes, CITES, "another meaning");
  refusedWith(own, "edge_kind_taken");
  assert.equal(!own.ok && own.heldBy, RECORD);
  const { edgeKind } = declaredIn(record);
  assert.deepEqual([CITES, "derived_from", "supports"].map(edgeKind), [true, true, false]);
  assert.throws(() => registerEdgeKind(notes, "supports", "the dependent leans on it"), TypeError);
});

// canon:w090xd — The catalog is added to, never changed in place
// canon:39sxw1 — An invariant binds only together with its executable check
test("a check is added under its owner's name, never replaced, with well-formed names and codes and a scope", () => {
  const { notes, cases } = started();
  assert.equal(value(registerCheck(notes, check)), "@civicsmith/slice-notes#a_check");
  refusedWith(registerCheck(notes, check), "check_taken");
  refusedWith(registerAuditCheck(notes, audit), "check_taken");
  assert.equal(value(registerCheck(cases, check)), "@civicsmith/slice-cases#a_check");
  refusedWith(registerCheck(notes, { ...check, name: "Bad name" }), "check_malformed");
  refusedWith(registerCheck(notes, { ...check, name: "no_codes", codes: [] }), "check_malformed");
  refusedWith(registerCheck(notes, { ...check, name: "bad_code", codes: ["Found" as "found"] }), "check_malformed");
  refusedWith(registerCheck(notes, { ...check, name: "nowhere", scopes: [] }), "scopes_empty");
  refusedWith(registerAuditCheck(notes, { ...audit, name: "nowhere", scopes: [] }), "scopes_empty");
  refusedWith(registerAuditCheck(notes, { ...audit, name: "Bad" }), "check_malformed");
  assert.equal(value(registerAuditCheck(notes, { ...audit, name: "audited" })), "@civicsmith/slice-notes#audited");
});

// canon:9dh0gq — Checks are versioned with schema stamps
test("the record is told the checks that apply to a stamp in a scope, in the order they were registered", () => {
  const { record, notes, cases } = started();
  value(registerCheck(notes, { ...check, name: "z_first" }));
  value(registerAuditCheck(notes, { ...audit, name: "audited", appliesTo: [{ type: NOTE, version: 2 }] }));
  value(registerCheck(cases, { ...check, name: "in_projects", scopes: ["project"] }));
  value(registerCheck(notes, { ...check, name: "a_last", appliesTo: [{ type: NOTE, version: 1 }] }));
  const { checks } = declaredIn(record);
  const told = (version: number, scope: "corpus" | "project") =>
    checks({ type: NOTE, version }, scope).map(({ id, runs }) => `${id.split("#")[1]} ${runs}`);
  assert.deepEqual(told(1, "corpus"), ["z_first gate", "a_last gate"]);
  assert.deepEqual(told(2, "corpus"), ["z_first gate", "audited audit"]);
  assert.deepEqual(told(1, "project"), ["in_projects gate"]);
  assert.throws(() => registerCheck(notes, check), TypeError, "after the record serves");
  assert.throws(() => registerAuditCheck(notes, audit), TypeError, "after the record serves");
});

// canon:ja743p — A mechanical write changes only its operation's declared fields
test("a mechanical operation is declared once per package, naming the fields it may change", () => {
  const { record, notes, cases } = started();
  const operation = value(declareMechanicalOperation(notes, "refresh", ["title", "visuals"]));
  assert.deepEqual(
    { owner: operation.owner, name: operation.name, fields: operation.fields },
    { owner: "@civicsmith/slice-notes", name: "refresh", fields: ["title", "visuals"] },
  );
  refusedWith(declareMechanicalOperation(notes, "refresh", ["title"]), "operation_taken");
  refusedWith(declareMechanicalOperation(notes, "Refresh", ["title"]), "operation_malformed");
  refusedWith(declareMechanicalOperation(notes, "empty", []), "operation_malformed");
  refusedWith(declareMechanicalOperation(notes, "bad_field", ["Title"]), "operation_malformed");
  assert.ok(value(declareMechanicalOperation(cases, "refresh", ["title"])));
  const declared = declaredIn(record);
  assert.equal(declared.operation(NOTES.name, "refresh"), operation, "the very value declared");
  const gone = declared.operation(NOTES.name, "retitle");
  assert.deepEqual([gone.owner, gone.name, gone.fields], [NOTES.name, "retitle", []], "one no longer declared");
  assert.throws(() => declareMechanicalOperation(notes, "later", ["title"]), TypeError, "after the record serves");
});

// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
test("a type's owner alone says, once and at startup, what its files name, its focus and who limits and releases it", () => {
  const { record, notes, cases } = started();
  const fileReferences: FileReferencesReader = () => [];
  const focus: FocusReader = () => ({ ok: true, value: [] });
  const restriction: RestrictionJudge = () => true;
  const release: ReleaseJudge = () => true;
  type Register = (hold: RecordHold, type: ObjectTypeName) => Outcome<true, string>;
  const each: readonly { readonly register: Register; readonly again: string; readonly inProjects: string | null }[] = [
    {
      register: (hold, type) => registerFileReferences(hold, type, fileReferences),
      again: "file_references_registered",
      inProjects: null,
    },
    {
      register: (hold, type) => registerFocusReader(hold, type, focus),
      again: "focus_reader_registered",
      inProjects: "focus_misplaced",
    },
    {
      register: (hold, type) => registerRestrictionJudge(hold, type, restriction),
      again: "restriction_judge_registered",
      inProjects: "restriction_judge_misplaced",
    },
    {
      register: (hold, type) => registerReleaseJudge(hold, type, release),
      again: "release_judge_registered",
      inProjects: "release_judge_misplaced",
    },
  ];
  for (const register of [registerFileReferences, registerFocusReader, registerRestrictionJudge, registerReleaseJudge])
    assert.throws(() => register(notes, NOTE, null as never), TypeError, "one that is no function");
  for (const { register, again, inProjects } of each) {
    refusedWith(register(notes, CASE), "type_not_owned");
    if (inProjects !== null) refusedWith(register(cases, CASE), inProjects);
    assert.equal(value(register(notes, NOTE)), true);
    refusedWith(register(notes, NOTE), again);
  }
  const { type, schema } = declaredIn(record);
  assert.deepEqual(type(NOTE), {
    type: NOTE_TYPE,
    owner: NOTES.name,
    fileReferences,
    focus,
    restriction,
    release,
  });
  const none = type(CASE);
  assert.deepEqual([none?.fileReferences, none?.focus, none?.restriction, none?.release], [null, null, null, null]);
  assert.equal(type("memo"), null);
  assert.equal(schema({ type: NOTE, version: 2 }), NOTE_TYPE.schemas[1]);
  assert.equal(schema({ type: NOTE, version: 3 }), null);
  for (const { register } of each) assert.throws(() => register(cases, CASE), TypeError, "after the record serves");
});

// canon:aj9ta0 — Every edge's target resolves
test("a row kind is registered once, at startup, by the package that declares it, and never a bundle type's kind", () => {
  const { record, notes } = started();
  const events = value(declarePackage(record, EVENTS, []));
  const resolver: RowResolver = () => assert.fail("no resolver is asked by naming a row's kind");
  assert.throws(() => registerRowKind(events, EVT_ID, null as unknown as RowResolver), TypeError, "no function");
  refusedWith(registerRowKind(events, NOTE_ID, resolver), "kind_not_declared", "a kind another package declares");
  refusedWith(registerRowKind(notes, NOTE_ID, resolver), "row_kind_taken", "a kind whose bundles are a type's");
  assert.deepEqual(rowKinds(notes), []);
  assert.equal(value(registerRowKind(events, EVT_ID, resolver)), true);
  assert.deepEqual(rowKinds(notes), [EVT_ID], "told to any hold, and while the startup lasts");
  refusedWith(registerRowKind(events, EVT_ID, resolver), "row_kind_taken", "registered twice");
  const { rowKind } = declaredIn(record);
  assert.deepEqual(rowKind("EVT-2026-0001"), { owner: EVENTS.name, resolver });
  assert.deepEqual([rowKind("FACT-2026-0001"), rowKind("NOTE-2026-0001"), rowKind("")], [null, null, null]);
  assert.throws(() => registerRowKind(events, FACT_ID, resolver), TypeError, "after the record serves");
});

// canon:pksm4g — Anything that gathers across scopes is a read model fed by the change feed, never a join
test("each consumer named has one projector, opened at startup on scopes of its own", () => {
  const { record } = started();
  const find = pkg("slice-find");
  refusedWith(openProjector(record, find, []), "scopes_empty");
  const projector = value(openProjector(record, find, ["corpus", "meaning"]));
  refusedWith(openProjector(record, find, ["corpus"]), "projector_taken");
  assert.deepEqual(projectorScopes(projector), ["corpus", "meaning"]);
  assert.deepEqual(projectorScopes(value(openProjector(record, pkg("slice-network"), ["project"]))), ["project"]);
  declaredIn(record);
  assert.throws(() => openProjector(record, pkg("slice-looks"), ["corpus"]), TypeError, "after the record serves");
});

// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
test("a hold tells its package, its scope and the project it was opened on, which a team-wide one never is", () => {
  const { notes, cases } = started();
  assert.deepEqual(holdDeclared(cases), { owner: CASES.name, scope: "project", project: null });
  assert.deepEqual(holdDeclared(onProject(cases, PROJECT)), { owner: CASES.name, scope: "project", project: PROJECT });
  assert.equal(onProject(notes, PROJECT), notes);
  assert.throws(() => onProject(cases, "" as Id<string>), TypeError);
});

// The class of each once had a static that answered the kernel to whoever had the hold or the projector.
test("neither a hold nor a projector shows its holder the record kernel, by itself or by its class", () => {
  const { record, notes } = started();
  for (const handle of [notes, value(openProjector(record, pkg("slice-find"), ["corpus"]))]) {
    assert.deepEqual(Reflect.ownKeys(handle), []);
    assert.deepEqual(Reflect.ownKeys(Object.getPrototypeOf(handle)), ["constructor"]);
    assert.deepEqual(Reflect.ownKeys(handle.constructor).sort(), ["length", "name", "prototype"]);
  }
});

// canon:w090xd — The catalog is added to, never changed in place
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("what is kept at a place is kept once, in one record, at startup, and found by any handle on that record", () => {
  const { record, cases } = started();
  const projector = value(openProjector(record, pkg("slice-find"), ["corpus"]));
  const place = recordPlace<{ readonly kept: string }>();
  const other = recordPlace<{ readonly kept: string }>();
  const kept = { kept: "here" };
  assert.equal(startingAt(record, place), null);
  keepAt(record, place, kept);
  assert.equal(startingAt(record, place), kept);
  assert.throws(() => keepAt(record, place, { kept: "again" }), TypeError);
  assert.equal(startingAt(record, other), null, "another place");
  assert.equal(startingAt(started().record, place), null, "another record");
  for (const handle of [record, cases, onProject(cases, PROJECT), projector]) assert.equal(keptAt(handle, place), kept);
});

// canon:w090xd — The catalog is added to, never changed in place
test("a call that finds nothing at its place ends the startup all the same", () => {
  const { record, notes } = started();
  const place = recordPlace<object>();
  assert.equal(keptAt(notes, place), null);
  assert.throws(() => startingAt(record, place), TypeError);
  assert.throws(() => keepAt(record, place, {}), TypeError);
  assert.throws(() => registerTeamReader(record, () => null), TypeError);
});

test("a kernel, a hold, a projector or a place that was not made here is a defect and throws", () => {
  const { record } = started();
  const place = recordPlace<object>();
  assert.throws(() => declaredIn({} as RecordKernel), TypeError);
  assert.throws(() => holdDeclared({} as RecordHold), TypeError);
  assert.throws(() => projectorScopes({} as Projector), TypeError);
  assert.throws(() => keptAt({} as RecordHold, place), TypeError);
  assert.throws(() => keepAt(record, {} as RecordPlace<object>, {}), TypeError);
});
