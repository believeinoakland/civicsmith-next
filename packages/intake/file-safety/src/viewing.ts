// What the package that draws safe views is told and given of a file, whether or not it may be used.
import { joinTransaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { askedFile, targetOf } from "./files.ts";
import { useNow } from "./judge.ts";
import { accept } from "./outcome.ts";
import { count, SafetyState } from "./state.ts";

// canon:2ssvay — A held file still has its safe view
export const fileToView: typeof C.fileToView = (safety, ctx, asked) => {
  const state = SafetyState.of(safety);
  const found = askedFile(state, ctx, asked);
  if (!found.ok) return found;
  const { document, file, bytes, mediaType } = found.value;
  return accept({ document, file, bytes, mediaType, use: useNow(state, found.value) });
};

export const viewedFiles: typeof C.viewedFiles = (safety) => {
  const state = SafetyState.of(safety);
  return Object.freeze({
    read: (file, offset, length) => state.given.raw.read(file, offset, length),
    target: (file, bytes) => targetOf(state, { file, bytes }),
  } satisfies C.ViewedFiles);
};

export const viewMade: typeof C.viewMade = (safety, open) => {
  const state = SafetyState.of(safety);
  count(state, joinTransaction(open, state.given.store), "safe_views");
};
