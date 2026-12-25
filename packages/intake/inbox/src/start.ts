// Starting this package.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { Inbox, InboxStart } from "../contract.ts";

/** Answers sources' own handle, by which sources serves what this package passes on. */
export const startInbox = ({ sources }: InboxStart): Outcome<Inbox, never> => ({ ok: true, value: sources });
