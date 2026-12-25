// What the runtime offers that no type here declares: this package compiles without the Workers types.

type Platform = {
  readonly URL: {
    new (address: string): { readonly hostname: string; readonly username: string; readonly password: string };
    canParse(address: string): boolean;
  };
};

const platform = (): Platform => globalThis as unknown as Platform;

/** An address read as the web reads one, or `null`. */
export function readAddress(text: string) {
  const { URL } = platform();
  return URL.canParse(text) ? new URL(text) : null;
}
