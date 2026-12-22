// Organisations' sectors, set by a member's act, and the offices the active profiles name, seeded as office entities
// by the machine under a system rule.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { HeldPassage } from "@civicsmith/substrate-contracts";
import { createEntity, type EntityId } from "@civicsmith/substrate-entities";
import type { CitationRefused, Sector, SectorHeld, SeededOffice } from "../contract.ts";
import { administers, inTransaction, isMember } from "./acts.ts";
import { citePassage, documentsInUse } from "./citations.ts";
import { ORGANISATION_KINDS, oneOf, parseNothing, parseSectorsOf, parseSetSector, SECTORS } from "./declare.ts";
import { entityAt, markDue } from "./lines.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, json, passage, text } from "./shapes.ts";
import { type OrgState, runIn } from "./state.ts";
import { SECTOR, SEEDED_OFFICE } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** Sets an organisation's sector as the caller's act, with the passage that states it or on the member's word; the
 *  latest act governs, every earlier one kept. */
// canon:kk7x03 — Every organization carries a sector from a closed list
// canon:prmc39 — Organization
// canon:pqn47h — Organizations of every kind are held
export async function setSectorRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<
  SectorHeld,
  "arguments_malformed" | "not_a_member" | "entity_refused" | "vocabulary_unknown" | CitationRefused
> {
  const args = parseSetSector(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const stated = args.value.basis === null ? null : passage(args.value.basis);
  if (args.value.basis !== null && stated === null) return refuse("arguments_malformed");
  const entity = entityAt(state, ctx, args.value.entity);
  if (entity === null || !ORGANISATION_KINDS.includes(entity.kind)) return refuse("entity_refused");
  const sector = args.value.sector;
  if (!oneOf(SECTORS, sector)) return refuse("vocabulary_unknown", { detail: "sector" });
  const cited = stated === null ? null : await citePassage(state.record, ctx, stated);
  if (cited !== null && !cited.ok) return cited;
  const basis = cited === null ? null : cited.value;
  const at = state.now();
  return inTransaction(state, ctx, (tx) => {
    const used = documentsInUse(state.record, ctx, basis === null ? [] : [basis.document]);
    if (!used.ok) return used;
    runIn(
      tx,
      sql`INSERT INTO ${SECTOR} (entity, sector, basis, author, made_at) VALUES (${entity.id}, ${sector}, ${basis === null ? null : JSON.stringify(basis)}, ${ctx.caller}, ${at})`,
    );
    // A check end may read the sector, so the checks run again.
    markDue(tx, state.nowMs(), ["interest-checks"]);
    return accept({ entity: entity.id, sector, basis, by: ctx.caller as Actor, at });
  });
}

/** An organisation's sector as the latest act set it, whoever may see it, with the document its passage lies in (or
 *  `null` for a member's word); `null` where no act has set one. The machine reads it, and the reader of what it
 *  derives is asked for that document. */
export function sectorOf(
  state: OrgState,
  entity: string,
): { readonly sector: string; readonly document: string | null } | null {
  const [row] = state.rows(sql`SELECT sector, basis FROM ${SECTOR} WHERE entity = ${entity} ORDER BY seq DESC LIMIT 1`);
  if (row === undefined) return null;
  const basis = row.basis === null ? null : json<HeldPassage>(row.basis);
  return { sector: text(row.sector), document: basis === null ? null : basis.document };
}

/** An organisation's sector acts as the call may see them (an act from a passage only where it sees the document),
 *  latest first; the first governs for the call. */
// canon:kk7x03 — Every organization carries a sector from a closed list
// canon:p80hn5 — A fact from a public document follows that document's visibility
export async function sectorsOfRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly SectorHeld[], "arguments_malformed" | "entity_refused"> {
  const args = parseSectorsOf(given);
  if (!args.ok) return args;
  const entity = entityAt(state, ctx, args.value.entity);
  if (entity === null || !ORGANISATION_KINDS.includes(entity.kind)) return refuse("entity_refused");
  const out: SectorHeld[] = [];
  for (const row of state.rows(sql`SELECT * FROM ${SECTOR} WHERE entity = ${entity.id} ORDER BY seq DESC`)) {
    const basis = row.basis === null ? null : json<HeldPassage>(row.basis);
    if (basis !== null && !state.sees(ctx, basis.document)) continue;
    out.push({
      entity: entity.id,
      sector: text(row.sector) as Sector,
      basis,
      by: text(row.author) as Actor,
      at: text(row.made_at) as Instant,
    });
  }
  return accept(out);
}

/** The office entries the active profiles hold: each counterparty's role and body, keyed by the profile that first
 *  gives it and the entry. */
function officeEntries(
  state: OrgState,
): readonly { readonly profile: string; readonly entry: string; readonly label: string }[] {
  const listed = state.jurisdiction().view.counterparties;
  if (!Array.isArray(listed)) return [];
  const out: { profile: string; entry: string; label: string }[] = [];
  for (const one of listed) {
    if (!isObject(one) || typeof one.role !== "string" || typeof one.body !== "string") continue;
    const profile = typeof one.profile === "string" ? one.profile : "";
    out.push({ profile, entry: `counterparties/${one.role}/${one.body}`, label: `${one.role}, ${one.body}` });
  }
  return out;
}

/** How long a claim on an entry stands before a later call takes it over: far longer than one entity's creation. */
const CLAIM_STALE_MS = 60_000;

/** Creates an office entity, with its row, for each office entry the active profiles hold that no row keys yet:
 *  machine-written and asserted by the profile's rule; idempotent. An administrator's act at setup and after a profile
 *  changes. */
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
// canon:r4ymb1 — An office is an entity distinct from its holder
export async function seedOfficesRun(
  state: OrgState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly created: readonly SeededOffice[]; readonly held: number },
  "not_an_administrator" | "text_malformed"
> {
  const args = parseNothing(given);
  if (!args.ok) return args;
  if (!administers(ctx)) return refuse("not_an_administrator");
  const created: SeededOffice[] = [];
  let held = 0;
  for (const entry of officeEntries(state)) {
    // The entry is claimed before its entity is created, in a call of its own to entities, so a second call meanwhile
    // finds it held and never creates the office twice; a claim left by a call that stopped is taken over once stale.
    const claimed = inTransaction(state, ctx, (tx) => {
      const [row] = runIn(
        tx,
        sql`SELECT office, made_at FROM ${SEEDED_OFFICE} WHERE profile = ${entry.profile} AND entry = ${entry.entry}`,
      );
      if (row !== undefined && (row.office !== null || Date.parse(text(row.made_at)) > state.nowMs() - CLAIM_STALE_MS))
        return accept(false);
      runIn(
        tx,
        sql`INSERT INTO ${SEEDED_OFFICE} (profile, entry, office, made_at) VALUES (${entry.profile}, ${entry.entry}, NULL, ${state.now()}) ON CONFLICT (profile, entry) DO UPDATE SET made_at = excluded.made_at`,
      );
      return accept(true);
    });
    if (!claimed.ok || !claimed.value) {
      held += 1;
      continue;
    }
    const made = await call(state.ops, ctx, createEntity, { kind: "office", label: entry.label, aliases: [] });
    if (!made.ok) {
      inTransaction(state, ctx, (tx) => {
        runIn(tx, sql`DELETE FROM ${SEEDED_OFFICE} WHERE profile = ${entry.profile} AND entry = ${entry.entry}`);
        return accept(true);
      });
      // The label is the profile's words; any other refusal of these fixed arguments is a defect here.
      // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
      if (made.code === "text_malformed") return refuse("text_malformed", { detail: entry.entry });
      throw new TypeError(`organisations: seeding an office was refused (${made.code})`);
    }
    const office = made.value.written.entity;
    const at = state.now();
    inTransaction(state, ctx, (tx) => {
      runIn(
        tx,
        sql`UPDATE ${SEEDED_OFFICE} SET office = ${office}, made_at = ${at} WHERE profile = ${entry.profile} AND entry = ${entry.entry}`,
      );
      return accept(true);
    });
    created.push({ office, rule: { profile: entry.profile, entry: entry.entry }, machineWritten: true, at });
  }
  return accept({ created, held });
}

/** An office's seeded row, or `null` where a member created it. */
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
export function seededOfficeFor(state: OrgState, ctx: CallContext, office: EntityId): SeededOffice | null {
  if (entityAt(state, ctx, office) === null) return null;
  const [row] = state.rows(sql`SELECT * FROM ${SEEDED_OFFICE} WHERE office = ${office}`);
  return row === undefined
    ? null
    : {
        office,
        rule: { profile: text(row.profile), entry: text(row.entry) },
        machineWritten: true,
        at: text(row.made_at) as Instant,
      };
}
