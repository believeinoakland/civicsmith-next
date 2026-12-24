// The item that tells who may act on a document still holding bytes that were removed elsewhere.
import type { ItemProducerSpec } from "@civicsmith/kernel-notice";
import { CAPTURE_ITEMS } from "./items.ts";
import type { State } from "./state.ts";
import { notWritten } from "./unwritten.ts";

/** Raises an item for each document that still holds the bytes of one expunged, as `CAPTURE_ITEMS` says who sees it. */
export const stillHeldProducer = (_state: State): ItemProducerSpec => ({
  name: "removed-bytes-held",
  raises: [CAPTURE_ITEMS[2]],
  read: async () => notWritten("stillHeldProducer"),
});
