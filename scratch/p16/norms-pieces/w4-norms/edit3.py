exec(open('/tmp/claude-0/s/952222146101/scratchpad/norms-pieces/w4-norms/edit.py').read().split("ed('cited.ts'")[0])
import re
ed('reads.ts',[
('''// The kind-blind reads of norms: one norm with its portions, forces and whom it binds; a norm, a portion and a page of
// norms for the layers; a page of norms by filters, in force on a date where asked; and an instrument's versions. Each
// answers only the norms the call may see, and counts no other.
''','''// The kind-blind reads of norms: a norm, its portions, its provisions' forces and the days it was recorded as known in
// force, whether it is a measure, and a page of norms, for the layers and the packages above; a page of norms by
// filters, in force on a date where asked; an instrument's versions; and what a norm's short name is made of. Each
// answers only the norms the call may see, and counts no other.
'''),
('import { whomOf } from "./binding.ts";\n',''),
('import { parseNormArgs, parseNormsIn, parseVersionsOf } from "./declare.ts";','import { parseNamesOfNorms, parseNormsIn, parseVersionsOf } from "./declare.ts";'),
('''/** The norm's portions the call may see, by `portionSeen`. */
function portionsOf(state: NormsState, ctx: CallContext, norm: Row): C.HeldPortion[] {
  return state
    .rows(sql`SELECT * FROM ${PORTION} WHERE norm = ${text(norm.id)} ORDER BY write_order`)
    .filter((one) => portionSeen(state, ctx, norm, one))
    .map((one) => portionFrom(state, ctx, one));
}

/** The norm's provisions' forces the call may see, by `forceSeen`, withdrawn ones marked. */
const forcesFrom = (state: NormsState, ctx: CallContext, norm: Row): C.ProvisionForce[] =>
  state
    .rows(sql`SELECT * FROM ${FORCE} WHERE norm = ${text(norm.id)} ORDER BY write_order`)
    .filter((one) => forceSeen(state, ctx, norm, one))
    .map((one) => forceFrom(state, ctx, one));

/** The days through which the norm was recorded as known in force, the latest first, withdrawn ones marked. One whose
 *  source the call may not see is left out, as `inForceAt` rests on none of them; so is one whose source lies in the
 *  norm's own text, where that is kept from the caller. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
function knownOf(state: NormsState, ctx: CallContext, norm: Row): C.KnownThrough[] {
  const kept = textReadable(state, ctx, text(norm.kind), json(norm.detail)) ? null : heldText(norm);
  return state
    .rows(sql`SELECT * FROM ${KNOWN} WHERE norm = ${text(norm.id)} ORDER BY through DESC, write_order DESC`)
    .filter((one) => {
      const source = json<CitedPassage>(one.source);
      return state.sees(ctx, source.document) && (kept === null || !within(source, kept));
    })
    .map((one) => knownFrom(state, ctx, one));
}

''','''/** Answers from the norm's row where the call may see the norm, and refuses where it may not. */
function ofNorm<T>(
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
  answer: (state: NormsState, row: Row) => T,
): Outcome<T, C.NormUnknown> {
  const state = NormsState.of(norms).serve();
  const row = state.normRow(ctx, norm);
  return row === null ? refuse("norm_unknown") : accept(answer(state, row));
}

'''),
])
s=open('reads.ts').read()
i=s.index('export function normOf('); j=s.index('export function portionOf(')
s=s[:i]+'''export const normOf = (norms: C.Norms, ctx: CallContext, norm: C.NormId): Outcome<C.Norm, C.NormUnknown> =>
  ofNorm(norms, ctx, norm, (state, row) => normFrom(state, ctx, row));

// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export async function withNewerCaptures(
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
): Promise<Outcome<C.Norm, C.NormUnknown>> {
  const held = ofNorm(norms, ctx, norm, (state, row) => withNewer(state, ctx, row, normFrom(state, ctx, row)));
  return held.ok ? accept(await held.value) : held;
}

/** The norm's portions the call may see, by `portionSeen`. */
export const portionsOf = (
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
): Outcome<readonly C.HeldPortion[], C.NormUnknown> =>
  ofNorm(norms, ctx, norm, (state, held) =>
    state
      .rows(sql`SELECT * FROM ${PORTION} WHERE norm = ${norm} ORDER BY write_order`)
      .filter((one) => portionSeen(state, ctx, held, one))
      .map((one) => portionFrom(state, ctx, one)),
  );

/** The norm's provisions' forces the call may see, by `forceSeen`, withdrawn ones marked. */
export const forcesOf = (
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
): Outcome<readonly C.ProvisionForce[], C.NormUnknown> =>
  ofNorm(norms, ctx, norm, (state, held) =>
    state
      .rows(sql`SELECT * FROM ${FORCE} WHERE norm = ${norm} ORDER BY write_order`)
      .filter((one) => forceSeen(state, ctx, held, one))
      .map((one) => forceFrom(state, ctx, one)),
  );

/** The days through which the norm was recorded as known in force, the latest first, withdrawn ones marked. One whose
 *  source the call may not see is left out, as `inForceAt` rests on none of them; so is one whose source lies in the
 *  norm's own text, where that is kept from the caller. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:zpzwpr — A member may record that a held version is known to be in force through a date
export const knownThroughOf = (
  norms: C.Norms,
  ctx: CallContext,
  norm: C.NormId,
): Outcome<readonly C.KnownThrough[], C.NormUnknown> =>
  ofNorm(norms, ctx, norm, (state, held) => {
    const kept = textReadable(state, ctx, text(held.kind), json(held.detail)) ? null : heldText(held);
    return state
      .rows(sql`SELECT * FROM ${KNOWN} WHERE norm = ${norm} ORDER BY through DESC, write_order DESC`)
      .filter((one) => {
        const source = json<CitedPassage>(one.source);
        return state.sees(ctx, source.document) && (kept === null || !within(source, kept));
      })
      .map((one) => knownFrom(state, ctx, one));
  });

'''+s[j:]
i=s.index('/** Whether the norm is a measure for the caller')
s=s[:i]+'''/** What each id's short name is made of, or `null` where it names no norm the call may see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function namesOfNormsRun(
  state: NormsState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly { readonly id: string; readonly name: C.NormName | null }[], C.ArgumentsMalformed> {
  const args = parseNamesOfNorms(given);
  if (!args.ok) return args;
  if (args.value.ids.length > NAMES_MAX) return refuse("arguments_malformed");
  return accept(
    args.value.ids.map((id) => {
      const row = state.normRow(ctx, id);
      const superseded = successorOf(state, ctx, id) !== null;
      return { id, name: row === null ? null : { kind: kindOf(row), citation: text(row.citation), superseded } };
    }),
  );
}

/** Whether the norm is a measure for the caller: its text held, and every passage of it one the caller may read. */
// canon:3by4rc — Measure
// canon:rp75ea — A norm is a measure only when its text is held and the viewer may read it, and whatever judges an act asks that first
export const isMeasure = (norms: C.Norms, ctx: CallContext, norm: C.NormId): Outcome<C.Measure, C.NormUnknown> =>
  ofNorm(norms, ctx, norm, (state, row): C.Measure => {
    const held = heldText(row);
    if (held === null) return { measure: false, why: "text_not_held" };
    const readable =
      textReadable(state, ctx, text(row.kind), json(row.detail)) && held.every((one) => state.sees(ctx, one.document));
    return readable ? { measure: true } : { measure: false, why: "text_unread" };
  });
'''
s=s.replace('  heldText,\n  normFrom,','  heldText,\n  kindOf,\n  normFrom,').replace('  portionSeen,\n  textReadable,','  portionSeen,\n  successorOf,\n  textReadable,')
s=s.replace('import { forceSeen','import { forceSeen').replace('} from "./norms.ts";','} from "./norms.ts";',1)
s=s.replace('import { forceFrom, knownFrom } from "./facts.ts";\nimport { inForceOf, versionRows } from "./inforce.ts";\nimport {','import { NAMES_MAX, parseNamesOfNorms, parseNormsIn, parseVersionsOf } from "./declare.ts";\nimport { forceFrom, knownFrom } from "./facts.ts";\nimport { inForceOf, versionRows } from "./inforce.ts";\nimport {').replace('import { parseNamesOfNorms, parseNormsIn, parseVersionsOf } from "./declare.ts";\n','')
open('reads.ts','w').write(s)
ed('norms.ts',[('function successorOf(','export function successorOf(')])
ed('declare.ts',[
('// What the core declares: its package, its three id kinds, the norm bundle type, the relation roles, its kind of work,\n// and its ops','// What the core declares: its package, its two id kinds, the norm bundle type, the relation roles, and its ops'),
('  type Op,\n  type ProposeNature,\n','  type Op,\n'),
('''import {
  type Acceptance,
  declareWorkKind,
  type Proposed,
  parseProposed,
  parseSettingAside,
  parseAcceptance as parseWorkAcceptance,
  type WorkKind,
} from "@civicsmith/kernel-work";
''',''),
('    named("@civicsmith/kernel-work"),\n',''),
('type FieldType = "text" | "text?" | "whole" | "list" | "texts?" | "bool" | "any";','type FieldType = "text" | "text?" | "whole" | "list" | "texts" | "texts?" | "bool" | "any";'),
('text, text or `null`, a whole number, a list, a list of texts or `null`, a truth value,\n *  or anything','text, text or `null`, a whole number, a list, a list of texts, one or `null`, a truth\n *  value, or anything'),
('''    case "texts?":
      return value === null || (Array.isArray(value) && value.every((one) => typeof one === "string"));
''','''    case "texts?":
      if (value === null) return true;
    // falls through
    case "texts":
      return Array.isArray(value) && value.every((one) => typeof one === "string");
'''),
])
s=open('declare.ts').read().rstrip()+'''

/** The most ids `namesOfNorms` takes. */
export const NAMES_MAX = 500;

export const parseNamesOfNorms = parser<Args<typeof C.namesOfNorms>>({ ids: "texts" });
export const namesOfNorms: typeof C.namesOfNorms = lookOp("names_of_norms", parseNamesOfNorms);
'''
s=s.replace('const MODEL_USES = modelUses(FORCES);','const MODEL_USES = modelUses();')
open('declare.ts','w').write(s)
ed('model-uses.ts',[
('import { proposedShape } from "@civicsmith/kernel-work";\n',''),
('const { either, flag, json, list, orNull, record, text, whole, word } = shapes;','const { flag, list, orNull, record, text, whole, word } = shapes;'),
('''const passage = (description: string) =>
  record(description, {
    document: text("The document's id."),
    extent: json("Where in it, exactly as a read answered the extent."),
  });
''',''),
('const why = text("Why it is proposed.");\n',''),
('/** What each op tells a model, by the op\'s name, given the words a force may be.','/** What each op tells a model, by the op\'s name.'),
('export const modelUses = (forces: readonly string[]): Readonly<Record<string, ModelUse>> => ({','export const modelUses = (): Readonly<Record<string, ModelUse>> => ({'),
])
s=open('model-uses.ts').read()
open('../../norm-binding/src/model-uses.ts','w').write(__import__('subprocess').check_output(['git','show','HEAD:./model-uses.ts'],text=True))
i=s.index('  read_norm: {'); j=s.index('  norms_in: {'); s=s[:i]+s[j:]
i=s.index('  norm_binds_at: {'); j=s.index('  norm_relations_of: {'); s=s[:i]+s[j:]
i=s.index('  read_norm_proposal: {'); s=s[:i]+'''  names_of_norms: {
    purpose: "Name norms by their ids: each one's kind, its citation, and whether another norm supersedes it.",
    args: record("The norms.", { ids: list("Their ids, as reads answer them.", text("An id."), { most: 500 }) }),
  },
});
'''
open('model-uses.ts','w').write(s)
ed('start.ts',[
('''and its handle made, open for the layers' kinds; and the slot the composition root fills before the first call.''','''and its handle made, open for the layers' kinds.'''),
('import { bindsAtRun, whomItBindsRun } from "./binding.ts";\n',''),
('  declareBenchmarkRun,\n',''),('  recordAdoptionRun,\n',''),('  recordImpositionRun,\n',''),
('''import {
  acceptNormsProposalRun,
  proposalsRun,
  proposeToNormsRun,
  readProposalRun,
  setAsideNormsProposalRun,
} from "./proposals.ts";
''',''),
('import { normsInRun, readNormRun, versionsOfRun } from','import { namesOfNormsRun, normsInRun, versionsOfRun } from'),
]+[(f'    provide(D.{a}, {a}Run),\n','') for a in ['recordAdoption','recordImposition','declareBenchmark','bindsAt','whomItBinds','proposeToNorms','acceptNormsProposal','setAsideNormsProposal','readProposal','proposals','readNorm']]+[
('    provide(D.versionsOf, versionsOfRun),\n','    provide(D.versionsOf, versionsOfRun),\n    provide(D.namesOfNorms, namesOfNormsRun),\n'),
('N extends "look" | "authored" | "propose">','N extends "look" | "authored">'),
])
s=open('start.ts').read(); s=s[:s.index('/** Registers the commitments reader')].rstrip()+'\n'; open('start.ts','w').write(s)
