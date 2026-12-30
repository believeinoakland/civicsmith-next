// What members who joined are told of a project: that its work went quiet, that a watched source has something new, and
// what its condition still needs. Each is worked out for its reader as it is read, by the same functions as the page:
// what a consumer kept says only where to look, and that alone where nothing a reader sees could stand without it.
import { documentFacts, documentsAt } from "@civicsmith/intake-capture";
import { type ProjectId, projectStanding } from "@civicsmith/kernel-authority";
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import { type AnyOp, declareItemKind, type Item, type ItemAct, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { startDraft } from "@civicsmith/slice-case-drafts";
import { openQuestion, questionOf } from "@civicsmith/slice-inquiry";
import { watchReader } from "@civicsmith/slice-operations";
import { planStep } from "@civicsmith/slice-steps";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { closeProject, PACKAGE_NAME, setCondition, stateObjective, watchWork } from "./declare.ts";
import { type Eyes, eyesOf } from "./eyes.ts";
import { keptAt } from "./kept.ts";
import { isOpen } from "./life.ts";
import { conditionHeld, conditionShown, needsHeld } from "./objective.ts";
import { conditionRead, ofGap } from "./progress.ts";
import type { State } from "./state.ts";
import { NEWS, QUIET } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";
import { isWatched } from "./watching.ts";
import { workNow } from "./work.ts";

/** `noticed`: something true about the record, which the project may set aside. */
const BASE = { owner: PACKAGE_NAME, class: "noticed", machineWork: false, setAside: true } as const;
const WENT_QUIET = must(
  declareItemKind<C.QuietCode>({
    ...BASE,
    name: "project_went_quiet",
    // Never given to another kind: what members did with items is kept under it.
    id: "projects-1",
    aboutBody: false,
    says: ["met", "not_met", "undetermined", "cannot_be_computed"],
  }),
  "the kind of item for quiet work",
);
const WATCHED_NEWS = must(
  declareItemKind<C.WatchedCode>({
    ...BASE,
    name: "watched_source_news",
    id: "projects-2",
    aboutBody: false,
    says: ["first", "changed", "removed"],
  }),
  "the kind of item for news of a watched source",
);
const GAPS_LEFT = must(
  declareItemKind<C.GapCode>({
    ...BASE,
    name: "condition_gaps",
    id: "projects-3",
    // That a stage is lacking is said of the body whose flow it is.
    aboutBody: true,
    says: ["stage", "connection", "evidence", "any_instance", "read_against_condition"],
  }),
  "the kind of item for what a condition still needs",
);
export const PROJECTS_ITEMS: typeof C.PROJECTS_ITEMS = Object.freeze([WENT_QUIET, WATCHED_NEWS, GAPS_LEFT] as const);

/** An item with its place among a reader's: the project, then the kind, then the key, none of which another has. */
type Told = { readonly place: string; readonly item: Item };
const projectRef = (project: Id<string>) => ({ kind: "project", id: project }) as const;
const actOn = (op: AnyOp, project: Id<string>): ItemAct<AnyOp> => ({ op, on: projectRef(project) });

/** What every item here says alike. */
function common({ ctx, project }: Eyes, name: string) {
  return {
    subject: { ...projectRef(project), title: name },
    case: { kind: "project", id: project },
    deadline: null,
    // It is for whoever has joined, each in their own queue.
    addressed: [{ to: "member", member: ctx.caller }],
  } as const;
}

// canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
// canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
async function quietItem(eyes: Eyes, name: string): Promise<Told[]> {
  const { state, project, gate } = eyes;
  // Work that is quiet to a reader who sees all of it is quiet to the consumer, so that nothing is missed by asking.
  if (state.rows(project, sql`SELECT since FROM ${QUIET} WHERE project = ${project}`).length === 0) return [];
  const { quietSince } = await workNow(eyes);
  // One that began before a copy was put back was told there.
  const copied = keptAt(state, project, "copied") as Instant | null;
  if (quietSince === null || (copied !== null && compareInstants(quietSince, copied) <= 0)) return [];
  const { progress } = await conditionRead(eyes.anew(), "unnoted");
  const code = { code: progress.state, values: { project: name } };
  const isOwner = gate.acts.may && gate.acts.owns;
  const [lead = actOn(stateObjective, project), ...others] = [
    ...(progress.state === "met" ? [startDraft] : []),
    ...(needsHeld(state, project).length > 0 && !isWatched(state, project) ? [watchWork] : []),
    ...(isOwner ? [closeProject] : []),
    stateObjective,
    setCondition,
  ].map((op) => actOn(op, project));
  const item: Item<C.QuietCode> = {
    ...common(eyes, name),
    kind: WENT_QUIET,
    key: `${project}:${quietSince}`,
    instances: [],
    summary: code,
    detail: code,
    basis: { rests: [projectRef(project)], derivation: null },
    door: [lead, ...others],
    options: [],
    raised: { at: quietSince },
  };
  return [{ place: `${project} 1 ${item.key}`, item }];
}

const titleOf = ({ state }: Eyes, document: Id<string>): string | null =>
  documentFacts(state.given.capturing, [document])[0]?.name ?? null;
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
function newsItems(eyes: Eyes, name: string): Told[] {
  const { state, project } = eyes;
  const { capturing, operating } = state.given;
  const { standing } = watchReader(operating);
  const rows = state.rows(project, sql`SELECT * FROM ${NEWS} WHERE project = ${project} ORDER BY n`);
  return rows.flatMap((row) => {
    const address = standing(String(row.watch) as Id<string>)?.address;
    if (address === undefined) return [];
    // Told to whoever sees a source at that address, and what came anew: to any other the address would tell of both.
    const sources = documentsAt(capturing, address).filter((document) => eyes.of(document) === "seen");
    const document = row.document === null ? null : (String(row.document) as Id<string>);
    const [about] = document === null ? sources.slice(-1) : sources.filter((one) => one === document);
    if (about === undefined) return [];
    const news = String(row.news) as C.WatchedCode;
    const code = { code: news, values: { project: name, address } };
    const source = { kind: "document", id: about } as const;
    const item: Item<C.WatchedCode> = {
      ...common(eyes, name),
      kind: WATCHED_NEWS,
      key: `${project}:${row.n}`,
      subject: { ...source, title: titleOf(eyes, about) },
      instances: [],
      summary: code,
      detail: code,
      basis: { rests: [source], derivation: null },
      door: null,
      options: [],
      raised: { at: String(row.at) as Instant },
    };
    return [{ place: `${project} 2 ${String(row.n).padStart(16, "0")}`, item }];
  });
}

/** What a gap is of, by its name in the registry, or the question's words. */
function gapTitle({ state, ctx }: Eyes, gap: C.Gap): string | null {
  if (gap.lacks === "evidence") {
    const question = questionOf(state.given.inquiries, ctx, gap.question);
    return question.ok ? question.value.words : null;
  }
  const entity = entityOf(state.given.entities, ctx, gap.of as EntityId);
  return entity.ok ? entity.value.label : null;
}
// canon:yhdy2t — One check across many instances is one item with many instances
async function gapItems(eyes: Eyes, name: string): Promise<Told[]> {
  const { state, project } = eyes;
  const held = conditionHeld(state, project);
  const condition = held === null ? null : conditionShown(eyes, held);
  if (condition === null) return [];
  const { lacking } = await conditionRead(eyes, "unnoted");
  return condition.needs.flatMap(({ key }) => {
    const missing = lacking.map(({ gap }) => gap).filter(({ need }) => need === key);
    const [first] = missing;
    if (first === undefined) return [];
    const code = { code: first.lacks, values: { project: name, count: missing.length } };
    const kindOf = (gap: C.Gap) => (gap.lacks === "evidence" ? "question" : "entity");
    const item: Item<C.GapCode> = {
      ...common(eyes, name),
      kind: GAPS_LEFT,
      key: `${project}:${key}`,
      // Each by the gap's own name, so that one added since is another instance.
      instances: missing.map((gap) => ({ kind: "gap", id: gap.gap, title: gapTitle(eyes, gap) })),
      summary: code,
      detail: code,
      basis: {
        rests: [...new Map(missing.map((gap) => [ofGap(gap), { kind: kindOf(gap), id: ofGap(gap) }])).values()],
        derivation: { shown: true, how: { code: "read_against_condition", values: {} } },
      },
      door: [
        { op: openQuestion, on: null },
        { op: planStep, on: null },
      ],
      options: [],
      // What it lacks it has lacked since the condition that asks for it was written, as far as anybody is told.
      raised: { at: condition.at },
    };
    return [{ place: `${project} 3 ${key}`, item }];
  });
}

export const producer = (state: State): ItemProducerSpec => ({
  name: "projects",
  raises: PROJECTS_ITEMS,
  async read(ctx, after, limit) {
    // What stands is worked out by ops, which nobody's call reaches for a member who is away.
    if (ctx.away) return refuse("not_a_session" as string as ForeignCode);
    if (ctx.class !== "interface") return accept({ items: [], next: null });
    const from = after ?? "";
    const found: Told[] = [];
    for (const project of [...state.given.everyProject()].sort()) {
      if (project < (from.split(" ")[0] ?? "")) continue;
      const eyes = eyesOf(state, ctx, project);
      if (!eyes.ok || eyes.value.gate.reads !== "part" || !isOpen(state, project)) continue;
      const standing = await state.ask(ctx, projectStanding, { project: project as ProjectId });
      if (!standing.ok) continue;
      const { name } = standing.value;
      const told = [
        ...(await quietItem(eyes.value.anew(), name)),
        ...newsItems(eyes.value.anew(), name),
        ...(await gapItems(eyes.value.anew(), name)),
      ];
      found.push(...told.filter(({ place }) => place > from).sort((a, b) => (a.place < b.place ? -1 : 1)));
      if (found.length > limit) break;
    }
    const page = found.slice(0, limit);
    return accept({
      items: page.map(({ item }) => item),
      next: found.length > limit ? (page.at(-1)?.place ?? null) : null,
    });
  },
});
