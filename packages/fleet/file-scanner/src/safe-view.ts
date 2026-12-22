// The safe view: a duplicate of the document streamed to the rendering container, and its PDF of pictures passed on,
// held to the most bytes a view may be.

import { type RenderFigures, type RenderRefused, VIEW_HEADERS } from "../container/wire.mts";
import type { SafeView, SafeViewRefused } from "../contract.ts";
import { endedBy, within } from "./containers.ts";
import type { Deps } from "./deps.ts";
import { scannerLimits } from "./limits.ts";
import { measure, openTarget, parseTarget } from "./store.ts";
import { isFields } from "./wire.ts";

const FIGURES: RenderFigures = {
  dpi: scannerLimits.safeViewDpi,
  pages: scannerLimits.safeViewPages,
  bytes: scannerLimits.safeViewBytes,
  ms: scannerLimits.renderMs,
  entries: scannerLimits.clamav.files,
  directoryBytes: scannerLimits.clamav.directoryBytes,
};

/** What a render is given past the time the image itself ends it by: the document's way there, and a cold start. */
const RENDER_OVER_MS = 5 * 60_000;

/** The stream, ending in an error past `max` bytes. */
export function heldTo(body: ReadableStream<Uint8Array>, max: number): ReadableStream<Uint8Array> {
  let bytes = 0;
  return body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        bytes += chunk.byteLength;
        if (bytes > max) controller.error(new Error("over-limit"));
        else controller.enqueue(chunk);
      },
    }),
  );
}

const failed = (
  cause: Extract<SafeViewRefused, { code: "render-failed" }>["cause"],
  again = false,
): SafeViewRefused => ({ ok: false, code: "render-failed", cause, again });

/** The image's refusal as the contract states it, saying whether a later try may succeed. */
async function refusalOf(response: Response): Promise<SafeViewRefused> {
  const said: unknown = await response.json().catch(() => null);
  // The image answers JSON whatever becomes of a request. Anything else is the platform's, saying in a sentence of its
  // own that no container could be had.
  if (!isFields(said)) return failed("renderer-unavailable", true);
  const refusal = said as unknown as RenderRefused;
  switch (refusal.code) {
    case "encrypted":
      return { ok: false, code: "encrypted", again: false };
    case "time-limit":
      return { ok: false, code: "time-limit", again: true };
    case "not-renderable":
      return { ok: false, code: "not-renderable", cause: refusal.cause, again: false };
    case "render-failed":
      return failed(refusal.cause);
    default:
      // The image's own fault, which another container may not have.
      return failed("drawing-failed", response.status >= 500);
  }
}

export async function safeView(
  deps: Deps,
  asked: Readonly<Record<string, unknown>>,
): Promise<SafeView | SafeViewRefused> {
  const { route } = asked;
  if (route !== "pdf" && route !== "office") return { ok: false, code: "bad-route" };
  const target = parseTarget(asked.target);
  if (target === null) return { ok: false, code: "bad-target" };
  const { store } = deps;
  if (store === null) return { ok: false, code: "store-not-bound" };
  const size = await measure(store, target, scannerLimits.scanBytes);
  if (!size.ok) return size;

  const { stream, outcome } = openTarget(store, target);
  const query = new URLSearchParams({
    route,
    ...Object.fromEntries(Object.entries(FIGURES).map(([name, v]) => [name, String(v)])),
  });
  const asking = deps.renderer(`/render?${query}`, { method: "POST", body: stream }).catch(() => "unreached" as const);
  const response = await within(deps, scannerLimits.renderMs + RENDER_OVER_MS, asking);
  const end = await endedBy(outcome, deps);
  if (end !== "unread" && !end.ok && end.code !== "stopped") {
    if (response instanceof Response) await response.body?.cancel().catch(() => {});
    return { ok: false, code: end.code };
  }
  if (response === null) return { ok: false, code: "time-limit", again: true };
  if (response === "unreached") return failed("renderer-unavailable", true);
  if (response.status !== 200) return refusalOf(response);
  const { body, headers } = response;
  const digest = headers.get(VIEW_HEADERS.digest);
  const pages = Number(headers.get(VIEW_HEADERS.pages));
  const sourcePages = Number(headers.get(VIEW_HEADERS.sourcePages));
  // A view answered before the document was read whole is not a view of the document asked for.
  const whole = end !== "unread" && end.ok;
  if (!whole || body === null || digest === null || !(pages > 0) || !(sourcePages >= pages)) {
    await body?.cancel().catch(() => {});
    return failed("drawing-failed", !whole);
  }
  if (Number(headers.get("content-length")) > scannerLimits.safeViewBytes) {
    await body.cancel().catch(() => {});
    return failed("view-over-limit");
  }
  return {
    ok: true,
    pdf: heldTo(body as ReadableStream<Uint8Array>, scannerLimits.safeViewBytes),
    digest,
    pages,
    sourcePages,
    sourcePagesExact: headers.get(VIEW_HEADERS.sourcePagesExact) === "true",
    truncated: sourcePages > pages,
  };
}
