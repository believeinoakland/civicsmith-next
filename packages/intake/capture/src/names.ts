// The names this package goes by: to the store, the record, the scheduler and the catalog of items, and the kinds of
// object its acts are on. They stand apart from what uses them, since the tables and the ops both need them.
import { type PackageName, parseActor, parsePackageName } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

export const packageNamed = (words: string): PackageName => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = packageNamed("intake-capture");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
/** Who a write is attributed to that no call makes. */
export const ITSELF = must(parseActor("capture"), "the package's own name as an actor");

/** The kinds of object an act here is on. An item that offers an act names its object by the act's own word. */
export const ON_DOCUMENT = "information_document";
export const ON_REQUEST = "capture_request";
export const ON_REDACTION = "redaction";
export const ON_QUESTION = "question";

/** The edge a member's match of a paper with its posted copy writes, from the first to the second. */
export const CORROBORATES = "corroborates";
/** The record's two mechanical operations: a document's creation by the system, and the links the system writes. */
export const FILES_OPERATION = "capture_files";
export const LINKS_OPERATION = "capture_links";

/** The parts of the alarm's work, in the order they run. `phase`: other packages' consumers read what these end. */
export const CONTINUES = { name: "capture-continue", phase: 20 } as const;
export const DERIVES = { name: "capture-derive", phase: 40 } as const;
export const CLEARS = { name: "capture-clear", phase: 60 } as const;
/** Last, since one archive may take minutes, which whatever runs after it in the same firing waits for. */
export const UNPACKS = { name: "capture-unpack", phase: 90 } as const;
