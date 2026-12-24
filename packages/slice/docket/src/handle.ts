// What the packages above and the composition root ask by the handle: what moved here, what was removed under a hold,
// what rests on a document, and the published lane of the timeline.
import { type DateTime, localDay } from "@civicsmith/found-civil-time";
import { documentFacts } from "@civicsmith/intake-capture";
import type { InboxId } from "@civicsmith/intake-inbox";
import type { RestingReader } from "@civicsmith/intake-withholding";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type ExpungeGround, sql } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { questionOf } from "@civicsmith/slice-inquiry";
import type { EntryDay } from "@civicsmith/slice-public-docket";
import { editionsOf } from "@civicsmith/slice-publication";
import type { TimelineItem, TimelineSource } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { entriesOf, entryAt, everyCase } from "./cases.ts";
import { filingHeld, filingRead } from "./filing.ts";
import { FEED_MOST } from "./limits.ts";
import { accept } from "./outcome.ts";
import { DocketState } from "./state.ts";
import { questionsAnswered } from "./still.ts";
import { FILING, MOVED, UNDER_HOLD } from "./tables.ts";
import { idOf, isObject, limitOf, plain, textOrNull } from "./values.ts";

// canon:3r4djs — How responses are found and placed after publication
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const docketMovedAfter: typeof C.docketMovedAfter = (docket, after, limit) => {
  const state = DocketState.of(docket);
  const rows = state.rows(
    sql`SELECT * FROM ${MOVED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const moved = rows.map((row): C.DocketMoved => {
    const filing = filingHeld(state, row.filing);
    if (filing === null) throw new TypeError("docket: a filing that moved is not held");
    const base = {
      position: Number(row.position) as C.DocketPosition,
      at: String(row.at) as Instant,
      case: filing.case,
      edition: Number(row.edition),
      project: filing.project,
      filing: filing.id,
    };
    return row.happened === "contests"
      ? { ...base, happened: "contests", stands: Number(row.stands) === 1 }
      : { ...base, happened: "pressure", kind: textOrNull<C.PressureKind>(row.kind) };
  });
  return { moved, next: moved.at(-1)?.position ?? after };
};

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const docketExpungedUnderHold: typeof C.docketExpungedUnderHold = (docket, after, limit) => {
  const rows = DocketState.of(docket).rows(
    sql`SELECT * FROM ${UNDER_HOLD} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, FEED_MOST)}`,
  );
  const whatOf = (what: unknown, named: string) => {
    if (what === "filing") return { filing: named as C.FilingId };
    if (what === "placing") return { placing: named as C.PlacingId };
    return what === "claim" ? { claim: named as InboxId } : { suggestion: named as WorkProposalId };
  };
  const expunged = rows.map((row) => ({
    position: Number(row.position) as C.DocketPosition,
    what: whatOf(row.what, String(row.named)),
    ground: String(row.ground) as ExpungeGround["ground"],
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    hold: String(row.hold) as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingReader = (docket: C.Docket): RestingReader => {
  const state = DocketState.of(docket);
  return (documents, within) => {
    const facts = documentFacts(state.given.capturing, documents);
    // One limited already to projects all of which are named shows its filings to nobody outside them.
    const outside = documents.filter((_, i) => {
      const limits = facts[i]?.limitedTo ?? null;
      return limits === null || !limits.every((project) => within.includes(project));
    });
    return outside.flatMap((document): readonly Id<string>[] =>
      state
        .rows(
          sql`SELECT * FROM ${FILING} WHERE document = ${document} AND (ended IS NULL OR ended <> 'taken_back') ORDER BY n`,
        )
        .map((row) => filingRead(state, row).id),
    );
  };
};

// ---- the timeline ----

/** What the lane shows of one edition or entry. */
type Shown = {
  readonly id: string;
  readonly kind: string;
  readonly day: EntryDay;
  readonly concerns: readonly string[];
};

/** The questions of an edition that the call may see and that are about something asked for. */
function aboutAsked(state: DocketState, ctx: CallContext, questions: readonly string[], over: ReadonlySet<string>) {
  return questions.filter((question) => {
    const read = questionOf(state.given.inquiries, ctx, question);
    return read.ok && read.value.about.some((one) => over.has("entity" in one ? one.entity : one.document));
  });
}

// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:3f6drk — A docket entry never makes anything evidence
export const publishedLane = (docket: C.Docket): TimelineSource => {
  const state = DocketState.of(docket);
  return (ctx, { over, from, to }) => {
    const zoned: unknown = state.given.jurisdiction().view.time_zone;
    const zone = isObject(zoned) && typeof zoned.value === "string" ? zoned.value : "UTC";
    const dayIn = (at: Instant): EntryDay => {
      const day = localDay(instantAt(Date.parse(at), "second"), zone);
      return typeof day === "string" ? day : at.slice(0, 10);
    };
    const asked = new Set<string>(over);
    const answered = questionsAnswered(state);
    const shown: Shown[] = [];
    for (const { id: of } of everyCase(state)) {
      const editions = editionsOf(state.given.publication, of);
      const about = new Map(
        editions.map(({ edition }) => [edition, aboutAsked(state, ctx, answered.get(`${of} ${edition}`) ?? [], asked)]),
      );
      if (![...about.values()].some((questions) => questions.length > 0)) continue;
      for (const { edition, publishedAt, standing } of editions) {
        const questions = about.get(edition) ?? [];
        if (questions.length === 0) continue;
        const id = `${of}#edition-${edition}`;
        const isGone = standing.deletedBy !== null;
        shown.push({
          id,
          kind: "edition_published",
          day: dayIn(publishedAt),
          concerns: isGone ? [of] : [of, ...questions],
        });
        const deletion = isGone ? entryAt(state, standing.deletedBy.case, standing.deletedBy.entry) : null;
        if (deletion !== null) shown.push({ id, kind: "edition_deleted", day: deletion.date, concerns: [of] });
      }
      for (const { entry, date, kind, says } of entriesOf(state, of)) {
        const id = `${of}#entry-${entry}`;
        // An entry an order withholds is its number and its day alone.
        shown.push({ id, kind: "entry" in says ? `entry_${kind}` : "entry_withheld", day: date, concerns: [of] });
        if ("entry" in says && says.entry.body.kind === "response")
          shown.push({ id, kind: "response_received", day: says.entry.body.received, concerns: [of] });
      }
    }
    return accept(
      shown
        .filter(({ day }) => (from === null || day >= from) && (to === null || day <= to))
        .map(
          ({ id, kind, day, concerns }): TimelineItem => ({
            id: idOf(id),
            lane: "what_we_did",
            kind,
            when: plain({ value: day, precision: "day", zone } satisfies DateTime),
            cites: [],
            concerns: concerns.map(idOf),
            source: "published",
          }),
        ),
    );
  };
};
