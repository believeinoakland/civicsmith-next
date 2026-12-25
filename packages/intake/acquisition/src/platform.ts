// What of the runtime this package uses, which is compiled without its types.
type Platform = {
  readonly setTimeout: (callback: () => void, milliseconds: number) => unknown;
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
};
const platform = (): Platform => globalThis as unknown as Platform;

/** Lets whatever else waits run, and ends the platform's one storage operation. */
export const giveWay = (): Promise<void> => new Promise((resolve) => void platform().setTimeout(() => resolve(), 0));
export const encoded = (text: string): Uint8Array => new (platform().TextEncoder)().encode(text);
