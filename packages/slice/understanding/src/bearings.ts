// What bears for and against a hypothesis: each member's own judgment, and hypotheses of one question set side by side.
import { canonicalJson, type Id, type Instant, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { LegRole, LegTarget } from "@civicsmith/slice-basis";
import { type BasisHeld, basesHeld, type LegKey } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import { type ActRefused, nameOf, shownOf } from "./hypotheses.ts";
import { newAct } from "./ids.ts";
import { SIDE_BY_SIDE_MAX, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./limits.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { pageOf, readAfter } from "./positions.ts";
import { Eyes } from "./sight.ts";
import { actRefused, runIn, tell, type UnderstandingState } from "./state.ts";
import { BEARING } from "./tables.ts";
import { json, limitOf, plain, textOrNull } from "./values.ts";
import { keepWords, wordingOrLeft, writtenOrNone } from "./wording.ts";

/** Every basis of a question that the call may see: the live one first, then every accepted version. */
export function basesOf(eyes: Eyes, question: string): readonly BasisHeld[] {
  return eyes.once("bases", question, () => {
    const all: BasisHeld[] = [];
    for (let after: string | null = null; ; ) {
      const page = basesHeld(eyes.state.given.inquiries, eyes.ctx, question as Id<string>, after, 200);
      if (!page.ok) return all;
      all.push(...page.value.items);
      after = page.value.next;
      if (after === null) return all;
    }
  });
}

/** What is weighed as it is kept: a leg with what it named and its role, by which it is read once the question holds it
 *  no more; or a thing. */
type Kept =
  | { readonly leg: LegKey; readonly target: LegTarget; readonly role: LegRole }
  | Exclude<C.Weighed, { readonly leg: LegKey }>;
const weighedOf = (kept: Kept): C.Weighed => ("leg" in kept ? { leg: kept.leg } : kept);
const seesKept = (eyes: Eyes, kept: Kept): boolean => ("leg" in kept ? eyes.target(kept.target) : eyes.matter(kept));
const documentOf = (kept: Kept): string | null => {
  if ("leg" in kept) return kept.target.kind === "content" ? kept.target.document : null;
  return "piece" in kept ? kept.piece.document : kept.record;
};
const targetKey = (weighed: C.Weighed): string => sha256(canonicalJson(plain(weighed)));

function weighedRead(
  eyes: Eyes,
  question: string,
  asked: C.WeighedAsked,
): Judged<Kept, C.LegUnknown | C.MatterUnknown> {
  if (!("leg" in asked)) {
    const matter = eyes.matterAsked(asked);
    return matter === null ? refuseOf("matter_unknown", [nameOf(asked)]) : accept(matter);
  }
  for (const { legs } of basesOf(eyes, question))
    for (const { leg, target, role, seen } of legs)
      if (seen && leg === asked.leg) return accept({ leg, target: target as LegTarget, role });
  return refuseOf("leg_unknown", [asked.leg]);
}

const bearingOf = (state: UnderstandingState, row: Row, wordsAct: string): C.Bearing => ({
  hypothesis: String(row.hypothesis) as C.HypothesisId,
  weighed: weighedOf(json<Kept>(row.weighed)),
  bears: String(row.bears) as C.Bears,
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  why: writtenOrNone(state, row.act, "why"),
  beforeRevision: String(row.under) !== wordsAct,
});

// canon:hdf862 — Hunches and hypotheses have a place, but are never facts and never influence findings
export async function sayRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: {
    readonly hypothesis: string;
    readonly weighed: C.WeighedAsked;
    readonly bears: C.Bears | null;
    readonly why: C.Wording | null;
  },
): Answer<
  { readonly bearing: C.Bearing | null },
  ActRefused | C.HypothesisUnknown | C.HypothesisWithdrawn | C.LegUnknown | C.MatterUnknown | C.TextMalformed
> {
  return state.transact(ctx, (tx): Awaited<ReturnType<typeof sayRun>> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const eyes = new Eyes(state, ctx);
    const held = eyes.hypothesis(args.hypothesis);
    if (held === null) return refuse("hypothesis_unknown");
    if (held.state === "withdrawn") return refuse("hypothesis_withdrawn");
    const [hypothesis, question, wordsAct] = [String(held.hypothesis), String(held.question), String(held.words_act)];
    const kept = weighedRead(eyes, question, args.weighed);
    if (!kept.ok) return kept;
    const why = wordingOrLeft(args.why, TEXT_MAX.reason);
    if (why === undefined) return refuse("text_malformed");
    const target = targetKey(weighedOf(kept.value));
    const { bears } = args;
    runIn(
      tx,
      sql`UPDATE ${BEARING} SET ended = 1 WHERE hypothesis = ${hypothesis} AND target = ${target} AND by_actor = ${ctx.caller} AND ended = 0`,
    );
    const act = newAct(state);
    // A judgment taken back is kept as one more, which stands no longer than it was said, so that its reason is read.
    runIn(
      tx,
      sql`INSERT INTO ${BEARING} (act, hypothesis, question, target, weighed, document, bears, by_actor, at, under, ended) VALUES (${act}, ${hypothesis}, ${question}, ${target}, ${canonicalJson(plain(kept.value))}, ${documentOf(kept.value)}, ${bears ?? "taken_back"}, ${ctx.caller}, ${state.instant()}, ${wordsAct}, ${bears === null ? 1 : 0})`,
    );
    if (why !== null) keepWords(tx, { act, field: "why", kind: "bearing", thing: hypothesis, bundle: question }, why);
    tell(state, tx, {
      did: "bearing_said",
      by: ctx.caller,
      project: textOrNull(held.project),
      question,
      of: hypothesis,
    });
    const [row] = runIn(tx, sql`SELECT * FROM ${BEARING} WHERE act = ${act}`);
    return accept({ bearing: bears === null || row === undefined ? null : bearingOf(state, row, wordsAct) });
  });
}

type RowShown = {
  readonly weighed: C.Weighed;
  readonly role: LegRole | null;
  readonly bearings: readonly C.Bearing[];
};
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
// canon:7016j9 — Six forms present a contradiction, one per purpose
export async function sideBySideRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: {
    readonly question: string;
    readonly hypotheses: readonly string[];
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<
  { readonly hypotheses: readonly C.Hypothesis[] } & C.UnderstandingPage<RowShown>,
  "question_unknown" | C.HypothesisUnknown | C.SideBySideMiscounted | C.PositionMalformed
> {
  const eyes = new Eyes(state, ctx);
  const question = eyes.question(args.question);
  if (question === null) return refuse("question_unknown");
  const named = [...new Set(args.hypotheses)];
  if (named.length < 1 || named.length > SIDE_BY_SIDE_MAX) return refuse("side_by_side_miscounted");
  const found = named.map((id) => eyes.hypothesis(id));
  const unknown = named.filter((_, i) => found[i]?.question !== question.id);
  if (unknown.length > 0) return refuseOf("hypothesis_unknown", unknown);
  const held = found.filter((row): row is Row => row !== null);

  const said = held.map((row) =>
    state.rows(sql`SELECT * FROM ${BEARING} WHERE hypothesis = ${String(row.hypothesis)} AND ended = 0 ORDER BY n`),
  );
  const judged = (target: string): readonly C.Bearing[] =>
    held.flatMap((row, i) =>
      (said[i] ?? []) // What a judgment says of a document goes for every reader with that document, though its leg still stands.
        .filter((one) => one.target === target && (one.document === null || eyes.held(String(one.document))))
        .map((one) => bearingOf(state, one, String(row.words_act))),
    );
  type Ordered = { readonly order: number; readonly row: RowShown };
  const live = basesOf(eyes, question.id).find(({ version }) => version === null)?.legs ?? [];
  const legs = live.flatMap(({ leg, role, seen }, order): readonly Ordered[] =>
    seen ? [{ order, row: { weighed: { leg }, role, bearings: judged(targetKey({ leg })) } }] : [],
  );
  // What is no live leg comes after every leg, by when it was first weighed.
  const isLive = new Set(live.map(({ leg }) => targetKey({ leg })));
  const first = new Map<string, { readonly n: number; readonly kept: Kept }>();
  for (const one of said.flat()) {
    const [target, n] = [String(one.target), Number(one.n)];
    if (!isLive.has(target) && n < (first.get(target)?.n ?? Number.POSITIVE_INFINITY))
      first.set(target, { n, kept: json<Kept>(one.weighed) });
  }
  const rest = [...first]
    .filter(([, { kept }]) => seesKept(eyes, kept))
    .sort(([, a], [, b]) => a.n - b.n)
    .map(
      ([target, { n, kept }]): Ordered => ({
        order: LEGS_BEFORE + n,
        row: { weighed: weighedOf(kept), role: "leg" in kept ? kept.role : null, bearings: judged(target) },
      }),
    );

  const list = ["side_by_side", question.id, named];
  const from = readAfter<number>(state, list, args.after);
  if (!from.ok) return from;
  const page = await pageOf(
    state,
    list,
    [...legs, ...rest].filter(({ order }) => order > (from.value ?? -1)),
    limitOf(args.limit, UNDERSTANDING_PAGE_MAX),
    ({ order }) => order,
    ({ row }) => row,
  );
  return accept({ hypotheses: held.map((row) => shownOf(eyes, row)), ...page });
}
/** Above the place of any leg. */
const LEGS_BEFORE = 1_000_000;
