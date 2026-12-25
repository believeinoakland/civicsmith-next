// A member's own quiet: what they mute, put off and looked at. Each act writes the caller's rows alone and touches no
// item.
import { compareInstants, type Id, type Instant, parseInstant } from "@civicsmith/kernel-grammar";
import { type ItemId, type ItemKindName, itemKinds } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { caseNamed, dayBegins, mineOf, quietOf, type Read, readProducers } from "./reading.ts";
import { subjectSeen } from "./reads.ts";
import { isSession, runIn, type State } from "./state.ts";
import { LOOKED, MUTED_ITEM, MUTED_KIND, SNOOZE } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** The catalog id of an item's kind, which its id begins with. */
export const kindIn = (item: string): string => item.slice(0, Math.max(item.indexOf(":"), 0));

/** Why an item asked for was not found among those read: there is none, or its source could not be read to its end. */
// canon:b0c12k — The feed says which of its sources answered, and a failed source never reads as "none"
export function notFound(state: State, { items, unread }: Read, item: string) {
  const kind = itemKinds(state.given.reader).find(({ id }) => id === kindIn(item));
  const isHeld = items.some(({ id }) => id === item);
  return refuse(!isHeld && kind !== undefined && unread.has(kind.name) ? "source_unanswered" : "item_unknown");
}

// canon:67vq6c — A Status item with no case is muted per item, never by kind
export async function muteItemRun(state: State, ctx: CallContext, args: { readonly item: string }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const read = await readProducers(state, ctx, kindIn(args.item));
  const asked = read.items.filter(({ id }) => id === args.item);
  const [mine] = await mineOf(state, ctx, asked, quietOf(state, ctx));
  if (mine === undefined) return notFound(state, read, args.item);
  const { id, kind, subject } = mine.item;
  if (kind.class === "to_do") return refuse("to_do_not_muted", { items: [kind.name as string as Id<string>] });
  return state.transact(ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${MUTED_ITEM} (member, item, kind, subject_kind, subject, since) VALUES (${ctx.caller}, ${id}, ${kind.name}, ${subject.kind}, ${subject.id}, ${state.instant()}) ON CONFLICT DO NOTHING`,
    );
    return accept({ item: id });
  });
}

export async function muteKindsRun(
  state: State,
  ctx: CallContext,
  args: { readonly case: string; readonly kinds: readonly string[] },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const of = await caseNamed(state, ctx, args.case);
  if (of === null) return refuse("case_unknown");
  const known = new Map(itemKinds(state.given.reader).map((kind) => [String(kind.name), kind]));
  const kinds = [...new Set(args.kinds)].map((name) => known.get(name));
  if (kinds.length === 0 || kinds.includes(undefined)) return refuse("kind_unknown");
  const named = kinds.filter((kind) => kind !== undefined);
  const toDo = named.filter((kind) => kind.class === "to_do");
  if (toDo.length > 0)
    return refuse("to_do_not_muted", { items: toDo.map(({ name }) => name as string as Id<string>) });
  return state.transact(ctx, (tx) => {
    for (const { name } of named)
      runIn(
        tx,
        sql`INSERT INTO ${MUTED_KIND} (member, case_id, kind, since) VALUES (${ctx.caller}, ${of.id}, ${name}, ${state.instant()}) ON CONFLICT DO NOTHING`,
      );
    return accept({ case: of.id, kinds: named.map(({ name }) => name) });
  });
}

export async function endMuteRun(
  state: State,
  ctx: CallContext,
  args: { readonly item: string } | { readonly case: string; readonly kind: string },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  return state.transact(ctx, (tx) => {
    const ended = runIn(
      tx,
      "item" in args
        ? sql`DELETE FROM ${MUTED_ITEM} WHERE member = ${ctx.caller} AND item = ${args.item} RETURNING item`
        : sql`DELETE FROM ${MUTED_KIND} WHERE member = ${ctx.caller} AND case_id = ${args.case} AND kind = ${args.kind} RETURNING kind`,
    );
    return accept({ ended: ended.length > 0 });
  });
}

// canon:xmg6pv — A member may snooze a case until a local date or an instant; a snooze changes no item
export async function snoozeCaseRun(
  state: State,
  ctx: CallContext,
  args: { readonly case: string; readonly until: string },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const of = await caseNamed(state, ctx, args.case);
  if (of === null) return refuse("case_unknown");
  const instant = parseInstant(args.until);
  const until: Instant | null = instant.ok ? instant.value : dayBegins(state, args.until);
  if (until === null) return refuse("until_malformed");
  if (compareInstants(until, state.instant()) <= 0) return refuse("until_passed");
  return state.transact(ctx, (tx) => {
    runIn(tx, sql`UPDATE ${SNOOZE} SET ended = 1 WHERE member = ${ctx.caller} AND case_id = ${of.id} AND ended = 0`);
    runIn(
      tx,
      sql`INSERT INTO ${SNOOZE} (member, case_id, until, at, ended) VALUES (${ctx.caller}, ${of.id}, ${until}, ${state.instant()}, 0)`,
    );
    return accept({ case: of.id, until });
  });
}

export async function endSnoozeRun(state: State, ctx: CallContext, args: { readonly case: string }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  return state.transact(ctx, (tx) => {
    // One whose time has come is over already, so ending it changes nothing.
    const ended = runIn(
      tx,
      sql`UPDATE ${SNOOZE} SET ended = 1 WHERE member = ${ctx.caller} AND case_id = ${args.case} AND ended = 0 RETURNING until`,
    );
    const now = state.instant();
    return accept({ ended: ended.some(({ until }) => compareInstants(String(until) as Instant, now) > 0) });
  });
}

export async function lookedAtCaseRun(state: State, ctx: CallContext, args: { readonly case: string | null }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (args.case !== null && (await caseNamed(state, ctx, args.case)) === null) return refuse("case_unknown");
  return state.transact(ctx, (tx) => {
    const at = state.instant();
    runIn(
      tx,
      sql`INSERT INTO ${LOOKED} (member, case_id, at) VALUES (${ctx.caller}, ${args.case ?? ""}, ${at}) ON CONFLICT (member, case_id) DO UPDATE SET at = excluded.at`,
    );
    return accept({ at });
  });
}

/** Every mute with what it keeps out now, where that could be read, and every snooze. What a mute is of is named only while the caller may still
 *  see it: a mute of an item then says no subject, and one under a case is left out, since it keeps nothing out. */
// canon:6mh4f1 — A member's own feed states what it suppresses, and a mute is undone from there
export async function whatIQuietedRun(state: State, ctx: CallContext) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const read = await readProducers(state, ctx);
  const quiet = quietOf(state, ctx);
  const muted = (await mineOf(state, ctx, read.items, quiet)).filter(({ mutedBy }) => mutedBy.length > 0);
  const shown: C.QuietShown[] = [];
  for (const row of state.rows(
    sql`SELECT * FROM ${MUTED_ITEM} WHERE member = ${ctx.caller} ORDER BY since DESC, item`,
  )) {
    const held = muted.find(({ item }) => item.id === row.item)?.item.subject;
    const { kind, id } = { kind: String(row.subject_kind), id: String(row.subject) };
    shown.push({
      quiet: "item",
      item: String(row.item) as ItemId,
      kind: String(row.kind) as ItemKindName,
      subject: held ?? (await subjectSeen(state, ctx, { kind, id })),
      since: String(row.since) as Instant,
      keeps: held !== undefined ? 1 : read.unread.has(String(row.kind)) ? null : 0,
    });
  }
  for (const [id, kinds] of quiet.kinds) {
    const of = await caseNamed(state, ctx, id);
    if (of === null) continue;
    for (const [kind, since] of kinds) {
      const kept = muted.filter(({ mutedBy }) =>
        mutedBy.some((one) => one.by === "kind" && one.case === id && one.kind === kind),
      );
      const keeps = read.unread.has(kind) ? null : kept.length;
      shown.push({ quiet: "kind", case: of, kind: kind as ItemKindName, since, keeps });
    }
  }
  for (const [id, until] of quiet.snoozed) {
    const of = await caseNamed(state, ctx, id);
    if (of !== null) shown.push({ quiet: "case", case: of, until });
  }
  return accept({ quiet: shown });
}
