// The people the record is about: person facts as cited documents state them, and the protected link from a source
// to a person, read only by the members it names.
import type { Validity } from "@civicsmith/found-civil-time";
import type { Grade } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import {
  type Actor,
  allocateId as allocate,
  parseActor,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { HeldPassage } from "@civicsmith/substrate-contracts";
import type { AsJson, EntityId, Removed } from "@civicsmith/substrate-entities";
import type { CitationRefused, ContactInText } from "@civicsmith/substrate-organisations";
import type {
  PersonFact,
  PersonFactId,
  PersonFactKind,
  SourceLink,
  SourceLinkHeld,
  StatedInPassage,
} from "../contract.ts";
import { hypothesisIn, inTransaction, isMember } from "./acts.ts";
import { citePassage, documentsInUse } from "./citations.ts";
import { contactIn, streetLikely } from "./contacts.ts";
import {
  oneOf,
  PERSON_FACT_ID,
  PERSON_FACT_KINDS,
  parseLinkSource,
  parsePersonArgs,
  parsePersonFact,
  parseReadSourceLink,
  parseSourceLinksOf,
  parseWithdrawFact,
  ROW_ID,
} from "./declare.ts";
import { type Fingerprint, type Pair, readyPair, type Sealed, testerOf, unseal } from "./fingerprint.ts";
import { factsGone } from "./notes.ts";
import { aboutField, accept, must, refuse } from "./outcome.ts";
import { idText, inTextOf, json, memberReason, memberText, NAME_MAX, passage, text } from "./shapes.ts";
import { personOf } from "./sight.ts";
import { type PeopleState, runIn, type Standing } from "./state.ts";
import {
  CONTACT,
  PERSON_FACT,
  PERSON_FACTS,
  SOURCE_LINK,
  SOURCE_LINK_READ,
  SOURCE_LINK_REMOVED,
  SOURCE_LINK_REPLACED,
} from "./tables.ts";
import { judgeValidity } from "./validity.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** What a person fact earns: it is read from one passage, a single reading, and nothing here confirms it. */
// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
const SINGLE_READING: Grade = { scale: "capture", letter: "C" };

/** Whether what a person fact was read from still stands, whoever may see it. */
export const factStands = (row: Row, stands: Standing): boolean =>
  stands(text(row.document), text(row.made_at) as Instant);

/** A person fact as the call reads it, or `null` where what it was read from stands no more, or the call may not see its
 *  cited document. A read of many facts gives all of them one `stands`. */
// canon:b9k6ym — Person fact
export function factView(
  state: PeopleState,
  ctx: CallContext,
  row: Row,
  stands: Standing = state.standing(),
): PersonFact | null {
  if (!state.sees(ctx, text(row.document)) || !factStands(row, stands)) return null;
  return {
    id: text(row.id) as PersonFactId,
    person: text(row.person) as EntityId,
    kind: text(row.kind) as PersonFactKind,
    value: text(row.value),
    valid: json<AsJson<Validity>>(row.valid),
    cites: json<HeldPassage>(row.cites),
    inText: inTextOf(row.in_text),
    grade: SINGLE_READING,
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
    withdrawn:
      row.withdrawn_at === null
        ? null
        : {
            by: text(row.withdrawn_by) as Actor,
            at: text(row.withdrawn_at) as Instant,
            reason: text(row.withdrawn_reason),
          },
  };
}

/** The table a person fact of the kind is held in: a contact never leaves the team, so it is held apart from the facts
 *  that may. */
// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
const tableOf = (kind: PersonFactKind): TableDeclaration => (kind === "contact" ? CONTACT : PERSON_FACT);

/** A person fact's row by its id from outside, with the table that holds it, whoever may see it; or `null`. */
export function factRow(
  state: PeopleState,
  id: unknown,
): { readonly table: TableDeclaration; readonly row: Row } | null {
  if (typeof id !== "string") return null;
  for (const table of PERSON_FACTS) {
    const [row] = state.rows(sql`SELECT * FROM ${table} WHERE id = ${id}`);
    if (row !== undefined) return { table, row };
  }
  return null;
}

/** A person's facts as the call sees them, withdrawn ones included, in the order recorded; of two tables' recorded at
 *  one instant, a contact comes last. */
export function factsOfPerson(state: PeopleState, ctx: CallContext, person: string): readonly PersonFact[] {
  const stands = state.standing();
  return PERSON_FACTS.flatMap((table) => state.rows(sql`SELECT * FROM ${table} WHERE person = ${person} ORDER BY seq`))
    .map((row) => factView(state, ctx, row, stands))
    .filter((fact): fact is PersonFact => fact !== null)
    .sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
}

/** Whether a passage has what a member read in it of a person, `null` where that can't be told. An act asks it before its
 *  transaction, and begins again where a file gave way meanwhile. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const statedInText = async (
  state: PeopleState,
  ctx: CallContext,
  cited: HeldPassage,
  stated: StatedInPassage,
): Promise<boolean | null> => (state.slots.stated === null ? null : state.slots.stated(ctx, cited, stated));

/** Records a person fact as the document states it, as the caller's act. There is no free-text biography. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:t27rzp — No free-text biography and no second home for one fact; a gift is never also a line
// canon:282yp2 — People are held fully: the record holds what cited documents state
export async function recordPersonFactRun(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly fact: PersonFactId },
  | "arguments_malformed"
  | "not_a_member"
  | "entity_refused"
  | "vocabulary_unknown"
  | "text_malformed"
  | ContactInText
  | "validity_malformed"
  | CitationRefused
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parsePersonFact(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const stated = passage(args.value.cites);
  if (stated === null) return refuse("arguments_malformed");
  const person = personOf(state, ctx, args.value.person);
  if (person === null) return refuse("entity_refused");
  if (!oneOf(PERSON_FACT_KINDS, args.value.kind)) return refuse("vocabulary_unknown", aboutField("kind"));
  const value = memberText(args.value.value, NAME_MAX);
  if (value === null) return refuse("text_malformed", aboutField("value"));
  const contact = contactIn(state, value);
  if (contact !== null) return refuse(contact, aboutField("value"));
  const kind = args.value.kind;
  if (kind === "locality" && streetLikely(state, value)) return refuse("street_address_in_text", aboutField("value"));
  const valid = judgeValidity(state, args.value.valid);
  if (valid === null) return refuse("validity_malformed");
  const cited = await citePassage(state, ctx, stated);
  if (!cited.ok) return cited;
  const cites = cited.value.passage;
  const inText = await statedInText(state, ctx, cites, { kind, value });
  if (!cited.value.isOfNow()) return recordPersonFactRun(state, ctx, given);
  const hypothesis = hypothesisIn(state, args.value);
  if (!hypothesis.ok) return hypothesis;
  return inTransaction(state, ctx, (tx) => {
    const used = documentsInUse(state.record, ctx, [cites.document]);
    if (!used.ok) return used;
    const id = must(allocate(tx, PERSON_FACT_ID, state.year(), null), "a person fact's id") as PersonFactId;
    runIn(
      tx,
      sql`INSERT INTO ${tableOf(kind)} (id, person, kind, value, valid, cites, document, author, made_at, in_text) VALUES (${id}, ${person.id}, ${kind}, ${value}, ${JSON.stringify(valid)}, ${JSON.stringify(cites)}, ${cites.document}, ${ctx.caller}, ${state.readAt(cites.document)}, ${inText === null ? null : Number(inText)})`,
    );
    return accept({ fact: id });
  });
}

/** Withdraws a person fact the call may see, the withdrawal kept. */
export async function withdrawPersonFactRun(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly fact: PersonFactId }, "arguments_malformed" | "not_a_member" | "fact_unknown" | "text_malformed"> {
  const args = parseWithdrawFact(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const held = factRow(state, args.value.fact);
  const fact = held === null ? null : factView(state, ctx, held.row);
  if (held === null || fact === null || fact.withdrawn !== null) return refuse("fact_unknown");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed", aboutField("reason"));
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${held.table} SET withdrawn_by = ${ctx.caller}, withdrawn_at = ${state.now()}, withdrawn_reason = ${reason} WHERE id = ${fact.id}`,
    );
    return accept({ fact: fact.id });
  });
}

/** A person's facts, as the call's sight allows. */
export async function personFactsOfRun(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly PersonFact[], "arguments_malformed" | "entity_refused"> {
  const args = parsePersonArgs(given);
  if (!args.ok) return args;
  const person = personOf(state, ctx, args.value.person);
  if (person === null) return refuse("entity_refused");
  return accept(factsOfPerson(state, ctx, person.id));
}

/** What the call is told went from a person's facts, for whatever shows them. */
// canon:tnxf4b — The removal of cited material is never silent
export async function personFactsRemovedRun(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Answer<Removed, "arguments_malformed" | "entity_refused"> {
  const args = parsePersonArgs(given);
  if (!args.ok) return args;
  const person = personOf(state, ctx, args.value.person);
  if (person === null) return refuse("entity_refused");
  return accept({ removed: factsGone(state, ctx, person.id) });
}

/** Moves a governing link among those replaced, as it stood; what it is replaced by is the caller's to say. */
export function replaceLink(tx: Transaction, version: string): void {
  runIn(
    tx,
    sql`INSERT INTO ${SOURCE_LINK_REPLACED} (version, link, source, person, evidence, sight, author, made_at, under) SELECT version, link, source, person, evidence, sight, author, made_at, '[]' FROM ${SOURCE_LINK} WHERE version = ${version}`,
  );
  runIn(tx, sql`DELETE FROM ${SOURCE_LINK} WHERE version = ${version}`);
}

/** Whether whoever holds a handle now was a member when a source link was made. Links were made once with handles that
 *  nobody held, and anyone may join under such a one: whoever does isn't who was named. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:a6c3f3 — A member chooses a handle, unique across the copy
function wasMember(state: PeopleState, row: Row, member: Actor): boolean {
  const since = state.memberSince(member);
  return since !== null && Date.parse(since) <= Date.parse(text(row.made_at));
}
/** Whether a source link, as held, names the member among those who may read it. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export const namesReader = (state: PeopleState, row: Row, member: Actor): boolean =>
  json<Actor[]>(row.sight).includes(member) && wasMember(state, row, member);

/** A source link as held. */
function linkOf(row: Row): SourceLink {
  return {
    source: text(row.source) as Id<string>,
    person: text(row.person) as EntityId,
    evidence: text(row.evidence),
    sight: json<Actor[]>(row.sight),
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
  };
}

/** The fingerprint a row of a removed link keeps, or `null` where the installation's key opens none. */
export const openedPrint = (state: PeopleState, row: Row): Fingerprint | null =>
  unseal(state.linkKey, text(row.version), row as Sealed);

/** When a link made now is held to be made: the present, or just after the latest link of its pair, one removed for good
 *  too, where that one's is no earlier: made in the same millisecond, or where the clock ran ahead of this one. Parts
 *  tell by that alone which link was made knowing of the other. A removal whose fingerprint can't be opened may be of
 *  this pair, and is taken as if it were. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
function madeAt(state: PeopleState, tx: Transaction, { source, person }: Pair): Instant {
  const now = state.now();
  const pair = readyPair({ source, person });
  const held = runIn(
    tx,
    sql`SELECT made_at FROM ${SOURCE_LINK} WHERE source = ${source} AND person = ${person} AND made_at >= ${now} UNION ALL SELECT made_at FROM ${SOURCE_LINK_REPLACED} WHERE source = ${source} AND person = ${person} AND made_at >= ${now}`,
  );
  const removed = runIn(tx, sql`SELECT * FROM ${SOURCE_LINK_REMOVED} WHERE made_at >= ${now}`).filter((row) => {
    const fingerprint = openedPrint(state, row);
    return fingerprint === null || testerOf(fingerprint)(pair);
  });
  const latest = [...held, ...removed].map((row) => Date.parse(text(row.made_at)));
  return latest.length === 0 ? now : instantAt(Math.max(...latest) + 1, "millisecond");
}

/** Links a source to a person as the caller's act, readable only by the members it names; a later link of the same
 *  pair governs, the one it replaces kept. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:4nb9x3 — People, members and sources are three regimes, kept apart
// canon:0x2dz0 — Being a source stays protected; a source's public facts as a person are ordinary
export async function linkSourceToPersonRun(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Answer<
  SourceLink,
  | "arguments_malformed"
  | "not_a_member"
  | "source_unknown"
  | "sources_unreadable"
  | "entity_refused"
  | "text_malformed"
  | "member_not_active"
> {
  const args = parseLinkSource(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reader = state.slots.sources;
  if (reader === null) return refuse("sources_unreadable");
  const source = idText(args.value.source);
  if (source === null || !reader(ctx, source as Id<string>)) return refuse("source_unknown");
  const person = personOf(state, ctx, args.value.person);
  if (person === null) return refuse("entity_refused");
  // The evidence says how the member came to know, and is the reason of the act.
  const evidence = memberReason(args.value.evidence);
  if (evidence === null) return refuse("text_malformed", aboutField("evidence"));
  const sight: Actor[] = [];
  for (const name of args.value.sight) {
    const member = parseActor(name);
    if (!member.ok) return refuse("arguments_malformed");
    if (!sight.includes(member.value)) sight.push(member.value);
  }
  if (sight.length === 0) return refuse("arguments_malformed");
  // A handle that nobody holds would leave out the reader who was meant, and let in whoever takes it later.
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  const away = sight.filter((member) => !state.activeMember(member));
  if (away.length > 0) return refuse("member_not_active", { facts: away.map((value) => ({ name: "name", value })) });
  return inTransaction(state, ctx, (tx) => {
    const at = madeAt(state, tx, { source, person: person.id });
    const [prior] = runIn(tx, sql`SELECT * FROM ${SOURCE_LINK} WHERE source = ${source} AND person = ${person.id}`);
    const allocated = () => must(allocate(tx, ROW_ID, state.year(), null), "a source link's id");
    const version = allocated();
    const link = text(prior?.link ?? allocated());
    if (prior !== undefined) {
      replaceLink(tx, text(prior.version));
      runIn(
        tx,
        sql`UPDATE ${SOURCE_LINK_REPLACED} SET under = ${JSON.stringify([version])} WHERE link = ${link} AND under = '[]'`,
      );
    }
    runIn(
      tx,
      sql`INSERT INTO ${SOURCE_LINK} (version, link, source, person, evidence, sight, author, made_at) VALUES (${version}, ${link}, ${source}, ${person.id}, ${evidence}, ${JSON.stringify(sight)}, ${ctx.caller}, ${at})`,
    );
    return accept(linkOf(runIn(tx, sql`SELECT * FROM ${SOURCE_LINK} WHERE link = ${link}`)[0] as Row));
  });
}

/** The most readings of one link that its readers are told of at once, the latest. */
const READINGS_TOLD = 50;
/** What a reader of a link is told without a reading being written down: that it is held, and who read it, any link of the
 *  pair that it replaced and that named them included. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
function heldLink(state: PeopleState, caller: Actor, row: Row): SourceLinkHeld {
  const named = state
    .rows(sql`SELECT version, sight, made_at FROM ${SOURCE_LINK_REPLACED} WHERE link = ${text(row.link)}`)
    .filter((one) => namesReader(state, one, caller));
  const versions = new Set([row, ...named].map((one) => text(one.version)));
  const reads = state
    .rows(sql`SELECT version, by_member, at FROM ${SOURCE_LINK_READ} WHERE link = ${text(row.link)} ORDER BY at DESC`)
    .filter((one) => versions.has(text(one.version)))
    .slice(0, READINGS_TOLD)
    .map((one) => ({ by: text(one.by_member) as Actor, at: text(one.at) as Instant }));
  const { sight, by, at } = linkOf(row);
  const cannotRead = sight.filter((member) => !state.activeMember(member) || !wasMember(state, row, member));
  return { link: text(row.version) as Id<string>, sight, cannotRead, by, at, reads };
}

/** Tells a reader of a link whom it joins and what shows it, once that they were told is written down in the same
 *  commit. */
// canon:zy2aav — A stored detail names who may read it, and every read is logged
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
export async function readSourceLinkRun(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Answer<SourceLink, "arguments_malformed" | "not_a_member" | "source_link_unknown"> {
  const args = parseReadSourceLink(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  return inTransaction(state, ctx, (tx) => {
    const [row] = runIn(tx, sql`SELECT * FROM ${SOURCE_LINK} WHERE version = ${args.value.link}`);
    if (row === undefined || !namesReader(state, row, ctx.caller)) return refuse("source_link_unknown");
    const read = must(allocate(tx, ROW_ID, state.year(), null), "a reading's id");
    runIn(
      tx,
      sql`INSERT INTO ${SOURCE_LINK_READ} (read, link, version, by_member, at) VALUES (${read}, ${text(row.link)}, ${text(row.version)}, ${ctx.caller}, ${state.now()})`,
    );
    return accept(linkOf(row));
  });
}

/** The links on a source or a person that name the caller among their readers, and nothing of whom they join; none to the
 *  assistant's class, and to any other caller exactly as if none were held. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export async function sourceLinksOfRun(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly SourceLinkHeld[], "arguments_malformed"> {
  const args = parseSourceLinksOf(given);
  if (!args.ok) return args;
  const { source, person } = args.value;
  if ((source === null) === (person === null)) return refuse("arguments_malformed");
  if (!isMember(ctx)) return accept([]);
  const rows =
    source !== null
      ? state.rows(sql`SELECT * FROM ${SOURCE_LINK} WHERE source = ${source} ORDER BY person`)
      : state.rows(sql`SELECT * FROM ${SOURCE_LINK} WHERE person = ${person} ORDER BY source`);
  return accept(
    rows.filter((row) => namesReader(state, row, ctx.caller)).map((row) => heldLink(state, ctx.caller, row)),
  );
}
