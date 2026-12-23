// What the platform offers beyond the language, in the few shapes used here: this package is compiled without the
// Workers types.
type Platform = {
  readonly TextEncoder: new () => { encode(input: string): Uint8Array };
  readonly TextDecoder: new () => { decode(input: Uint8Array): string };
  readonly URL: { new (address: string): { readonly hostname: string }; canParse(address: string): boolean };
};
const platform = (): Platform => globalThis as unknown as Platform;

export const utf8 = (text: string): Uint8Array => {
  const { TextEncoder } = platform();
  return new TextEncoder().encode(text);
};
export const fromUtf8 = (bytes: Uint8Array): string => {
  const { TextDecoder } = platform();
  return new TextDecoder().decode(bytes);
};

/** The host of an address, or `null` for what is none. */
export function hostOf(address: string): string | null {
  const { URL } = platform();
  return URL.canParse(address) ? new URL(address).hostname : null;
}
