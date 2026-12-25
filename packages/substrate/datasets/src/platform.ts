// The platform's text encoding, typed for the one call this package makes. Workers provide it as a
// global; the package compiles against the ES library alone, so the subset is declared here and read from
// `globalThis`.

type Globals = {
  readonly TextEncoder: new () => { encode(input: string): Uint8Array };
};

const globals = (): Globals => globalThis as unknown as Globals;

/** The UTF-8 bytes of `text`. */
export function utf8(text: string): Uint8Array {
  const TextEncoder = globals().TextEncoder;
  return new TextEncoder().encode(text);
}
