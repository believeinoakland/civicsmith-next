// What other packages read through the handle.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { DOCKET_PAGE_MAX } from "@civicsmith/slice-docket";
import { questionOf } from "@civicsmith/slice-inquiry";
import type { TimelineItem } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { type CaseHeld, caseOf, casesOf, dayOf, entriesOf, entryAt, shownFacts, zoneOf } from "./record.ts";
import { State } from "./state.ts";
import { UNDER_HOLD } from "./tables.ts";
import { accept, isObject, limitOf } from "./values.ts";

export const signingExpungedUnderHold: typeof C.signingExpungedUnderHold = (handle, after, limit) => {
  const rows = State.of(handle).rows(
    sql`SELECT * FROM ${UNDER_HOLD} WHERE write_order > ${after ?? 0} ORDER BY write_order LIMIT ${limitOf(limit, DOCKET_PAGE_MAX)}`,
  );
  const expunged = rows.map((row) => ({
    position: Number(row.write_order),
    what: JSON.parse(String(row.what)),
    ground: row.ground,
    by: row.by_actor,
    at: row.at,
    hold: row.hold,
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after } as unknown as ReturnType<
    typeof C.signingExpungedUnderHold
  >;
};

/** The questions that a case's editions show as its findings, whichever edition still tells one. */
function* questionsShown(state: State, of: CaseHeld): Generator<string> {
  for (const { edition } of of.editions) {
    const facts = shownFacts(state, { case: of.case, edition });
    if (!isObject(facts) || !Array.isArray(facts.findings) || !Array.isArray(facts.chain)) continue;
    const keys = facts.findings.filter(isObject).map(({ key }) => key);
    for (const one of facts.chain.filter(isObject))
      if (typeof one.key === "string" && keys.includes(one.key) && typeof one.inquiry === "string") yield one.inquiry;
  }
}
/** What happened of a case in public, each with its day: an edition or an entry by its number, and nothing of what an
 *  order withholds or of what a deleted edition said. */
function* happenedOf(state: State, of: CaseHeld): Generator<readonly [id: string, kind: string, day: string]> {
  for (const { edition, publishedAt, standing } of of.editions) {
    const id = `${of.case}#edition-${edition}`;
    yield [id, "edition_published", dayOf(state, publishedAt)];
    const { deletedBy } = standing;
    const deletion = deletedBy === null ? null : entryAt(state, deletedBy.case, deletedBy.entry);
    if (deletion !== null) yield [id, "edition_deleted", deletion.date];
  }
  for (const { entry, date, kind, says } of entriesOf(state, of.case)) {
    const id = `${of.case}#entry-${entry}`;
    if ("withheld" in says) yield [id, "entry_withheld", date];
    else {
      yield [id, `entry_${kind}`, date];
      const { body } = says.entry;
      if (body.kind === "response" || body.kind === "receipt") yield [id, "response_received", body.received];
    }
  }
}

// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:3f6drk — A docket entry never makes anything evidence
export const publishedLane: typeof C.publishedLane = (handle) => (ctx, ask) => {
  const state = State.of(handle);
  const over = new Set<string>(ask.over);
  const known = new Map<string, readonly Id<string>[]>();
  /** What of those asked for a question is about; nothing for one the call may not see. */
  const about = (question: string): readonly Id<string>[] => {
    const held = known.get(question);
    if (held !== undefined) return held;
    const found = questionOf(state.given.inquiries, ctx, question);
    const entities = found.ok ? found.value.about.flatMap((one) => ("entity" in one ? [one.entity] : [])) : [];
    const asked = entities.filter((one) => over.has(one));
    known.set(question, asked);
    return asked;
  };
  const zone = zoneOf(state);
  const items: TimelineItem[] = [];
  for (const { case: id } of casesOf(state)) {
    const of = caseOf(state, id);
    const concerns = of === null ? [] : [...new Set([...questionsShown(state, of)].flatMap(about))];
    if (of === null || concerns.length === 0) continue;
    for (const [named, kind, value] of happenedOf(state, of)) {
      if ((ask.from !== null && value < ask.from) || (ask.to !== null && value > ask.to)) continue;
      const when = { value, precision: "day", zone } as const;
      const its = { kind, when, cites: [], concerns, source: "published" } as const;
      items.push({ id: named as Id<string>, lane: "what_we_did", ...its });
    }
  }
  return accept(items);
};
