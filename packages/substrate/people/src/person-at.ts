// A person as of a date, gathered from what each owner holds: the lines of organisations, the person facts here, and what
// binds them as obligations reads it.
import { bounds, type DateTime } from "@civicsmith/found-civil-time";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import type { AsJson } from "@civicsmith/substrate-entities";
import { type LineKind, linesConcerning } from "@civicsmith/substrate-organisations";
import type { Binding, ObligationsUnread, PersonAt, PersonFact } from "../contract.ts";
import { parsePersonAt } from "./declare.ts";
import { factsGone } from "./notes.ts";
import { accept, must, refuse } from "./outcome.ts";
import { factsOfPerson } from "./people.ts";
import { personOf } from "./sight.ts";
import type { PeopleState } from "./state.ts";
import { readDate, standsAt, startOf } from "./validity.ts";

/** The most lines a person's read takes before it says it was cut: the exploration's fan-out. */
const FANOUT = 1000;

/** The kinds a person as of a date reads: posts and memberships. */
const POSTS: readonly LineKind[] = ["holds", "belongs_to"];

/** A person as of a date: the posts and memberships that hold then, the person facts valid then (a birth or death on
 *  or before it), and what binds them then as obligations read it, or undetermined with why. */
// canon:2g99j3 — A person's page gathers what each owner holds, copying nothing
// canon:f85s4t — Every fact about a person lives with its one owner
export async function personAtRun(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Promise<Outcome<PersonAt, "arguments_malformed" | "entity_refused" | "date_malformed", OffendingItems>> {
  const args = parsePersonAt(given);
  if (!args.ok) return args;
  const person = personOf(state, ctx, args.value.person);
  if (person === null) return refuse("entity_refused");
  const at = readDate(state, args.value.at);
  if (at === null) return refuse("date_malformed");
  const read = must(
    linesConcerning(state.organisations, ctx, person.id, POSTS, "from", null, FANOUT),
    "a person's posts and memberships",
  );
  const lines = read.lines.filter((line) => standsAt(line.valid, at) === "in");
  const facts = factsOfPerson(state, ctx, person.id).filter((fact) => factValidAt(fact, at));
  const reader = state.slots.bindings;
  let bound: readonly Binding[] | { readonly undetermined: ForeignCode | ObligationsUnread };
  if (reader === null) bound = { undetermined: "obligations_unread" };
  else {
    const read = reader(ctx, person.id, at);
    bound = read.ok ? read.value : { undetermined: read.code as ForeignCode };
  }
  return accept({
    person: person.id,
    at,
    lines,
    facts,
    bound,
    truncated: read.more,
    removed: factsGone(state, ctx, person.id),
    linesRemoved: read.removed,
  });
}

/** Whether a person fact holds at a date: a birth or a death that began before the date's own span ends; any other
 *  not out at it. */
function factValidAt(fact: PersonFact, at: AsJson<DateTime>): boolean {
  if (fact.withdrawn !== null) return false;
  if (fact.kind === "birth" || fact.kind === "death") {
    const happened = startOf(fact.valid);
    const span = bounds(at as DateTime);
    return happened !== null && !("refused" in span) && span.latest !== null && happened < span.latest;
  }
  return standsAt(fact.valid, at) !== "out";
}
