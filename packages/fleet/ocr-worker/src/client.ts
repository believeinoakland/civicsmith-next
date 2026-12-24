// The client over the service binding: what arrives is checked, field by field, against the contract's answers.

import type { PixelsCode, PixelsRoute } from "@civicsmith/found-images";
import { readBounds } from "@civicsmith/found-runtime-limits";
import { anchorOf, type CapLetter, confidenceOf } from "@civicsmith/found-text-chain";
import type {
  Answerer,
  EngineFault,
  FailedStage,
  OcrBinding,
  OcrClient,
  OcrLine,
  OcrVersion,
  PageImage,
  PageKind,
  PageReading,
  PageRefusal,
  PageRequest,
  PictureAbsentWhy,
  ReadingNote,
  RequestMalformed,
  RouteUnknown,
  Unanswered,
} from "../contract.ts";
import { PAGE_URL, VERSION_URL } from "./wire.ts";

type Check = (value: unknown) => boolean;
/** A check of every field of `T`, so that a field added to the contract does not compile until it is checked. */
type Checks<T> = { readonly [K in keyof T]-?: Check };

const text: Check = (v) => typeof v === "string";
const filled: Check = (v) => typeof v === "string" && v !== "";
const count: Check = (v) => Number.isSafeInteger(v) && (v as number) >= 0;
const size: Check = (v) => Number.isSafeInteger(v) && (v as number) > 0;
const digest: Check = (v) => typeof v === "string" && /^[0-9a-f]{64}$/.test(v);
const orNull =
  (check: Check): Check =>
  (v) =>
    v === null || check(v);
const optional =
  (check: Check): Check =>
  (v) =>
    v === undefined || check(v);
const listOf =
  (check: Check): Check =>
  (v) =>
    Array.isArray(v) && v.every(check);
const oneOf =
  <T extends string>(values: { readonly [K in T]: true }): Check =>
  (v) =>
    typeof v === "string" && Object.hasOwn(values, v);
const object =
  <T>(checks: Checks<T>): Check =>
  (v) =>
    typeof v === "object" &&
    v !== null &&
    Object.entries<Check>(checks).every(([field, check]) => check((v as Record<string, unknown>)[field]));

const boundKey: Check = (v) => {
  const [limit, kind = "", name = "", ...more] = typeof v === "string" ? v.split(".") : [];
  if (limit !== "limit" || more.length > 0 || !Object.hasOwn(readBounds, kind)) return false;
  return Object.hasOwn(readBounds[kind as keyof typeof readBounds], name);
};

const facts: Check = (v) =>
  typeof v === "object" &&
  v !== null &&
  !Array.isArray(v) &&
  Object.values(v).every((x) => x === null || ["string", "number", "boolean"].includes(typeof x));

const kind = oneOf<PageKind>({ page: true, picture: true });
const fault = oneOf<EngineFault>({ "core-not-compiled": true, "model-not-measured": true });
const stage = oneOf<FailedStage>({ capture: true, image: true, engine: true });
const cap = oneOf<CapLetter>({ A: true, B: true, C: true });
const absent = oneOf<PictureAbsentWhy>({
  "no-picture-there": true,
  "several-there": true,
  "inline-picture": true,
  encrypted: true,
  "pictures-unlisted": true,
  "holds-no-pictures": true,
});
const flag: Check = (v) => typeof v === "boolean";
const notes = listOf(oneOf<ReadingNote>({ "partly-legible": true, "orientation-undetermined": true }));
const dropped = object<PageReading["dropped"]>({ blank: count, unanchored: count });
const legibility: Check = (v) =>
  object<{ words: number; read: number }>({ words: size, read: count })(v) &&
  (v as { words: number; read: number }).read <= (v as { words: number; read: number }).words;

const route = oneOf<PixelsRoute>({
  "passthrough-dct": true,
  "decoded-dct": true,
  "decoded-ccitt-g4": true,
  "decoded-jbig2": true,
  "decoded-jpx": true,
  "raw-samples-1bit": true,
  "raw-samples-grey8": true,
  "raw-samples-rgb8": true,
  "decoded-picture": true,
});

const pixelsCode = oneOf<PixelsCode>({
  "not-a-picture": true,
  "no-such-page": true,
  "page-unreadable": true,
  "page-has-text-layer": true,
  "not-image-only": true,
  "no-image-on-page": true,
  "multiple-images-on-page": true,
  "image-unreadable": true,
  "unsupported-filter": true,
  "unsupported-samples": true,
  "truncated-image-data": true,
  "decode-failed": true,
  "unsupported-jpeg-process": true,
  "image-too-large": true,
  "pixels-undetermined": true,
});

const answerer = object<Answerer>({
  build: orNull(filled),
  engine: object<Answerer["engine"]>({
    name: filled,
    version: filled,
    model: filled,
    coreSha256: digest,
    modelSha256: digest,
  }),
});

const quarterTurn: Check = (v) => v === 0 || v === 90 || v === 180 || v === 270;
const positive: Check = (v) => Number.isFinite(v) && (v as number) > 0;

const image = object<PageImage>({
  width: size,
  height: size,
  route,
  rotateDeg: orNull(quarterTurn),
  turnedDeg: quarterTurn,
  dpi: orNull(object<{ x: number; y: number }>({ x: positive, y: positive })),
  maxEdge: orNull(size),
  pixelsSha256: digest,
});

const lineOf = (page: number): Check =>
  object<OcrLine>({
    text: (v) => typeof v === "string" && v.trim() !== "",
    // canon:yjehwf — Confidence is recorded where the engine supplies it, and a confidence the engine did not compute is refused
    confidence: (v) => confidenceOf(v).ok,
    // canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
    source: (v) => {
      const read = anchorOf(v);
      return read.ok && read.anchor.page === page && read.anchor.space === "image-px";
    },
  });

/** What an answer is held to of what was asked. */
type Asked = Pick<PageRequest, "page"> & { readonly picture: PageRequest["picture"] | undefined };

const reading = ({ page, picture }: Asked): Check =>
  object<Omit<PageReading, "ok" | keyof Answerer>>({
    page: (v) => v === page,
    kind,
    digestChecked: flag,
    lines: (v) => Array.isArray(v) && v.length > 0 && v.every(lineOf(page)),
    dropped,
    image,
    legibility: orNull(legibility),
    notes,
    // canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
    cap: picture === undefined ? cap : (v) => v === null,
    measuredBy: picture === undefined ? filled : (v) => v === null,
  });

const REFUSALS: {
  readonly [R in PageRefusal as R["code"]]: Checks<Omit<R, "ok" | "code" | keyof Answerer>>;
} = {
  "request-malformed": {
    field: oneOf<RequestMalformed["field"]>({ body: true, key: true, digest: true, page: true, picture: true }),
  },
  "route-unknown": {},
  "store-not-bound": {},
  "engine-absent": { fault },
  "file-not-found": {},
  "digest-mismatch": {},
  "capture-too-large": { size: count, bound: count, key: boundKey },
  "neither-pdf-nor-picture": {},
  "no-such-page": { pages: count },
  "picture-not-taken": { why: absent },
  "page-not-renderable": {
    why: pixelsCode,
    feature: optional(text),
    detail: optional(text),
    facts: optional(facts),
    size: optional(count),
    bound: optional(count),
    key: optional(boundKey),
  },
  "frame-too-large": { width: size, height: size, size: count, bound: count, key: boundKey },
  "frame-too-long": { width: size, height: size, bound: count },
  "nothing-read": { kind, digestChecked: flag, dropped, notes },
  "not-legible": { kind, digestChecked: flag, legibility, notes },
  "reading-failed": { stage, error: text, detail: text },
};

const refusal: Check = (v) => {
  const code = (v as { readonly code?: unknown }).code;
  return (
    typeof code === "string" && Object.hasOwn(REFUSALS, code) && object(REFUSALS[code as keyof typeof REFUSALS])(v)
  );
};

/** The refusals that judge the capture or the page as a whole, and so never a picture named: the codes, and why a page
 *  is not renderable. */
const OF_A_PAGE: ReadonlySet<unknown> = new Set<PageRefusal["code"] | PixelsCode>([
  "neither-pdf-nor-picture",
  "frame-too-large",
  "page-has-text-layer",
  "not-image-only",
  "no-image-on-page",
  "multiple-images-on-page",
]);

/** Whether an answer is about the picture named, or, where none was, about the page: a Worker of a build that knows no
 *  such request reads the page in the picture's place. */
function isAbout(v: unknown, { picture }: Asked): boolean {
  const { code, kind: read, why } = v as { readonly code?: unknown; readonly kind?: unknown; readonly why?: unknown };
  if (picture === undefined) return code !== "picture-not-taken";
  return (read === undefined || read === "picture") && !OF_A_PAGE.has(code) && !OF_A_PAGE.has(why);
}

function isPageAnswer(v: unknown, asked: Asked): v is PageReading | PageRefusal {
  if (!answerer(v) || !isAbout(v, asked)) return false;
  const ok = (v as { readonly ok?: unknown }).ok;
  return ok === true ? reading(asked)(v) : ok === false && refusal(v);
}

const isVersion = (v: unknown): v is OcrVersion | RouteUnknown =>
  answerer(v) &&
  (object<Pick<OcrVersion, "ok" | "worker" | "fault">>({
    ok: (ok) => ok === true,
    worker: (worker) => worker === "ocr-worker",
    fault: orNull(fault),
  })(v) ||
    object<Pick<RouteUnknown, "ok" | "code">>({ ok: (ok) => ok === false, code: (c) => c === "route-unknown" })(v));

/** The contract's `ocrClient`. */
export function ocrClient(binding: OcrBinding): OcrClient {
  async function ask<T>(is: (v: unknown) => v is T, ...call: Parameters<OcrBinding["fetch"]>): Promise<T | Unanswered> {
    let status: number | null = null;
    try {
      const response = await binding.fetch(...call);
      status = response.status;
      const answer = await response.json();
      if (is(answer)) return answer;
      // Only a Worker of ours names its build and engine; the platform, answering in its place, does not.
      // canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
      if (status === 200 || answerer(answer)) return { ok: false, code: "answer-unreadable" };
    } catch (error) {
      // A body that arrived whole and is not JSON is a parse error; anything else means that no answer arrived.
      if (!(error instanceof SyntaxError)) return { ok: false, code: "worker-unreachable", status: null };
      if (status === 200) return { ok: false, code: "answer-unreadable" };
    }
    return { ok: false, code: "worker-unreachable", status };
  }

  return {
    readPage: ({ key, digest, page, picture }) =>
      ask((v) => isPageAnswer(v, { page, picture }), PAGE_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key, digest, page, picture }),
      }),
    version: () => ask(isVersion, VERSION_URL, { method: "GET" }),
  };
}
