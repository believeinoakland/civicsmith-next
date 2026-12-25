// What a part's form uses of the platform: its reader and writer of UTF-8, and of base64. Workers and Node have both.
type Platform = {
  readonly TextEncoder: new () => { encode(text: string): Uint8Array };
  readonly TextDecoder: new () => { decode(bytes: Uint8Array, how: { readonly stream: boolean }): string };
  readonly btoa: (binary: string) => string;
  readonly atob: (text: string) => string;
};
const platform = globalThis as unknown as Platform;

export const utf8 = (text: string): Uint8Array => new platform.TextEncoder().encode(text);
/** A reader of text that comes in pieces, each of which may end within a character. */
export function textReader(): (bytes: Uint8Array) => string {
  const decoder = new platform.TextDecoder();
  return (bytes) => decoder.decode(bytes, { stream: true });
}

export function base64Of(bytes: Uint8Array): string {
  let binary = "";
  for (let at = 0; at < bytes.length; at += 8192) binary += String.fromCharCode(...bytes.subarray(at, at + 8192));
  return platform.btoa(binary);
}
export const bytesOf = (base64: string): Uint8Array =>
  Uint8Array.from(platform.atob(base64), (letter) => letter.charCodeAt(0));
