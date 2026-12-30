// Withdrawing, as a mechanical operation, the edges of one kind that mechanical writes made to a bundle, whichever of the
// package's bundles hold them and whoever sees those.
import {
  canonicalJson,
  type FrontMatterFields,
  type JsonValue,
  type Outcome,
  readDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { CITES } from "@civicsmith/kernel-record-declared";
import type { Transaction } from "@civicsmith/kernel-store";
import type { BundleUnknown, Edge, EdgesWithdrawn, RecordHold, TypeNotOwned } from "../contract.ts";
import { edgesToAny } from "./edges.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import {
  type BundleRow,
  DOCUMENT,
  edgesIn,
  type MachineEdges,
  type Reach,
  textOf,
  type VersionRow,
  versionRows,
} from "./rows.ts";
import { land, liveOf, prepareOwnWrite, writeReach, writerReader } from "./write.ts";

/** The document's field that holds its edges, as an operation that withdraws one declares it. */
const REFERENCES = "references";

type Named = Pick<EdgesWithdrawn, "kind" | "to">;

const isNamed = ({ kind, target }: Pick<Edge, "kind" | "target">, named: Named): boolean =>
  kind === named.kind && target === named.to;

const stands = (edge: Edge, named: Named): boolean => isNamed(edge, named) && edge.status !== "severed";

/** An edge as text two alike share. */
const toldAs = (edge: Edge): string => canonicalJson(edge as unknown as JsonValue);

/** The edges of that kind to that target, but for the severed ones. */
const standing = (edges: readonly Edge[], named: Named): readonly string[] =>
  edges.filter((edge) => stands(edge, named)).map(toldAs);

/** An edge that stands, and whether mechanical writes alone made it what it is. */
type Made = { readonly told: string; readonly machine: boolean };

/** The edges after a write that left those told. One it left as it was keeps its maker, a member's being the one kept
 *  of two alike. One it wrote is a machine's where the write was, and took no member's edge out, which it may have
 *  altered. */
function madeAfter(before: readonly Made[], told: readonly string[], mechanical: boolean): readonly Made[] {
  const gone = [...before];
  const kept: Made[] = [];
  const written: string[] = [];
  for (const one of told) {
    const own = gone.findIndex((edge) => edge.told === one && !edge.machine);
    const at = own === -1 ? gone.findIndex((edge) => edge.told === one) : own;
    if (at === -1) written.push(one);
    else kept.push(...gone.splice(at, 1));
  }
  const machine = mechanical && gone.every((edge) => edge.machine);
  return [...kept, ...written.map((one) => ({ told: one, machine }))];
}

/** The edges a version's document holds, or `null` where the document is held no more. */
type EdgesOf = (version: VersionRow) => readonly Edge[] | null;

const edgesHeld =
  (reach: Reach): EdgesOf =>
  (version) => {
    const document = version.files.find((file) => file.path === DOCUMENT);
    const text = document === undefined ? null : textOf(reach, version.bundle, document.sha256);
    return text === null ? null : edgesIn(readDocument(text).fields ?? {}).edges;
  };

/** The standing edges of that kind to that target that mechanical writes alone made, read from the bundle's versions
 *  since it last held none: a severed edge is at an end, and one put in its place is a new one. Where an expunging took
 *  a version on the way there, nobody can say who made what the next one held, so none of that counts. The versions up
 *  to a cut of notes are not read, two notes that differed being perhaps alike since: what they told was kept then. */
// canon:wy73wr — A wrong sentence already written stays as written; the read corrects it
function madeByMachine(
  row: BundleRow,
  versions: readonly VersionRow[],
  edgesOf: EdgesOf,
  named: Named,
): readonly string[] {
  const since: { readonly told: readonly string[]; readonly mechanical: boolean }[] = [];
  let next = row.versions + 1;
  let kept: readonly Made[] | null = null;
  // A branch never became live, so it made nothing the bundle holds; it is counted, or its number would seem expunged.
  for (const version of versions.toReversed()) {
    if (version.seq !== next - 1) break;
    if (version.live) {
      const edges = edgesOf(version);
      if (edges === null) break;
      if (version.seq === row.machineEdges?.version) {
        const { places } = row.machineEdges;
        kept = edges.flatMap((edge, place) =>
          stands(edge, named) ? [{ told: toldAs(edge), machine: places.includes(place) }] : [],
        );
        break;
      }
      const told = standing(edges, named);
      since.unshift({ told, mechanical: version.writer.writer === "mechanical" });
      if (told.length === 0) break;
    }
    next = version.seq;
  }
  let made: readonly Made[] = kept ?? [];
  for (const [at, { told, mechanical }] of since.entries()) {
    made = madeAfter(made, told, mechanical && (at > 0 || next === 1 || kept !== null));
  }
  return made.filter((edge) => edge.machine).map((edge) => edge.told);
}

/** Which of the live version's edges mechanical writes alone made, kept with the bundle before a cut of notes changes
 *  what its versions tell. */
export function machineEdgesOf(reach: Reach, row: BundleRow, versions: readonly VersionRow[]): MachineEdges {
  const live = versions.find(({ version }) => version === row.version);
  if (live === undefined) throw new Error("record: a live bundle's version is held");
  const read = new Map<VersionRow, readonly Edge[] | null>();
  const held = edgesHeld(reach);
  const edgesOf: EdgesOf = (version) => {
    const known = read.get(version);
    if (known !== undefined) return known;
    const edges = held(version);
    read.set(version, edges);
    return edges;
  };
  const edges = edgesOf(live) ?? [];
  const judged = new Map<string, string[]>();
  const places: number[] = [];
  for (const [place, edge] of edges.entries()) {
    if (edge.status === "severed" || edge.kind === CITES) continue;
    const pair = JSON.stringify([edge.kind, edge.target]);
    const made = judged.get(pair) ?? [...madeByMachine(row, versions, edgesOf, { kind: edge.kind, to: edge.target })];
    judged.set(pair, made);
    const at = made.indexOf(toldAs(edge));
    if (at === -1) continue;
    made.splice(at, 1);
    places.push(place);
  }
  return { version: live.seq, places };
}

/** The fields without the edges told, one entry for each. */
function without(fields: FrontMatterFields, named: Named, told: readonly string[]): FrontMatterFields {
  const given = fields[REFERENCES];
  if (!Array.isArray(given)) return fields;
  const going = [...told];
  const kept = given.filter((entry: unknown) => {
    const [one] = standing(edgesIn({ [REFERENCES]: [entry] }).edges, named);
    const at = one === undefined ? -1 : going.indexOf(one);
    if (at !== -1) going.splice(at, 1);
    return at === -1;
  });
  return { ...fields, [REFERENCES]: kept as FrontMatterFields[string] };
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:ja743p — A mechanical write changes only its operation's declared fields
export function withdrawEdges(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  { kind, to, operation }: EdgesWithdrawn,
): Outcome<true, BundleUnknown | TypeNotOwned> {
  const hold = Hold.of(given);
  const { kernel } = hold;
  const reach = writeReach(hold, tx, ctx);
  if (kind === CITES || !kernel.declared.edgeKind(kind)) {
    throw new TypeError("record: edges are withdrawn of a registered kind that is not the record's own");
  }
  if (kernel.declared.operation(hold.owner, operation.name) !== operation) {
    throw new TypeError("record: a mechanical write names an operation its own package declared");
  }
  if (!operation.fields.some((field) => field === REFERENCES)) {
    throw new TypeError("record: an operation that withdraws edges declares the field that holds them");
  }
  const target = liveOf(hold, reach, ctx, to);
  if (target === null) return refuse("bundle_unknown");
  if (hold.typeOf(target.row.type) === null) return refuse("type_not_owned");
  const holders = new Set(
    edgesToAny([reach], [to])
      .filter(({ derived: { from, edge } }) => from !== to && edge.status !== "severed" && isNamed(edge, { kind, to }))
      .map(({ derived }) => derived.from),
  );
  for (const holder of holders) {
    // Read in no sight: whether the caller sees the holder decides nothing, and nothing it is answered tells it.
    const live = liveOf(hold, reach, null, holder);
    if (live === null || hold.typeOf(live.row.type) === null) continue;
    const going = madeByMachine(live.row, versionRows(reach, holder, writerReader(kernel)), edgesHeld(reach), {
      kind,
      to,
    });
    if (going.length === 0) continue;
    const prepared = prepareOwnWrite(
      hold,
      reach,
      ctx,
      live,
      (fields) => without(fields, { kind, to }, going),
      "revised",
      null,
      { writer: "mechanical", operation },
      null,
    );
    // One the gate refuses keeps its edge, untold: a refusal here would tell that somebody hidden holds it.
    if (prepared.ok) land(hold, reach, ctx, prepared.value.landing);
  }
  return accept(true);
}
