// How a request's capture, or a filing, came out, as the call that asked for it is told.
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { AlreadyHeld, Captured, CaptureOutcome, GoingOn, InformationId } from "../contract.ts";
import { arrivalsAt, versionsOf } from "./address.ts";
import type { Filed, Work } from "./advance.ts";
import { noteOf } from "./grade.ts";
import { completenessOf } from "./parts.ts";
import { type Refusal, requestRow } from "./requests.ts";
import { sees } from "./sight.ts";
import { type CaptureState, idOf } from "./state.ts";
import { DOCUMENT } from "./tables.ts";
import { json, jsonOrNull, textOrNull } from "./values.ts";

/** How a request's capture came out so far, for the call that asked for it. */
// canon:j59hcx — A capture's grade note is shown whole, once, when the capture completes
export function outcomeOf(state: CaptureState, ctx: CallContext, request: string): CaptureOutcome {
  const row = requestRow(state, request);
  if (row === null) throw new TypeError("capture: a request's row is gone");
  const document = textOrNull(row.document);
  if (document !== null && row.outcome !== null) {
    const { how, confirmed } = json<Filed>(row.outcome);
    return filedOutcome(state, ctx, document, how === "captured" ? null : (confirmed ?? "same_bytes"));
  }
  const refusal = jsonOrNull<Refusal>(row.refusal);
  if (refusal !== null && typeof refusal !== "string") return refusal;
  const work = jsonOrNull<Work>(row.work);
  const doing: GoingOn["doing"] =
    row.state === "needs_login"
      ? "needs_login"
      : row.until_ms !== null
        ? "waiting"
        : work?.stage === "render"
          ? "rendering"
          : work?.stage === "file"
            ? "keeping"
            : "fetching";
  const until = row.until_ms === null ? null : (new Date(Number(row.until_ms)).toISOString() as Instant);
  return { outcome: "going_on", request: idOf<"CREQ">(request), doing, until, browser: textOrNull(row.browser_said) };
}

/** The answer of a filing: the document it made, with the newest before it at its address, or the one that held the
 *  bytes already. */
export function filedOutcome(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  held: AlreadyHeld["confirmed"] | null,
): Captured | AlreadyHeld {
  const row = state.row(sql`SELECT * FROM ${DOCUMENT} WHERE document = ${document}`);
  const id = idOf<"INFO">(document);
  const capture = String(row?.capture) as Sha256Hex;
  const grade = noteOf(state, ctx, document);
  if (held !== null) return { outcome: "already_held", document: id, capture, confirmed: held, grade };
  return {
    outcome: "captured",
    document: id,
    capture,
    grade,
    page: row === null ? null : completenessOf(state, row),
    earlier: earlierThan(state, ctx, document),
  };
}

/** The newest document of the same address held before one, that the call may see. */
// canon:78jct7 — A new capture of the same address is a new document, and its passages are new content
function earlierThan(state: CaptureState, ctx: CallContext, document: string): InformationId | null {
  const row = state.row(sql`SELECT seq, address_key, address_cut FROM ${DOCUMENT} WHERE document = ${document}`);
  if (row === null || row.address_key === null || Number(row.address_cut) === 1) return null;
  const before = versionsOf(arrivalsAt(state, String(row.address_key))).find(
    (version) => version.seq < Number(row.seq) && sees(state, ctx, version.document),
  );
  return before === undefined ? null : idOf<"INFO">(before.document);
}
