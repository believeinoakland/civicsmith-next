// What the docket asks of the published editions, answered by the one slot it has (`EditionsAsked`); and the consumer by
// which the docket learns what the record found out after an order.
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { fileSize, sql } from "@civicsmith/kernel-store";
import { type CaseHeld, type EditionsAsked, type EntryMove, withholdArchives } from "@civicsmith/slice-public-docket";
import { owe } from "./deletion.ts";
import { beingDestroyed, removalsOf } from "./dropping.ts";
import { type Kernel, text } from "./kernel.ts";
import { tell } from "./moves.ts";
import { accept, must, refuse } from "./outcome.ts";
import { carrying, documentFiles, documentsStated, reached } from "./reach.ts";
import { documentAt } from "./standing.ts";
import { EDITIONS } from "./tables.ts";

/** A published case, or `null` for one with no edition. */
export function caseHeld(kernel: Kernel, of: Id<"CASE">): CaseHeld | null {
  const rows = kernel.rows(
    sql`SELECT project, document, published_at FROM ${EDITIONS} WHERE case_id = ${of} ORDER BY edition`,
  );
  const [first, ...rest] = rows.map((row) => text(row, "published_at") as Instant);
  const newest = rows.at(-1);
  return first === undefined || newest === undefined
    ? null
    : {
        project: text(newest, "project") as Id<string>,
        newest: text(newest, "document") as Sha256Hex,
        publishedAt: [first, ...rest],
      };
}

/** An entry's move with the project of the case it is of. */
function withProject(kernel: Kernel, move: EntryMove) {
  const held = caseHeld(kernel, move.case);
  if (held === null) throw new Error("publication: something moved of a case that is not held");
  return { ...move, project: held.project };
}

// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export const editionsAsked = (kernel: Kernel): EditionsAsked => ({
  caseHeld: (of) => caseHeld(kernel, of),
  whatChanged: (at) => {
    const document = documentAt(kernel, at);
    return document === null
      ? null
      : { says: document.statements.what_changed.map((one) => one.text), format: document.format };
  },
  documentsStated: (by) => documentsStated(kernel, by),
  documentFiles: (at, material) => documentFiles(kernel, at, material),
  reached: (part) => reached(kernel, part),
  carrying: (files) => carrying(kernel, files),
  askFile: async (file) => {
    const [removals = 0] = removalsOf(kernel, [file]);
    const bytes = await fileSize(kernel.start.files, file);
    if (bytes.ok) return accept({ bytes: bytes.value, removals });
    return refuse(bytes.code === "file_absent" ? "file_not_carried" : bytes.code);
  },
  isGoing: (file, since) =>
    beingDestroyed(kernel, [file]).length > 0 || (since !== null && removalsOf(kernel, [file])[0] !== since.removals),
  // canon:rmtktn — The consequences of a change are written before the record of the change
  written: (tx, moves, deletion) => {
    const its = kernel.joined(tx);
    if (deletion !== null) owe(kernel, its, deletion);
    for (const move of moves) tell(kernel, its, withProject(kernel, move));
  },
});

/** Before what is destroyed or written, since readers are shown an archive until it is withheld. */
const PHASE = 50;

/** Has the docket withhold the archives learned of since an order. It asks for no alarm: whatever teaches the record of
 *  an archive leaves work of its own, and so a firing. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
export const lateArchives = (kernel: Kernel): ConsumerSpec => ({
  name: "late-archives",
  phase: must(parsePhase(PHASE), "the consumer's phase"),
  wake: () => null,
  due: () => "every_firing",
  run: async () => ({ endedRows: withholdArchives(kernel.start.docket) }),
  holdsItself: false,
});
