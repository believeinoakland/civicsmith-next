// The acts on obligations: a member declares one, adopting it in the same act naming the clause; revises it as its next
// version; withdraws it; and reads the generic obligation a profile's deadline gives, which writes nothing. Every write
// is held at one site, in obligations' own transaction, and marks the transitions' consumer due.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { allocateId, append, sql, type Transaction } from "@civicsmith/kernel-store";
import { entityOf } from "@civicsmith/substrate-entities";
import { normOf } from "@civicsmith/substrate-norms";
import { type DueInText, namedIn } from "@civicsmith/substrate-obligation-forms";
import type {
  ObligationFields,
  ObligationId,
  ObligationVersion,
  PassageUndetermined,
  RuleProposal,
  Withdrawal,
} from "../contract.ts";
import { askDueInText, type Behind, behindOf, clauseInText, contractTexts } from "./behind.ts";
import { type CitationCode, judgeCitations, passageKey } from "./citations.ts";
import { OBLIGATION_ID, parseDeclare, parseFromRule, parseRevise, parseWithdraw } from "./declare.ts";
import { tell } from "./feed.ts";
import {
  addressGiven,
  type FieldCode,
  type FieldsJudged,
  hypothesisFence,
  judgeFields,
  judgeStanding,
  type Reasoned,
  ruleHeld,
} from "./fields.ts";
import { fieldsOf, matterKey, obligationRow, seenHeld, withdrawalOf } from "./held.ts";
import { accept, must, refuse } from "./outcome.ts";
import { canonical, idText, isObject, isWords, json, memberReason, memberText, text } from "./shapes.ts";
import { inTransaction, isMember, type ObligationsState, runIn, seesProject } from "./state.ts";
import { OBLIGATION, RUN, VERSION } from "./tables.ts";
import { textTold } from "./told.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The keys of an obligation's fields, which a revision's changes may name; held to them by the compiler. */
const FIELD_KEYS: Readonly<Record<keyof ObligationFields, true>> = {
  modality: true,
  obligor: true,
  obligee: true,
  actingFor: true,
  performance: true,
  source: true,
  commitsTo: true,
  trigger: true,
  due: true,
  exceptions: true,
  enforcer: true,
  observers: true,
  matter: true,
  reported: true,
  delegation: true,
  reviews: true,
  focus: true,
};

/** The proposal an adoption was taken up from: its id, who proposed it, whether the machine did, and why. */
export type FromProposal = {
  readonly id: string;
  readonly by: string;
  readonly machine: boolean;
  readonly why: string | null;
};

/** Marks the transitions' consumer due, so the next firing derives again what an act changed. */
export function markDue(tx: Transaction): void {
  runIn(
    tx,
    sql`INSERT INTO ${RUN} (one, cursor, due, last_ms) VALUES (1, NULL, 1, 0) ON CONFLICT (one) DO UPDATE SET due = 1`,
  );
}

/** An obligation's fields judged for a write, with the passages newly or still cited that the record could not place, and
 *  the documents of the text of the contract whose clause it is adopted from; and whether the passage of its stated day
 *  gives it. The act that judged them begins again where `gaveWay` says so as it writes. */
export type Judged = FieldsJudged & {
  readonly texts: readonly string[];
  readonly passagesUndetermined: readonly PassageUndetermined[];
  readonly dueInText: DueInText;
};

/** The document the fields name as their matter, or `null`. */
export const matterDocument = (fields: ObligationFields): string | null =>
  fields.matter !== null && "document" in fields.matter ? fields.matter.document : null;

/** Judges the fields as a declaration holds them, the member's words beside them (a clause, a reason) naming no
 *  hypothesis; no reason of the member's within them that begins with a web address, but what stands in what they were
 *  made `from`, the version before where nothing else is given; the focus: a project the member has joined, or the one that
 *  stands; and each citation, answer quoted and due date's rule that the version before does not hold already, asked of the
 *  record and of the profiles. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export async function judgeForWrite(
  state: ObligationsState,
  ctx: CallContext,
  value: unknown,
  words: readonly string[],
  before: ObligationVersion | null = null,
  from: Reasoned | null = before?.fields ?? null,
): Promise<Outcome<Judged, FieldCode | CitationCode, OffendingItems>> {
  const fence = hypothesisFence(state, words);
  if (fence !== null) return fence;
  const judged = await judgeFields(state, ctx, value, before?.fields ?? null);
  if (!judged.ok) return judged;
  const address = addressGiven(judged.value.fields, from);
  if (address !== null) return address;
  const { fields, gaveWay, removed } = judged.value;
  const { focus } = fields;
  // Naming a project is an act on it, which custody's sight of it does not give; a focus that stands is not named anew.
  if (focus !== null && focus !== (before?.fields.focus ?? null) && !state.joined(ctx, focus))
    return refuse("focus_refused");
  const cited = namedIn(fields).passages;
  const already = new Set(before === null ? [] : namedIn(before.fields).passages.map(passageKey));
  const matter = matterDocument(fields);
  const asked = await judgeCitations(
    state,
    ctx,
    cited.filter((one) => !already.has(passageKey(one))),
    before !== null && matterDocument(before.fields) === matter ? null : matter,
  );
  if (!asked.ok) return asked;
  const standing = new Set(cited.map(passageKey));
  const kept = (before?.passagesUndetermined ?? []).filter((one) => standing.has(passageKey(one.passage)));
  const texts = await contractTexts(state, ctx, fields);
  const dueInText = await askDueInText(state, ctx, fields, before);
  return accept({ fields, gaveWay, removed, texts, passagesUndetermined: [...kept, ...asked.value], dueInText });
}

/** The documents of the passages that a version cites, or that were cited with it, and those behind it. */
const readFor = (
  { fields, passagesUndetermined }: Pick<Judged, "fields" | "passagesUndetermined">,
  behind: readonly Behind[],
): readonly string[] =>
  [...namedIn(fields).passages, ...passagesUndetermined.map(({ passage }) => passage), ...behind].map(
    ({ document }) => document,
  );

/** The clause a member names as they adopt, and whether the source's text holds it (`clauseInText`). */
export type ClauseNamed = { readonly clause: string; readonly inText: boolean | null };

/** Holds an obligation, adopted by the caller with the clause named, as version 1, in the transaction given; or refuses,
 *  where something it rests on went since it was judged. */
export function holdObligation(
  state: ObligationsState,
  tx: Transaction,
  ctx: CallContext,
  { fields, texts, passagesUndetermined, dueInText }: Judged,
  { clause, inText }: ClauseNamed,
  from: FromProposal | null,
): Outcome<ObligationId, FieldCode> {
  const gone = judgeStanding(state, ctx, fields);
  if (gone !== null) return refuse(gone);
  const id = must(allocateId(tx, OBLIGATION_ID, state.year(), null), "an obligation's id") as ObligationId;
  const behind = behindOf(state, ctx, { fields, texts }, 1);
  const at = state.nowOf(readFor({ fields, passagesUndetermined }, behind));
  runIn(
    tx,
    sql`INSERT INTO ${OBLIGATION} (id, version, modality, obligor, obligee, enforcer, matter, commits_to, adopted_by, adopted_at, clause, in_text, proposal, proposed_by, proposed_machine, proposed_why, behind) VALUES (${id}, 1, ${fields.modality}, ${fields.obligor}, ${fields.obligee}, ${fields.enforcer}, ${matterKey(fields.matter)}, ${fields.commitsTo}, ${ctx.caller}, ${at}, ${clause}, ${inText === null ? null : Number(inText)}, ${from?.id ?? null}, ${from?.by ?? null}, ${from === null ? null : from.machine ? 1 : 0}, ${from?.why ?? null}, ${canonical(behind)})`,
  );
  must(
    append(tx, VERSION, {
      obligation: id,
      version: 1,
      fields: canonical(fields),
      undetermined: canonical(passagesUndetermined),
      reason: null,
      author: ctx.caller,
      made_at: at,
      due_in_text: dueInText === null ? null : Number(dueInText),
    }),
    "an obligation's first version",
  );
  markDue(tx);
  return accept(id);
}

/** Takes an obligation's fields and the clause the member names, and holds it as the member's declaration and adoption
 *  in one act. */
// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
// canon:bkq93g — There is one obligation object, and no second home for the same idea exists anywhere
// canon:am0kr5 — A contractor's breach is routed to the office that enforces the contract
export async function declareRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly obligation: ObligationId; readonly version: 1; readonly removed: readonly RemovedNote[] },
  FieldCode | CitationCode | "not_a_member"
> {
  const args = parseDeclare(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const clause = memberText(args.value.clause);
  if (clause === null) return refuse("text_malformed", textTold("clause_named", args.value.clause));
  const judged = await judgeForWrite(state, ctx, args.value.fields, [clause]);
  if (!judged.ok) return judged;
  const named = { clause, inText: await clauseInText(state, ctx, judged.value.fields, clause) };
  if (judged.value.gaveWay()) return declareRun(state, ctx, given);
  const held = inTransaction(state, ctx, (tx) => holdObligation(state, tx, ctx, judged.value, named, null));
  if (!held.ok) return held;
  return accept({ obligation: held.value, version: 1 as const, removed: judged.value.removed });
}

/** Takes an obligation, the fields that change and a reason, and holds its next version, every earlier kept. A focus
 *  the reviser may not see was withheld from them, so what they send is judged as over an obligation with none, and
 *  answered alike; the focus withheld is then kept as it is. */
// canon:m3nb22 — A count is a disclosure
// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
export async function reviseRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly obligation: ObligationId; readonly version: number; readonly removed: readonly RemovedNote[] },
  FieldCode | CitationCode | "not_a_member" | "obligation_unknown" | "obligation_withdrawn"
> {
  const args = parseRevise(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed", textTold("reason", args.value.reason));
  const changes = args.value.changes;
  if (!isObject(changes) || Object.keys(changes).some((key) => !Object.hasOwn(FIELD_KEYS, key)))
    return refuse("arguments_malformed");
  const held = seenHeld(state, ctx, args.value.obligation);
  if (held === null) return refuse("obligation_unknown");
  if (withdrawalOf(held.row) !== null) return refuse("obligation_withdrawn");
  const stored = fieldsOf(held);
  const unseen = stored.focus !== null && !seesProject(ctx, stored.focus) ? stored.focus : null;
  const read = unseen === null ? stored : { ...stored, focus: null };
  const version = held.versions.at(-1) as ObligationVersion;
  const judged = await judgeForWrite(state, ctx, { ...read, ...changes }, [reason], { ...version, fields: read });
  if (!judged.ok) return judged;
  // Another act may have changed the obligation while the passages were asked for, or a file they were judged in given
  // way: it is then judged as it stands now.
  const now = obligationRow(state, held.row.id);
  const isAsJudged = now?.version === held.row.version && now?.withdrawn_at === null && !judged.value.gaveWay();
  if (!isAsJudged) return reviseRun(state, ctx, given);
  const gone = judgeStanding(state, ctx, judged.value.fields);
  if (gone !== null) return refuse(gone);
  const { passagesUndetermined, dueInText } = judged.value;
  const fields = unseen === null ? judged.value.fields : { ...judged.value.fields, focus: unseen };
  const id = text(held.row.id) as ObligationId;
  const next = Number(held.row.version) + 1;
  const behind = behindOf(state, ctx, { fields, texts: judged.value.texts }, next);
  const at = state.nowOf(readFor({ fields, passagesUndetermined }, behind));
  const written = inTransaction(state, ctx, (tx) => {
    tell(state, tx, { obligation: id, occurrence: null, did: "revised", at });
    must(
      append(tx, VERSION, {
        obligation: id,
        version: next,
        fields: canonical(fields),
        undetermined: canonical(passagesUndetermined),
        reason,
        author: ctx.caller,
        made_at: at,
        due_in_text: dueInText === null ? null : Number(dueInText),
      }),
      "an obligation's version",
    );
    runIn(
      tx,
      sql`UPDATE ${OBLIGATION} SET version = ${next}, modality = ${fields.modality}, obligor = ${fields.obligor}, obligee = ${fields.obligee}, enforcer = ${fields.enforcer}, matter = ${matterKey(fields.matter)}, commits_to = ${fields.commitsTo}, behind = ${canonical([...json<readonly Behind[]>(now.behind ?? "[]"), ...behind])} WHERE id = ${id}`,
    );
    markDue(tx);
    return accept(true);
  });
  return written.ok ? accept({ obligation: id, version: next, removed: judged.value.removed }) : written;
}

/** Takes an obligation and a reason, and withdraws it: it stays, shown withdrawn with who, when and why. */
export async function withdrawRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly obligation: ObligationId; readonly withdrawn: Withdrawal },
  "arguments_malformed" | "text_malformed" | "not_a_member" | "obligation_unknown" | "obligation_withdrawn"
> {
  const args = parseWithdraw(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed", textTold("reason", args.value.reason));
  const held = seenHeld(state, ctx, args.value.obligation);
  if (held === null) return refuse("obligation_unknown");
  if (withdrawalOf(held.row) !== null) return refuse("obligation_withdrawn");
  const id = text(held.row.id) as ObligationId;
  const at: Instant = state.now();
  const written = inTransaction(state, ctx, (tx) => {
    tell(state, tx, { obligation: id, occurrence: null, did: "withdrawn", at });
    runIn(
      tx,
      sql`UPDATE ${OBLIGATION} SET withdrawn_by = ${ctx.caller}, withdrawn_at = ${at}, withdrawn_reason = ${reason} WHERE id = ${id} AND withdrawn_at IS NULL`,
    );
    markDue(tx);
    return accept(true);
  });
  if (!written.ok) return written;
  return accept({ obligation: id, withdrawn: { by: ctx.caller, at, reason } });
}

/** Takes an office, a rule's key in the jurisdiction's deadlines, the held norm it comes from and the trigger source
 *  that starts it, and answers the generic obligation the rule gives, for a member to adopt; it writes nothing. The act
 *  owed is the rule's own label in the profile, or its key where the profile gives none; nothing is invented. */
// canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
// canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
export async function fromRuleRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<RuleProposal, "arguments_malformed" | "entity_unknown" | "rule_unknown" | "norm_unknown"> {
  const args = parseFromRule(given);
  if (!args.ok) return args;
  const office = idText(args.value.office);
  const normId = idText(args.value.norm);
  if (office === null || normId === null || !isWords(args.value.source)) return refuse("arguments_malformed");
  if (!entityOf(state.entities, ctx, office).ok) return refuse("entity_unknown");
  if (!ruleHeld(state, args.value.rule)) return refuse("rule_unknown");
  const norm = normOf(state.norms, ctx, normId as never);
  if (!norm.ok) return refuse("norm_unknown");
  const deadlines = state.jurisdiction().view.deadlines;
  const rule = (Array.isArray(deadlines) ? deadlines : []).find((one) => isObject(one) && one.rule === args.value.rule);
  const label = isObject(rule) && typeof rule.label === "string" ? rule.label : args.value.rule;
  const court = norm.value.kind === "court" || norm.value.kind === "agency";
  const fields: ObligationFields = {
    modality: "duty",
    obligor: office as never,
    obligee: null,
    actingFor: null,
    performance: { act: label, moneyFacts: [], reaches: [] },
    source: { kind: court ? "court" : "norm", norm: norm.value.id, path: null },
    commitsTo: null,
    trigger: { kind: "source", source: args.value.source },
    due: { basis: "rule", rule: args.value.rule, office: office as never },
    exceptions: [],
    enforcer: null,
    observers: [],
    matter: null,
    reported: [],
    delegation: null,
    reviews: null,
    focus: null,
  };
  return accept({ fields, rule: args.value.rule });
}
