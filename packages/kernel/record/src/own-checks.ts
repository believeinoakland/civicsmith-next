// The record's own checks, in the catalog from its creation. They enforce on the write side every guarantee the store
// states about a bundle, whatever gate the producing surface ran first, and the audit runs them over every held
// bundle.
import {
  canonicalJson,
  type Instant,
  type JsonValue,
  normalizeObjectType,
  parseId,
  parseSchemaStamp,
  sectionOf,
  writeSchemaStamp,
} from "@civicsmith/kernel-grammar";
import type {
  BytesProbe,
  CheckId,
  CheckReader,
  CheckSubject,
  Edge,
  ErrorSeverity,
  Invariant,
  StateMachine,
  WarningSeverity,
} from "../contract.ts";
import type { Kernel } from "./kernel.ts";
import { DOCUMENT, edgesIn } from "./rows.ts";
import { RECORD_PACKAGE } from "./tables.ts";
import { isOneSentence } from "./words.ts";

/** What a check returns: its own code, a severity and the path it concerns. */
export type Judged = {
  readonly code: string;
  readonly severity: ErrorSeverity | WarningSeverity;
  readonly path: string | null;
};

/** One of the record's own checks, which apply to every bundle in every scope: run by the gate, and given what the
 *  record alone knows; or run by the audit alone, and able to ask whether bytes exist. */
export type OwnCheck = { readonly id: CheckId; readonly invariant: Invariant; readonly codes: readonly string[] } & (
  | { readonly runs: "gate"; readonly judge: (subject: CheckSubject, read: CheckReader, own: OwnContext) => Judged[] }
  | { readonly runs: "audit"; readonly judge: (subject: CheckSubject, probe: BytesProbe) => Promise<Judged[]> }
);

/** What the record alone knows about a write, given to its own checks beside the subject: the kernel's vocabulary and
 *  types, the instant the version is written at, whether bytes written under an earlier vocabulary are being judged (a
 *  replayed creation, or the audit), whether the write creates the bundle, whether it names another file as the
 *  captured original than the version it starts from, whether it follows the expunging of a document that a text of that version names (`Revising`),
 *  whether an edge's target resolves to a bundle, whether it names a
 *  row of a registered row kind its owner answers held and seen, the other bundles whose live edges cite the subject,
 *  and how many citations the project's other bundles hold (`null` for a bundle recorded under no project). */
export type OwnContext = {
  readonly kernel: Kernel;
  readonly at: Instant | null;
  readonly legacyReadable: boolean;
  readonly creating: boolean;
  readonly captureMoved: boolean;
  readonly following: boolean;
  readonly resolves: (target: string) => boolean;
  readonly row: (target: string) => boolean;
  readonly citers: () => readonly string[];
  readonly citationsElsewhere: () => number | null;
};

/** The most citations a project's bundles may hold together: the bound on a state surface's size. */
// canon:z4nmy2 — A project's citations are bounded by the size of its state surface
export const CITATION_BOUND = 12_000;

/** Front matter fields the record computes at every write, which a writer's own changes are never judged by. */
export const COMPUTED_FIELDS: readonly string[] = ["last_updated", "annotations_open", "reeval_pending"];

const error = (code: string, path: string | null = DOCUMENT): Judged => ({ code, severity: "error", path });
const warning = (code: string, path: string | null = DOCUMENT): Judged => ({ code, severity: "warning", path });

/** The identity of one of the record's own checks. */
const ownId = (name: string): CheckId => `${RECORD_PACKAGE.name}#${name}` as CheckId;

function own(
  name: string,
  invariant: Invariant,
  codes: readonly string[],
  judge: (subject: CheckSubject, read: CheckReader, context: OwnContext) => Judged[],
): OwnCheck {
  return Object.freeze({ id: ownId(name), invariant, codes: Object.freeze([...codes]), runs: "gate", judge });
}

/** The schema of the bundle's type at the version its stamp declares, or `null` where the type declares none. */
const schemaOf = (context: OwnContext, { type, stamp }: Pick<CheckSubject, "type" | "stamp">) =>
  context.kernel.declared.schema({ type, version: stamp.version });

const machineOf = (context: OwnContext, bundle: Pick<CheckSubject, "type" | "stamp">) =>
  schemaOf(context, bundle)?.machine;

/** Whether the write creates a bundle whose id it cannot know, which a replayed creation states itself. */
const bornNow = (context: OwnContext): boolean => context.creating && !context.legacyReadable;

const stateOf = (subject: CheckSubject): string | null =>
  typeof subject.fields.current_state === "string" ? subject.fields.current_state : null;

const listOf = (value: unknown): readonly unknown[] => (Array.isArray(value) ? (value as readonly unknown[]) : []);

const same = (a: unknown, b: unknown): boolean =>
  canonicalJson((a ?? null) as JsonValue) === canonicalJson((b ?? null) as JsonValue);

// canon:4emk46 — The invariant set: identity, contract, state and references
// canon:a7ncz0 — The id grammar
const idReadable = (): OwnCheck =>
  own("id_readable", 1, ["id_malformed", "id_disagrees"], (subject, _read, context) => {
    const kind = context.kernel.declared.type(subject.type)?.type.kind;
    const id = subject.fields.id;
    if (kind === undefined || !parseId(kind, id).ok) return [error("id_malformed")];
    return id === subject.id ? [] : [error("id_disagrees")];
  });

// canon:0c3kz4 — Front matter
// canon:8hnf6q — Schema stamp
const frontMatterReadable = (): OwnCheck =>
  own(
    "front_matter_readable",
    2,
    ["front_matter_unreadable", "front_matter_repairable", "stamp_disagrees", "stamp_unknown"],
    (subject, _read, context) => {
      const found: Judged[] = subject.frontMatterFindings.map((finding) =>
        finding.repairable ? warning("front_matter_repairable") : error("front_matter_unreadable"),
      );
      if (schemaOf(context, subject) === null) found.push(error("stamp_unknown"));
      const stated = parseSchemaStamp(subject.fields.schema);
      const typeStated = typeof subject.fields.object_type === "string" ? subject.fields.object_type : null;
      const agrees =
        stated.ok &&
        writeSchemaStamp(stated.value) === writeSchemaStamp(subject.stamp) &&
        typeStated !== null &&
        // A bundle held under a legacy spelling's own type, whose vocabulary judges it, states that spelling.
        (typeStated === subject.type || normalizeObjectType(typeStated as typeof subject.type) === subject.type);
      if (!agrees) found.push(error("stamp_disagrees"));
      return found;
    },
  );

// canon:mcxve1 — Prose section headings are literal constants per type
const headingsPresent = (): OwnCheck =>
  own("headings_present", 3, ["heading_missing"], (subject, _read, context) => {
    const headings = schemaOf(context, subject)?.headings ?? [];
    return headings.filter((heading) => sectionOf(subject.body, heading) === null).map(() => error("heading_missing"));
  });

// canon:c9dcdt — State and its transitions are legal for the type
// canon:ja743p — A mechanical write changes only its operation's declared fields
// canon:k5td4z — A legacy document validates against the vocabulary it was written under
const stateLegal = (): OwnCheck =>
  own(
    "state_legal",
    4,
    [
      "state_illegal",
      "transition_illegal",
      "prior_state_inconsistent",
      "creation_not_lowest",
      "state_entry_missing",
      "state_reason_missing",
      "state_entry_unattributed",
    ],
    (subject, _read, context) => {
      const machine = machineOf(context, subject);
      const state = stateOf(subject);
      if (machine === undefined) return [];
      if (state === null) return [error("state_illegal")];
      if (context.creating && subject.writer.writer === "mechanical" && state !== machine.lowest) {
        return [error("creation_not_lowest")];
      }
      const before = subject.replaces?.state ?? null;
      const enterable = (machine.states as readonly string[]).includes(state);
      const legacyKept =
        (machine.legacyStates as readonly string[]).includes(state) && (context.legacyReadable || before === state);
      if (!enterable && !legacyKept) return [error("state_illegal")];
      const found: Judged[] = [];
      if (before !== null && before !== state) {
        const legal = machine.transitions.some((edge) => edge.from === before && edge.to === state);
        if (!legal) found.push(error("transition_illegal"));
        if (subject.fields.prior_state !== before) found.push(error("prior_state_inconsistent"));
        found.push(...transitionEntry(subject, context));
      }
      const last = listOf(subject.fields.state_history).at(-1);
      if (typeof last === "object" && last !== null && !Array.isArray(last)) {
        const entry = last as Readonly<Record<string, unknown>>;
        if (entry.to !== state || (entry.from ?? null) !== (subject.fields.prior_state ?? null)) {
          found.push(error("prior_state_inconsistent"));
        }
      }
      return found;
    },
  );

// A transition's state-history entry: added by the write, with one sentence saying why, and naming the write's author
// and instant.
// canon:mht3h3 — State history is append-only, each entry with its reason
// canon:q7cwva — A promotion's instant is the real time of the write
function transitionEntry(subject: CheckSubject, context: OwnContext): Judged[] {
  const held = listOf(subject.replaces?.fields.state_history).length;
  const history = listOf(subject.fields.state_history);
  const last = history.at(-1);
  if (history.length <= held || typeof last !== "object" || last === null || Array.isArray(last)) {
    return [error("state_entry_missing")];
  }
  const entry = last as Readonly<Record<string, unknown>>;
  const found: Judged[] = [];
  if (typeof entry.reason !== "string" || !isOneSentence(entry.reason)) found.push(error("state_reason_missing"));
  const second = context.at === null ? null : Math.floor(Date.parse(context.at) / 1000) * 1000;
  const stated = typeof entry.at === "string" ? Date.parse(entry.at) : Number.NaN;
  if (entry.by !== subject.by || (second !== null && stated !== second)) found.push(error("state_entry_unattributed"));
  return found;
}

// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:vvzh0h — A guarantee the store states is enforced by something the store controls
const retirementUncited = (): OwnCheck =>
  own("retirement_uncited", 4, ["retirement_cited"], (subject, _read, context) => {
    const state = stateOf(subject);
    const retired =
      state !== null &&
      (machineOf(context, subject)?.retired as readonly string[] | undefined)?.includes(state) === true;
    if (!retired || subject.replaces?.state === state) return [];
    return context.citers().length > 0 ? [error("retirement_cited")] : [];
  });

// canon:mht3h3 — State history is append-only, each entry with its reason
// canon:28aawv — The append-only surfaces
const stateHistoryKept = (): OwnCheck =>
  own("state_history_kept", 5, ["state_history_rewritten"], (subject) => {
    if (subject.replaces === null) return [];
    const held = listOf(subject.replaces.fields.state_history);
    const now = listOf(subject.fields.state_history);
    const kept = held.length <= now.length && held.every((entry, i) => same(entry, now[i]));
    return kept ? [] : [error("state_history_rewritten")];
  });

/** The states a machine's transitions lead to from its lowest, that one included. */
function reachedFrom(lowest: string, transitions: StateMachine["transitions"]): ReadonlySet<string> {
  const reached = new Set([lowest]);
  // A set's walk takes in what is added to it on the way.
  for (const state of reached) for (const edge of transitions) if (edge.from === state) reached.add(edge.to);
  return reached;
}

// A write makes a binding transition by the state it leaves, by an entry it adds to the state history, or, as a
// creation, by being born in a state no path from the lowest reaches but through one. A replayed creation's are the
// past's, and the audit reads no write.
// canon:97q32s — A member authors every transition that binds
// canon:p8n46s — Verifying a captured item is a named member's act
const bindingAuthored = (): OwnCheck =>
  own("binding_transition_authored", 18, ["transition_unauthored"], (subject, _read, context) => {
    const { replaces } = subject;
    const state = stateOf(subject);
    const machine = machineOf(context, subject);
    if (subject.writer.writer === "authored" && subject.class === "interface") return [];
    if (state === null || machine === undefined || (replaces === null && !bornNow(context))) return [];
    const binding = machine.transitions.filter((edge) => edge.binds);
    const binds = (from: unknown, to: unknown) => binding.some((edge) => edge.from === from && edge.to === to);
    const unbound = machine.transitions.filter((edge) => !edge.binds);
    const made =
      replaces === null
        ? reachedFrom(machine.lowest, machine.transitions).has(state) &&
          !reachedFrom(machine.lowest, unbound).has(state)
        : binds(replaces.state, state);
    const added = listOf(subject.fields.state_history).slice(listOf(replaces?.fields.state_history).length);
    const entered = added.some((entry) => {
      if (typeof entry !== "object" || entry === null) return false;
      const { from, to } = entry as Readonly<Record<string, unknown>>;
      return binds(from, to);
    });
    return made || entered ? [error("transition_unauthored")] : [];
  });

// canon:8cyw13 — The vocabulary of edge kinds is closed
// canon:b09rhd — Every relationship is an edge with a kind, a target, a status and a note
const edgeKindsRegistered = (): OwnCheck =>
  own("edge_kinds_registered", 6, ["edge_malformed", "edge_kind_unknown"], (subject, _read, context) => {
    const found: Judged[] = [];
    if (edgesIn(subject.fields).malformed) found.push(error("edge_malformed"));
    for (const edge of subject.edges) {
      if (!context.kernel.declared.edgeKind(edge.kind)) found.push(error("edge_kind_unknown"));
    }
    return found;
  });

// A bundle removed by gated deletion still resolves for the edges held before it, which its history keeps; it is never
// newly cited, being neither live nor a preserved retired one. A row its owner answers held resolves, and is never
// retired or deleted by the record. An edge the version replaced already held is carried and not judged again where its
// target does not resolve: it did when it was first written, and a writer who may not see what another cited may still
// write to the bundle that cites it. An edge is one of its kind to its target: another kind is a new edge. The bytes of
// a replay, and of a bundle audited, may hold an edge severed since from what was then deleted. A bundle cites itself
// only once it has its id: at its creation nobody knows it, and an edge naming it names nothing held.
// canon:aj9ta0 — Every edge's target resolves
// canon:1zq178 — A retired object is not citable by any path
const edgeTargetsResolve = (): OwnCheck =>
  own(
    "edge_targets_resolve",
    6,
    ["edge_target_unresolved", "edge_target_retired", "edge_target_deleted"],
    (subject, read, context) => {
      const found: Judged[] = [];
      const before = subject.replaces?.edges ?? [];
      const named = (edge: Pick<Edge, "kind" | "target">) => `${edge.kind} ${edge.target}`;
      const heldBefore = new Set(before.map(named));
      const citedBefore = new Set(before.filter((edge) => edge.status !== "severed").map(named));
      // Each distinct target is judged once per write: many edges may cite one target, and each judgment reads storage.
      // A target is a held row (always resolving, never retired or deleted by the record), a bundle, or unresolved.
      const kindOf = new Map<string, "row" | "bundle" | "unresolved">();
      const standingOf = new Map<string, Judged | null>();
      for (const edge of subject.edges) {
        if (edge.target === subject.id && !bornNow(context)) continue;
        let kind = kindOf.get(edge.target);
        if (kind === undefined) {
          kind = context.row(edge.target) ? "row" : context.resolves(edge.target) ? "bundle" : "unresolved";
          kindOf.set(edge.target, kind);
        }
        if (kind === "row") continue;
        if (kind === "unresolved") {
          if (!heldBefore.has(named(edge))) found.push(error("edge_target_unresolved"));
          continue;
        }
        const severed = edge.status === "severed";
        if (severed ? context.legacyReadable || heldBefore.has(named(edge)) : citedBefore.has(named(edge))) continue;
        let standing = standingOf.get(edge.target);
        if (standing === undefined) {
          const target = read(edge.target);
          if (target === null) standing = error("edge_target_deleted");
          else {
            const retired = machineOf(context, target)?.retired.includes(target.state);
            standing = retired === true ? error("edge_target_retired") : null;
          }
          standingOf.set(edge.target, standing);
        }
        // A severed edge cites nothing, so it may be written to a retired target; to a deleted one none is new.
        if (standing !== null && (!severed || standing.code === "edge_target_deleted")) found.push(standing);
      }
      return found;
    },
  );

// canon:z4nmy2 — A project's citations are bounded by the size of its state surface
const citationsBounded = (): OwnCheck =>
  own("citations_bounded", 6, ["citations_over_bound"], (subject, _read, context) => {
    const elsewhere = context.citationsElsewhere();
    if (elsewhere === null) return [];
    return elsewhere + subject.edges.length > CITATION_BOUND ? [error("citations_over_bound")] : [];
  });

// canon:qntnsa — Written files are complete documents, never diffs
// canon:9gqj2n — The invariant set: clocks, history, writes, authority and writers
const writeComplete = (): OwnCheck =>
  own("write_complete", 13, ["last_updated_stale"], (subject, _read, context) => {
    if (context.at === null) return [];
    const stated =
      typeof subject.fields.last_updated === "string" ? Date.parse(subject.fields.last_updated) : Number.NaN;
    const second = Math.floor(Date.parse(context.at) / 1000) * 1000;
    return stated === second ? [] : [error("last_updated_stale")];
  });

// canon:y3v11t — A canonical id is assigned at creation and never changes
// canon:9gqj2n — The invariant set: clocks, history, writes, authority and writers
const baseCoherent = (): OwnCheck =>
  own("base_coherent", 17, ["created_changed"], (subject) => {
    if (subject.replaces === null) return [];
    return same(subject.fields.created, subject.replaces.fields.created) ? [] : [error("created_changed")];
  });

/** The fields, the body and the other files a write changed against the version it replaces: front matter by field
 *  name, the body as `body`, and other files by path. Fields the record computes are not counted. */
export function changedParts(subject: CheckSubject): readonly string[] {
  const replaces = subject.replaces;
  if (replaces === null) return [];
  const names = new Set([...Object.keys(subject.fields), ...Object.keys(replaces.fields)]);
  const changed = [...names].filter(
    (name) => !COMPUTED_FIELDS.includes(name) && !same(subject.fields[name], replaces.fields[name]),
  );
  if (subject.body !== replaces.body) changed.push("body");
  const held = new Map(replaces.files.map((file) => [file.path, file.sha256]));
  for (const file of subject.files) {
    if (file.path !== DOCUMENT && held.get(file.path) !== file.sha256) changed.push(file.path);
  }
  for (const path of held.keys()) {
    if (path !== DOCUMENT && !subject.files.some((file) => file.path === path)) changed.push(path);
  }
  return changed.sort();
}

/** What a mechanical write changed outside its operation's declared fields, which file is the captured original
 *  (`capture`) included: no operation declares that. A file is no field, so an operation changes one only where the write
 *  follows an expunging. */
export function undeclaredChanges(
  subject: CheckSubject,
  { captureMoved, following }: Pick<OwnContext, "captureMoved" | "following">,
): readonly string[] {
  if (subject.writer.writer !== "mechanical") return [];
  const declared: readonly string[] = subject.writer.operation.fields;
  const files = new Set([...subject.files, ...(subject.replaces?.files ?? [])].map(({ path }) => path));
  const admitted = (part: string): boolean => declared.includes(part) || (following && files.has(part));
  const undeclared = changedParts(subject).filter((part) => !admitted(part));
  return captureMoved ? [...undeclared, "capture"] : undeclared;
}

// canon:ja743p — A mechanical write changes only its operation's declared fields
// canon:4pjs1g — Mechanical writer
const mechanicalConformance = (): OwnCheck =>
  own("mechanical_conformance", 20, ["fields_undeclared"], (subject, _read, context) =>
    undeclaredChanges(subject, context).length > 0 ? [error("fields_undeclared")] : [],
  );

// A large file's bytes are asked for only by the audit: whether bytes exist under its address, as the probe answers.
// canon:ftnt87 — A large file's bytes are not checked for existence at the write
// canon:cne6jn — What the audit finds on the record reaches members as a Noticed item
const largeFilesHeld = (): OwnCheck =>
  Object.freeze({
    id: ownId("large_files_held"),
    invariant: 12,
    codes: Object.freeze(["large_file_absent", "large_file_undetermined"]),
    runs: "audit",
    judge: async (subject: CheckSubject, probe: BytesProbe): Promise<Judged[]> => {
      const found: Judged[] = [];
      for (const file of subject.files) {
        if (file.held !== "large") continue;
        const present = await probe(file.sha256);
        if (present === false) found.push(error("large_file_absent", file.path));
        else if (present === null) found.push(warning("large_file_undetermined", file.path));
      }
      return found;
    },
  });

/** What stops a write the record makes itself on a held bundle (a state change, a re-evaluation or a withdrawal of
 *  edges): its document, as the record would write it, passes the most one file holds inline. No gate or audit runs it: `prepareOwnWrite` asks. */
export const OWN_WRITE = Object.freeze({
  id: ownId("own_write_kept"),
  invariant: 2,
  codes: Object.freeze(["document_oversize"] as const),
});

/** The record's own checks, in the order they run. */
export const OWN_CHECKS: readonly OwnCheck[] = Object.freeze([
  idReadable(),
  frontMatterReadable(),
  headingsPresent(),
  stateLegal(),
  retirementUncited(),
  stateHistoryKept(),
  bindingAuthored(),
  edgeKindsRegistered(),
  edgeTargetsResolve(),
  citationsBounded(),
  writeComplete(),
  baseCoherent(),
  mechanicalConformance(),
  largeFilesHeld(),
]);
