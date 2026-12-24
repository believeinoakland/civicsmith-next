// What other packages read through the handle.
import type { Id } from "@civicsmith/kernel-grammar";
import type { Row, TableDeclaration } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import { questionOf } from "@civicsmith/slice-inquiry";
import {
  type PublishedCase,
  type PublishedPage,
  type PublishedPosition,
  publishedCases,
} from "@civicsmith/slice-publication";
import type { TimelineItem } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { DOCKET_PAGE_MAX } from "./limits.ts";
import { type CaseHeld, caseOf, dayOf, entriesOf, entryAt, shownFacts, zoneOf } from "./record.ts";
import { State } from "./state.ts";
import { MOVED, UNDER_HOLD } from "./tables.ts";
import { accept, isObject, limitOf } from "./values.ts";

export { restingReader } from "./readings.ts";

/** A page of a table that is a feed: a position is a row's own place in the order they were written. */
function fed(handle: C.Docket, table: TableDeclaration, after: C.DocketPosition | null, limit: number) {
  const rows: readonly Row[] = State.of(handle).rows(
    sql`SELECT * FROM ${table} WHERE write_order > ${after ?? 0} ORDER BY write_order LIMIT ${limitOf(limit, DOCKET_PAGE_MAX)}`,
  );
  const last = rows.at(-1)?.write_order;
  return { rows, next: last === undefined ? after : (Number(last) as C.DocketPosition) };
}

export const docketMovedAfter: typeof C.docketMovedAfter = (handle, after, limit) => {
  const { rows, next } = fed(handle, MOVED, after, limit);
  const moved = rows.map((row) => {
    const value = JSON.parse(String(row.value));
    return {
      position: Number(row.write_order),
      at: row.at,
      case: row.case_id,
      edition: Number(row.edition),
      project: row.project,
      filing: row.filing,
      happened: row.happened,
      ...(row.happened === "contests" ? { stands: value } : { kind: value }),
    } as unknown as C.DocketMoved;
  });
  return { moved, next };
};

export const docketExpungedUnderHold: typeof C.docketExpungedUnderHold = (handle, after, limit) => {
  const { rows, next } = fed(handle, UNDER_HOLD, after, limit);
  const expunged = rows.map((row) => ({
    position: Number(row.write_order),
    what: JSON.parse(String(row.what)),
    ground: row.ground,
    by: row.by_actor,
    at: row.at,
    hold: row.hold,
  }));
  return { expunged, next } as unknown as ReturnType<typeof C.docketExpungedUnderHold>;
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
  let after: PublishedPosition | null = null;
  do {
    const page: PublishedPage<PublishedCase> = publishedCases(state.given.publication, null, after, 200);
    for (const { case: id } of page.items) {
      const of = caseOf(state, id);
      const concerns = of === null ? [] : [...new Set([...questionsShown(state, of)].flatMap(about))];
      if (of === null || concerns.length === 0) continue;
      for (const [named, kind, value] of happenedOf(state, of)) {
        if ((ask.from !== null && value < ask.from) || (ask.to !== null && value > ask.to)) continue;
        const when = { value, precision: "day", zone } as const;
        items.push({
          id: named as Id<string>,
          lane: "what_we_did",
          kind,
          when,
          cites: [],
          concerns,
          source: "published",
        });
      }
    }
    after = page.next;
  } while (after !== null);
  return accept(items);
};
