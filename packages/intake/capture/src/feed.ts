// The feeds of files taken in, from which whoever judges files learns of each, and of documents that came again.
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { CaptureFeedPosition, Capturing, FileArrived } from "../contract.ts";
import { CaptureState, idOf } from "./state.ts";
import { ARRIVAL, FILE_GIVEN, HELD_FILE } from "./tables.ts";
import { textOrNull } from "./values.ts";

const mostOf = (limit: number): number => (Number.isInteger(limit) && limit > 0 ? Math.min(limit, 1000) : 1);

// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
// canon:1a42tc — The intake package keeps a capture as evidence at once, and releases it to use only after a verdict
export function filesArrived(
  capturing: Capturing,
  after: CaptureFeedPosition | null,
  limit: number,
): { readonly files: readonly FileArrived[]; readonly next: CaptureFeedPosition | null } {
  const most = mostOf(limit);
  const rows = CaptureState.of(capturing).rows(
    sql`SELECT g.position, g.sound, h.* FROM ${FILE_GIVEN} g JOIN ${HELD_FILE} h ON h.document = g.document AND h.holds = g.holds AND h.capture = g.capture WHERE g.position > ${after ?? 0} ORDER BY g.position LIMIT ${most}`,
  );
  const files = rows.map((row) => ({
    position: Number(row.position) as CaptureFeedPosition,
    at: String(row.at) as Instant,
    capture: String(row.capture) as Sha256Hex,
    bytes: Number(row.bytes),
    is: String(row.holds) as FileArrived["is"],
    document: idOf<"INFO">(row.document),
    name: textOrNull(row.name),
    mediaType: textOrNull(row.media_type),
    fetched: Number(row.fetched) === 1,
    sound: Number(row.sound) === 1,
  }));
  return { files, next: files.at(-1)?.position ?? after };
}

// canon:g38qjw — The change feed is emitted from the first version
export function factsChanged(capturing: Capturing, after: CaptureFeedPosition | null, limit: number) {
  const changed = CaptureState.of(capturing)
    .rows(
      sql`SELECT max(arrival) AS position, document FROM ${ARRIVAL} WHERE arrival > ${after ?? 0} AND turn > 1 GROUP BY document ORDER BY position LIMIT ${mostOf(limit)}`,
    )
    .map((row) => ({
      position: Number(row.position) as CaptureFeedPosition,
      document: idOf<"INFO">(row.document),
    }));
  return { changed, next: changed.at(-1)?.position ?? after };
}
