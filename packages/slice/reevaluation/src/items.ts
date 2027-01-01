// What members are told: that a finding, or a published one, is to be looked at again. An item is derived at each reading,
// from what the reader may be told and nothing else; and who is told is worked out here alone.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import {
  type Addressed,
  declareItemKind,
  type Item,
  type ItemProducerSpec,
  type ItemWords,
} from "@civicsmith/kernel-notice";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import { type Question, questionOf } from "@civicsmith/slice-inquiry";
import type { FindingPublished } from "@civicsmith/slice-publication";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { toldOfFinds } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, recordReevaluation } from "./declare.ts";
import { editionsNow, editionsOf, signedAt } from "./editions.ts";
import { type HeldCause, isTold } from "./found.ts";
import { listedFrom, metAt, metSince } from "./met.ts";
import { type Look, lookAt, narrowed, Reading } from "./reading.ts";
import { isFinding, orderIn, positionAfter } from "./sight.ts";
import type { State } from "./state.ts";
import { accept, latestOf, must, PAGE_MAX, refuse } from "./values.ts";

export const UNJUDGED_DAYS: typeof C.UNJUDGED_DAYS = 30;
const DAY = 24 * 60 * 60_000;

const SAYS = [
  "set_aside",
  "reopened",
  "concluded_anew",
  "out_of_use",
  "gone",
  "account_withdrawn",
  "source_moved",
  "annotated",
  "date_moved",
  "participant_corrected",
  "event_withdrawn",
  "norm_superseded",
  "obligation_revised",
  "obligation_withdrawn",
  "occurrence_moved",
  "calculation_stale",
  "underived",
  "acceptance_ended",
  "flagged",
  "rests_on_weaker",
  "later_edition",
  "edition_withdrawn",
  "record_flagged",
  "found_wrong",
  "found_wrong_unseen",
  "weakened",
  "contested",
  "conflict_found",
  "conflict_found_unseen",
  "nobody_looked",
] as const satisfies readonly C.FindingMovedCode[];
const kind = (name: string, id: string) =>
  must(
    declareItemKind<C.FindingMovedCode>({
      owner: PACKAGE_NAME,
      name,
      id,
      aboutBody: false,
      machineWork: false,
      says: SAYS,
      class: "noticed",
      // Only a recorded re-evaluation clears it.
      setAside: false,
    }),
    `the kind of item ${name}`,
  );
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
export const REEVALUATION_ITEMS: typeof C.REEVALUATION_ITEMS = Object.freeze([
  kind("finding_moved", "reevaluation-1"),
  kind("published_moved", "reevaluation-2"),
] as const);
const [FINDING, PUBLISHED] = REEVALUATION_ITEMS;

// ---- who is told ----

const isMember = (ctx: CallContext): boolean => ctx.class === "interface";
/** To whom an item about a finding goes, of whom this reader is one, or `null`: whoever is told of finds on the question;
 *  the member who concluded it, or else asked it; and everybody who sees it once that one has left. */
async function toldFinding(state: State, ctx: CallContext, question: Question): Promise<Addressed | null> {
  if (!isMember(ctx)) return null;
  if (toldOfFinds(state.given.steps, ctx, question.id)) return "all_who_see";
  const whose = question.conclusion?.by ?? (await askerOf(state, ctx, question));
  if (whose !== null && whose === ctx.caller) return [{ to: "member", member: ctx.caller }];
  return whose === null || !state.given.activeMember(whose) ? "all_who_see" : null;
}
async function askerOf(state: State, ctx: CallContext, { id }: Question) {
  const read = await call(state.given.ops, ctx, readQuestion, { question: id });
  return read.ok ? read.value.askedBy : null;
}
/** The projects of the editions that speak for a finding now, of which this reader is an owner. */
const owned = (state: State, ctx: CallContext, now: readonly FindingPublished[]): readonly Id<string>[] =>
  isMember(ctx)
    ? [...new Set(now.map(({ project }) => project))]
        .filter((project) => state.given.owners(project)?.owners.includes(ctx.caller) === true)
        .sort()
    : [];

// ---- what an item says ----

/** Whoever is told of a conflict whose other side they may not see is told no instant. The consumer meets it by the code
 *  of whoever sees both. */
const AS_SEEN: Readonly<Partial<Record<C.CauseCode, C.CauseCode>>> = {
  found_wrong_unseen: "found_wrong",
  conflict_found_unseen: "conflict_found",
};
const isOld = (
  state: State,
  { cause, code, thing, since }: HeldCause,
  met: ReadonlyMap<string, Instant>,
  question: string,
) => {
  const asSeen = AS_SEEN[code];
  const first = met.get(cause) ?? (asSeen === undefined ? null : metSince(state, question, asSeen, thing));
  const from = since ?? first;
  return from !== null && state.given.clock.now() - Date.parse(from) >= UNJUDGED_DAYS * DAY;
};
function sayOf({ code, says }: HeldCause, causes: number): ItemWords<C.FindingMovedCode> {
  const values: Record<string, number> = { causes };
  for (const name of ["cited", "latest"]) if (typeof says[name] === "number") values[name] = says[name];
  return { code, values };
}
/** One item for a finding, with each cause the reader may be told of as an instance; none where there is none. */
// canon:yhdy2t — One check across many instances is one item with many instances
function itemOf(
  state: State,
  look: Look,
  given: Pick<Item<C.FindingMovedCode>, "kind" | "key" | "case" | "addressed">,
): Item<C.FindingMovedCode> | null {
  const causes = look.causes.filter(isTold);
  const [newest] = causes;
  if (newest === undefined) return null;
  const { id, words } = look.question;
  const met = metAt(state, id);
  const says = sayOf(newest, causes.length);
  // canon:92rbqw — A flag older than the policy age is a surfaced finding
  const old = causes.some((one) => isOld(state, one, met, id));
  const at = latestOf(causes.map(({ cause, since }) => since ?? met.get(cause)));
  return {
    ...given,
    subject: { kind: "question", id, title: words },
    instances: causes.map(({ cause }) => ({ kind: "cause", id: cause, title: null })),
    summary: old ? { code: "nobody_looked", values: { causes: causes.length, days: UNJUDGED_DAYS } } : says,
    detail: says,
    basis: { rests: [{ kind: "question", id }], derivation: null },
    door: [{ op: recordReevaluation as never, on: { kind: "question", id } }],
    options: [],
    raised: at === null ? { at, why: newest.code } : { at },
    deadline: null,
  };
}
async function itemsOn(
  state: State,
  ctx: CallContext,
  id: string,
): Promise<readonly (readonly [string, Item<C.FindingMovedCode>])[]> {
  const asked = questionOf(state.given.inquiries, ctx, id);
  if (!asked.ok || !isFinding(state, ctx, asked.value)) return [];
  const question = asked.value;
  const published = editionsOf(state, id);
  const now = editionsNow(published);
  const [addressed, projects] = [await toldFinding(state, ctx, question), owned(state, ctx, now)];
  if (addressed === null && projects.length === 0) return [];
  const looked = await lookAt(new Reading(state, ctx), id);
  if (!looked.ok) return [];
  const look = looked.value;
  const all: (readonly [string, Item<C.FindingMovedCode>])[] = [];
  if (addressed !== null) {
    const its = { kind: FINDING, key: id, case: { kind: "question", id: question.id }, addressed } as const;
    const item = itemOf(state, look, its);
    if (item !== null) all.push(["", item]);
  }
  for (const project of projects) {
    const its = now.filter((one) => one.project === project);
    const pinned = new Set(its.map(({ at }) => signedAt(state, at)?.chain.get(id) ?? null));
    const cases = new Set<string>(its.map(({ at }) => at.case));
    const moved = narrowed(look, {
      through: ({ version }) => version !== null && pinned.has(version),
      itself: (_, edition) => edition !== null && cases.has(edition.case),
    });
    const item = itemOf(state, moved, {
      kind: PUBLISHED,
      key: `${id}/${project}`,
      case: { kind: "project", id: project },
      addressed: [{ to: "owners", project }],
    });
    if (item !== null) all.push([project, item]);
  }
  return all;
}

const LIST = "items";
export const producer = (state: State): ItemProducerSpec => ({
  name: "reevaluations",
  raises: REEVALUATION_ITEMS,
  async read(ctx, after, limit) {
    const from = after === null ? null : orderIn(state, LIST, after);
    if (from !== null && !from.ok) return refuse(from.code as string as ForeignCode);
    const [past, project] = from === null ? [null, null] : from.value.map(String);
    const items: Item<C.FindingMovedCode>[] = [];
    let last: readonly string[] = [];
    let ids = listedFrom(state, past ?? "", null, PAGE_MAX);
    while (ids.length > 0) {
      for (const id of ids)
        for (const [of, item] of await itemsOn(state, ctx, id)) {
          if (past === id && of <= String(project)) continue;
          if (items.length === limit) return accept({ items, next: positionAfter(state, LIST, last) });
          items.push(item);
          last = [id, of];
        }
      const end = String(ids.at(-1));
      ids = listedFrom(state, end, end, PAGE_MAX);
    }
    return accept({ items, next: null });
  },
});
