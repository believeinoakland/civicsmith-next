// The captured file as the ladder reads it, and what its fetch says of it.
import type { RangeSource } from "@civicsmith/found-formats-container";
import type { Chain, Step } from "@civicsmith/found-text-chain";
import { heldDocuments, type InformationId, transportOf } from "@civicsmith/intake-capture";
import { readForUse } from "@civicsmith/intake-file-safety";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { State } from "../state.ts";

/** What a file's source declares of it: its size and type, and the character set its server stated. */
export type Declared = { readonly size: number; readonly type: string | null; readonly charset: string | null };
/** `null` for a document whose bytes are not held. */
export function declaredOf(state: State, ctx: CallContext, document: InformationId): Declared | null {
  const { capturing } = state.given;
  const [held] = heldDocuments(capturing, ctx, [document]);
  if (held === undefined || held === null || held.bytes === null) return null;
  const transports = transportOf(capturing, ctx, document);
  const type = (transports.ok ? transports.value : [])
    .flatMap(({ headers }) => headers)
    .findLast(({ name }) => name.toLowerCase() === "content-type")?.value;
  const charset = /;\s*charset\s*=\s*"?([^\s";]+)/i.exec(type ?? "")?.[1] ?? null;
  return { size: held.bytes, type: held.mediaType, charset };
}
/** The step that heads the document's chain where its bytes are an export of what was asked for; `null` for any other. A
 *  chain that stands already says it, and one read beside it must say the same. */
export function conversionOf(state: State, ctx: CallContext, document: InformationId, held: Chain | null): Step | null {
  const head = held?.[0];
  if (head !== undefined) return head.step === "convert" ? head : null;
  const transports = transportOf(state.given.capturing, ctx, document);
  for (const { through } of transports.ok ? transports.value : [])
    if (through.route === "drive" && through.format !== null)
      return { step: "convert", engine: "Google Drive", format: through.format, cap: null } as Step;
  return null;
}

/** The file by ranges, each asked for as in use. A reader of it can only say that its source gave nothing, so `refused`
 *  says why, by the code of the last range refused. */
export type FileRead = RangeSource & { readonly refused: () => string | null; readonly again: () => void };
export function fileOf(state: State, ctx: CallContext, document: InformationId, size: number): FileRead {
  let refused: string | null = null;
  return {
    size,
    read: async (offset, length) => {
      if (length <= 0) return new Uint8Array(0);
      const range = await readForUse(state.given.safety, ctx, document, null, { offset, length });
      if (range.ok) return range.value.bytes;
      refused = range.code;
      throw new Error(range.code);
    },
    refused: () => refused,
    again: () => {
      refused = null;
    },
  };
}
