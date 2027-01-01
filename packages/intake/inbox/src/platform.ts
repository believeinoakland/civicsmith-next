// What the runtime offers that no type here declares: this package compiles without the Workers types.

type Platform = {
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
  readonly TextDecoder: new (
    label: string,
    options: { readonly ignoreBOM: boolean },
  ) => { decode(bytes: Uint8Array): string };
  readonly URL: {
    new (address: string): { readonly hostname: string; readonly username: string; readonly password: string };
    canParse(address: string): boolean;
  };
};

const platform = (): Platform => globalThis as unknown as Platform;

export const utf8 = (text: string): Uint8Array => new (platform().TextEncoder)().encode(text);

/** The text of bytes that `utf8` made, exactly, a mark of byte order at its beginning included; of any others, what of
 *  them reads as such. */
export const textOf = (bytes: Uint8Array): string =>
  new (platform().TextDecoder)("utf-8", { ignoreBOM: true }).decode(bytes);

/** An address read as the web reads one, or `null`. */
export function readAddress(text: string) {
  const { URL } = platform();
  return URL.canParse(text) ? new URL(text) : null;
}
