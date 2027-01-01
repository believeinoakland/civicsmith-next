// The photo on its own document's page, before what was read of it; or why it can't be shown there and where it is.

import { fileAddress, layout, link, picture, said, screenAddress, type View } from "@civicsmith/ui-shell";
import { INTAKE, WHOLE_DOCUMENT } from "./parts.ts";
import type { DocumentView } from "./seen.ts";

/** The code for a JPEG saved in a way that no program here decodes, as a progressive one. */
const JPEG_UNREAD = "unsupported-jpeg-process";

/** Shows the photo that a document is: nothing for what is none or is out of use, and the way to the file where no
 *  picture can be made here of its format. */
// canon:a91wgz — Document
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function pictured({ readings, address: { within } }: DocumentView): View | null {
  const { document: read, photo, unread } = readings;
  if (read.is !== "read" || photo.is !== "read") return null;
  const { document, mediaType, heldFrom } = read.value.given;
  const { copy } = photo.value;
  if (heldFrom !== null || copy.is === "held") return null;
  const refused = (unread.is === "read" ? unread.value.items : []).flatMap((one) =>
    one.of === "page" && one.refusal !== null ? [String(one.refusal)] : [],
  );
  const isUnread = refused.includes(JPEG_UNREAD) || (copy.is === "cannot" && copy.why === JPEG_UNREAD);
  if (!isUnread && (mediaType === "image/jpeg" || mediaType === "image/png"))
    return picture(fileAddress("picture", { document, place: WHOLE_DOCUMENT }), "screen.document.photo-picture");
  return layout(
    "note",
    said(isUnread ? "screen.document.photo-jpeg-unread" : "screen.document.photo-not-shown"),
    link(screenAddress(INTAKE.file, { subject: document, within }), said("screen.document.open-original")),
  );
}
