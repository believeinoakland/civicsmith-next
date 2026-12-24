// What is told of a document's kind and of what its reader found.
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type * as C from "../../contract.ts";
import { coverageAt } from "../coverage.ts";
import { type DocumentRow, documentRow } from "../documents.ts";
import { type ContentRow, contentRow, contentStanding, factsFound, type NameRow, namesAfter } from "../names.ts";
import { pageOf, roomOf } from "../pages.ts";
import { WHOLE } from "../places.ts";
import { firstEnded, isRegister, standing, textInUse } from "../standing.ts";
import { State } from "../state.ts";
import { ACQUISITION_PAGE_MAX, accept, refuse } from "../values.ts";
import type { Facts } from "./kind.ts";

type ContentShown = Extract<ReturnType<typeof C.contentRead>, { readonly ok: true }>["value"];
type ContentRefused = Extract<ReturnType<typeof C.contentRead>, { readonly ok: false }>["code"];

/** What a document's reader found, for a call that sees it, once its first reading has ended: until then it is waited
 *  for, since the reader runs over the whole. */
export function contentShown(
  state: State,
  ctx: CallContext,
  asked: { readonly document: string; readonly after: string | null; readonly limit: number },
): Outcome<ContentShown, ContentRefused, OffendingItems> {
  const held = textInUse(state, ctx, asked.document);
  if (!held.ok) return held;
  const { document } = held.value;
  const row = firstEnded(state, document) ? contentRow(state, held.value) : null;
  if (row === null || row.content === null) return refuse("text_waiting");
  const { run, content } = row;
  const hasNames = namesAfter(state, held.value, run, -1, 1).length > 0;
  const facts = factsShown(ctx, factsFound(state, held.value, run), hasNames);
  const page = pageOf<NameRow, C.Named>(
    state,
    ctx,
    // A document read again has other names, so a position in the ones before is good for nothing.
    {
      list: ["content_of", document, held.value.body, run],
      after: asked.after,
      limit: asked.limit,
      says: ({ key, label, facts: own }) => JSON.stringify([key, label, own]),
      atOnce: 16,
      ...(ctx.class === "assistant" ? { taken: facts.said } : {}),
    },
    (after, most) => namesAfter(state, held.value, run, after === null ? -1 : Number(after[0]), most),
    ({ at, ...item }) => ({ order: [at], item }),
  );
  if (!page.ok) return page;
  const { type, why, factsMachineRead } = content;
  const ofPart = coverageAt(state, held.value, WHOLE).given() !== "whole";
  return accept({ ...page.value, type, facts: facts.facts, factsMachineRead, why, ofPart });
}
/** The facts of a document whole, as a call is given them: to the assistant no more than half of what an answer holds
 *  where there are names to give beside them, the longest left out and named, the same on every page. */
function factsShown(
  ctx: CallContext,
  facts: Facts,
  hasNames: boolean,
): { readonly facts: Facts; readonly said: number } {
  const { characters } = roomOf(ctx);
  const sizeOf = (one: Facts): number => [...JSON.stringify(one)].length;
  let said = sizeOf(facts);
  if (characters === null) return { facts, said };
  const most = hasNames ? Math.floor(characters / 2) : characters;
  const kept: Record<string, JsonValue> = { ...facts };
  const notShown: string[] = [];
  const longest = Object.entries(facts)
    .filter(([name]) => name !== "leftOut")
    .map(([name, value]) => [name, JSON.stringify(value).length] as const)
    .sort(([, a], [, b]) => b - a);
  for (const [name] of longest) {
    if (said <= most) break;
    delete kept[name];
    notShown.push(name);
    kept.notShown = notShown;
    said = sizeOf(kept);
  }
  return { facts: kept, said };
}
export const contentRead: typeof C.contentRead = (handle, ctx, asked) => contentShown(State.of(handle), ctx, asked);

/** Whether the entries of a list can be gone by, `null` for what isn't watched by them, and not yet while the first
 *  reading goes on. */
function entriesOf(state: State, row: DocumentRow, { profile, content }: ContentRow): C.KindTold["entries"] {
  if (profile.kind.watching !== "membership") return null;
  if (row.state === "reading" || content === null) return "not_yet";
  if (content.why !== null) return content.why;
  const { document, body } = row;
  return body !== null && coverageAt(state, { document, body }, WHOLE).given() === "whole" ? "read" : "in_part";
}
export const kindsTold: typeof C.kindsTold = (handle, ctx, documents) => {
  const state = State.of(handle);
  if (documents.length > ACQUISITION_PAGE_MAX)
    throw new TypeError(`acquisition: the kinds of more than ${ACQUISITION_PAGE_MAX} documents were asked for at once`);
  return documents.map((asked) => {
    const one = standing(state, ctx, asked);
    if (one.is === "unknown") return null;
    if (one.is === "held" || one.is === "no_capture") return one.is;
    if (isRegister(state, one.document)) return "register_rows";
    // By the row's own state: one refused keeps its kind while it is asked for again.
    const row = documentRow(state, one.document);
    const held = row === null || row.state === "waiting" ? null : contentStanding(state, row);
    if (row === null || held === null) return "waiting";
    const { format, kind } = held.profile;
    const { type, also, watching, why } = kind;
    return {
      format: { format: format.format, unread: format.unread },
      kind: { type, also, watching, why },
      entries: entriesOf(state, row, held),
    };
  });
};
