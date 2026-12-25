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
import { type BundleRow, DOCUMENT, edgesIn, type Reach, textOf, type VersionRow, versionRows } from "./rows.ts";
import { land, liveOf, prepareOwnWrite, writeReach, writerReader } from "./write.ts";

/** The document's field that holds its edges, as an operation that withdraws one declares it. */
const REFERENCES = "references";

type Named = Pick<EdgesWithdrawn, "kind" | "to">;

const isNamed = ({ kind, target }: Pick<Edge, "kind" | "target">, named: Named): boolean =>
  kind === named.kind && target === named.to;

/** Whether every write that made or altered the bundle's edges of that kind to that target, as far back as it has held
 *  one without a break, was mechanical. Where an expunging took one of the versions that tell it, nobody can say so. */
// canon:wy73wr — A wrong sentence already written stays as written; the read corrects it
function madeByMachine(reach: Reach, row: BundleRow, versions: readonly VersionRow[], named: Named): boolean {
  const held = (version: VersionRow): readonly Edge[] | null => {
    const document = version.files.find((file) => file.path === DOCUMENT);
    const text = document === undefined ? null : textOf(reach, row.id, document.sha256);
    return text === null ? null : edgesIn(readDocument(text).fields ?? {}).edges.filter((edge) => isNamed(edge, named));
  };
  const told = (edges: readonly Edge[]): string => canonicalJson(edges as unknown as JsonValue);
  let wrote: VersionRow | null = null;
  let now: readonly Edge[] = [];
  let next = row.versions + 1;
  // A branch never became live, so it made nothing the bundle holds; it is counted, or its number would seem expunged.
  for (const version of versions.toReversed()) {
    if (version.seq !== next - 1) return false;
    next = version.seq;
    if (!version.live) continue;
    const before = held(version);
    if (before === null) return false;
    if (wrote !== null && told(before) !== told(now) && wrote.writer.writer !== "mechanical") return false;
    if (wrote !== null && before.length === 0) return true;
    wrote = version;
    now = before;
  }
  return next === 1 && wrote?.writer.writer === "mechanical";
}

/** The fields without the edges that kind and target name, but for those severed already. */
function without(fields: FrontMatterFields, named: Named): FrontMatterFields {
  const given = fields[REFERENCES];
  if (!Array.isArray(given)) return fields;
  const kept = given.filter((entry: unknown) => {
    const edge = entry as Edge;
    return !isNamed(edge, named) || edge.status === "severed";
  });
  return { ...fields, [REFERENCES]: kept as FrontMatterFields[string] };
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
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
    throw new TypeError("record: edges are withdrawn of a kind that a package registered");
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
    if (!madeByMachine(reach, live.row, versionRows(reach, holder, writerReader(kernel)), { kind, to })) continue;
    const prepared = prepareOwnWrite(
      hold,
      reach,
      ctx,
      live,
      (fields) => without(fields, { kind, to }),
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
