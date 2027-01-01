// The item that tells a member, and administrators, that a tie the member declared meets what a project concerns. It is
// derived at each reading from the matches held, by the judging of `tieMatches`.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import {
  declareItemKind,
  type Item,
  type ItemHold,
  type ItemKindRaised,
  type ItemKindUnbound,
  type ItemProducerMalformed,
  type ItemProducerName,
  type ItemProducerSpec,
  type ItemProducerTaken,
  type ItemRef,
  registerItemProducer,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { discloseTie, PACKAGE_NAME } from "./declare.ts";
import { entityAt } from "./lines.ts";
import { accept, must, refuse } from "./outcome.ts";
import { text } from "./shapes.ts";
import { OrgState } from "./state.ts";
import { TIE_DISCLOSURE, TIE_ITEM, TIE_NOTICED } from "./tables.ts";
import { comparedWith, matchesSeen, namedBy, noticedOf } from "./ties.ts";

const OWN_TIE = must(
  declareItemKind<C.OwnTieCode>({
    owner: PACKAGE_NAME,
    name: "own_tie_matched",
    // Never given to another kind: what members did with items is kept under it.
    id: "organisations-1",
    aboutBody: false,
    machineWork: true,
    says: [
      "own_tie_matched",
      "tie_told",
      "tie_untold",
      "ties_told",
      "ties_some_told",
      "ties_untold",
      "matched_subject",
      "matched_vendor",
    ],
    class: "noticed",
    setAside: false,
  }),
  "the kind of item for a tie that matched",
);
export const TIE_ITEMS: typeof C.TIE_ITEMS = Object.freeze([OWN_TIE] as const);

/** The most money facts one item names; those beyond are counted alone. */
const FACTS_NAMED = 100;

/** What is said of whether the project has been told of the ties: of one alone, or of several, none, some or all told.
 *  Their kinds are left to the ties it rests on, for a kind given as a value would reach the member as a code. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
function toldCode(ties: number, told: number): C.OwnTieCode {
  if (ties === 1) return told === 1 ? "tie_told" : "tie_untold";
  if (told === 0) return "ties_untold";
  return told === ties ? "ties_told" : "ties_some_told";
}

/** The item of the matches given, all of one member's ties to one entity in one project; `null` where the call may not
 *  read the entity. */
function itemOf(
  state: OrgState,
  ctx: CallContext,
  key: string,
  matches: readonly [Row, ...Row[]],
  concerns: C.ProjectConcerns | null,
  standing: number,
): Item<C.OwnTieCode> | null {
  const noticed = matches.map(noticedOf);
  const { member, project, entity: id } = noticedOf(matches[0]);
  const entity = entityAt(state, ctx, id);
  if (entity === null) return null;
  const ties = [...new Set(noticed.map(({ tie }) => tie))];
  const facts = [...new Set(noticed.flatMap(({ through }) => ("vendor" in through ? [through.vendor] : [])))];
  const isSubject = noticed.some(({ through }) => "subject" in through);
  const untold = ties.filter(
    (tie) =>
      state.rows(sql`SELECT 1 AS t FROM ${TIE_DISCLOSURE} WHERE tie = ${tie} AND project = ${project}`).length === 0,
  );
  // The act that tells the project of a tie is the member's own, while the project concerns the entity still and has
  // not published.
  // canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
  const canTell =
    ctx.caller === member &&
    concerns !== null &&
    !concerns.published &&
    namedBy(state, ctx, concerns, entity.id).length > 0;
  const acts = (canTell ? untold : []).map((tie) => ({ op: discloseTie, on: { kind: "line", id: tie } }) as const);
  const [first, ...others] = acts;
  const rests: readonly ItemRef[] = [
    ...ties.map((tie) => ({ kind: "line", id: tie })),
    { kind: "member", id: member },
    { kind: "project", id: project },
    ...facts.slice(0, FACTS_NAMED).map((fact) => ({ kind: "money_fact", id: fact })),
  ];
  return {
    kind: OWN_TIE,
    key,
    subject: { kind: "entity", id: entity.id, title: entity.label },
    instances: [],
    case: { kind: "project", id: project },
    summary: { code: "own_tie_matched", values: { member, entity: entity.label } },
    detail: {
      code: toldCode(ties.length, ties.length - untold.length),
      values: { member, ties: ties.length, told: ties.length - untold.length },
    },
    // canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
    basis: {
      rests,
      derivation: {
        shown: true,
        how: {
          code: isSubject ? "matched_subject" : "matched_vendor",
          values: { paid: facts.length, ...comparedWith(state, ctx, standing, concerns) },
        },
      },
    },
    door: first === undefined ? null : [first, ...others],
    options: [],
    raised: { at: noticed.map(({ at }) => at).sort()[0] as Instant },
    deadline: null,
    addressed: [{ to: "member", member }, { to: "administrators" }],
  };
}

// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:ttfbje — A member's ties are seen by that member and by administrators
const producer = (state: OrgState): ItemProducerSpec => ({
  name: "own_ties",
  raises: TIE_ITEMS,
  async read(ctx, after, limit) {
    const reader = state.serve().slots.projects;
    if (reader === null) return refuse("projects_unreadable" as string as ForeignCode);
    const { seen, standingOf } = matchesSeen(state, ctx);
    const matches = new Map<string, [Row, ...Row[]]>();
    // A position is an item's own key, made at random, so it tells nothing of those passed over.
    for (const row of state.rows(
      sql`SELECT n.*, i.id AS item FROM ${TIE_ITEM} i JOIN ${TIE_NOTICED} n ON n.member = i.member AND n.entity = i.entity AND n.project = i.project WHERE i.id > ${after ?? ""} ORDER BY i.id, n.seq`,
    )) {
      if (!seen(row)) continue;
      const key = text(row.item);
      const held = matches.get(key);
      if (held === undefined) matches.set(key, [row]);
      else held.push(row);
    }
    const items: Item<C.OwnTieCode>[] = [];
    for (const [key, rows] of matches) {
      const concerns = reader.concerns(ctx, text(rows[0].project) as Id<string>);
      const item = itemOf(state, ctx, key, rows, concerns, standingOf(text(rows[0].member)));
      if (item === null) continue;
      if (items.length === limit) return accept({ items, next: items.at(-1)?.key ?? null });
      items.push(item);
    }
    return accept({ items, next: null });
  },
});

export const registerTieItems = (
  organisations: C.Organisations,
  items: ItemHold,
): Outcome<
  ItemProducerName,
  ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised,
  { readonly heldBy?: typeof PACKAGE_NAME }
> => registerItemProducer(items, producer(OrgState.of(organisations)));
