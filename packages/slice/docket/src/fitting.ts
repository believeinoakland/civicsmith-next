// Which filing an entry of the public docket lists, where nothing says so: a copy put back may hold the entry and
// neither the act by which its filing says so nor the placing. Each filing that waited for an owner as the entry was
// placed is compared with what the entry carries, by what it stated then.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { docketEntryAt, type EntryBody, type PublishedEntry } from "@civicsmith/slice-public-docket";
import { whereStands } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { filingsAfter, type Held, statedAsOf, statedTo } from "./held.ts";
import { enters, MOVES, mustBeListed } from "./stands.ts";
import { State } from "./state.ts";
import { ACT, FILING } from "./tables.ts";
import { withdrawalOf } from "./withdrawal.ts";

/** How many filings are looked at in one go. */
const BATCH = 200;

/** A filing as it waited for an owner when an entry was placed, stating what it did then; `null` for one that didn't: it
 *  was filed later, kept to the record or settled. An entry of its own that another took back before counts for
 *  nothing. Entries go by their numbers, since the act that follows one may be written long after it. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
function waitedAt(state: State, held: Held, { entry, publishedAt }: PublishedEntry): Held | null {
  const isBefore = (at: Instant): boolean => compareInstants(at, publishedAt) <= 0;
  const stated = statedAsOf(state, held.filing, isBefore);
  if (stated === null || enters(stated.goesOn) !== "to_place") return null;
  const acts = state.rows(
    sql`SELECT did, at, entry FROM ${ACT} WHERE filing = ${held.filing} AND did IN (SELECT value FROM json_each(${JSON.stringify(MOVES)}))`,
  );
  const isSettled = acts.some((act) => {
    if (act.did === "filed" || act.did === "restated") return false;
    if (act.entry === null) return isBefore(String(act.at) as Instant);
    if (Number(act.entry) > entry) return false;
    const its = docketEntryAt(state.given.docket, held.case, Number(act.entry));
    return !its.ok || its.value.takenBack === null || its.value.takenBack.by > entry;
  });
  return isSettled ? null : { ...held, stated };
}

/** Whether a document is the one an entry brought, by what the public docket keeps of that. */
function brought(state: State, document: Id<string>, of: Id<"CASE">, entry: number): boolean {
  for (let after: Parameters<typeof whereStands>[2] = null; ; ) {
    const page = whereStands(state.given.publication, document, after, 200);
    if (page.items.some((one) => "docket" in one && one.docket.case === of && one.docket.entry === entry)) return true;
    if (page.next === null) return false;
    after = page.next;
  }
}

/** Whether several things are the same: no, where one isn't; `null` where none is known not to be and one is gone. */
const allOf = (...each: readonly (boolean | null)[]): boolean | null =>
  each.includes(false) ? false : each.includes(null) ? null : true;

/** Whether the words of an entry are those that a filing stated, beside its document; `null` where that can't be told of
 *  words that are gone. */
function saysSame(states: C.FilingStated | null, { stated }: Held, body: EntryBody): boolean | null {
  if ("from" in body) {
    const { who, name } = body.from;
    const outlived = stated.received === body.received && stated.who === who;
    if (states === null) return outlived ? null : false;
    if (!outlived || !("from" in states) || states.from.name !== name) return false;
    if (body.kind === "reaction" && (states.kind !== "reaction" || states.summary?.words !== body.summary))
      return false;
    return body.from.who !== "holder" || (states.from.who === "holder" && states.from.grant === body.from.grant);
  }
  if (states === null) return null;
  if (body.kind === "outcome")
    return (
      states.kind === "outcome" && states.outcome === body.outcome && states.on === body.on && states.says === body.says
    );
  return body.kind === "disclosure" && states.kind === "disclosure" && states.says === body.says;
}

/** How a filing fits an entry, by what it stated as that was placed; `null` where it doesn't. */
function fits(state: State, ctx: CallContext, held: Held, of: PublishedEntry): C.FilingFits | null {
  const { edition, body } = of.says.entry;
  const asFar = (same: boolean | null): C.FilingFits | null =>
    same === null ? "as_far_as_held" : same ? "as_stated" : null;
  const isOfEdition = held.stated.edition === edition;
  // canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
  if (body.kind === "response_withdrawn") {
    if (!isOfEdition || held.kind !== "response" || !mustBeListed(held.kind, held.stated.who)) return null;
    const its = withdrawalOf(state, ctx, held);
    if (its === null || its.known === "no_one") return null;
    // A member may have recorded it anew since, as of another day.
    return its.day !== null && its.day !== body.withdrawn ? "stated_otherwise" : asFar(its.day === null ? null : true);
  }
  const states = statedTo(state, ctx, held);
  const says = allOf(isOfEdition, saysSame(states, held, body));
  // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
  if (body.kind === "receipt") {
    if (says !== true || states === null || !("from" in states)) return asFar(says);
    const isFitting = states.namesPrivatePerson || ("homeDetails" in states && states.homeDetails === "not_to_show");
    return isFitting ? "as_stated" : "stated_otherwise";
  }
  if (held.kind !== body.kind || !("captured" in body)) return null;
  const { document } = held.stated;
  const isNone = document === null && body.captured === null;
  if (isNone) return asFar(says);
  const isSame = document !== null && body.captured !== null && brought(state, document, held.case, of.entry);
  // Where the filing states no origin, the entry has the address that the document was captured at.
  const origin = states?.origin ?? null;
  if (isSame) return asFar(origin === null || origin === body.captured?.origin ? says : false) ?? "stated_otherwise";
  // A response rests on what was sent for good; a copy may have taken the document's place in any other.
  return says === true && held.kind !== "response" ? "stated_otherwise" : null;
}

// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
export const filingsFitting: typeof C.filingsFitting = (docket, ctx, of, entry) => {
  const state = State.of(docket);
  const found = docketEntryAt(state.given.docket, of, entry);
  if (!found.ok) return { listed: null, fit: [] };
  const [said] = state.rows(
    sql`SELECT a.filing FROM ${ACT} a JOIN ${FILING} f ON f.filing = a.filing WHERE f.case_id = ${of} AND a.entry = ${entry} LIMIT 1`,
  );
  if (said !== undefined) return { listed: String(said.filing) as C.FilingId, fit: [] };
  const fit: { readonly filing: C.FilingId; readonly fits: C.FilingFits }[] = [];
  for (let after = 0; ; ) {
    const looked = filingsAfter(state, of, after, BATCH);
    for (const held of looked) {
      const then = waitedAt(state, held, found.value);
      const how = then === null ? null : fits(state, ctx, then, found.value);
      if (how !== null) fit.push({ filing: held.filing, fits: how });
    }
    const last = looked.at(-1);
    if (last === undefined || looked.length < BATCH) return { listed: null, fit };
    after = last.n;
  }
};
