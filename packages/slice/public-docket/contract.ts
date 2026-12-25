// The contract of `slice/public-docket`: what happened to a published case. The entries of its docket, their one
// format, and how a signed one is verified, cleared, made ready and placed; the stamps an entry puts on an edition;
// what a court's order withholds; and reading the docket.
//
// The published editions and findings, their files and the feed of what moved are `slice/publication`'s. For now this
// package declares itself and is started, and has nothing of its own beyond that: every other item is passed on from
// `slice/publication`, where it is declared, explained and bound, and where what it holds is kept. Whoever needs one of
// these items takes it from here, by this package's own handle.

import type { PackageOps } from "@civicsmith/kernel-ops";
import type { ProjectReader, TeamReader } from "@civicsmith/kernel-record";
import type { Clock, OwnerReadings, PackageDeclaration, PackageStore, PublishedScope } from "@civicsmith/kernel-store";
import type { Publication } from "@civicsmith/slice-publication";
import { PUBLIC_DOCKET_PACKAGE as PUBLIC_DOCKET_PACKAGEImpl } from "./src/declare.ts";
import { PUBLIC_DOCKET_READINGS as PUBLIC_DOCKET_READINGSImpl } from "./src/readings.ts";
import { startPublicDocket as startPublicDocketImpl } from "./src/start.ts";

// ---- starting ----

/** What the public docket declares to the store and to ops: its name, the published scope and its dependencies. It has
 *  no table yet: what the items below hold is in `slice/publication`'. */
export const PUBLIC_DOCKET_PACKAGE: PackageDeclaration<PublishedScope> = PUBLIC_DOCKET_PACKAGEImpl;

/** What the docket's rows name, for an export: no table yet, since it has none. The composition root registers it with
 *  the package that exports the record. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PUBLIC_DOCKET_READINGS: OwnerReadings = PUBLIC_DOCKET_READINGSImpl;

/** What the public docket is given at startup: its own handles; the clock; the reader of the producing team recorded;
 *  the reader of a project's owners, the one `kernel/record` is given; and publication's handle, by which the items
 *  below are served for now. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type PublicDocketStart = {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly clock: Clock;
  readonly team: TeamReader;
  readonly projects: ProjectReader;
  readonly publication: Publication;
};

/** The public docket, as the packages above hold it: whoever asks for one of the items below gives it. For now it is
 *  `slice/publication`'s own handle. */
export type PublicDocket = Publication;

/** Takes what the public docket is given and returns the handle. It registers nothing and provides nothing yet:
 *  `slice/publication`'s `startPublication` does both for the items below. Called once, at startup, after
 *  `startPublication`. */
export const startPublicDocket: (start: PublicDocketStart) => PublicDocket = startPublicDocketImpl;

// ---- naming an edition ----

export type {
  CaseUnknown,
  EditionDeleted,
  EditionRef,
  EditionUnknown,
  PositionUnknown,
  PublishedPage,
  PublishedPosition,
} from "@civicsmith/slice-publication";

// ---- signatures ----

export type {
  Delivered,
  KeyNotAccepted,
  SignatureRefused,
  SignatureWhy,
  SignerNotOwner,
  TeamDiffers,
} from "@civicsmith/slice-publication";

// ---- what refuses an edition or an entry ----

export type {
  FileBeingDestroyed,
  MaterialUnderOrder,
  RefusalDetail,
  WordsUnderOrder,
} from "@civicsmith/slice-publication";

// ---- ready to commit ----

export type { FileNotCarried, ReadyEntry } from "@civicsmith/slice-publication";
export { readyEntry } from "@civicsmith/slice-publication";

// ---- the docket's entries ----

export type {
  CapturedAsSent,
  CourtOrder,
  DeletionGround,
  DocketEntry,
  DocketFormat,
  EntryBody,
  EntryCapture,
  EntryCopy,
  EntryDay,
  EntryFrom,
  EntryMalformed,
  OrderEffect,
  OrderedPart,
} from "@civicsmith/slice-publication";
export {
  DOCKET_ENTRY_MAX,
  DOCKET_FORMAT,
  nextDocketEntry,
  readDocketEntry,
  writeDocketEntry,
} from "@civicsmith/slice-publication";

// ---- placing an entry in public ----

export type {
  AlreadyDeleted,
  AlreadyWithdrawn,
  ClearedEntry,
  EntryFinal,
  EntryForeseen,
  EntryMisdated,
  EntryRefusal,
  EntryStale,
  EntryUnknown,
  OrderUnmatched,
  QuoteDiffers,
  SignedEntry,
  VerifiedEntry,
} from "@civicsmith/slice-publication";
export { appendDocketEntry, clearEntry, foreseeEntry, verifyDocketEntry } from "@civicsmith/slice-publication";

// ---- what a court order withholds ----

export type { EditionStanding, EntryRef, OrderRef, Stamp, Withholding } from "@civicsmith/slice-publication";
export { anyFindingWithheld } from "@civicsmith/slice-publication";

// ---- reading the docket ----

export type { PublishedEntry } from "@civicsmith/slice-publication";
export { docketEntryAt, docketOf } from "@civicsmith/slice-publication";
