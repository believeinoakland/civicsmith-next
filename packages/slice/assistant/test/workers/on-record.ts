// A record as large as a test says it is, for a question that is asked as a job: what each look of the program's finds, and what
// happens while it is answered. Every reply is written by hand.
import assert from "node:assert/strict";
import type { StepOrder } from "@civicsmith/fleet-agent";
import { readText } from "@civicsmith/intake-text";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { admitPackageCaller, describeOp } from "@civicsmith/kernel-ops";
import { browse, search } from "@civicsmith/slice-find";
import type { ToolGiven } from "@civicsmith/slice-run-kinds";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { id } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { type AssistantStart, assistantGate } from "../../contract.ts";
import type { AtWork } from "../../src/composed.ts";
import { asksAhead } from "../../src/exchange.ts";
import { wordsOf } from "../../src/words.ts";
import { driver } from "./driver.ts";

export type Paper = { readonly name: string; readonly pages: readonly string[] };
type Refused = { readonly ok: false; readonly code: string };
type Read = {
  readonly document: string;
  readonly from: null | { readonly place: { readonly page: number } };
  readonly limit: number;
};
type Ask = { readonly ask: { readonly query: string; readonly tally?: false } };
type Unit = { readonly place: { readonly ref: string }; readonly text: string };

export async function onRecord(state: DurableObjectState, env: CasesEnv, given: readonly Paper[]) {
  const d = driver(state, env);
  const { w, own } = d;
  await w.ready();
  const papers = new Map<string, Paper>();
  for (const paper of given) papers.set((await bring(w, paper.pages.join("\n"))).document, paper);
  const ids = [...papers.keys()];
  const placeOf = (page: number) => ({ kind: "pdf-page", ref: `page ${page + 1}`, page });
  const how = {
    /** How many papers stand in scope, where there are more than these. */
    total: null as number | null,
    /** By what a query asks for first, the papers that it finds on their first page. */
    found: {} as Readonly<Record<string, readonly number[]>>,
    more: new Set<string>(),
    cut: new Set<string>(),
    refuses: null as string | null,
    textless: new Set<string>(),
    /** The words that an AI gives before the first search, where not everything fits one message. */
    ahead: [] as readonly string[],
    /** What was searched, and what happens before a page is read. */
    asked: [] as string[],
    meanwhile: async (): Promise<void> => {},
  };
  const answers: readonly (readonly [unknown, (args: JsonValue) => Promise<object | Refused>])[] = [
    [
      search,
      async (args) => {
        const { query, tally } = (args as Ask).ask;
        const thing = query.split(" (")[0] ?? "";
        how.asked.push(thing);
        if (how.refuses !== null) return { ok: false, code: how.refuses };
        const hits = (how.found[thing] ?? []).flatMap((n) =>
          papers.has(ids[n] ?? "") ? [{ document: ids[n] ?? "", place: placeOf(0) }] : [],
        );
        const lane = {
          ...{ lane: "passages", searched: true, of: "passages", hits, next: how.more.has(thing) ? "on" : null },
          looked: how.cut.has(thing) ? "bounded" : "whole",
        };
        return {
          ...{ lanes: [lane], tally: tally === false ? null : { allSearched: true }, unread: false },
          documents: hits.map(({ document }) => ({ document, name: papers.get(document)?.name ?? null })),
        };
      },
    ],
    [
      browse,
      async () => ({
        items: [...papers].map(([document, { name }]) => ({ id: document, name })),
        ...{ total: how.total ?? papers.size, unread: false },
      }),
    ],
    [
      readText,
      async (args) => {
        await how.meanwhile();
        const { document, from, limit } = args as Read;
        if (how.textless.has(document)) return { ok: false, code: "text_not_read" };
        const units = (papers.get(document)?.pages ?? []).map((text, page) => ({
          ...{ place: placeOf(page), text, says: "document" },
        }));
        const first = from === null ? 0 : from.place.page;
        const items = units.slice(first, first + limit);
        return { items, next: first + items.length < units.length ? "on" : null };
      },
    ],
  ];
  const tools = answers.map(
    ([op]) =>
      ({
        ...{ op, parts: [], use: "read", proposes: null },
        reads: (args: JsonValue, answer: JsonValue) => {
          const nothing = { things: [], work: [], look: null } as const;
          if (op !== readText) {
            const of = answer as { readonly items?: { id: string }[]; readonly documents?: { document: string }[] };
            const names = [
              ...(of.items ?? []).map((one) => one.id),
              ...(of.documents ?? []).map((one) => one.document),
            ];
            return { ...nothing, documents: names.map(id), own: null };
          }
          const { document } = args as Read;
          const { items } = answer as { readonly items: readonly Unit[] };
          const parts = items.map(({ place, text }) => ({ address: place.ref, words: text }));
          return { ...nothing, documents: [id(document)], own: { document: id(document), parts } };
        },
      }) as unknown as ToolGiven,
  );
  const gate = assistantGate(w.assistant);
  const door: AssistantStart["door"] = async ({ op, args, credential }) => {
    const admitted = await admitPackageCaller(own.given.ops, credential);
    const found = tools.findIndex((tool) => describeOp(tool.op as never).name === op);
    const judged = admitted.ok && found >= 0 ? gate(admitted.value, describeOp(tools[found]?.op as never)) : null;
    if (judged === null || !judged.ok) return { ok: false, code: "assistant_gate_refused" as never };
    const answer = await answers[found]?.[1](args as JsonValue);
    return answer !== undefined && "code" in answer
      ? { ok: false, code: answer.code as never }
      : { ok: true, value: answer as unknown as JsonValue };
  };
  const start: AssistantStart = { ...own.given, tools: [...own.given.tools, ...tools], door };
  Object.assign(own, { given: { ...start, jobs: ["answer_from_record"] } satisfies AssistantStart });
  const result = (run: string) => {
    const words = wordsOf(own, d.kept(run), 1, "result");
    return words?.is === "answer" ? words : assert.fail("there is no answer");
  };
  /** What stands with the answer, where no more of it was left out than that. */
  const searched = (run: string) => {
    const of = result(run).searched;
    return of !== undefined && "read" in of ? of : assert.fail("nothing tells what was searched");
  };
  const said = (run: string) => result(run).sentences.map(({ words }) => words);
  /** Each order as it comes, the first asking for other words among them. */
  const asked = d.ordered;
  /** What answers that asking, by which the search begins. */
  const ahead = (order: StepOrder) => d.did(order, wordsGiven(...how.ahead));
  /** An order past that asking. */
  const ordered = async (run: string, did: Parameters<typeof asked>[1] = null): Promise<StepOrder> => {
    const order = await asked(run, did);
    return asksAhead(own, d.kept(run) as AtWork) ? asked(run, ahead(order)) : order;
  };
  return { ...d, how, papers, ids, result, searched, said, asked, ahead, ordered };
}

/** A reply that names these lines. */
export const names = (
  answers: "all" | "some" | "none",
  sentences: readonly string[],
  { differ = [], left = "" }: { readonly differ?: readonly string[]; readonly left?: string } = {},
) =>
  JSON.stringify({
    // With "some" another thing that is asked has no line, in the words of `left`.
    parts: [
      ...(answers === "none" ? [] : [{ asked: "", lines: sentences, whole: true }]),
      ...(answers === "all" ? [] : [{ asked: left, lines: [], whole: false }]),
    ],
    ...{ with: [], differ: differ.length === 0 ? [] : [differ] },
  });
export const wordsGiven = (...words: readonly string[]) => JSON.stringify({ words });
