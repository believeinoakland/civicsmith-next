// The platform's text encoding and base64, typed for the few calls this package makes. Workers provide both as
// globals; the package compiles against the ES library alone, so the subset is declared here and read from
// `globalThis`.

type Globals = {
  readonly TextEncoder: new () => { encode(input: string): Uint8Array };
  readonly btoa: (binary: string) => string;
};

const globals = (): Globals => globalThis as unknown as Globals;

/** The UTF-8 bytes of `text`. */
export function utf8(text: string): Uint8Array {
  const TextEncoder = globals().TextEncoder;
  return new TextEncoder().encode(text);
}

/** Bytes as base64. */
export function base64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return globals().btoa(binary);
}
