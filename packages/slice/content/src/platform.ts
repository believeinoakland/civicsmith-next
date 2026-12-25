// What the platform offers beyond the language, in the few shapes used here: this package is compiled without the
// Workers types.
type Platform = { readonly TextEncoder: new () => { encode(input: string): Uint8Array } };
const platform = (): Platform => globalThis as unknown as Platform;

export const utf8 = (text: string): Uint8Array => {
  const { TextEncoder } = platform();
  return new TextEncoder().encode(text);
};
