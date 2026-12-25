// The files taken in, for whoever judges them.
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { Hold } from "./state.ts";
import { FILE, GIVEN, NAMED } from "./tables.ts";
import { limitOf, textOrNull } from "./values.ts";

/** The most files one page gives. */
const PAGE = 500;

export const filesTaken: typeof C.filesTaken = (hold, after, limit) => {
  const files = Hold.of(hold)
    .rows(
      // Of two waiting copies of one document that are the same bytes, the one that came first speaks for both.
      sql`SELECT g.position, n.*, f.state FROM ${GIVEN} g JOIN ${FILE} f ON f.capture = g.capture JOIN ${NAMED} n ON n.capture = g.capture AND n.document = g.document AND n.named_as = g.named_as AND n.copy = (SELECT m.copy FROM ${NAMED} m WHERE m.capture = g.capture AND m.document = g.document AND m.named_as = g.named_as ORDER BY m.at, m.copy LIMIT 1) WHERE g.position > ${after ?? 0} ORDER BY g.position LIMIT ${limitOf(limit, PAGE)}`,
    )
    .map(
      (row): C.FileArrived => ({
        position: Number(row.position) as C.CaptureFeedPosition,
        at: String(row.at) as Instant,
        capture: String(row.capture) as Sha256Hex,
        bytes: Number(row.bytes),
        is: String(row.named_as) as C.FileArrived["is"],
        document: String(row.document) as Id<"INFO">,
        name: textOrNull(row.name),
        mediaType: textOrNull(row.media_type),
        fetched: Number(row.fetched) === 1,
        sound: row.state !== "altered",
      }),
    );
  return { files, next: files.at(-1)?.position ?? after };
};
