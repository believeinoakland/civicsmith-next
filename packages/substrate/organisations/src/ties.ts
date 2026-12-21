// Members' declared ties: lines on the member's handle, sourced to their own declaration, seen by that member and
// administrators alone and never by the assistant; the attestation before publication; the member's own disclosure
// of a tie to a project; and the machine's match of ties against projects, seen by the same narrow sight.
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, parseActor, type Row, sql } from "@civicsmith/kernel-store";
import type { EntityId, Page } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFactId } from "@civicsmith/substrate-money";
import type {
  Attribution,
  Capacity,
  DisclosedTie,
  Line,
  LineId,
  ShownAs,
  TieAttestation,
  TieDisclosure,
  TieNoticed,
} from "../contract.ts";
import { inTransaction, isMember, joined, seesTiesOf } from "./acts.ts";
import {
  ATTRIBUTIONS,
  CAPACITIES,
  oneOf,
  parseAttestTies,
  parseDeclareTie,
  parseDisclosedTies,
  parseDiscloseTie,
  parseMemberArgs,
  parseTieMatches,
  TIE_KINDS,
} from "./declare.ts";
import { entityAt, holdLine, isTie, lineRow, lineView, testimony } from "./lines.ts";
import { accept, must, refuse } from "./outcome.ts";
import { json, memberText, pageLimit, text } from "./shapes.ts";
import { type OrgState, runIn } from "./state.ts";
import { LINE, LINE_WITHDRAWAL, RUN, TIE_ATTESTATION, TIE_DISCLOSURE, TIE_NOTICED } from "./tables.ts";
import { NOT_STATED } from "./validity.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** Records the caller's own tie as a line from their handle to the entity, sourced to their own declaration, their
 *  testimony at D. Nobody declares another's, and the machine declares none: the op admits only a member's session. */
// canon:0acjgk — Each member declares their own ties; nobody declares another's
// canon:yd7a3e — Members are pseudonymous, carry no legal name, and their ties are recorded only by their own act
// canon:h7483f — A member's declared tie is an ordinary tie on their handle, sourced to their own declaration
// canon:kp8tka — Member tie
export async function declareTieRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly line: LineId },
  "arguments_malformed" | "not_a_member" | "entity_refused" | "vocabulary_unknown" | "text_malformed"
> {
  const args = parseDeclareTie(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const entity = entityAt(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_refused");
  const kind = args.value.kind;
  if (!oneOf(TIE_KINDS, kind)) return refuse("vocabulary_unknown", { detail: "kind" });
  const capacity = args.value.capacity;
  if (kind === "holds" ? !oneOf(CAPACITIES, capacity) : capacity !== null)
    return refuse("vocabulary_unknown", { detail: "capacity" });
  if (!oneOf(ATTRIBUTIONS, args.value.attribution)) return refuse("vocabulary_unknown", { detail: "attribution" });
  const attribution = args.value.attribution;
  const note = memberText(args.value.note);
  if (note === null) return refuse("text_malformed", { detail: "note" });
  const member = ctx.caller as Actor;
  return inTransaction(state, ctx, (tx) =>
    accept({
      line: holdLine(
        state,
        tx,
        {
          kind,
          from: { member },
          to: entity.id,
          role: null,
          capacity: kind === "holds" ? (capacity as Capacity) : null,
          title: null,
          valid: NOT_STATED(state.zone() ?? "UTC"),
          basis: { testimony: { author: member, statement: note } },
          assertion: testimony(member),
          ends: null,
          attribution: attribution as Attribution,
          machine: false,
        },
        member,
      ),
    }),
  );
}

/** A member's declared ties as the call reads them, withdrawn ones included; none where the call may not see them. */
function tiesOfMember(state: OrgState, ctx: CallContext, member: string): readonly Line[] {
  if (!seesTiesOf(ctx, member)) return [];
  return state
    .rows(sql`SELECT * FROM ${LINE} WHERE from_member = ${member} ORDER BY seq`)
    .map((row) => lineView(state, ctx, row, "ties"))
    .filter((line): line is Line => line !== null);
}

/** The member a tie read names (the caller where `null`), or `null` where the name is no actor's. */
function memberNamed(ctx: CallContext, member: string | null): Actor | null {
  if (member === null) return ctx.caller as Actor;
  const parsed = parseActor(member);
  return parsed.ok ? parsed.value : null;
}

// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export async function tiesOfRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly Line[], "arguments_malformed"> {
  const args = parseMemberArgs(given);
  if (!args.ok) return args;
  const member = memberNamed(ctx, args.value.member);
  return member === null ? refuse("arguments_malformed") : accept(tiesOfMember(state, ctx, member));
}

/** The member's standing ties to any of the entities, each with its attribution, where the call may see them. */
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
export function tiesConcerningFor(
  state: OrgState,
  ctx: CallContext,
  member: Actor,
  entities: readonly EntityId[],
): readonly Line[] {
  return tiesOfMember(state, ctx, member).filter(
    (line) => line.withdrawn === null && entities.includes(line.to.entity),
  );
}

/** Records the caller's attestation that they hold no undeclared tie to the entities a work product names, and answers
 *  their declared ties to those entities, to be disclosed. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export async function attestTiesRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly attestation: TieAttestation; readonly ties: readonly Line[] },
  "arguments_malformed" | "not_a_member" | "entity_refused"
> {
  const args = parseAttestTies(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const work = args.value.work.trim();
  if (work.length === 0) return refuse("arguments_malformed");
  const entities: EntityId[] = [];
  for (const id of args.value.entities) {
    const entity = entityAt(state, ctx, id);
    if (entity === null) return refuse("entity_refused");
    if (!entities.includes(entity.id)) entities.push(entity.id);
  }
  const at = state.now();
  const member = ctx.caller as Actor;
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${TIE_ATTESTATION} (work, member, entities, made_at) VALUES (${work}, ${member}, ${JSON.stringify(entities)}, ${at}) ON CONFLICT (work, member) DO UPDATE SET entities = excluded.entities, made_at = excluded.made_at`,
    );
    return accept({
      attestation: { work: work as Id<string>, entities, by: member, at },
      ties: tiesConcerningFor(state, ctx, member, entities),
    });
  });
}

/** A member's attestation for a work product, or `null`; never to the assistant's class. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export function attestationFor(
  state: OrgState,
  ctx: CallContext,
  work: Id<string>,
  member: Actor,
): TieAttestation | null {
  if (ctx.class === "assistant") return null;
  const [row] = state.rows(sql`SELECT * FROM ${TIE_ATTESTATION} WHERE work = ${work} AND member = ${member}`);
  return row === undefined
    ? null
    : { work, entities: json<EntityId[]>(row.entities), by: member, at: text(row.made_at) as Instant };
}

/** A disclosure as held. */
function disclosureOf(row: Row): TieDisclosure {
  return {
    tie: text(row.tie) as LineId,
    project: text(row.project) as Id<string>,
    attribution: text(row.attribution) as Attribution,
    by: text(row.author) as Actor,
    at: text(row.made_at) as Instant,
  };
}

/** How a project names an entity: among its entities, or as the payee of a money fact it holds the call may see. */
function namedBy(
  state: OrgState,
  ctx: CallContext,
  concerns: { readonly entities: readonly EntityId[]; readonly moneyFacts: readonly MoneyFactId[] },
  entity: EntityId,
): readonly ({ readonly subject: true } | { readonly vendor: MoneyFactId })[] {
  const out: ({ readonly subject: true } | { readonly vendor: MoneyFactId })[] = [];
  if (concerns.entities.includes(entity)) out.push({ subject: true });
  for (const id of concerns.moneyFacts) {
    const fact = factOf(state.money, ctx, id);
    if (fact.ok && fact.value.payee.stated && fact.value.payee.entity === entity) out.push({ vendor: fact.value.id });
  }
  return out;
}

/** Discloses one of the caller's standing ties to the participants of a project that concerns the tied entity, at the
 *  attribution they choose, before the project publishes. Nobody else discloses it, an administrator included. */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
// canon:0acjgk — Each member declares their own ties; nobody declares another's
export async function discloseTieRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<
  TieDisclosure,
  | "arguments_malformed"
  | "not_a_member"
  | "line_unknown"
  | "not_own_tie"
  | "line_withdrawn"
  | "projects_unreadable"
  | "project_unknown"
  | "project_not_concerned"
  | "project_published"
  | "vocabulary_unknown"
  | "cover_absent"
  | "tie_disclosed"
> {
  const args = parseDiscloseTie(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const row = lineRow(state, args.value.tie);
  const line = row === null ? null : lineView(state, ctx, row, "ties");
  if (row === null || line === null) return refuse("line_unknown");
  if (!isTie(row) || text(row.from_member) !== ctx.caller) return refuse("not_own_tie");
  if (line.withdrawn !== null) return refuse("line_withdrawn");
  const reader = state.slots.projects;
  if (reader === null) return refuse("projects_unreadable");
  const project = args.value.project;
  const concerns = joined(ctx, project) ? reader.concerns(ctx, project as Id<string>) : null;
  if (concerns === null) return refuse("project_unknown");
  if (namedBy(state, ctx, concerns, line.to.entity).length === 0) return refuse("project_not_concerned");
  if (concerns.published) return refuse("project_published");
  const attribution = args.value.attribution;
  if (!oneOf(ATTRIBUTIONS, attribution)) return refuse("vocabulary_unknown", { detail: "attribution" });
  const cover = attribution === "cover" ? state.cover(ctx.caller) : null;
  if (attribution === "cover" && cover === null) return refuse("cover_absent");
  const [held] = state.rows(
    sql`SELECT 1 AS held FROM ${TIE_DISCLOSURE} WHERE tie = ${line.id} AND project = ${project}`,
  );
  if (held !== undefined) return refuse("tie_disclosed");
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${TIE_DISCLOSURE} (tie, project, attribution, cover, author, made_at) VALUES (${line.id}, ${project}, ${attribution}, ${cover}, ${ctx.caller}, ${state.now()})`,
    );
    const [made] = runIn(tx, sql`SELECT * FROM ${TIE_DISCLOSURE} WHERE tie = ${line.id} AND project = ${project}`);
    return accept(disclosureOf(made as Row));
  });
}

/** A member's disclosures, oldest first, to the tie's own sight; any other caller is answered as for none. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
export async function tieDisclosuresOfRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly TieDisclosure[], "arguments_malformed"> {
  const args = parseMemberArgs(given);
  if (!args.ok) return args;
  const member = memberNamed(ctx, args.value.member);
  if (member === null) return refuse("arguments_malformed");
  if (!seesTiesOf(ctx, member)) return accept([]);
  const ties = new Set(tiesOfMember(state, ctx, member).map((line) => line.id as string));
  return accept(
    state
      .rows(sql`SELECT * FROM ${TIE_DISCLOSURE} ORDER BY seq`)
      .filter((row) => ties.has(text(row.tie)))
      .map(disclosureOf),
  );
}

/** The ties disclosed to a project, each shown at the attribution its member chose, to a caller whose sight holds the
 *  project as joined or who administers; never to the assistant's class, answered as any other caller, as for none. */
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
export async function disclosedTiesRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly DisclosedTie[], "arguments_malformed"> {
  const args = parseDisclosedTies(given);
  if (!args.ok) return args;
  const project = args.value.project;
  if (!isMember(ctx) || !(joined(ctx, project) || ctx.sight.administers)) return accept([]);
  const out: DisclosedTie[] = [];
  for (const row of state.rows(sql`SELECT * FROM ${TIE_DISCLOSURE} WHERE project = ${project} ORDER BY seq`)) {
    const [tie] = state.rows(sql`SELECT * FROM ${LINE} WHERE id = ${text(row.tie)}`);
    if (tie === undefined) continue;
    const attribution = text(row.attribution) as Attribution;
    const shownAs: ShownAs =
      attribution === "team"
        ? { team: true }
        : attribution === "project"
          ? { project: true }
          : attribution === "cover"
            ? { cover: text(row.cover) }
            : { member: text(tie.from_member) as Actor };
    const line = lineViewOfTie(state, tie);
    out.push({
      tie: text(tie.id) as LineId,
      kind: line.kind,
      capacity: line.capacity,
      entity: text(tie.to_entity) as EntityId,
      valid: line.valid,
      shownAs,
      project: project as Id<string>,
      at: text(row.made_at) as Instant,
      withdrawn: line.withdrawn,
    });
  }
  return accept(out);
}

/** A tie's fields a disclosure shows, read as its own sight would: its kind, capacity, validity and withdrawal. */
function lineViewOfTie(state: OrgState, tie: Row): Pick<DisclosedTie, "kind" | "capacity" | "valid" | "withdrawn"> {
  const held = json<{ readonly valid: DisclosedTie["valid"]["valid"] }>(tie.valid);
  const [withdrawal] = state.rows(sql`SELECT made_at FROM ${LINE_WITHDRAWAL} WHERE line = ${text(tie.id)}`);
  return {
    kind: text(tie.kind) as DisclosedTie["kind"],
    capacity: tie.capacity === null ? null : (text(tie.capacity) as Capacity),
    valid: held as DisclosedTie["valid"],
    withdrawn: withdrawal === undefined ? null : (text(withdrawal.made_at) as Instant),
  };
}

/** A match as held. */
function noticedOf(row: Row): TieNoticed {
  return {
    project: text(row.project) as Id<string>,
    tie: text(row.tie) as LineId,
    member: text(row.member) as Actor,
    entity: text(row.entity) as EntityId,
    through: json<TieNoticed["through"]>(row.through),
    denominator: text(row.denominator),
    at: text(row.made_at) as Instant,
  };
}

/** A page of what the machine noticed matching a member's standing ties: to that member and administrators alone,
 *  only for a project the call's sight holds and where it may see the money fact cited. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
export async function tieMatchesRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<TieNoticed>, "arguments_malformed" | "position_malformed" | "projects_unreadable"> {
  const args = parseTieMatches(given);
  if (!args.ok) return args;
  const limit = pageLimit(args.value.limit);
  const member = memberNamed(ctx, args.value.member);
  if (limit === null || member === null) return refuse("arguments_malformed");
  const after = args.value.after;
  if (after !== null && !/^\d+$/.test(after)) return refuse("position_malformed");
  if (state.slots.projects === null) return refuse("projects_unreadable");
  if (!seesTiesOf(ctx, member)) return accept({ items: [], next: null });
  const items: TieNoticed[] = [];
  let last = 0;
  for (const row of state.rows(
    sql`SELECT * FROM ${TIE_NOTICED} WHERE member = ${member} AND seq > ${after === null ? 0 : Number(after)} ORDER BY seq`,
  )) {
    const noticed = noticedOf(row);
    if (!joined(ctx, noticed.project)) continue;
    if ("vendor" in noticed.through && !factOf(state.money, ctx, noticed.through.vendor).ok) continue;
    if (items.length === limit) return accept({ items, next: String(last) });
    items.push(noticed);
    last = Number(row.seq);
  }
  return accept({ items, next: null });
}

/** How long the match waits before it runs again with nothing marked due: projects change in the slice that holds
 *  them, which tells organisations nothing. */
const MATCH_EVERY_MS = 60 * 60 * 1000;

/** Matches every standing declared tie against every project the scheduler's call may see, through the project reader
 *  and money's `factOf`, fetching nothing; each match held once, in its own table, and a match no longer raised
 *  removed. Writes nothing over unchanged inputs. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function matchTies(state: OrgState, ctx: CallContext): void {
  const reader = state.slots.projects;
  const ties = state
    .rows(sql`SELECT * FROM ${LINE} WHERE from_member IS NOT NULL ORDER BY seq`)
    .filter((row) => state.rows(sql`SELECT 1 AS w FROM ${LINE_WITHDRAWAL} WHERE line = ${text(row.id)}`).length === 0);
  const wanted = new Map<
    string,
    { tie: string; project: string; member: string; entity: string; through: string; denominator: string }
  >();
  if (reader !== null && ties.length > 0)
    for (const project of reader.projects(ctx)) {
      const concerns = reader.concerns(ctx, project);
      if (concerns === null) continue;
      for (const tie of ties) {
        const member = text(tie.from_member);
        const standing = ties.filter((one) => text(one.from_member) === member).length;
        const denominator = `ties=${standing};entities=${concerns.entities.length};money_facts=${concerns.moneyFacts.length}`;
        for (const through of namedBy(state, ctx, concerns, text(tie.to_entity) as EntityId)) {
          const throughJson = canonicalJson(through as unknown as JsonValue);
          const key = canonicalJson({ tie: text(tie.id), project, through: throughJson });
          wanted.set(key, {
            tie: text(tie.id),
            project,
            member,
            entity: text(tie.to_entity),
            through: throughJson,
            denominator,
          });
        }
      }
    }
  inTransaction(state, ctx, (tx) => {
    const held = new Map(
      runIn(tx, sql`SELECT match_key, denominator FROM ${TIE_NOTICED}`).map((row) => [
        text(row.match_key),
        text(row.denominator),
      ]),
    );
    for (const key of held.keys())
      if (!wanted.has(key)) runIn(tx, sql`DELETE FROM ${TIE_NOTICED} WHERE match_key = ${key}`);
    for (const [key, one] of wanted)
      if (held.has(key) && held.get(key) !== one.denominator)
        runIn(tx, sql`UPDATE ${TIE_NOTICED} SET denominator = ${one.denominator} WHERE match_key = ${key}`);
      else if (!held.has(key))
        runIn(
          tx,
          sql`INSERT INTO ${TIE_NOTICED} (match_key, tie, project, member, entity, through, denominator, made_at) VALUES (${key}, ${one.tie}, ${one.project}, ${one.member}, ${one.entity}, ${one.through}, ${one.denominator}, ${state.now()})`,
        );
    runIn(
      tx,
      sql`INSERT INTO ${RUN} (name, last_ms, due) VALUES ('tie-matches', ${state.nowMs()}, 0) ON CONFLICT (name) DO UPDATE SET last_ms = excluded.last_ms, due = 0`,
    );
    return accept(true);
  });
}

/** The consumer of a periodic run: due at once after a change marks it, else an interval after its last run while
 *  anything it reads is held. */
export function periodic(
  state: OrgState,
  name: string,
  phase: number,
  every: number,
  holds: () => boolean,
  work: (ctx: CallContext) => Promise<void> | void,
): ConsumerSpec {
  const due = (now: Instant): Instant | null => {
    if (!holds()) return null;
    const [row] = state.rows(sql`SELECT last_ms, due FROM ${RUN} WHERE name = ${name}`);
    if (row === undefined || Number(row.due) === 1) return now;
    return new Date(Number(row.last_ms) + every).toISOString() as Instant;
  };
  return {
    name,
    phase: must(parsePhase(phase), `the phase of ${name}`),
    wake: due,
    due,
    run: async (ctx) => {
      await work(ctx);
      return { endedRows: false };
    },
    holdsItself: false,
  };
}

/** The consumer `tie-matches`. */
export function tieMatchesConsumer(state: OrgState): ConsumerSpec {
  return periodic(
    state,
    "tie-matches",
    61,
    MATCH_EVERY_MS,
    () =>
      state.slots.projects !== null &&
      state.rows(sql`SELECT 1 AS t FROM ${LINE} WHERE from_member IS NOT NULL LIMIT 1`).length > 0,
    (ctx) => matchTies(state, ctx),
  );
}
