// The slots other packages fill, and the reads that need no more than the state.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { UseReader, UseReaderRegistered } from "@civicsmith/kernel-record";
import type {
  Capturing,
  ContestedReader,
  ContestedReaderRegistered,
  DocumentUnknown,
  GradeNote,
  RawFiles,
  WatchedReader,
  WatchedReaderRegistered,
} from "../contract.ts";
import { newerThan } from "./address.ts";
import { noteOf } from "./grade.ts";
import { rawFilesOf } from "./keep.ts";
import { accept, refuse } from "./outcome.ts";
import { sees } from "./sight.ts";
import { CaptureState } from "./state.ts";

export const FETCHED_CEILING = "B";
export const RECEIVED_CEILING = "B";

export function gradeOf(
  capturing: Capturing,
  ctx: CallContext,
  document: Id<string>,
): Outcome<GradeNote, DocumentUnknown> {
  const state = CaptureState.of(capturing);
  return sees(state, ctx, document) ? accept(noteOf(state, ctx, document)) : refuse("document_unknown");
}

export function newerDocuments(capturing: Capturing): (document: Id<string>) => readonly Id<string>[] | null {
  const state = CaptureState.of(capturing);
  return (document) => newerThan(state, document);
}

export function registerWatchedReader(
  capturing: Capturing,
  reader: WatchedReader,
): Outcome<true, WatchedReaderRegistered> {
  const { slots } = CaptureState.of(capturing);
  if (slots.watched !== null) return refuse("watched_reader_registered");
  slots.watched = reader;
  return accept(true);
}

export function registerContested(
  capturing: Capturing,
  reader: ContestedReader,
): Outcome<true, ContestedReaderRegistered> {
  const { slots } = CaptureState.of(capturing);
  if (slots.contested !== null) return refuse("contested_reader_registered");
  slots.contested = reader;
  return accept(true);
}

export function registerFileUse(capturing: Capturing, reader: UseReader): Outcome<true, UseReaderRegistered> {
  const { slots } = CaptureState.of(capturing);
  if (slots.use !== null) return refuse("use_reader_registered");
  slots.use = reader;
  return accept(true);
}

export const rawFiles = (capturing: Capturing): RawFiles => rawFilesOf(CaptureState.of(capturing));
