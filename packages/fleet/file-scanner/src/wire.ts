// How the client and the Worker speak, which are two builds: JSON both ways, except a file, whose particulars are JSON at
// the start of the answer's body, before its bytes: they may be longer than a header may be.

export const PATHS = {
  version: "/version",
  tools: "/tools",
  scan: "/scan",
  mirror: "/mirror",
  safeView: "/safe-view",
  toolScan: "/tool/scan",
  sandbox: "/tool/sandbox",
  sandboxResult: "/tool/sandbox/result",
  rebuild: "/tool/rebuild",
  address: "/tool/address",
  list: "/tool/list",
  counts: "/tool/counts",
  test: "/tool/test",
} as const;

export type Path = (typeof PATHS)[keyof typeof PATHS];

/** The header of an answer that carries a file: how many bytes of the body are the file's particulars. */
export const PARTICULARS = "x-file-scanner-particulars";

/** The most bytes a file's particulars take: over what the contract's longest can come to. */
const PARTICULARS_MAX = 1 << 20;

/** A file with its particulars before it, and how long they are. */
export function withParticulars(
  value: object,
  file: ReadableStream<Uint8Array>,
): { readonly body: ReadableStream<Uint8Array>; readonly length: number } {
  const said = new TextEncoder().encode(JSON.stringify(value));
  const body = file.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({ start: (c) => c.enqueue(said) }));
  return { body, length: said.length };
}

/** The particulars and the file after them, or null when the body does not begin with `length` bytes of them. */
export async function splitParticulars(
  body: ReadableStream<Uint8Array> | null,
  length: number,
): Promise<{ readonly fields: unknown; readonly file: ReadableStream<Uint8Array> } | null> {
  if (body === null) return null;
  const reader = body.getReader();
  try {
    if (!Number.isSafeInteger(length) || length <= 0 || length > PARTICULARS_MAX) throw new Error("no such length");
    const said = new Uint8Array(length);
    let had = 0;
    let rest: Uint8Array | null = null;
    while (had < length) {
      const { done, value } = await reader.read();
      if (done) throw new Error("cut short");
      const taken = value.subarray(0, length - had);
      said.set(taken, had);
      had += taken.length;
      if (taken.length < value.length) rest = value.subarray(taken.length);
    }
    const fields: unknown = JSON.parse(new TextDecoder().decode(said));
    const file = new ReadableStream<Uint8Array>({
      async pull(controller) {
        if (rest !== null) {
          controller.enqueue(rest);
          rest = null;
          return;
        }
        const { done, value } = await reader.read();
        if (done) controller.close();
        else controller.enqueue(value);
      },
      cancel: (reason) => reader.cancel(reason),
    });
    return { fields, file };
  } catch {
    await reader.cancel().catch(() => {});
    return null;
  }
}

/** Whether a value read from outside is an object whose fields may be looked at. */
export const isFields = (v: unknown): v is Readonly<Record<string, unknown>> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

export const isTexts = (v: unknown): v is readonly string[] =>
  Array.isArray(v) && v.every((x) => typeof x === "string");
