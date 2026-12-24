// What members are told: that an owner asks how they would be named, that a check came to be void, and that a method note
// of theirs is about to be published word for word.
import type { Instant } from "@civicsmith/kernel-grammar";
import {
  type Addressee,
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemProducerSpec,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { recordMethodNote } from "@civicsmith/substrate-analysis";
import type * as C from "../contract.ts";
import { ASK_TARGET, chooseCredit, DRAFT_TARGET, PREPARATION_TARGET, prepareCase } from "./declare.ts";
import { isOut } from "./editions.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { entered, isSession } from "./sight.ts";
import { type Prepared, preparedOf, standsNow } from "./standing.ts";
import type { PreparingState, Shelf } from "./state.ts";
import { ASK, CREDIT, MOVED, PREPARATION } from "./tables.ts";
import { textOrNull } from "./values.ts";

// canon:9xr2xx — Choose how I am named for my observation in a case
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
export const ASKED_ITEM: ItemKind<C.CreditAskedCode> = must(
  declareItemKind<C.CreditAskedCode>({
    owner: PACKAGE_NAME,
    name: "case_credit_asked",
    id: "case-preparation-1",
    aboutBody: false,
    machineWork: false,
    says: ["observation_in_a_case", "word_for_a_document_in_a_case"],
    class: "to_do",
    resolves: [chooseCredit],
  }),
  "the kind of item for a credit asked",
);
const VOIDS = [
  "preparer_changed",
  "counsel_matter",
  "finding_moved",
  "source_lapsed",
  "acceptance_lapsed",
  "copy_lapsed",
  "material_removed",
  "credit_changed",
  "bar_changed",
  "lens_changed",
  "stake_changed",
  "conflict_moved",
  "calculation_changed",
  "standard_changed",
  "register_changed",
  "actions_changed",
  "determination_changed",
  "edition_overtaken",
  "order_moved",
  "check_fails",
] as const satisfies readonly C.CheckVoidCode[];
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const VOID_ITEM: ItemKind<C.CheckVoidCode> = must(
  declareItemKind<C.CheckVoidCode>({
    owner: PACKAGE_NAME,
    name: "case_check_void",
    id: "case-preparation-2",
    aboutBody: false,
    machineWork: false,
    says: VOIDS,
    class: "status",
  }),
  "the kind of item for a check that is void",
);
// canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
export const NOTE_ITEM: ItemKind<C.NoteTravelsCode> = must(
  declareItemKind<C.NoteTravelsCode>({
    owner: PACKAGE_NAME,
    name: "method_note_travels",
    id: "case-preparation-3",
    aboutBody: false,
    machineWork: false,
    says: ["method_note_in_a_case"],
    class: "status",
  }),
  "the kind of item for a method note that travels",
);
export const CASE_PREPARATION_ITEMS: typeof C.CASE_PREPARATION_ITEMS = Object.freeze([
  ASKED_ITEM,
  VOID_ITEM,
  NOTE_ITEM,
] as const);

/** A request still to be answered: its member chose nothing for the edition since they were asked, and it isn't out.
 *  It names no project, whoever is asked. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
function askedItem(ctx: CallContext, shelf: Shelf, row: Row): Item<C.CreditAskedCode> | null {
  const key = String(row.edition);
  if (isOut(shelf, key)) return null;
  const chosen = shelf.row(
    sql`SELECT credit FROM ${CREDIT} WHERE project = ${shelf.project} AND edition = ${key} AND contribution = ${row.contribution ?? null} AND member = ${ctx.caller} AND level IS NOT NULL LIMIT 1`,
  );
  if (chosen !== null) return null;
  const ask = String(row.ask);
  const [kind = "", of = ""] = String(row.contribution).split(" ");
  const code: C.CreditAskedCode = kind === "observation" ? "observation_in_a_case" : "word_for_a_document_in_a_case";
  return {
    kind: ASKED_ITEM,
    key: `asked:${ask}`,
    subject: { kind: ASK_TARGET, id: ask, title: null },
    instances: [],
    case: null,
    summary: { code, values: {} },
    detail: { code, values: { of } },
    basis: { rests: [{ kind: ASK_TARGET, id: ask }], derivation: null },
    door: [{ op: chooseCredit, on: { kind: ASK_TARGET, id: ask } }],
    options: [],
    raised: { at: String(row.at) as Instant },
    deadline: null,
    addressed: [{ to: "member", member: ctx.caller }],
  };
}

/** A check that came to be void by no owner's act, until its edition is prepared again or published. */
function voidItem(shelf: Shelf, one: Prepared): Item<C.CheckVoidCode> | null {
  const state = standsNow(shelf, one);
  if (state.is !== "void") return null;
  const code = VOIDS.find((cause) => state.why.includes(cause));
  // One an owner ended or replaced is told by nobody.
  if (code === undefined || state.why.includes("replaced") || state.why.includes("ended")) return null;
  if (isOut(shelf, `${one.at.case} ${one.at.edition}`)) return null;
  const moved = shelf.row(
    sql`SELECT at FROM ${MOVED} WHERE project = ${shelf.project} AND preparation = ${one.id} ORDER BY position LIMIT 1`,
  );
  const at = textOrNull<Instant>(moved?.at);
  const owners: Addressee = { to: "owners", project: shelf.project };
  return {
    kind: VOID_ITEM,
    key: `void:${one.id}`,
    subject: { kind: PREPARATION_TARGET, id: one.id, title: null },
    instances: [],
    case: { kind: "project", id: shelf.project },
    summary: { code, values: {} },
    detail: { code, values: { causes: state.why.length } },
    basis: { rests: [{ kind: PREPARATION_TARGET, id: one.id }], derivation: null },
    door: [{ op: prepareCase, on: { kind: DRAFT_TARGET, id: one.draft } }],
    options: [],
    raised: at === null ? { at: null, why: code } : { at },
    deadline: null,
    addressed: [owners],
  };
}

/** A method note of the caller's that a held case would publish. */
function noteItems(
  ctx: CallContext,
  shelf: Shelf,
  one: Prepared,
  hasJoined: boolean,
): readonly Item<C.NoteTravelsCode>[] {
  const mine = one.pins.calculations.filter(({ noteBy }) => noteBy === ctx.caller);
  if (mine.length === 0) return [];
  const { is } = standsNow(shelf, one);
  // Somebody from outside the project is told of nothing after the note, but that the case is out.
  if (is === "published" || (hasJoined && is === "void")) return [];
  const code: C.NoteTravelsCode = "method_note_in_a_case";
  return mine.map(({ calculation }) => ({
    kind: NOTE_ITEM,
    key: `note:${calculation}`,
    subject: { kind: "calculation", id: calculation, title: null },
    instances: [],
    case: null,
    summary: { code, values: {} },
    detail: { code, values: {} },
    basis: { rests: [{ kind: "calculation", id: calculation }], derivation: null },
    door: [{ op: recordMethodNote, on: { kind: "calculation", id: calculation } }],
    options: [],
    raised: { at: one.when },
    deadline: null,
    addressed: [{ to: "member", member: ctx.caller }],
  }));
}

/** Everything of one project the caller is told. */
function itemsOf(state: PreparingState, ctx: CallContext, shelf: Shelf): readonly Item[] {
  const place = entered(state, ctx, shelf.project);
  const asks = shelf.rows(
    sql`SELECT * FROM ${ASK} WHERE project = ${shelf.project} AND member = ${ctx.caller} ORDER BY ask`,
  );
  const prepared = shelf
    .rows(sql`SELECT * FROM ${PREPARATION} WHERE project = ${shelf.project} ORDER BY n DESC`)
    .map(preparedOf);
  const newest = new Map<string, Prepared>();
  for (const one of prepared)
    if (!newest.has(`${one.at.case} ${one.at.edition}`)) newest.set(`${one.at.case} ${one.at.edition}`, one);
  const items: Item[] = [];
  for (const row of asks) {
    const made = askedItem(ctx, shelf, row);
    if (made !== null) items.push(made as Item);
  }
  for (const one of newest.values()) {
    const made = place === null ? null : voidItem(shelf, one);
    if (made !== null) items.push(made as Item);
    items.push(...(noteItems(ctx, shelf, one, place !== null) as readonly Item[]));
  }
  return items;
}

/** The items by project, each project's under positions of its own. */
export const producer = (state: PreparingState): ItemProducerSpec => ({
  name: "case_preparation",
  raises: CASE_PREPARATION_ITEMS as unknown as ItemProducerSpec["raises"],
  read: async (ctx, after, limit) => {
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const from = after === null ? 0 : Number(after);
    if (!Number.isSafeInteger(from) || from < 0) return refuse("position_malformed" as ForeignCode);
    const all = [...state.given.everyProject()].sort().flatMap((project) => itemsOf(state, ctx, state.shelf(project)));
    const unique = [...new Map(all.map((one) => [one.key, one])).values()];
    const page = unique.slice(from, from + limit);
    return accept({ items: page, next: from + limit < unique.length ? String(from + limit) : null });
  },
});
