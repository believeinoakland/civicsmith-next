// What of obligations rests on documents that are about to be limited to some projects. An obligation is seen only with
// everything each of its versions rests on, so one that rests on those documents alone goes with them.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  documentOutside,
  type KeptOnDocuments,
  type LimitAsked,
  type OutsideReader,
  outsideTogether,
  type RestingReader,
  restingOutside,
  type StandsOutside,
} from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import { clauseAt } from "@civicsmith/substrate-contracts";
import { factsOutside } from "@civicsmith/substrate-money";
import { eventsOutside } from "@civicsmith/substrate-time";
import type { ObligationFields, Obligations, OccurrenceTrigger } from "../contract.ts";
import { passagesCited } from "./fields.ts";
import { latestLinks } from "./held.ts";
import { json, text } from "./shapes.ts";
import { ObligationsState } from "./state.ts";
import { MATCH, OBLIGATION, TRANSITION, VERSION } from "./tables.ts";

type Stands<T extends string = string> = (id: Id<T>) => StandsOutside | null;

/** What one version's fields rest on, as it is seen: its passages, the norms it names, a clause's passage, its money
 *  facts and its matter; `null` for a fact whose table names no document. One that names neither document nor norm nor fact, as a
 *  dependency does, rests on its member's word. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
function restsOn(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  bundle: Stands,
  fact: Stands,
): readonly (StandsOutside | null)[] {
  const { source, commitsTo, reviews, delegation, performance, matter } = fields;
  const norms = [commitsTo, reviews, delegation?.norm ?? null, "norm" in source ? source.norm : null];
  const named: string[] = [
    ...passagesCited(fields).map(({ document }) => document),
    ...norms.filter((one) => one !== null),
  ];
  if (matter !== null && "document" in matter) named.push(matter.document);
  const on = [...named.map((one) => bundle(one as Id<string>)), ...performance.moneyFacts.map(fact)];
  if (source.kind === "clause") {
    const held = clauseAt(state.contracts, ctx, source.clause);
    // What a context that sees the whole record is refused, nobody sees.
    on.push(held.ok ? bundle(held.value.clause.passage.document as Id<string>) : "hidden");
  }
  if (source.kind === "dependency") on.push("apart");
  return on;
}

/** How what rests on all of these stands, `null` where that turns on one that can't be told. */
function togetherTold(on: readonly (StandsOutside | null)[]): StandsOutside | null {
  const told = on.filter((one) => one !== null);
  const stands = outsideTogether(told);
  return stands === "goes" || stands === "hidden" || told.length === on.length ? stands : null;
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const dutiesOutside =
  (obligations: Obligations, whole: () => CallContext): OutsideReader =>
  (asked) => {
    const state = ObligationsState.of(obligations);
    const ctx = whole();
    const bundle = documentOutside(state.record, asked);
    const fact = factsOutside(state.money, whole, asked);
    return (id) => {
      const versions = state.rows(sql`SELECT fields FROM ${VERSION} WHERE obligation = ${id}`);
      return togetherTold(
        versions.flatMap((row) => restsOn(state, ctx, json<ObligationFields>(row.fields), bundle, fact)),
      );
    };
  };

/** The match that governs each occurrence of each obligation, by the events and money facts it names. */
const matches = (state: ObligationsState): readonly Row[] =>
  state.rows(
    sql`SELECT obligation, event, payment FROM ${MATCH} m WHERE seq = (SELECT MAX(seq) FROM ${MATCH} l WHERE l.obligation = m.obligation AND l.occurrence = m.occurrence) AND (event IS NOT NULL OR payment IS NOT NULL)`,
  );

/** The obligations with an occurrence, once recorded, that an event which goes with the documents set off. */
const setOff = (state: ObligationsState, event: Stands): ReadonlySet<string> =>
  new Set(
    state
      .rows(sql`SELECT DISTINCT obligation, trigger FROM ${TRANSITION} WHERE json_extract(trigger, '$.kind') = 'event'`)
      .filter((row) => event(json<OccurrenceTrigger>(row.trigger).ref as Id<string>) === "goes")
      .map((row) => text(row.obligation)),
  );

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const dutiesResting =
  (obligations: Obligations, whole: () => CallContext): RestingReader =>
  (documents, within, projects) => {
    const state = ObligationsState.of(obligations);
    const asked: LimitAsked = { documents, within, projects };
    const ctx = whole();
    const bundle = documentOutside(state.record, asked);
    const event = eventsOutside(state.time, asked);
    const fact = factsOutside(state.money, whole, asked);

    const rests = new Map<string, (StandsOutside | null)[]>();
    for (const row of state.rows(sql`SELECT obligation, fields FROM ${VERSION} ORDER BY obligation, version`)) {
      const id = text(row.obligation);
      const on = restsOn(state, ctx, json<ObligationFields>(row.fields), bundle, fact);
      rests.set(id, [...(rests.get(id) ?? []), ...on]);
    }
    // What a member matched to an occurrence, or linked to a power, is that obligation's too.
    const used = new Map<string, (StandsOutside | null)[]>();
    const use = (id: string, on: readonly (StandsOutside | null)[]): void => {
      used.set(id, [...(used.get(id) ?? []), ...on]);
    };
    for (const row of matches(state))
      use(text(row.obligation), [
        ...(row.event === null ? [] : [event(text(row.event) as Id<string>)]),
        ...(row.payment === null ? [] : json<readonly Id<string>[]>(row.payment).map(fact)),
      ]);

    const cited = setOff(state, event);
    const kept: KeptOnDocuments[] = [];
    let isUntold = false;
    for (const { id: held, modality, withdrawn_at } of state.rows(
      sql`SELECT id, modality, withdrawn_at FROM ${OBLIGATION} ORDER BY id`,
    )) {
      const id = text(held);
      if (modality === "power")
        for (const [name, { linked }] of latestLinks(state, id)) if (linked) use(id, [event(name as Id<string>)]);
      const on = rests.get(id) ?? [];
      const told = on.filter((one) => one !== null);
      if (told.includes("hidden")) continue;
      const uses = (used.get(id) ?? []).filter((one) => one !== "apart" && one !== "hidden");
      const stands = outsideTogether(told);
      const isStanding = withdrawn_at === null;
      if (isStanding && (on.length > told.length || uses.includes(null))) isUntold = true;
      if (stands === "goes" && !(isStanding && told.includes("apart")))
        kept.push({ id: id as Id<string>, on: ["goes"] });
      else if (isStanding) kept.push({ id: id as Id<string>, on: [...told, ...uses.filter((one) => one !== null)] });
      // A finding may cite the very occurrence such an event set off, and its edge says only of which obligation.
      if (cited.has(id)) kept.push({ id: id as Id<string>, on: ["goes"] });
    }
    return isUntold ? null : restingOutside(state.record, asked, kept);
  };
