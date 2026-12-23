// The record's flag on a question, for the package that says what each event under it means: every event, through which
// legs it reaches the question, and, for a move of a published edition, which edition and what became of it.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type CascadeEvent, flagOn, readBundle, recordReevaluation } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { sealed } from "./positions.ts";
import { legKey, type Question, questionOf } from "./question.ts";
import { legRow } from "./reads.ts";
import { Eyes, stoodOf } from "./sight.ts";
import { actRefused, InquiryState } from "./state.ts";
import { EDITION_MOVED, LEG } from "./tables.ts";
import { plain } from "./values.ts";
import { legsHeld, restsOn } from "./write.ts";

type Raised = { readonly at: Instant; readonly event: CascadeEvent };

/** Every event under the flag of a question, oldest first, or `null` where it carries none. */
function eventsOf(state: InquiryState, ctx: CallContext, question: string): readonly Raised[] | null {
  const read = flagOn(state.given.record, ctx, question as Id<string>);
  if (!read.ok || read.value === null) return null;
  const { setAt, event, later } = read.value;
  return [{ at: setAt, event }, ...later];
}

const stampOf = (state: InquiryState, question: string, events: readonly Raised[]): C.FlagStamp =>
  sealed(state, plain([question, events])).slice(0, 32) as C.FlagStamp;

// canon:cqpe2q — A cascade flags every direct dependent
export function flagOf(
  inquiries: C.Inquiries,
  ctx: CallContext,
  id: Id<string>,
): Outcome<C.QuestionFlag | null, C.QuestionUnknown> {
  const state = InquiryState.of(inquiries);
  const question = questionOf(state, ctx, id);
  if (question === null) return refuse("question_unknown");
  const events = eventsOf(state, ctx, id);
  if (events === null) return accept(null);
  const eyes = new Eyes(state, ctx);
  // The cascades set off here for one case at one instant are told apart by their order, which both lists keep, counted
  // from the newest: whatever was answered before this flag was set came first.
  const nth = (event: CascadeEvent, at: Instant, place: number): number =>
    events.slice(place + 1).filter((one) => one.at === at && one.event.source === event.source).length;
  return accept({
    stamp: stampOf(state, id, events),
    events: events.map(({ at, event }, place) => {
      const { cause, source } = event;
      const edition = cause === "upstream_retraction" ? movedAt(state, source, at, nth(event, at, place)) : null;
      return {
        cause,
        source,
        at,
        edition,
        through: throughOf(state, question, source, edition),
        seen: !eyes.hides(source),
      };
    }),
  });
}

/** Which edition of a case moved, and how, as the cascade set off here at that instant had it. */
// canon:t5sg25 — A citation names an edition, and is never silently redirected
function movedAt(state: InquiryState, source: string, at: Instant, nth: number): C.FlagEvent["edition"] {
  if (!source.startsWith("CASE-")) return null;
  const row = state.row(
    sql`SELECT * FROM ${EDITION_MOVED} WHERE case_id = ${source} AND at = ${at} ORDER BY n DESC LIMIT 1 OFFSET ${nth}`,
  );
  if (row === null) return null;
  const became = String(row.became) as NonNullable<C.FlagEvent["edition"]>["became"];
  return { at: { case: source as Id<"CASE">, edition: Number(row.edition) }, became };
}

/** The legs an event reaches a question through: those that rest on the thing, or whose grade was read through it; for
 *  a move of an edition, those on that edition, or on every one before a new one. */
function throughOf(
  state: InquiryState,
  question: Question,
  source: string,
  edition: C.FlagEvent["edition"],
): C.FlagEvent["through"] {
  const rows = new Map(
    state
      .rows(sql`SELECT * FROM ${LEG} WHERE question = ${question.id}`)
      .map((row: Row) => [`${row.version}\u0000${row.leg}`, row]),
  );
  const stood = stoodOf(state, question.id);
  const found: Omit<C.RestingLeg, "question">[] = [];
  for (const { version, leg } of legsHeld(question)) {
    const key = legKey(leg);
    const row = rows.get(`${version}\u0000${key}`);
    if (row === undefined) continue;
    const { target } = leg;
    const isOn = (restsOn(target) as readonly string[]).includes(source);
    const reaches = isOn
      ? edition === null || target.kind !== "published_case" || isMoved(edition, target.edition)
      : (stood(version, key)?.through ?? []).some((id) => id === source);
    if (!reaches) continue;
    const { question: _, ...one } = legRow(row);
    found.push(one);
  }
  return found;
}
const isMoved = ({ at, became }: NonNullable<C.FlagEvent["edition"]>, cited: number): boolean =>
  became === "superseded" ? cited <= at.edition : cited === at.edition;

// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function settleFlag(
  inquiries: C.Inquiries,
  open: Transaction,
  ctx: CallContext,
  id: Id<string>,
  stamp: string,
  reevaluation: string,
): Outcome<true, C.QuestionUnknown | C.FlagMoved | "not_a_session" | "capability_missing"> {
  const state = InquiryState.of(inquiries);
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const { record } = state.given;
  const read = questionOf(state, ctx, id) === null ? null : readBundle(record, ctx, id);
  if (read === null || !read.ok) return refuse("question_unknown");
  const events = eventsOf(state, ctx, id);
  if (events === null || stampOf(state, id, events) !== stamp) return refuse("flag_moved");
  const settled = recordReevaluation(record, state.join(open), ctx, id, read.value.version, reevaluation);
  if (!settled.ok) throw new TypeError(`inquiry: a re-evaluation was not recorded (${settled.code})`);
  return accept(true);
}
