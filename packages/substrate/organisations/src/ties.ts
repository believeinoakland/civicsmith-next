// Members' declared ties: lines on the member's handle, sourced to their own declaration, seen by that member and
// administrators alone and never by the assistant; the attestation before publication; the member's own disclosure
// of a tie to a project; and the machine's match of ties against projects, seen by the same narrow sight.
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { ConsumerSpec } from "@civicsmith/kernel-scheduler";
import { type Actor, allocateId, parseActor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { EntityId, Page } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFactId } from "@civicsmith/substrate-money";
import type {
  Attribution,
  Capacity,
  DisclosedTie,
  Line,
  LineId,
  ProjectConcerns,
  ShownAs,
  TieAttestation,
  TieDisclosure,
  TieNoticed,
} from "../contract.ts";
import { hypothesisIn, inTransaction, isMember, joined, seesProject, seesTiesOf } from "./acts.ts";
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
  ROW_ID,
  TIE_KINDS,
} from "./declare.ts";
import { entityAt, holdLine, isTie, lineRow, lineView, moveTiesMark, testimony, withdrawalOf } from "./lines.ts";
import { lastOf } from "./office-acts.ts";
import { aboutField, accept, must, refuse } from "./outcome.ts";
import { periodic, runPass } from "./passes.ts";
import { json, memberReason, pageLimit, text } from "./shapes.ts";
import { type OrgState, runIn } from "./state.ts";
import {
  MEMBER_TIE,
  MEMBER_TIE_WITHDRAWAL,
  TIE_ATTESTATION,
  TIE_DISCLOSURE,
  TIE_ITEM,
  TIE_NOTICED,
  TIES_MARK,
} from "./tables.ts";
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
  | "arguments_malformed"
  | "not_a_member"
  | "entity_refused"
  | "vocabulary_unknown"
  | "text_malformed"
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseDeclareTie(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const entity = entityAt(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_refused");
  const kind = args.value.kind;
  if (!oneOf(TIE_KINDS, kind)) return refuse("vocabulary_unknown", aboutField("kind"));
  const capacity = args.value.capacity;
  if (kind === "holds" ? !oneOf(CAPACITIES, capacity) : capacity !== null)
    return refuse("vocabulary_unknown", aboutField("capacity"));
  if (!oneOf(ATTRIBUTIONS, args.value.attribution)) return refuse("vocabulary_unknown", aboutField("attribution"));
  const attribution = args.value.attribution;
  // The note is the reason of the act.
  const note = memberReason(args.value.note);
  if (note === null) return refuse("text_malformed", aboutField("note"));
  // A declared tie is a line, and no line names a hypothesis.
  // canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
  const hypothesis = hypothesisIn(state, args.value);
  if (!hypothesis.ok) return hypothesis;
  const member = ctx.caller as Actor;
  return inTransaction(state, ctx, (tx) =>
    accept({
      line: holdLine(
        state,
        tx,
        ctx,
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
    .rows(sql`SELECT * FROM ${MEMBER_TIE} WHERE from_member = ${member} ORDER BY seq`)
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

/** What tells whether an entity is the one given, an office that was corrected being the one it really is: a tie declared
 *  to either is a tie to that office. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
function isIt(state: OrgState, entity: EntityId): (one: EntityId) => boolean {
  const now = lastOf(state, entity);
  return (one) => one === entity || lastOf(state, one) === now;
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
    (line) => line.withdrawn === null && entities.some(isIt(state, line.to.entity)),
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
  const none: Id<string>[] = [];
  for (const id of args.value.entities) {
    const entity = entityAt(state, ctx, id);
    if (entity === null) none.push(id as Id<string>);
    else if (!entities.includes(entity.id)) entities.push(entity.id);
  }
  if (none.length > 0) return refuse("entity_refused", { items: none });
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
export function namedBy(
  state: OrgState,
  ctx: CallContext,
  concerns: { readonly entities: readonly EntityId[]; readonly moneyFacts: readonly MoneyFactId[] },
  entity: EntityId,
): readonly ({ readonly subject: true } | { readonly vendor: MoneyFactId })[] {
  const out: ({ readonly subject: true } | { readonly vendor: MoneyFactId })[] = [];
  const is = isIt(state, entity);
  if (concerns.entities.some(is)) out.push({ subject: true });
  for (const id of concerns.moneyFacts) {
    const fact = factOf(state.money, ctx, id);
    if (fact.ok && fact.value.payee.stated && fact.value.payee.entity !== null && is(fact.value.payee.entity))
      out.push({ vendor: fact.value.id });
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
  const concerns = seesProject(ctx, project) ? reader.concerns(ctx, project as Id<string>) : null;
  if (concerns === null) return refuse("project_unknown");
  if (namedBy(state, ctx, concerns, line.to.entity).length === 0) return refuse("project_not_concerned");
  if (concerns.published) return refuse("project_published");
  const attribution = args.value.attribution;
  if (!oneOf(ATTRIBUTIONS, attribution)) return refuse("vocabulary_unknown", aboutField("attribution"));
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
    moveTiesMark(state, tx, project);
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

/** The ties disclosed to a project, each shown at the attribution its member chose, to a caller who has joined the
 *  project or who administers; never to the assistant's class, answered as any other caller, as for none. */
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
  if (!isMember(ctx) || !(joined(state, ctx, project) || ctx.sight.administers)) return accept([]);
  const out: DisclosedTie[] = [];
  for (const row of state.rows(sql`SELECT * FROM ${TIE_DISCLOSURE} WHERE project = ${project} ORDER BY seq`)) {
    const [tie] = state.rows(sql`SELECT * FROM ${MEMBER_TIE} WHERE id = ${text(row.tie)}`);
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
    // The tie's id is the same in every project, so it is shown only where the member's handle is: at another
    // attribution it would join this disclosure to the member's disclosure by name elsewhere.
    // canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
    out.push({
      tie: attribution === "name" ? (text(tie.id) as LineId) : null,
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

/** The mark of the ties disclosed to a project: a digest of the project and the last mark drawn for it, so that two
 *  projects no tie was disclosed to don't read as alike. */
export const tiesMarkOf = (state: OrgState, project: Id<string>): string => {
  const [row] = state.rows(sql`SELECT mark FROM ${TIES_MARK} WHERE project = ${project}`);
  return sha256(JSON.stringify([project, row === undefined ? null : text(row.mark)]));
};

/** A tie's fields a disclosure shows, read as its own sight would: its kind, capacity, validity and withdrawal. */
function lineViewOfTie(state: OrgState, tie: Row): Pick<DisclosedTie, "kind" | "capacity" | "valid" | "withdrawn"> {
  const held = json<{ readonly valid: DisclosedTie["valid"]["valid"] }>(tie.valid);
  const withdrawal = withdrawalOf(state, tie);
  return {
    kind: text(tie.kind) as DisclosedTie["kind"],
    capacity: tie.capacity === null ? null : (text(tie.capacity) as Capacity),
    valid: held as DisclosedTie["valid"],
    withdrawn: withdrawal === null ? null : withdrawal.at,
  };
}

/** A match as held, but its denominator, which each reader is given as they may see it. */
export function noticedOf(row: Row): Omit<TieNoticed, "denominator"> {
  return {
    project: text(row.project) as Id<string>,
    tie: text(row.tie) as LineId,
    member: text(row.member) as Actor,
    entity: text(row.entity) as EntityId,
    through: json<TieNoticed["through"]>(row.through),
    at: text(row.made_at) as Instant,
  };
}

/** Every declared tie not withdrawn, in the order declared. */
const standingTies = (state: OrgState): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${MEMBER_TIE} WHERE id NOT IN (SELECT line FROM ${MEMBER_TIE_WITHDRAWAL}) ORDER BY seq`);

/** What a match was made against, as the call may see it now: how many ties of the member stand, and how many entities
 *  and money facts of the project the call may see. */
// canon:m3nb22 — A count is a disclosure
// canon:pkvndx — A result reaches members as "Noticed", a labeled hypothesis with its derivation and denominator, never a "conflict"
export function comparedWith(
  state: OrgState,
  ctx: CallContext,
  ties: number,
  concerns: ProjectConcerns | null,
): { readonly ties: number; readonly entities: number; readonly facts: number } {
  const facts = (concerns?.moneyFacts ?? []).filter((fact) => factOf(state.money, ctx, fact).ok).length;
  return { ties, entities: concerns?.entities.length ?? 0, facts };
}

/** Which matches held the call may be told of, and how many ties of a member stand. A match is told where the call may
 *  see the member's ties, the project, and the money fact cited; one of a tie since withdrawn is held until the next
 *  pass, and is no longer one. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:m3nb22 — A count is a disclosure
export function matchesSeen(
  state: OrgState,
  ctx: CallContext,
): { readonly seen: (row: Row) => boolean; readonly standingOf: (member: string) => number } {
  const standing = new Map(standingTies(state).map((tie) => [text(tie.id), text(tie.from_member)]));
  return {
    seen: (row) => {
      const { tie, member, project, through } = noticedOf(row);
      if (!seesTiesOf(ctx, member) || !standing.has(tie) || !seesProject(ctx, project)) return false;
      return !("vendor" in through) || factOf(state.money, ctx, through.vendor).ok;
    },
    standingOf: (member) => [...standing.values()].filter((one) => one === member).length,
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
  const { after } = args.value;
  const reader = state.slots.projects;
  if (reader === null) return refuse("projects_unreadable");
  // Another's ties answer as a member's who has none, whom no position is one of.
  if (!seesTiesOf(ctx, member))
    return after === null ? accept({ items: [], next: null }) : refuse("position_malformed");
  const { seen, standingOf } = matchesSeen(state, ctx);
  const standing = standingOf(member);
  const denominators = new Map<string, string>();
  const denominatorOf = (project: Id<string>): string => {
    const held = denominators.get(project);
    if (held !== undefined) return held;
    const { ties, entities, facts } = comparedWith(state, ctx, standing, reader.concerns(ctx, project));
    const said = `ties=${ties};entities=${entities};money_facts=${facts}`;
    denominators.set(project, said);
    return said;
  };
  // A position is a match's own key, which says what the match does, never its number, which would tell how many the
  // machine noticed before it, other members' and hidden projects' among them.
  // canon:m3nb22 — A count is a disclosure
  // canon:ttfbje — A member's ties are seen by that member and by administrators
  const [made] =
    after === null
      ? []
      : state.rows(sql`SELECT * FROM ${TIE_NOTICED} WHERE match_key = ${after} AND member = ${member}`).filter(seen);
  if (after !== null && made === undefined) return refuse("position_malformed");
  const items: TieNoticed[] = [];
  let last: string | null = null;
  for (const row of state.rows(
    sql`SELECT * FROM ${TIE_NOTICED} WHERE member = ${member} AND seq > ${Number(made?.seq ?? 0)} ORDER BY seq`,
  )) {
    if (!seen(row)) continue;
    if (items.length === limit) return accept({ items, next: last });
    const noticed = noticedOf(row);
    items.push({ ...noticed, denominator: denominatorOf(noticed.project) });
    last = text(row.match_key);
  }
  return accept({ items, next: null });
}

/** How long the match waits before it runs again with nothing marked due: projects change in the slice that holds
 *  them, which tells organisations nothing. */
const MATCH_EVERY_MS = 60 * 60 * 1000;

/** Draws the key of the item about a member's ties to an entity in a project, where none is held yet. */
function keyItem(state: OrgState, tx: Transaction, member: string, project: string, entity: string): void {
  const held = sql`SELECT 1 AS held FROM ${TIE_ITEM} WHERE member = ${member} AND entity = ${entity} AND project = ${project}`;
  if (runIn(tx, held).length > 0) return;
  const id = must(allocateId(tx, ROW_ID, state.year(), null), "an item's key");
  runIn(
    tx,
    sql`INSERT INTO ${TIE_ITEM} (id, member, project, entity) VALUES (${id}, ${member}, ${project}, ${entity})`,
  );
}

/** Matches every standing declared tie against every project the scheduler's call may see, through the project reader
 *  and money's `factOf`, fetching nothing: one project per unit of a pass, within its budget, each match held once in
 *  its own table and one no longer raised removed as the pass ends. Answers whether the pass ended. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function matchTies(state: OrgState, ctx: CallContext, began: number): Promise<boolean> {
  const reader = state.slots.projects;
  return runPass(state, ctx, began, {
    name: "tie-matches",
    units: reader === null ? [] : reader.projects(ctx),
    unit: async (project, pass) => {
      const concerns = reader === null ? null : reader.concerns(ctx, project as Id<string>);
      const ties = standingTies(state);
      const wanted: {
        key: string;
        tie: string;
        member: string;
        entity: string;
        through: string;
      }[] = [];
      if (concerns !== null)
        for (const tie of ties) {
          const member = text(tie.from_member);
          for (const through of namedBy(state, ctx, concerns, text(tie.to_entity) as EntityId)) {
            const throughJson = canonicalJson(through as unknown as JsonValue);
            const key = canonicalJson({ tie: text(tie.id), project, through: throughJson });
            wanted.push({
              key,
              tie: text(tie.id),
              member,
              entity: text(tie.to_entity),
              through: throughJson,
            });
          }
        }
      const at = state.now();
      return (tx) => {
        for (const one of wanted) {
          // A tie expunged since it was read leaves nothing noticed of it.
          if (runIn(tx, sql`SELECT 1 AS held FROM ${MEMBER_TIE} WHERE id = ${one.tie}`).length === 0) continue;
          keyItem(state, tx, one.member, project, one.entity);
          runIn(
            tx,
            sql`INSERT INTO ${TIE_NOTICED} (match_key, tie, project, member, entity, through, made_at, pass) VALUES (${one.key}, ${one.tie}, ${project}, ${one.member}, ${one.entity}, ${one.through}, ${at}, ${pass}) ON CONFLICT (match_key) DO UPDATE SET pass = excluded.pass`,
          );
        }
      };
    },
    end: (tx, pass) => {
      runIn(tx, sql`DELETE FROM ${TIE_NOTICED} WHERE pass < ${pass}`);
    },
  });
}

/** The consumer `tie-matches`. */
export function tieMatchesConsumer(state: OrgState): ConsumerSpec {
  return periodic(
    state,
    "tie-matches",
    61,
    MATCH_EVERY_MS,
    () => state.slots.projects !== null && state.rows(sql`SELECT 1 AS t FROM ${MEMBER_TIE} LIMIT 1`).length > 0,
    (ctx, began) => matchTies(state, ctx, began),
  );
}
