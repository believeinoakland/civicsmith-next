// The two Web APIs this package uses, typed here since it compiles without the Workers types.

type Address = {
  readonly protocol: string;
  readonly hostname: string;
  readonly username: string;
  readonly password: string;
  readonly hash: string;
};
type Platform = {
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
  readonly URL: { new (address: string): Address; canParse(address: string): boolean };
};
const platform = (): Platform => globalThis as unknown as Platform;

export const utf8 = (text: string): Uint8Array => new (platform().TextEncoder)().encode(text);

/** An address read by its parts, or `null` where it is none. */
export function addressOf(given: string): Address | null {
  const { URL } = platform();
  return URL.canParse(given) ? new URL(given) : null;
}
