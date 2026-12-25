// Setting documents aside and restoring them (`state.ts`, table 1).
import { armCapture, documentsBrought, type InformationId, markChanged, WORDS_MAX } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { actRefused, add, addressIn, among, factsOf, isSeen, positionAt, positionRead, State } from "./state.ts";
import { ASIDE_ACT } from "./tables.ts";
import { accept, isWords, limitOf, refuse } from "./values.ts";

const PAGE_MAX = 200;

const actOf = (row: Row) => ({
  document: String(row.document) as InformationId,
  act: String(row.act) as C.AsideAct["act"],
  by: String(row.by_actor) as C.AsideAct["by"],
  at: String(row.at) as C.AsideAct["at"],
  reason: String(row.reason),
});

/** Every set-aside and restore of a document, the first first. */
export const asideActs = (state: State, document: string): readonly C.AsideAct[] =>
  state.rows(sql`SELECT * FROM ${ASIDE_ACT} WHERE document = ${document} ORDER BY n`).map(actOf);
/** That a document is set aside now, by whom and why; `null` where it is not. */
// canon:y9eaj0 — Set aside
export function asideOf(state: State, document: string): C.SetAside | null {
  const [row] = state.rows(sql`SELECT * FROM ${ASIDE_ACT} WHERE document = ${document} ORDER BY n DESC LIMIT 1`);
  if (row === undefined || row.act !== "set_aside") return null;
  const { by, at, reason } = actOf(row);
  return { by, at, reason };
}

/** Whether each document is set aside now, whoever may see it. */
export const areSetAside: typeof C.areSetAside = (handle, documents) => {
  const state = State.of(handle);
  if (documents.length > PAGE_MAX)
    throw new Error("intake/review: more documents were asked about than one call takes");
  const aside = new Set(
    state
      .rows(
        sql`SELECT document FROM ${ASIDE_ACT} AS a WHERE document IN (SELECT value FROM json_each(${among(documents)})) AND act = 'set_aside' AND n = (SELECT MAX(n) FROM ${ASIDE_ACT} WHERE document = a.document)`,
      )
      .map(({ document }) => String(document)),
  );
  return documents.map((document) => aside.has(document));
};

type Asked = { readonly documents: readonly string[]; readonly reason: string };
/** Sets every document aside or restores every one, or does nothing at all; the documents in the way are named. */
// canon:bav9kq — Material held for a stated reason stays held with the reason, never silently parked and never deleted
const move =
  <K extends "document_unknown" | "not_collected" | "aside_already" | "not_aside">(
    act: C.AsideAct["act"],
    judge: (state: State, document: string) => K | null,
  ) =>
  async (state: State, ctx: CallContext, args: Asked) => {
    const done = state.transact(ctx, (tx) => {
      const refused = actRefused(state, ctx);
      if (refused !== null) return refuse(refused);
      const unseen = args.documents.filter((document) => !isSeen(state, ctx, document));
      if (unseen.length > 0) return refuse("document_unknown", { items: unseen as Id<string>[] });
      const [first] = args.documents.flatMap((document) => judge(state, document) ?? []);
      if (first !== undefined) {
        const items = args.documents.filter((document) => judge(state, document) === first) as Id<string>[];
        return refuse(first, { items });
      }
      const isPast = args.documents.some((document) => addressIn(state, ctx, document, args.reason) === "cut");
      if (!isWords(args.reason, WORDS_MAX) || isPast) return refuse("words_malformed");
      const at = state.instant();
      for (const document of args.documents) {
        add(tx, ASIDE_ACT, document, { act, by_actor: ctx.caller, at, reason: args.reason });
        markChanged(state.given.captureHold, tx, document as Id<string>);
      }
      return accept({ documents: args.documents as readonly InformationId[] });
    });
    if (done.ok) await armCapture(state.given.capturing);
    return done;
  };

export const setAsideRun = move("set_aside", (state, document) =>
  factsOf(state, [document])[0]?.state !== "collected"
    ? "not_collected"
    : asideOf(state, document) !== null
      ? "aside_already"
      : null,
);
export const restoreRun = move("restored", (state, document) =>
  asideOf(state, document) === null ? "not_aside" : null,
);

/** A question's documents are read of `intake/capture` at each reading, so that one captured for it later brings its
 *  acts along. */
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
export const asideActsOf: typeof C.asideActsOf = (handle, ctx, question, after, limit) => {
  const state = State.of(handle);
  const list = `aside acts\n${question}`;
  const asked: string[] = [];
  for (let at: string | null = null; ; ) {
    const page = documentsBrought(state.given.captureHold, ctx, { question }, null, at, PAGE_MAX);
    if (!page.ok) return page;
    asked.push(...page.value.items.map((one) => one.document));
    at = page.value.next;
    if (at === null) break;
  }
  const from = positionRead(state, list, after);
  if (!from.ok) return from;
  const [since = "", order = "0"] = from.value?.split(" ") ?? [];
  const most = limitOf(limit, PAGE_MAX);
  const rows = state.rows(
    sql`SELECT * FROM ${ASIDE_ACT} WHERE document IN (SELECT value FROM json_each(${among(asked)})) AND (at, write_order) > (${since}, ${Number(order)}) ORDER BY at, write_order LIMIT ${most + 1}`,
  );
  const shown = rows.slice(0, most);
  const last = shown.at(-1);
  const next =
    rows.length > most && last !== undefined ? positionAt(state, list, `${last.at} ${last.write_order}`) : null;
  return accept({ items: shown.map(actOf), next });
};
