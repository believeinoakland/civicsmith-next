// The two kinds of item put before members. Their producers are `standing/`'s and `calibrating/`'s.
import { declareItemKind } from "@civicsmith/kernel-notice";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./package.ts";
import { must } from "./values.ts";

/** That a reading ended. It is told to one member alone, whose own mute quiets it, so no project sets it aside. */
export const READING_ENDED = must(
  declareItemKind<C.ReadingItemCode>({
    owner: PACKAGE_NAME,
    name: "reading_ended",
    // Never given to another kind, as the other below: what members did with items is kept under it.
    id: "acquisition-1",
    aboutBody: false,
    machineWork: false,
    says: [
      "read_whole",
      "read_in_part",
      "holds_no_text",
      "not_read",
      "pictures_unread",
      "asked",
      "took_long",
      "stopped_short",
    ],
    class: "noticed",
    setAside: false,
  }),
  "the kind of item for a reading that ended",
);
export const ENGINE_WORSE = must(
  declareItemKind<C.CalibrationItemCode>({
    owner: PACKAGE_NAME,
    name: "engine_measures_worse",
    id: "acquisition-2",
    aboutBody: false,
    machineWork: false,
    says: ["engine_measures_worse", "by_measurement"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for an engine that measures worse",
);
export const ACQUISITION_ITEMS: typeof C.ACQUISITION_ITEMS = Object.freeze([READING_ENDED, ENGINE_WORSE] as const);
