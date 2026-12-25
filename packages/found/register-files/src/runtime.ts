// What this package uses of the runtime. Workers and Node have it as globals; the foundations compile without the types
// of either, so the parts used are declared here.

type Decoder = { decode(bytes: Uint8Array): string };
type Encoder = { encode(text: string): Uint8Array };

const runtime = globalThis as unknown as {
  readonly TextDecoder: new (
    label: string,
    options?: { readonly fatal?: boolean; readonly ignoreBOM?: boolean },
  ) => Decoder;
  readonly TextEncoder: new () => Encoder;
  readonly btoa: (text: string) => string;
  readonly atob: (text: string) => string;
};

/** Whole UTF-8, or it throws. A byte-order mark is a character like any. */
export const strictUtf8: Decoder = new runtime.TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
export const windows1252: Decoder = new runtime.TextDecoder("windows-1252");
export const utf8: Encoder = new runtime.TextEncoder();

export function base64Of(bytes: Uint8Array): string {
  let text = "";
  for (let at = 0; at < bytes.length; at += 8192) text += String.fromCharCode(...bytes.subarray(at, at + 8192));
  return runtime.btoa(text);
}

export const bytesOf = (base64: string): Uint8Array =>
  Uint8Array.from(runtime.atob(base64), (one) => one.charCodeAt(0));
