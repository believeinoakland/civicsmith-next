// What the platform offers beyond the language, in the few shapes used here: this package is compiled without the
// Workers types.
type Encoder = { readonly TextEncoder: new () => { encode(input: string): Uint8Array } };

export const utf8 = (text: string): Uint8Array => new (globalThis as unknown as Encoder).TextEncoder().encode(text);
