// What this package's one op for the assistant tells a model, in English no member reads.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

export const ARCHIVE_SAVING_USE: ModelUse = {
  purpose:
    "Read whether a capture asks a public archive to save its address unless its member chooses otherwise. Asking one tells the public that someone is interested in the address.",
  args: shapes.record("Takes nothing.", {}),
};
