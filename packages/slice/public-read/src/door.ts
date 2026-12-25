// The public door: one target, one answer, for anyone.
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type * as Contract from "../contract.ts";
import { fileOf } from "./files.ts";
import { Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { pageOf } from "./pages.ts";
import { isPage } from "./paths.ts";

// canon:gpxv9c — The public reads need no credential and are answered from the published record only
// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
export const openPublic: typeof Contract.openPublic = async (publicRead, target, holds) => {
  const kernel = Kernel.of(publicRead);
  if (isPage(target)) {
    const page = pageOf(kernel, target);
    if (!page.ok) return page;
    const tag = sha256(canonicalJson(page.value as unknown as JsonValue));
    return accept(holds === tag ? { as: "unchanged", tag } : { as: "page", page: page.value, tag });
  }
  const file = fileOf(kernel, target);
  if (!file.ok) return file;
  const { sha256: digest, laterMissing } = file.value;
  const tag = laterMissing.length === 0 ? digest : sha256(canonicalJson({ digest, laterMissing }));
  if (holds === tag) return accept({ as: "unchanged", tag });
  // The first byte is asked for before anything is answered, so that a file that cannot be read is refused as such and
  // not begun and broken off.
  if (file.value.size > 0) {
    const first = await file.value.read({ offset: 0, length: 1 });
    if (!first.ok) {
      if (first.code === "range_malformed") throw new Error("public-read: a file has no first byte");
      return refuse(first.code, first.order === undefined ? {} : { order: first.order });
    }
  }
  return accept({ as: "file", file: file.value, tag });
};
