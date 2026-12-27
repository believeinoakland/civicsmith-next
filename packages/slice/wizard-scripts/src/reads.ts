// The reads. Every member reads every script, so what a list or a count says is the same for all of them.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, type Statement, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { digestOf } from "./acts.ts";
import { faultsOf, isBroken, known, tripsGone } from "./judge.ts";
import { bodyOf, hasVersion, type Standing, type State, standing, standingOf, stateOf } from "./state.ts";
import { ACT, BODY, FINISHED, REASON, STANDING, VERSION } from "./tables.ts";
import { accept, limitOf, refuse, sizeOf } from "./values.ts";

const LIST_MAX = 50;
const ROWS_MAX = 100;
/** The size past which a page of whole scripts ends, however few it holds. */
const PAGE_SIZE = 1_000_000;

// ---- lists ----

/** Scripts are listed from the one begun last. A position is the last script answered, since none is hidden from
 *  anybody and none is ever taken from a list's order. */
function begunBefore(state: State, after: string | null): Outcome<number, C.PositionMalformed> {
  if (after === null) return accept(Number.MAX_SAFE_INTEGER);
  const one = standingOf(state, after);
  return one === null ? refuse("position_malformed") : accept(one.begun);
}
const listed = (show: C.ScriptsShown | null, before: number, limit: number): Statement => {
  switch (show) {
    case "in_use":
      return sql`SELECT * FROM ${STANDING} WHERE begun < ${before} AND in_use IS NOT NULL ORDER BY begun DESC LIMIT ${limit}`;
    case "drafts":
      return sql`SELECT * FROM ${STANDING} WHERE begun < ${before} AND approved = 1 AND retired = 0 AND newest > coalesce(in_use, 0) ORDER BY begun DESC LIMIT ${limit}`;
    case "awaiting":
      return sql`SELECT * FROM ${STANDING} WHERE begun < ${before} AND approved = 0 AND retired = 0 ORDER BY begun DESC LIMIT ${limit}`;
    case "retired":
      return sql`SELECT * FROM ${STANDING} WHERE begun < ${before} AND retired = 1 ORDER BY begun DESC LIMIT ${limit}`;
    case null:
      return sql`SELECT * FROM ${STANDING} WHERE begun < ${before} ORDER BY begun DESC LIMIT ${limit}`;
  }
};
/** Cuts a read of one more than was asked for to a page. */
function pageOf<T, P>(found: readonly T[], limit: number, position: (one: T) => P): C.Page<T, P> {
  const items = found.slice(0, limit);
  const last = items.at(-1);
  return { items, next: found.length > limit && last !== undefined ? position(last) : null };
}
export const timesOf = (state: State, wizard: string): number =>
  Number(state.rows(sql`SELECT times FROM ${FINISHED} WHERE wizard = ${wizard}`)[0]?.times ?? 0);

export async function listRun(
  state: State,
  ctx: CallContext,
  args: { readonly show: C.ScriptsShown | null; readonly after: string | null; readonly limit: number },
) {
  const before = begunBefore(state, args.after);
  if (!before.ok) return before;
  const limit = limitOf(args.limit, LIST_MAX);
  const there = known(state, ctx);
  const page = pageOf(
    state.rows(listed(args.show, before.value, limit + 1)).map(standing),
    limit,
    ({ script }) => script,
  );
  const items = page.items.map((one): C.ScriptListed => {
    const { script, inUse, newest } = one;
    const body = bodyOf(state, script, inUse ?? newest);
    const [last] = state.rows(
      sql`SELECT by_actor, at FROM ${VERSION} WHERE script = ${script} AND version = ${newest}`,
    );
    return {
      script,
      state: stateOf(one),
      name: body?.name ?? null,
      inUse,
      newest,
      by: String(last?.by_actor) as C.ScriptListed["by"],
      at: String(last?.at) as C.ScriptListed["at"],
      broken: inUse !== null && body !== null && isBroken(there, body),
      finished: timesOf(state, script),
    };
  });
  return accept({ ...page, items });
}

export async function inUseRun(
  state: State,
  ctx: CallContext,
  args: { readonly screen: string | null; readonly after: string | null; readonly limit: number },
) {
  const from = begunBefore(state, args.after);
  if (!from.ok) return from;
  const limit = limitOf(args.limit, LIST_MAX);
  const there = known(state, ctx);
  const items: C.ScriptInUse[] = [];
  let size = 0;
  let before = from.value;
  for (;;) {
    const batch = state.rows(listed("in_use", before, LIST_MAX)).map(standing);
    for (const { script, inUse } of batch) {
      const body = inUse === null ? null : bodyOf(state, script, inUse);
      if (inUse === null || body === null || isBroken(there, body)) continue;
      if (args.screen !== null && body.steps[0]?.screen !== args.screen) continue;
      size += sizeOf(body);
      const last = items.at(-1);
      // The page always holds one, however long, so that whoever reads on gets further.
      if (last !== undefined && (items.length === limit || size > PAGE_SIZE))
        return accept({ items, next: last.script });
      const gone = tripsGone(state, there, body);
      items.push({ script, version: inUse, body, tripsGone: gone, finished: timesOf(state, script) });
    }
    const last = batch.at(-1);
    if (last === undefined || batch.length < LIST_MAX) return accept({ items, next: null });
    before = last.begun;
  }
}

// ---- one script ----

const beginningOf = (state: State, row: Row): C.ScriptBeginning => {
  const how = String(row.how) as C.ScriptBeginning["how"];
  const of = row.of_name === null ? null : String(row.of_name);
  switch (how) {
    case "revised":
      return { how, version: Number(row.of_version) };
    case "copied": {
      const version = Number(row.of_version);
      const now = standingOf(state, String(of))?.inUse ?? null;
      return { how, script: of as C.ScriptId, version, newer: now !== null && now > version ? now : null };
    }
    case "copied_from_civicsmith": {
      const digest = row.of_digest === null ? null : String(row.of_digest);
      return { how, wizard: of as C.LibraryWizardId, digest } as C.ScriptBeginning;
    }
    case "taken_in":
      return { how, team: of } as C.ScriptBeginning;
    default:
      return { how };
  }
};
const HEADS = (script: string, before: number, limit: number) =>
  sql`SELECT v.*, b.of_digest, EXISTS (SELECT 1 FROM ${ACT} a WHERE a.script = v.script AND a.version = v.version AND a.did = 'used') AS used FROM ${VERSION} v LEFT JOIN ${BODY} b ON b.script = v.script AND b.version = v.version WHERE v.script = ${script} AND v.version < ${before} ORDER BY v.version DESC LIMIT ${limit}`;
const headOf = (state: State, { inUse }: Standing, row: Row): C.VersionHead => ({
  script: String(row.script) as C.ScriptId,
  version: Number(row.version),
  beginning: beginningOf(state, row),
  began: row.began === null ? null : (JSON.parse(String(row.began)) as C.MachineBeginning),
  by: String(row.by_actor) as C.VersionHead["by"],
  at: String(row.at) as C.VersionHead["at"],
  used: Number(row.version) === inUse ? "now" : Number(row.used) === 1 ? "once" : "never",
});

export async function readRun(
  state: State,
  ctx: CallContext,
  args: { readonly script: string; readonly version: number | null },
) {
  const one = standingOf(state, args.script);
  if (one === null) return refuse("script_unknown");
  const version = args.version ?? one.inUse ?? one.newest;
  if (!hasVersion(one, version)) return refuse("version_unknown");
  const [row] = state.rows(HEADS(one.script, version + 1, 1));
  if (row === undefined) throw new TypeError("wizard-scripts: a version counted is not held");
  const body = bodyOf(state, one.script, version);
  return accept({
    ...headOf(state, one, row),
    body,
    digest: body === null ? null : digestOf(body),
    faults: body === null ? [] : faultsOf(state, known(state, ctx), body, one.script),
    state: stateOf(one),
    newest: one.newest,
  });
}

export async function versionsRun(
  state: State,
  _ctx: CallContext,
  args: { readonly script: string; readonly after: number | null; readonly limit: number },
) {
  const one = standingOf(state, args.script);
  if (one === null) return refuse("script_unknown");
  const limit = limitOf(args.limit, ROWS_MAX);
  const rows = state.rows(HEADS(one.script, args.after ?? one.newest + 1, limit + 1));
  return accept(
    pageOf(
      rows.map((row) => headOf(state, one, row)),
      limit,
      ({ version }) => version,
    ),
  );
}

export async function historyRun(
  state: State,
  _ctx: CallContext,
  args: { readonly script: string; readonly after: number | null; readonly limit: number },
) {
  const one = standingOf(state, args.script);
  if (one === null) return refuse("script_unknown");
  const limit = limitOf(args.limit, ROWS_MAX);
  const acts = state
    .rows(
      sql`SELECT a.*, r.reason FROM ${ACT} a LEFT JOIN ${REASON} r ON r.script = a.script AND r.n = a.n WHERE a.script = ${one.script} AND a.n > ${args.after ?? 0} ORDER BY a.n LIMIT ${limit + 1}`,
    )
    .map(
      (row) =>
        ({
          n: Number(row.n),
          did: String(row.did),
          version: row.version === null ? null : Number(row.version),
          by: String(row.by_actor),
          at: String(row.at),
          reason: row.reason === null ? null : String(row.reason),
        }) as C.ScriptAct,
    );
  return accept(pageOf(acts, limit, ({ n }) => n));
}
