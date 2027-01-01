// What the feed is told of the things its items are about: what one is called, and which questions and projects stand
// above one; and what inquiry is told of what a question was raised from. Both stand beneath what knows this.

import { INFORMATION } from "@civicsmith/intake-capture";
import { heldDocuments, type Reviewing } from "@civicsmith/intake-review";
import { type EveryProjectReader, projectStanding } from "@civicsmith/kernel-authority";
import { type Id, normalizeObjectType, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type PackageOps } from "@civicsmith/kernel-ops";
import { changesAfter, dependentsOf, heldAndVisible, onProject, type RecordHold } from "@civicsmith/kernel-record";
import { readBiasSet } from "@civicsmith/slice-bias";
import type { FollowSubject } from "@civicsmith/slice-follow-readings";
import { follows, policyWatches } from "@civicsmith/slice-following";
import { editionNamed } from "@civicsmith/slice-import";
import { INQUIRY_TYPES, type InstanceNamer } from "@civicsmith/slice-inquiry";
import { editionsOf, type Publication, publishedEdition } from "@civicsmith/slice-publication";
import { INQUIRY_PAGE_MAX, readQuestion, restingOn } from "@civicsmith/slice-question-reading";
import { actSeen, OPERATIONS_PAGE_MAX, type StandingActs } from "@civicsmith/slice-standing-acts";
import { type Steps, stepOf } from "@civicsmith/slice-steps";
import { type Entities, entityOf } from "@civicsmith/substrate-entities";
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
  ENT: "entity",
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

/** The first thing of a list read page by page that answers what is looked for, or `null`; a list that refuses has none. */
async function amongPages<T, F>(
  read: (after: string | null) => Promise<Outcome<Paged<T>, string, object>>,
  sought: (one: T) => F | null | Promise<F | null>,
): Promise<F | null> {
  for (let page = await read(null); page.ok; page = await read(page.value.next)) {
    for (const one of page.value.items) {
      const found = await sought(one);
      if (found !== null) return found;
    }
    if (page.value.next === null) break;
  }
  return null;
}
type Paged<T> = { readonly items: readonly T[]; readonly next: string | null };

/** A published case's title, by its newest edition. */
function titleOfCase(publication: Publication, id: Id<"CASE">): string | null {
  const newest = editionsOf(publication, id).at(-1);
  const edition = newest && publishedEdition(publication, { case: id, edition: newest.edition });
  if (!edition?.ok) return null;
  return edition.value.document.document.title;
}

/** An imported edition's title. */
async function titleOfImported(ops: PackageOps, ctx: CallContext, id: string): Promise<string | null> {
  const named = await call(ops, ctx, editionNamed, { id, finding: null });
  return named.ok ? named.value.edition.title : null;
}

/** What a follow is called, as `slice/following` calls it: the address it reads, or the body it follows. */
function titleOfFollow(entities: Entities, ctx: CallContext, subject: FollowSubject): string | null {
  if (subject.of === "policy_portal") return subject.listings[0] ?? null;
  if (subject.of !== "body") return subject.address;
  const body = entityOf(entities, ctx, subject.body);
  return body.ok ? body.value.label : null;
}
/** The title of something followed, a policy's watch among them. */
async function titleOfFollowed(
  { ops, entities }: { readonly ops: PackageOps; readonly entities: Entities },
  ctx: CallContext,
  id: string,
): Promise<string | null> {
  const all = { which: "all", limit: OPERATIONS_PAGE_MAX } as const;
  const title = await amongPages(
    (after) => call(ops, ctx, follows, { ...all, of: null, project: null, about: null, after }),
    ({ follow, subject }) => (follow === id ? titleOfFollow(entities, ctx, subject) : null),
  );
  return (
    title ??
    amongPages(
      (after) => call(ops, ctx, policyWatches, { ...all, policy: null, after }),
      ({ watch, address }) => (watch === id ? address : null),
    )
  );
}

/** What a thing of the record but a question is, with its title as its owner gives it; `null` is said of the rest, which
 *  have none, and whose kind says what they are. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
export const instanceNamer =
  (
    reads: Reads & {
      readonly named: NameReader;
      readonly norms: Norms;
      readonly steps: Steps;
      readonly acts: StandingActs;
      readonly publication: Publication;
      readonly entities: Entities;
    },
  ): InstanceNamer =>
  async (ctx, id) => {
    const { record, ops, named, norms, steps, acts, publication } = reads;
    const known = await named(ctx, id);
    if (known !== null) return { kind: known.kind, title: known.title };
    const held = heldAndVisible(record, ctx, id as Id<string>);
    if (!held.ok) return null;
    const kind =
      held.value.held === "bundle" ? normalizeObjectType(held.value.type) : ROW_KINDS[id.slice(0, id.indexOf("-"))];
    if (kind === undefined) return null;
    if (kind === "published_case") return { kind, title: titleOfCase(publication, id as Id<"CASE">) };
    if (kind === "imported_edition") return { kind, title: await titleOfImported(ops, ctx, id) };
    if (kind === "follow") return { kind, title: await titleOfFollowed(reads, ctx, id) };
    const entity = entityOf(reads.entities, ctx, id);
    if (entity.ok) return { kind, title: entity.value.label };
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

/** What stands one step above a thing: the questions with a live leg on it, and the projects with a bundle that cites it;
 *  and, in a member's call, the projects a document is limited to that the call sees.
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
  const { record, ops, reviewing, projects, everyProject, whole, named } = reads;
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

  /** The projects that a document is limited to, as its page tells them to the same call (`HeldDocument.limitedTo`). That
   *  there are others is not told here: they cite nothing, so they are no ancestors left out. */
  const keptTo = (ctx: CallContext, id: Id<string>): readonly Id<string>[] => {
    const held = heldAndVisible(record, ctx, id);
    if (!held.ok || held.value.held !== "bundle" || held.value.type !== INFORMATION.name) return [];
    return heldDocuments(reviewing, ctx, [id])[0]?.limitedTo ?? [];
  };

  const resting = (ctx: CallContext, on: string, after: string | null) =>
    call(ops, ctx, restingOn, { on, after, limit: INQUIRY_PAGE_MAX });

  return async (ctx, { id: asked }) => {
    const id = asked as Id<string>;
    const found = new Set<Id<string>>();
    let leftOut = false;
    // The scheduler's own context asks no op of a member's, and needs the projects alone.
    if (ctx.class === "interface") {
      for (const project of keptTo(ctx, id)) found.add(project);
      // Refused, it is something no question can rest on.
      for (let page = await resting(ctx, id, null); page.ok; page = await resting(ctx, id, page.value.next)) {
        for (const { question, live } of page.value.items) if (live) found.add(question);
        if (page.value.next === null) break;
      }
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
