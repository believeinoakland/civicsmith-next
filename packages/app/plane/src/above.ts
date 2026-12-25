// What the feed is told of the things its items are about: what one is called, and which questions and projects stand
// above one; and what inquiry is told of what a question was raised from. Both stand beneath what knows this.

import { INFORMATION } from "@civicsmith/intake-capture";
import { heldDocuments, type Reviewing } from "@civicsmith/intake-review";
import { type EveryProjectReader, projectStanding } from "@civicsmith/kernel-authority";
import { type Id, normalizeObjectType } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type PackageOps } from "@civicsmith/kernel-ops";
import { changesAfter, dependentsOf, heldAndVisible, onProject, type RecordHold } from "@civicsmith/kernel-record";
import { readBiasSet } from "@civicsmith/slice-bias";
import { INQUIRY_TYPES, type InstanceNamer } from "@civicsmith/slice-inquiry";
import { INQUIRY_PAGE_MAX, readQuestion, restingOn } from "@civicsmith/slice-question-reading";
import { actSeen, type StandingActs } from "@civicsmith/slice-standing-acts";
import { type Steps, stepOf } from "@civicsmith/slice-steps";
import { type Norms, normOf } from "@civicsmith/substrate-norms";
import { readTheme } from "@civicsmith/substrate-ties";
import type { AboveReader, CaseShown, Named, NameReader } from "@civicsmith/ui-feed";

type Reads = {
  readonly record: RecordHold;
  readonly ops: PackageOps;
  readonly reviewing: Reviewing;
};

/** The states of a question and the ways between them: those of the type every new question is written under. */
const QUESTION = INQUIRY_TYPES.find(({ name }) => name === "inquiry")?.schemas.at(-1)?.machine;

/** A question's words and where it stands, or `null` where the call may not see it. */
async function questionNamed({ ops }: Reads, ctx: CallContext, question: string): Promise<Named | null> {
  const read = await call(ops, ctx, readQuestion, { question });
  if (!read.ok) return null;
  const { words, state } = read.value;
  // canon:vm9by6 — The ancestors: every question and project reached upward by basis legs and citations, to a depth of six
  const isNamed = QUESTION?.states.some((one) => one === state) ?? false;
  const final = isNamed ? !QUESTION?.transitions.some(({ from }) => from === state) : null;
  return { kind: "question", title: words, state, final };
}

export const nameReader =
  (reads: Reads): NameReader =>
  async (ctx, asked) => {
    const id = asked as Id<string>;
    const held = heldAndVisible(reads.record, ctx, id);
    if (held.ok) {
      if (held.value.held !== "bundle") return null;
      if (normalizeObjectType(held.value.type) === "inquiry") return questionNamed(reads, ctx, id);
      if (held.value.type !== INFORMATION.name) return null;
      const [document] = heldDocuments(reads.reviewing, ctx, [id]);
      return document ? { kind: "document", title: document.name } : null;
    }
    const standing = await call(reads.ops, ctx, projectStanding, { project: id as never });
    if (!standing.ok) return null;
    const { name, active } = standing.value;
    const state = active === null ? "undisclosed" : active ? "active" : "deactivated";
    // Its owners may take up again a project they closed.
    return { kind: "project", title: name, state, final: active === null ? null : false };
  };

/** What the rows a question may have been raised from are, by the letters their ids begin with. A bundle says its type. */
const ROW_KINDS: Readonly<Record<string, string>> = {
  CALC: "calculation",
  CASE: "published_case",
  CTD: "contradiction",
  DUT: "obligation",
  EVT: "event",
  IDC: "identity_claim",
  IMPE: "imported_edition",
  LIN: "line",
  MNY: "money_fact",
  NBF: "binding_fact",
  NRF: "norm_fact",
  PAR: "participant",
  PART: "part_ask",
  PFA: "person_fact",
  PWATCH: "follow",
  STEP: "step",
  THEME: "theme",
};

/** What a thing of the record but a question is, with the name members gave it where it has one that its id alone leads
 *  to; a title is `null` for the rest, whose kind says what they are. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export const instanceNamer =
  (
    reads: Reads & {
      readonly named: NameReader;
      readonly norms: Norms;
      readonly steps: Steps;
      readonly acts: StandingActs;
    },
  ): InstanceNamer =>
  async (ctx, id) => {
    const { record, ops, named, norms, steps, acts } = reads;
    const known = await named(ctx, id);
    if (known !== null) return { kind: known.kind, title: known.title };
    const held = heldAndVisible(record, ctx, id as Id<string>);
    if (!held.ok) return null;
    const kind =
      held.value.held === "bundle" ? normalizeObjectType(held.value.type) : ROW_KINDS[id.slice(0, id.indexOf("-"))];
    if (kind === undefined) return null;
    const act = actSeen(acts, ctx, id);
    if (act !== null) return { kind, title: act.called };
    const norm = normOf(norms, ctx, id as never);
    if (norm.ok) return { kind, title: norm.value.citation };
    const step = stepOf(steps, ctx, id);
    if (step.ok) return { kind, title: step.value.work.words };
    const theme = kind === "theme" ? await call(ops, ctx, readTheme, { theme: id, limit: 1 }) : null;
    if (theme?.ok) return { kind, title: theme.value.theme.name };
    const set = kind === "bias" ? await call(ops, ctx, readBiasSet, { set: id, revision: null }) : null;
    return { kind, title: set?.ok ? set.value.content.title : null };
  };

/** What stands one step above a thing: the questions with a live leg on it, and the projects with a bundle that cites it.
 *  Whether any is out of the call's sight is told by looking at the whole record's own edges beside the call's. */
// canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
export function aboveReader(
  reads: Reads & {
    /** The record's hold on projects' own scope, opened on one at a time. */
    readonly projects: RecordHold;
    readonly everyProject: EveryProjectReader;
    readonly whole: () => CallContext;
    readonly named: NameReader;
  },
): AboveReader {
  const { record, ops, projects, everyProject, whole, named } = reads;
  /** The projects that hold a bundle at all, found once for a call. */
  const holding = new WeakMap<CallContext, readonly Id<string>[]>();
  const withBundles = (ctx: CallContext): readonly Id<string>[] => {
    const known = holding.get(ctx);
    if (known !== undefined) return known;
    const found = everyProject().filter(
      (project) => changesAfter(onProject(projects, project), null, 1, whole()).changes.length > 0,
    );
    holding.set(ctx, found);
    return found;
  };
  /** The bundles that cite a thing where a hold reaches, whoever may see them. */
  const citing = (hold: RecordHold, id: Id<string>): readonly Id<string>[] => {
    const all = dependentsOf(hold, whole(), id);
    return all.ok ? all.value.flatMap(({ from, edge }) => (edge.status === "severed" ? [] : [from])) : [];
  };

  const resting = (ctx: CallContext, on: string, after: string | null) =>
    call(ops, ctx, restingOn, { on, after, limit: INQUIRY_PAGE_MAX });

  return async (ctx, { id: asked }) => {
    const id = asked as Id<string>;
    const found = new Set<Id<string>>();
    let leftOut = false;
    // The scheduler's own context asks no op of a member's, and needs the projects alone.
    if (ctx.class === "interface")
      // Refused, it is something no question can rest on.
      for (let page = await resting(ctx, id, null); page.ok; page = await resting(ctx, id, page.value.next)) {
        for (const { question, live } of page.value.items) if (live) found.add(question);
        if (page.value.next === null) break;
      }
    for (const from of citing(record, id)) {
      const held = heldAndVisible(record, whole(), from);
      const isQuestion = held.ok && held.value.held === "bundle" && normalizeObjectType(held.value.type) === "inquiry";
      if (isQuestion && !heldAndVisible(record, ctx, from).ok) leftOut = true;
    }
    for (const project of withBundles(ctx)) {
      const hold = onProject(projects, project);
      const isCited = citing(hold, id).some((from) => {
        const held = heldAndVisible(hold, whole(), from);
        return held.ok && held.value.held === "bundle" && held.value.project === project;
      });
      if (!isCited) continue;
      if (ctx.sight.projects === "all" || ctx.sight.projects.includes(project)) found.add(project);
      else leftOut = true;
    }
    const above: CaseShown[] = [];
    for (const one of found) {
      const said = await named(ctx, one);
      if (said === null) leftOut = true;
      else if (said.kind !== "document") above.push({ ...said, id: one, depth: 1 });
    }
    return { above, leftOut };
  };
}
