// What members are told. What the consumers kept says only where to look: whether an item is there, what it says and
// what it names is worked out anew for each reader, under that reader's own sight.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemProducerSpec,
  type ItemSubject,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { startDraft } from "@civicsmith/slice-case-drafts";
import { openQuestion } from "@civicsmith/slice-inquiry";
import { planStep } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import { ADDED, QUIET, STANCE_MOVED } from "./consumers.ts";
import { dayNow, edgesOf } from "./days.ts";
import * as D from "./declare.ts";
import { goesOn } from "./goes-on.ts";
import { standingOf } from "./life.ts";
import { gapsIn, type Measure, measure } from "./measure.ts";
import { milestonesIn } from "./milestones.ts";
import { marked } from "./moves.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { lookAgain } from "./reading.ts";
import { isSession, joinedAs, type Reading } from "./sight.ts";
import { casesOf } from "./stage.ts";
import type { ProjectsState } from "./state.ts";
import { GAP, NEWS } from "./tables.ts";
import { idOf } from "./values.ts";

const kind = <Codes extends string>(spec: Parameters<typeof declareItemKind<Codes>>[0]): ItemKind<Codes> =>
  must(declareItemKind<Codes>(spec), "a kind of item");
const base = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;

type Overdue = Exclude<C.MilestoneCode, "reminder">;
type Kinds = typeof C.PROJECTS_ITEMS;

// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
const OVERDUE = kind<Overdue>({
  ...base,
  name: "milestone_overdue",
  id: "project-1",
  says: ["overdue", "overdue_and_stuck"],
  class: "status",
});
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
const REMINDER = kind<"reminder">({
  ...base,
  name: "milestone_reminder",
  id: "project-2",
  says: ["reminder"],
  class: "to_do",
  resolves: [D.remindMeOfMilestone],
});
// canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
const WENT_QUIET = kind<C.QuietCode>({
  ...base,
  name: "project_went_quiet",
  id: "project-3",
  says: ["met", "not_met", "undetermined", "cannot_be_computed"],
  class: "noticed",
  setAside: true,
});
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
const STANCE = kind<C.StanceMovedCode>({
  ...base,
  name: "project_stance_moved",
  id: "project-4",
  machineWork: true,
  says: ["finding_moved", "version_moved", "question_moved", "flagged", "worked_out_from"],
  class: "noticed",
  setAside: false,
});
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
const SOURCE_NEWS = kind<C.WatchedCode>({
  ...base,
  name: "project_source_news",
  id: "project-5",
  says: ["first", "changed", "removed"],
  class: "noticed",
  setAside: false,
});
// canon:y4pt33 — Triage proposals and gaps
const GAPS = kind<C.GapCode>({
  ...base,
  name: "project_gaps",
  id: "project-6",
  machineWork: true,
  says: ["stage", "connection", "evidence", "any_instance", "read_against_condition"],
  class: "noticed",
  setAside: true,
});
export const PROJECTS_ITEMS: Kinds = Object.freeze([
  OVERDUE,
  REMINDER,
  WENT_QUIET,
  STANCE,
  SOURCE_NEWS,
  GAPS,
]) as unknown as Kinds;

/** The kind of object an act of a project's names. */
const PROJECT = D.PROJECT_TARGET;
const onProject = (op: AnyOp, project: string): ItemAct<AnyOp> => ({ op, on: { kind: PROJECT, id: project } });

/** One project as its reader's items are worked out from it, each costly reading made once and only where asked. */
class Telling {
  readonly reading: Reading;
  #measured: Promise<Measure> | null = null;

  constructor(reading: Reading) {
    this.reading = reading;
  }
  measured(): Promise<Measure> {
    this.#measured ??= measure(this.reading, this.reading.work().work);
    return this.#measured;
  }
  get project(): Id<string> {
    return this.reading.project;
  }
  get isOpen(): boolean {
    return standingOf(this.reading.shelf, this.reading.work().book?.acts ?? []) === "open";
  }
  /** What every item of a project says of whose it is. It is answered only to who has joined. */
  get mine() {
    return {
      instances: [] as readonly ItemSubject[],
      case: { kind: "project", id: this.project } as const,
      deadline: null,
      addressed: "all_who_see" as const,
    };
  }
  get me() {
    return { to: "member", member: this.reading.ctx.caller } as const;
  }
}
const toProject = ({ project }: Telling): ItemSubject => ({ kind: PROJECT, id: project, title: null });

// canon:twv1mv — Milestone
function milestoneItems(telling: Telling): readonly Item[] {
  const { reading, project } = telling;
  const { state } = reading;
  const items: Item[] = [];
  for (const { held, shown } of milestonesIn(reading)) {
    if (held.off !== null) continue;
    const { day, looks, remindMe, stands } = shown;
    const subject: ItemSubject = { kind: "project_milestone", id: held.key, title: shown.name.words };
    const values = { name: shown.name.words, day };
    const basis = { rests: [{ kind: "project_milestone", id: held.key }], derivation: null };
    if (telling.isOpen && looks === "overdue") {
      const code: Overdue = stands === "stuck" ? "overdue_and_stuck" : "overdue";
      items.push({
        ...telling.mine,
        kind: OVERDUE,
        key: `overdue:${held.key}:${day}`,
        subject,
        summary: { code, values },
        detail: { code, values },
        basis,
        door: [onProject(D.setMilestone, project)],
        options: [onProject(D.takeOffMilestone, project)],
        raised: { at: edgesOf(state, day).to },
        deadline: { day },
      } satisfies Item<Overdue> as unknown as Item);
    }
    if (remindMe !== null && remindMe <= dayNow(state))
      items.push({
        ...telling.mine,
        kind: REMINDER,
        key: `reminder:${held.key}:${remindMe}`,
        subject,
        summary: { code: "reminder", values },
        detail: { code: "reminder", values },
        basis,
        door: [onProject(D.remindMeOfMilestone, project)],
        options: [],
        raised: { at: edgesOf(state, remindMe).from },
        deadline: { day },
        addressed: [telling.me],
      } satisfies Item<"reminder"> as unknown as Item);
  }
  return items;
}

// canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
// canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
async function quietItems(telling: Telling): Promise<readonly Item[]> {
  const { reading, project } = telling;
  if (!telling.isOpen || reading.shelf.at(QUIET) === null) return [];
  const { quietSince } = await goesOn(reading);
  if (quietSince === null) return [];
  const { progress } = await telling.measured();
  const code: C.QuietCode = progress.state;
  const words = { code, values: { since: quietSince } };
  return [
    {
      ...telling.mine,
      kind: WENT_QUIET,
      key: `quiet:${project}:${quietSince}`,
      subject: toProject(telling),
      summary: words,
      detail: words,
      basis: { rests: [{ kind: PROJECT, id: project }], derivation: null },
      door: [
        onProject(D.watchWork, project),
        onProject(D.closeProject, project),
        onProject(D.stateObjective, project),
        onProject(D.setCondition, project),
      ],
      options: code === "met" ? [{ op: startDraft, on: null }] : [],
      raised: { at: quietSince },
    } satisfies Item<C.QuietCode> as unknown as Item,
  ];
}

const MOVED_AS: Readonly<Record<C.LookAgain["causes"][number]["is"], C.StanceMovedCode>> = {
  finding: "finding_moved",
  version_not_accepted: "version_moved",
  version_expunged: "version_moved",
  question_divided: "question_moved",
  question_set_aside: "question_moved",
  flagged: "flagged",
};
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
async function stanceItems(telling: Telling): Promise<readonly Item[]> {
  const { reading } = telling;
  const { shelf, ctx } = reading;
  const questions = marked(shelf, STANCE_MOVED);
  // A stance that a published case rests on is told of though the project is closed.
  if (questions.length === 0 || (!telling.isOpen && casesOf(reading).length === 0)) return [];
  const items: Item[] = [];
  for (const question of questions) {
    const held = reading.stance(question);
    const asked = reading.eyes.question(question);
    if (held === null || asked === null || held.stance.conclusion === null) continue;
    const { causes } = (await lookAgain(reading, held)).look;
    const [first] = causes;
    if (first === undefined) continue;
    const code = MOVED_AS[first.is];
    const on = { kind: "question", id: question };
    const values = { words: asked.words, causes: causes.length };
    const dated = causes.flatMap((one) => (one.is === "finding" ? [one.cause.since] : [one.at]));
    const at = dated.find((one): one is Instant => one !== null) ?? null;
    items.push({
      ...telling.mine,
      kind: STANCE,
      key: `stance:${held.book.id}:${held.stance.last.act}`,
      subject: { ...on, title: asked.words },
      instances: causes.map((one) => {
        const target = one.is === "finding" ? one.cause.target : null;
        const id: string = target !== null && "document" in target ? idOf(target.document) : question;
        return { kind: id === question ? on.kind : "document", id, title: id === question ? asked.words : null };
      }),
      summary: { code, values },
      detail: { code, values },
      basis: { rests: [on], derivation: { shown: true, how: { code: "worked_out_from", values } } },
      door: [
        onProject(D.lookedAgain, reading.project),
        onProject(D.conclude, reading.project),
        onProject(D.withdrawConclusion, reading.project),
      ],
      options: [],
      raised: at === null ? { at: null, why: code } : { at },
      addressed:
        held.stance.conclusion.by === ctx.caller ||
        !reading.state.given.joined(shelf.project, held.stance.conclusion.by)
          ? [telling.me]
          : [{ to: "member", member: held.stance.conclusion.by }, telling.me],
    } satisfies Item<C.StanceMovedCode> as unknown as Item);
  }
  return items;
}

function newsItems(telling: Telling): readonly Item[] {
  const { reading } = telling;
  const { shelf, eyes } = reading;
  if (!telling.isOpen || reading.work().work.watched === null) return [];
  const rows: readonly Row[] = shelf.rows(
    sql`SELECT * FROM ${NEWS} WHERE project = ${shelf.project} ORDER BY position DESC LIMIT 200`,
  );
  return rows.flatMap((row): readonly Item[] => {
    const document = row.document === null ? null : idOf(row.document);
    if (document !== null && !eyes.thing(document)) return [];
    const code = String(row.news) as C.WatchedCode;
    const watch = { kind: "watch", id: idOf(row.act) };
    const words = { code, values: { address: String(row.address) } };
    return [
      {
        ...telling.mine,
        kind: SOURCE_NEWS,
        key: `news:${shelf.project}:${row.position}`,
        subject:
          document === null
            ? { ...watch, title: String(row.address) }
            : { kind: "document", id: document, title: null },
        summary: words,
        detail: words,
        basis: { rests: [watch], derivation: null },
        door: null,
        options: [],
        raised: { at: String(row.at) as Instant },
      } satisfies Item<C.WatchedCode> as unknown as Item,
    ];
  });
}

// canon:yhdy2t — One check across many instances is one item with many instances
// canon:erj0js — Gap
async function gapItems(telling: Telling): Promise<readonly Item[]> {
  const { reading, project } = telling;
  const { shelf } = reading;
  const kept = shelf.rows(
    sql`SELECT need, min(at) AS at FROM ${GAP} WHERE project = ${project} GROUP BY need ORDER BY need`,
  );
  if (!telling.isOpen || kept.length === 0) return [];
  const missing = gapsIn(await telling.measured());
  return kept.flatMap(({ need, at }): readonly Item[] => {
    const mine = missing.filter((gap) => gap.need === need);
    const [first] = mine;
    if (first === undefined) return [];
    const code: C.GapCode = first.lacks;
    const values = { gaps: mine.length };
    const instances = mine.map((gap): ItemSubject => {
      const id = gap.lacks === "evidence" ? gap.question : gap.of;
      const title = gap.lacks === "evidence" ? reading.eyes.question(id)?.words : reading.eyes.entity(id)?.label;
      return { kind: gap.lacks === "evidence" ? "question" : "entity", id, title: title ?? null };
    });
    return [
      {
        ...telling.mine,
        kind: GAPS,
        key: `gaps:${project}:${need}:${shelf.at(ADDED + String(need)) ?? 0}`,
        subject: toProject(telling),
        instances,
        summary: { code, values },
        detail: { code, values },
        basis: {
          rests: [{ kind: PROJECT, id: project }],
          derivation: { shown: true, how: { code: "read_against_condition", values } },
        },
        door: [{ op: openQuestion, on: null }],
        options: [{ op: planStep, on: null }],
        raised: { at: String(at) as Instant },
      } satisfies Item<C.GapCode> as unknown as Item,
    ];
  });
}

// canon:m3nb22 — A count is a disclosure
// canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
export const producer = (state: ProjectsState): ItemProducerSpec => ({
  name: "projects",
  raises: PROJECTS_ITEMS as unknown as ItemProducerSpec["raises"],
  read: async (ctx: CallContext, after, limit) => {
    // Every item here is told in a member's own queue.
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const [from = "", past = ""] = (after ?? "").split(" ");
    if (after !== null && (from === "" || past === "")) return refuse("position_malformed" as ForeignCode);
    const items: Item[] = [];
    for (const project of [...state.given.everyProject()].sort()) {
      if (project < from) continue;
      const joined = joinedAs(state, ctx, project);
      if (!joined.ok) continue;
      const telling = new Telling(joined.value);
      const all = [
        ...milestoneItems(telling),
        ...(await quietItems(telling)),
        ...(await stanceItems(telling)),
        ...newsItems(telling),
        ...(await gapItems(telling)),
      ].sort((a, b) => (a.key < b.key ? -1 : 1));
      for (const item of all) {
        if (project === from && item.key <= past) continue;
        items.push(item);
        if (items.length === limit) return accept({ items, next: `${project} ${item.key}` });
      }
    }
    return accept({ items, next: null });
  },
});
