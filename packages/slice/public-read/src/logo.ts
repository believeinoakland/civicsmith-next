// A picture as an administrator gives it, made into the logo the team's copy keeps.
import { decodeJpeg, decodePng, stripMetadata } from "@civicsmith/found-images";
import { type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { ArgumentsMalformed, LogoMedia, LogoRefused } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

export const LOGO_MAX_BYTES = 200_000;

const BASE64 = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;

function fromBase64(text: string): Uint8Array | null {
  if (text.length === 0 || !BASE64.test(text)) return null;
  const { atob } = globalThis as unknown as { readonly atob: (text: string) => string };
  return Uint8Array.from(atob(text), (one) => one.charCodeAt(0));
}

const opensAs = (bytes: Uint8Array, first: readonly number[]): boolean => first.every((byte, i) => bytes[i] === byte);
const mediaOf = (bytes: Uint8Array): LogoMedia | null =>
  opensAs(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    ? "image/png"
    : opensAs(bytes, [0xff, 0xd8, 0xff])
      ? "image/jpeg"
      : null;

/** Whether a picture opens. Of a kind of coding the decoders do not read, such as a progressive JPEG or an interlaced PNG,
 *  which any browser may show, only its container is judged, by what strips it. */
async function opens(media: LogoMedia, bytes: Uint8Array): Promise<boolean> {
  if (media === "image/png") {
    const png = await decodePng(bytes);
    return png.ok || png.feature === "interlaced";
  }
  const jpeg = decodeJpeg(bytes);
  return jpeg.ok || ["unsupported-process", "unsupported-components", "unsupported-sampling"].includes(jpeg.code);
}

/** The logo a text in base64 is, without what the picture told of who made it or where. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export async function logoFrom(
  picture: string,
): Promise<
  Outcome<
    { readonly media: LogoMedia; readonly bytes: Uint8Array; readonly sha256: Sha256Hex },
    ArgumentsMalformed | LogoRefused
  >
> {
  // A text this long is of a picture past the bound, whatever it holds.
  if (picture.length > Math.ceil(LOGO_MAX_BYTES / 3) * 4) return refuse("logo_too_large");
  const given = fromBase64(picture);
  if (given === null) return refuse("arguments_malformed");
  if (given.length > LOGO_MAX_BYTES) return refuse("logo_too_large");
  const media = mediaOf(given);
  if (media === null) return refuse("logo_not_a_kind");
  const stripped = stripMetadata(given);
  return stripped.ok && (await opens(media, stripped.bytes))
    ? accept({ media, bytes: stripped.bytes, sha256: sha256(stripped.bytes) })
    : refuse("logo_does_not_open");
}
