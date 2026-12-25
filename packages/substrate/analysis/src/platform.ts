// The platform's base64, typed for the one call this package makes. Workers provide it as a global; the package compiles
// against the ES library alone, so it is declared here and read from `globalThis`.

type Globals = {
  readonly btoa: (binary: string) => string;
};

const globals = (): Globals => globalThis as unknown as Globals;

/** Bytes as base64. */
export function base64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return globals().btoa(binary);
}
