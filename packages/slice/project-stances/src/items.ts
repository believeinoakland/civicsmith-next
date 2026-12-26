// What members are told: that a conclusion of a project of theirs is to be looked at again. It is worked out for its
// reader as they ask, by `lookAgainAt`; the table NEEDS_LOOK only says which stances to ask it of.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { declareItemKind, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { Question } from "@civicsmith/slice-inquiry";
import { editionsOfFinding } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { conclude, lookedAgain, withdrawConclusion } from "./declare.ts";
import { stanceRead } from "./documents.ts";
import { eyesOf, lifeOf } from "./gate.ts";
import { PACKAGE_NAME } from "./ids.ts";
import { lookAgainAt } from "./look-again.ts";
import { toLookAt } from "./needs-look.ts";
import { placeRead, placeShown } from "./pages.ts";
import { Reader } from "./reader.ts";
import type { Stance } from "./stance-table.ts";
import type { State } from "./state.ts";
import { accept, limitOf, must, refuse } from "./values.ts";

// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
const MOVED = must(
  declareItemKind<C.StanceMovedCode>({
    owner: PACKAGE_NAME,
    name: "stance_moved",
    // Never given to another kind: what members did with items is kept under it.
    id: "project-stances-1",
    aboutBody: true,
    machineWork: false,
    says: ["finding_moved", "version_moved", "question_moved", "flagged", "worked_out_from"],
    class: "noticed",
    setAside: false,
  }),
  "the kind of item for a conclusion to look at again",
);
export const PROJECT_STANCES_ITEMS: typeof C.PROJECT_STANCES_ITEMS = Object.freeze([MOVED] as const);

type Cause = C.LookAgain["causes"][number];
const SAYS: Readonly<Record<Cause["is"], C.StanceMovedCode>> = {
  finding: "finding_moved",
  version_not_accepted: "version_moved",
  version_expunged: "version_moved",
  question_divided: "question_moved",
  question_set_aside: "question_moved",
  flagged: "flagged",
};
/** What an item leads with where several things moved: the first of these. */
const LEADS: readonly C.StanceMovedCode[] = ["question_moved", "version_moved", "finding_moved", "flagged"];
const sinceOf = (cause: Cause): Instant | null => (cause.is === "finding" ? cause.cause.since : cause.at);

/** Whether a published case of the project's rests on its finding on a question: the newest edition of one, unless that
 *  was withdrawn or deleted. */
function isPublished({ given }: State, project: Id<string>, question: Stance["question"]): boolean {
  for (let after: Parameters<typeof editionsOfFinding>[3] = null; ; ) {
    const page = editionsOfFinding(given.publication, question, null, after, 200);
    const stands = page.items.some(
      ({ project: of, standing }) =>
        of === project && standing.newest === null && !standing.withdrawn && standing.deletedBy === null,
    );
    if (stands) return true;
    if (page.next === null) return false;
    after = page.next;
  }
}

/** To whom it goes: the member who concluded first, while they take part, and whoever asks. */
function addressedTo({ given }: State, ctx: CallContext, project: Id<string>, concluded: Id<string> | string) {
  const reader = { to: "member", member: ctx.caller } as const;
  return concluded !== ctx.caller && given.joined(project, concluded as typeof ctx.caller)
    ? ([{ to: "member", member: concluded as typeof ctx.caller }, reader] as const)
    : ([reader] as const);
}

function itemOf(
  state: State,
  ctx: CallContext,
  project: Id<string>,
  stance: Stance,
  question: Question,
  look: C.LookAgain,
) {
  const { bundle, concluded } = stance;
  const codes = look.causes.map(({ is }) => SAYS[is]);
  const code = LEADS.find((one) => codes.includes(one)) ?? "flagged";
  const values = { question: question.words, causes: look.causes.length };
  const on = { kind: "question", id: question.id } as const;
  const [since] = look.causes.flatMap((cause) => sinceOf(cause) ?? []).toSorted();
  return {
    kind: MOVED,
    key: bundle,
    subject: { ...on, title: question.words },
    // canon:yhdy2t — One check across many instances is one item with many instances
    instances: look.causes.map((cause) => ({
      kind: "cause",
      id: cause.is === "finding" ? cause.cause.cause : cause.is,
      title: null,
    })),
    case: { kind: "project", id: project } as const,
    summary: { code, values },
    detail: { code, values },
    basis: {
      rests: [on, { kind: "project_stance", id: bundle }],
      derivation: { shown: true, how: { code: "worked_out_from", values } } as const,
    },
    door: [
      { op: lookedAgain, on },
      { op: conclude, on },
      { op: withdrawConclusion, on },
    ] as const,
    options: [],
    // Nobody keeps when a version was expunged, and nothing else says when it began.
    raised: since === undefined ? ({ at: null, why: "worked_out_from" } as const) : { at: since },
    deadline: null,
    addressed: addressedTo(state, ctx, project, concluded?.by ?? ctx.caller),
  };
}

/** A position: the project, and the place of its stance as a page's position tells it. The next page begins after. */
type After = { readonly project: Id<string>; readonly n: number };
const positionOf = (state: State, { project, n }: After): string =>
  JSON.stringify([project, placeShown(state, project, n)]);
function positionRead(state: State, given: string): After | null {
  const [, named, shown] = /^\["([^"\\]+)","(\d+)"\]$/.exec(given) ?? [];
  const project = state.given.everyProject().find((one) => one === named);
  if (project === undefined || shown === undefined) return null;
  const place = placeRead(state, project, shown);
  return place.ok && place.value !== null ? { project, n: place.value } : null;
}

// canon:m3nb22 — A count is a disclosure
export const producer = (state: State): ItemProducerSpec => ({
  name: "project_stances",
  raises: PROJECT_STANCES_ITEMS,
  async read(ctx, given, limit) {
    const after = given === null ? null : positionRead(state, given);
    if (given !== null && after === null) return refuse("position_malformed" as string as ForeignCode);
    const most = limitOf(limit, 200);
    const items: (ReturnType<typeof itemOf> & { readonly place: After })[] = [];
    if (ctx.class !== "interface") return accept({ items: [], next: null });
    for (const project of state.given.everyProject()) {
      if (after !== null && project < after.project) continue;
      const eyes = eyesOf(state, ctx, project);
      if (!eyes.ok || eyes.value.reads !== "part") continue;
      const reader = new Reader(state, eyes.value);
      const isOpen = lifeOf(state as unknown as C.ProjectStances, project) === "open";
      for (const held of toLookAt(state, project)) {
        if (after !== null && project === after.project && held.n <= after.n) continue;
        const stance = stanceRead(state, project, held);
        if (stance.state !== "concluded" || !(isOpen || isPublished(state, project, stance.question))) continue;
        const { told } = reader.question(held.question);
        if (told === null) continue;
        const look = await lookAgainAt(reader, stance, told);
        if (look.causes.length === 0) continue;
        // One more than the page holds, so that a next page is told of only where there is something on it.
        if (items.length === most) return accept(paged(state, items));
        items.push({ ...itemOf(state, ctx, project, stance, told, look), place: { project, n: held.n } });
      }
    }
    return accept({ ...paged(state, items), next: null });
  },
});
function paged<T extends { readonly place: After }>(state: State, found: readonly T[]) {
  const last = found.at(-1);
  return {
    items: found.map(({ place: _, ...item }) => item),
    next: last === undefined ? null : positionOf(state, last.place),
  };
}
