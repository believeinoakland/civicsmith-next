// In the place of `slice/case-preparation`: prepared cases as its contract states them, each sound by itself, over the
// real drafts and the real published record. What a test would bring about by an act of a member, or by something beneath
// that moved, it says here of the case, and each item answers by it as its contract has it. It is replaced by the real
// package when that has its code.

import type { PositionReader } from "@civicsmith/kernel-authority";
import { type Id, instantAt, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, declareOp, type PackageOps, provideOp } from "@civicsmith/kernel-ops";
import {
  type Clock,
  declareTable,
  type PackageDeclaration,
  type ProjectScope,
  type ProjectScopes,
  parsePackageName,
  projectStore,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { type CaseDocument, writeCaseDocument } from "@civicsmith/slice-case-document";
import { type CaseDrafts, draftReached, nameDraft } from "@civicsmith/slice-case-drafts";
import type * as P from "@civicsmith/slice-case-preparation";
import { editionsOf, type Publication } from "@civicsmith/slice-publication";
import { value } from "@civicsmith/world";
import { bytesOf } from "@civicsmith/world-published/publishers";

const name = value(parsePackageName("@civicsmith/slice-case-preparation"));
export const STAND_IN: PackageDeclaration<ProjectScope> = {
  name,
  scope: "project",
  tables: [
    value(
      declareTable({
        name: "stand_in",
        mode: "mutable",
        key: ["n"],
        purge: "clear",
        exportClass: "never",
        bundleColumn: null,
        migrations: [{ step: 1, statements: (t) => [sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY)`] }],
      }),
    ),
  ],
  idKinds: [],
  dependsOn: ["slice-case-drafts", "slice-publication", "kernel-ops", "kernel-store"].map((one) =>
    value(parsePackageName(`@civicsmith/${one}`)),
  ),
};

/** A prepared case, with what a test says of it. */
export type Case = P.PreparedCase & {
  /** `undetermined` or `void`, once a test says so. */
  state: P.HeldState;
  /** What fails or is wanted when the checks are run again, and when it is looked at last. */
  fails: P.RecheckDetail | null;
  failsLast: P.RecheckDetail | null;
  /** Whether settling it works it out. */
  settles: boolean;
  unseen: boolean;
  withheld: P.PreparedWithheld["withheld"];
  /** The files that the team's store doesn't give, and as what. */
  readonly files: Map<string, "file_absent" | "files_unavailable">;
  closed: boolean;
};
export type Given = {
  readonly store: ProjectScopes;
  readonly ops: PackageOps;
  readonly drafts: CaseDrafts;
  readonly publication: Publication;
  readonly position: PositionReader;
  readonly clock: Clock;
};
export class Preparations {
  readonly cases = new Map<string, Case>();
  /** What happens inside a wait of the checks, or of a read of a file, once; and as a published case is closed. */
  during: { recheck?: () => Promise<void>; file?: (reads: number) => Promise<void>; closing?: () => void } = {};
  reads = 0;
  readonly given: Given;
  constructor(given: Given) {
    this.given = given;
    value(
      provideOp(
        given.ops,
        settlePrepared,
        async (ctx, { project, preparation }) => {
          const its = this.reached(ctx, project, preparation);
          if (its.ok && its.value.settles) its.value.state = { is: "held" };
          return its.ok ? { ok: true, value: {} as never } : its;
        },
        null,
        null,
      ),
    );
  }
  /** Prepares a case from a draft, naming the draft for it, and answers it. */
  prepare(ctx: CallContext, draft: string, document: CaseDocument, over: Partial<Case> = {}): Case {
    const { drafts, store, clock } = this.given;
    const text = writeCaseDocument(document);
    const as = { case: document.case, edition: document.edition };
    const { seen, draft: id } = value(draftReached(drafts, ctx, document.project, draft));
    const attribution = { producedBy: { component: name, version: "0" }, actor: ctx.caller };
    value(
      transact(projectStore(store, document.project), attribution, (tx) =>
        nameDraft(drafts, tx, ctx, document.project, id, seen, as),
      ),
    );
    for (const one of this.cases.values())
      if (one.as.case === as.case && one.as.edition === as.edition && one.state.is === "held")
        one.state = { is: "void", why: ["replaced"], findings: [] };
    const made: Case = {
      preparation: `PREP-2026-${sha256(`${this.cases.size}`).slice(0, 16)}` as P.PreparationId,
      draft: id,
      as,
      by: ctx.caller,
      at: instantAt(clock.now(), "millisecond"),
      sha256: sha256(text),
      findings: document.chain.map((one) => ({ finding: one.inquiry, version: one.version, role: "relied_on" })),
      opens: "closed",
      draftMoved: false,
      project: document.project,
      text,
      document,
      state: { is: "held" },
      fails: null,
      failsLast: null,
      settles: false,
      unseen: false,
      withheld: [],
      files: new Map(),
      closed: false,
      ...over,
    };
    this.cases.set(made.preparation, made);
    return made;
  }
  stands(one: Case): P.HeldState {
    const out = editionsOf(this.given.publication, one.as.case).some((edition) => edition.sha256 === one.sha256);
    return out ? { is: "published", as: one.as } : one.state;
  }
  reached(ctx: CallContext, project: string, preparation: unknown) {
    const its = this.cases.get(String(preparation));
    const position = this.given.position(ctx, project as Id<string>);
    if (its === undefined || its.project !== project || (position !== "owner" && position !== "joined"))
      return { ok: false, code: "preparation_unknown" } as const;
    if (position !== "owner") return { ok: false, code: "not_an_owner" } as const;
    if (its.by !== ctx.caller) return { ok: false, code: "prepared_by_another" } as const;
    return { ok: true, value: its } as const;
  }
  held(ctx: CallContext, project: string, preparation: unknown) {
    const its = this.reached(ctx, project, preparation);
    if (!its.ok) return its;
    const state = this.stands(its.value);
    return state.is === "held" ? its : ({ ok: false, code: "not_held", state } as const);
  }
}
const of = (handle: P.Preparing): Preparations => handle as unknown as Preparations;

export const settlePrepared: typeof P.settlePrepared = value(
  declareOp({
    owner: name,
    name: "settle_prepared",
    classes: ["interface"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "authored",
    weight: { rung: "reversible", neverUndone: false, effectOutside: false },
    parse: (input) => ({ ok: true, value: input as never }),
  }),
) as never;

/** What an item offers. Nothing calls it here: a test prepares a case by `prepare`. */
export const prepareCase: typeof P.prepareCase = value(
  declareOp({
    owner: name,
    name: "prepare_case",
    classes: ["interface"],
    applies: "one",
    target: null,
    dryRun: false,
    nature: "authored",
    weight: { rung: "reversible", neverUndone: false, effectOutside: false },
    parse: (input) => ({ ok: true, value: input as never }),
  }),
) as never;

export const heldStateOf: typeof P.heldStateOf = (handle, project, preparation) => {
  const its = of(handle).cases.get(preparation);
  return its === undefined || its.project !== project ? null : of(handle).stands(its);
};
export const preparedFor: typeof P.preparedFor = (handle, ctx, project, preparation) =>
  of(handle).held(ctx, project, preparation);
export const preparedWithheld: typeof P.preparedWithheld = (handle, ctx, project, preparation) => {
  const its = of(handle).reached(ctx, String(project), preparation);
  if (!its.ok && its.code !== "prepared_by_another") return { ok: false, code: its.code };
  const one = of(handle).cases.get(String(preparation));
  if (one === undefined) return { ok: false, code: "preparation_unknown" };
  return { ok: true, value: { stands: of(handle).stands(one), unseen: one.unseen, withheld: one.withheld } };
};
export const recheck: typeof P.recheck = async (handle, ctx, { project, preparation }) => {
  const { during } = of(handle);
  const { recheck: meanwhile } = during;
  delete during.recheck;
  await meanwhile?.();
  const its = of(handle).held(ctx, project, preparation);
  if (!its.ok) return its;
  if (its.value.fails !== null) return { ok: false, code: "case_not_ready", ...its.value.fails };
  return { ok: true, value: { at: its.value.at } };
};
export const lastLook: typeof P.lastLook = (handle, ctx, { project, preparation }) => {
  const its = of(handle).held(ctx, project, preparation);
  if (!its.ok) return its;
  if (its.value.failsLast !== null) return { ok: false, code: "case_not_ready", ...its.value.failsLast };
  return { ok: true, value: true };
};
export const readOwedFile: typeof P.readOwedFile = async (handle, ctx, { project, preparation }, file, range) => {
  of(handle).reads += 1;
  await of(handle).during.file?.(of(handle).reads);
  const its = of(handle).held(ctx, project, preparation);
  if (!its.ok) return its;
  const missing = its.value.files.get(file.sha256);
  if (missing !== undefined) return { ok: false, code: missing };
  const whole = bytesOf(file.sha256);
  if (range.offset >= whole.length) return { ok: false, code: "range_malformed" };
  return {
    ok: true,
    value: { bytes: whole.slice(range.offset, range.offset + range.length), size: whole.length },
  };
};
export const preparedWasPublished: typeof P.preparedWasPublished = (handle, project, preparation) => {
  of(handle).during.closing?.();
  const its = of(handle).cases.get(preparation);
  if (its === undefined || its.project !== project) return { ok: false, code: "preparation_unknown" };
  its.closed = true;
  return { ok: true, value: true };
};
