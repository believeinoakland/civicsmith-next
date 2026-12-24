// What members are told: the three kinds of item, and what raises the first two. The third is raised in `still.ts`. An
// item is derived at each reading, under the caller's own sight, and is gone when what it tells of is.
import { declareItemKind, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type * as C from "../contract.ts";
import { takeOverCaptureRequest } from "./declare.ts";
import { PACKAGE_NAME } from "./names.ts";
import type { State } from "./state.ts";
import { notWritten } from "./unwritten.ts";
import { must } from "./values.ts";

/** What every kind here shares. None tells of anyone's body, and none is work of an AI's. */
const base = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;
// An `id` is never given to another kind: what members did with items is kept under it.
const ENDED = must(
  declareItemKind<C.CaptureEndedCode>({
    ...base,
    name: "capture_ended",
    id: "capture-1",
    says: ["captured", "already_held", "not_whole", "needs_login", "brought_nothing"],
    class: "noticed",
    // It is told to one member, who quiets it for themselves.
    setAside: false,
  }),
  "the kind of item for a capture that ended",
);
const PAUSED = must(
  declareItemKind<C.RequestPausedCode>({
    ...base,
    name: "capture_request_paused",
    id: "capture-2",
    says: ["asker_left"],
    class: "to_do",
    resolves: [takeOverCaptureRequest],
  }),
  "the kind of item for a paused request",
);
const BYTES_HELD = must(
  declareItemKind<C.BytesHeldCode>({
    ...base,
    name: "removed_bytes_held",
    id: "capture-3",
    says: ["removed_elsewhere", "unlawful_to_hold", "confidential", "court_order", "lawful_demand"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for bytes removed elsewhere",
);
export const CAPTURE_ITEMS: typeof C.CAPTURE_ITEMS = Object.freeze([ENDED, PAUSED, BYTES_HELD] as const);

/** Raises an item for each request of the caller's own that came to its end, or to a login, in no call of theirs. */
export const endedProducer = (_state: State): ItemProducerSpec => ({
  name: "captures_ended",
  raises: [ENDED],
  read: async () => notWritten("endedProducer"),
});
/** Raises an item for each request paused because its member left, for whoever `captureRequests` shows it to. */
export const pausedProducer = (_state: State): ItemProducerSpec => ({
  name: "requests_paused",
  raises: [PAUSED],
  read: async () => notWritten("pausedProducer"),
});
