// Organisations' sectors, set by a member's act, and the offices the active profiles name, seeded as office entities
// by the machine under a system rule.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { createEntity, type EntityId } from "@civicsmith/substrate-entities";
import type { SectorHeld, SeededOffice } from "../contract.ts";
import { administers, inTransaction, isMember } from "./acts.ts";
import { ORGANISATION_KINDS, oneOf, parseNothing, parseSetSector, SECTORS } from "./declare.ts";
import { entityAt } from "./lines.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, passage, text } from "./shapes.ts";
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
  "arguments_malformed" | "not_a_member" | "entity_refused" | "vocabulary_unknown" | "passage_unknown"
> {
  const args = parseSetSector(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const basis = args.value.basis === null ? null : passage(args.value.basis);
  if (args.value.basis !== null && basis === null) return refuse("arguments_malformed");
  const entity = entityAt(state, ctx, args.value.entity);
  if (entity === null || !ORGANISATION_KINDS.includes(entity.kind)) return refuse("entity_refused");
  const sector = args.value.sector;
  if (!oneOf(SECTORS, sector)) return refuse("vocabulary_unknown", { detail: "sector" });
  if (basis !== null && !state.sees(ctx, basis.document)) return refuse("passage_unknown");
  const at = state.now();
  return inTransaction(state, ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${SECTOR} (entity, sector, basis, author, made_at) VALUES (${entity.id}, ${sector}, ${basis === null ? null : JSON.stringify(basis)}, ${ctx.caller}, ${at})`,
    );
    return accept({ entity: entity.id, sector, basis, by: ctx.caller as Actor, at });
  });
}

/** An organisation's sector as the latest act set it, or `null` where none has. */
export function sectorOf(state: OrgState, entity: string): string | null {
  const [row] = state.rows(sql`SELECT sector FROM ${SECTOR} WHERE entity = ${entity} ORDER BY seq DESC LIMIT 1`);
  return row === undefined ? null : text(row.sector);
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
    const [row] = state.rows(
      sql`SELECT office FROM ${SEEDED_OFFICE} WHERE profile = ${entry.profile} AND entry = ${entry.entry}`,
    );
    if (row !== undefined) {
      held += 1;
      continue;
    }
    const made = await call(state.ops, ctx, createEntity, { kind: "office", label: entry.label, aliases: [] });
    if (!made.ok) return refuse("text_malformed", { detail: entry.entry });
    const office = made.value.written.entity;
    const at = state.now();
    inTransaction(state, ctx, (tx) => {
      runIn(
        tx,
        sql`INSERT INTO ${SEEDED_OFFICE} (profile, entry, office, made_at) VALUES (${entry.profile}, ${entry.entry}, ${office}, ${at})`,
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
