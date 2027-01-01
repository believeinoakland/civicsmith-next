// Expunging: a named member's act, in their own session, on one of the four grounds, through `kernel/store`, leaving a
// tombstone and never the content; and beside that of a claim or a person fact, what tells that it was removed.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import {
  askHold,
  type ExpungeGround,
  expunge,
  type HoldAnswer,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { lineSeenBy } from "@civicsmith/substrate-organisations";
import { inTransaction, isMember } from "./acts.ts";
import { parseExpunge } from "./declare.ts";
import type { Pair } from "./fingerprint.ts";
import { claimRests, claimRow, claimSeen } from "./identity.ts";
import { keepRemovedLink } from "./locked.ts";
import { accept, refuse } from "./outcome.ts";
import { factRow, factView, namesReader } from "./people.ts";
import { KEPT, KEPT_OF_CONTACT, type Kept, type KeptIn, keepRemoved } from "./removed.ts";
import { isObject, keysAre, text } from "./shapes.ts";
import type { PeopleState } from "./state.ts";
import { CONTACT, IDENTITY_CLAIM, SOURCE_LINK, SOURCE_LINK_READ, SOURCE_LINK_REPLACED } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

type Unknown = "claim_unknown" | "fact_unknown" | "source_unknown";

type Code =
  | "arguments_malformed"
  | "not_a_member"
  | Unknown
  | "ground_incomplete"
  | "demand_kind_unlisted"
  | "hold_in_place"
  | "hold_unknown";

/** One table's rows under the key, removed through the store. */
type Removal = { readonly table: TableDeclaration; readonly key: Row };

/** What an act removes, and what is kept of it, and where: of a source link, which links went, who could read
 *  each, when it was made, and a fingerprint of the two. */
type Removing = { readonly removals: readonly Removal[] } & (
  | { readonly kept: Kept & { readonly in: KeptIn } }
  | { readonly links: readonly Row[]; readonly pair: Pair }
);

/** Whether an active profile lists a lawful demand of the kind, though the profiles differ on what it covers. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:sqnf2v — No jurisdiction in the product's code
function demandListed(state: PeopleState, kind: string): boolean {
  const { view, conflicts } = state.jurisdiction();
  const listed = (view.lawful_demands ?? []) as unknown as readonly { readonly kind: string }[];
  return listed.some((one) => one.kind === kind) || conflicts.some(({ at }) => at === `lawful_demands[${kind}]`);
}

const isSaid = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";

/** The identity claim, person fact or source link an item from outside names, where the call may see it, with what is
 *  removed with it. */
function removingOf(
  state: PeopleState,
  ctx: CallContext,
  item: { readonly [key: string]: unknown },
): Removing | Unknown | "arguments_malformed" {
  if (keysAre(item, ["claim"])) {
    const row = claimRow(state, item.claim);
    if (row === null || !claimSeen(state, ctx, row)) return "claim_unknown";
    const { documents, lines } = claimRests(row);
    const seenBy = lines
      .map((line) => lineSeenBy(state.organisations, line as Id<string>))
      .filter((line) => line !== null);
    return {
      removals: [{ table: IDENTITY_CLAIM, key: { id: text(row.id) } }],
      kept: {
        in: KEPT,
        item: text(row.id),
        what: "identity_claim",
        person: text(row.a),
        documents: [...documents, ...seenBy.flatMap((line) => line.documents)],
        events: seenBy.flatMap((line) => line.events),
      },
    };
  }
  if (keysAre(item, ["fact"])) {
    const held = factRow(state, item.fact);
    if (held === null || factView(state, ctx, held.row) === null) return "fact_unknown";
    const { table, row } = held;
    return {
      removals: [{ table, key: { id: text(row.id) } }],
      kept: {
        in: table === CONTACT ? KEPT_OF_CONTACT : KEPT,
        item: text(row.id),
        what: "person_fact",
        person: text(row.person),
        documents: [text(row.document)],
        events: [],
      },
    };
  }
  if (keysAre(item, ["source", "person"])) {
    const pair = { source: String(item.source), person: String(item.person) };
    const [row] = state.rows(
      sql`SELECT link, version, sight, made_at FROM ${SOURCE_LINK} WHERE source = ${pair.source} AND person = ${pair.person}`,
    );
    if (row === undefined || !namesReader(state, row, ctx.caller)) return "source_unknown";
    const key = { link: text(row.link) };
    const replaced = state.rows(
      sql`SELECT version, sight, made_at FROM ${SOURCE_LINK_REPLACED} WHERE link = ${key.link}`,
    );
    const isRead = state.rows(sql`SELECT 1 AS h FROM ${SOURCE_LINK_READ} WHERE link = ${key.link} LIMIT 1`).length > 0;
    return {
      removals: [
        { table: SOURCE_LINK, key },
        ...(replaced.length > 0 ? [{ table: SOURCE_LINK_REPLACED, key }] : []),
        ...(isRead ? [{ table: SOURCE_LINK_READ, key }] : []),
      ],
      links: [row, ...replaced],
      pair,
    };
  }
  return "arguments_malformed";
}

/** Expunges an identity claim, a person fact or a source link the caller may see, on the ground named. No row here
 *  belongs to one bundle, so the hold asked is any over the whole store. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const expungeRun = (
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly expunged: true }, Code> =>
  askHold(state.store, { form: "whole" }, (hold) => expungeUnder(state, ctx, given, hold));

function expungeUnder(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
  hold: HoldAnswer,
): Outcome<{ readonly expunged: true }, Code, OffendingItems> {
  const args = parseExpunge(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const item = args.value.item;
  const ground = args.value.ground;
  if (!isObject(item) || !isObject(ground) || typeof ground.ground !== "string") return refuse("arguments_malformed");
  const removing = removingOf(state, ctx, item);
  if (typeof removing === "string") return refuse(removing);
  // A demand that is not named whole is the store's to refuse, as every ground is.
  const { ground: named, demandKind: kind, demand } = ground as { readonly [part: string]: unknown };
  if (named === "lawful_demand" && isSaid(kind) && isSaid(demand) && !demandListed(state, kind))
    return refuse("demand_kind_unlisted");
  return inTransaction(state, ctx, (tx: Transaction) => {
    for (const { table, key } of removing.removals) {
      const done = expunge(tx, table, key, ground as unknown as ExpungeGround, ctx.caller, hold);
      if (!done.ok) {
        // Every removal names a row read in this same call with nothing awaited between, so the store's
        // `nothing_to_expunge` cannot arise: it would be a defect here.
        if (done.code === "ground_incomplete" || done.code === "hold_in_place" || done.code === "hold_unknown") {
          return refuse(done.code);
        }
        throw new TypeError(`people: an expunging was refused (${done.code})`);
      }
    }
    if ("kept" in removing) {
      const { in: where, ...kept } = removing.kept;
      keepRemoved(state, tx, where, kept);
    } else
      for (const { version, sight, made_at } of removing.links)
        keepRemovedLink(state, tx, {
          version: text(version),
          sight: text(sight),
          made_at: text(made_at),
          ...removing.pair,
        });
    return accept({ expunged: true as const });
  });
}
