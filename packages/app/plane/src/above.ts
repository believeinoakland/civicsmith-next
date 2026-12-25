// What the feed is told of the things its items are about: what one is called, and which questions and projects stand
// above one. The feed rests on the kernel alone, and what knows this stands above it.

import { type Capturing, INFORMATION } from "@civicsmith/intake-capture";
import { heldDocuments } from "@civicsmith/intake-review";
import { type EveryProjectReader, projectStanding } from "@civicsmith/kernel-authority";
import { type Id, normalizeObjectType } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type PackageOps } from "@civicsmith/kernel-ops";
import {
  type BundleType,
  changesAfter,
  dependentsOf,
  heldAndVisible,
  onProject,
  type RecordHold,
  readBundle,
} from "@civicsmith/kernel-record";
import { INQUIRY_PAGE_MAX, restingOn } from "@civicsmith/slice-question-reading";
import type { AboveReader, CaseShown, Named, NameReader } from "@civicsmith/ui-feed";

type Reads = {
  readonly record: RecordHold;
  readonly ops: PackageOps;
  readonly capturing: Capturing;
  /** The types a question's bundle has had, whose machines say which of its states are final. */
  readonly types: readonly BundleType[];
};

/** The states a question's earlier documents are held in, by those they are answered as. */
const ANSWERED_AS: Readonly<Record<string, string>> = { published: "concluded", elevated: "open" };

/** A question's words and where it stands, from what the record tells of any bundle: its title and its state, which
 *  whoever sees the question may know. Nothing else of the question's document is taken. */
function questionNamed({ record, types }: Reads, ctx: CallContext, id: Id<string>): Named | null {
  const read = readBundle(record, ctx, id);
  if (!read.ok) return null;
  const { fields, state, type, stamp } = read.value;
  const machine = types.find(({ name }) => name === type)?.schemas.find(({ version }) => version === stamp.version);
  // canon:vm9by6 — The ancestors: every question and project reached upward by basis legs and citations, to a depth of six
  const final =
    machine === undefined || !machine.machine.states.includes(state)
      ? null
      : !machine.machine.transitions.some(({ from }) => from === state);
  return { kind: "question", title: String(fields.title ?? ""), state: ANSWERED_AS[state] ?? state, final };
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
      const [document] = heldDocuments(reads.capturing, ctx, [id]);
      return document ? { kind: "document", title: document.name } : null;
    }
    const standing = await call(reads.ops, ctx, projectStanding, { project: id as never });
    if (!standing.ok) return null;
    const { name, active } = standing.value;
    const state = active === null ? "undisclosed" : active ? "active" : "deactivated";
    // Its owners may take up again a project they closed.
    return { kind: "project", title: name, state, final: active === null ? null : false };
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
