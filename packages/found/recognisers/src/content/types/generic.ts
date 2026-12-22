// The type for a document whose kind is not recognized: it reports any substantive difference and declines to describe
// it, which is noisy and honest; guessing what a document means is how a system reassures people about what it has
// not understood.

import type { ContentType } from "../../../contract.ts";
import { event, isMeaningful, worstSignificance } from "../../events.ts";

// canon:t5wfrr — A recognizer that is not certain declines to narrow, and the conservative default applies
export const generic: ContentType = {
  key: "generic",
  version: 1,
  fallback: true,
  watching: "substance",
  detect: () => ({ match: false, confidence: "none" }),
  // It reads no references, so where one was read is not a question it can be asked.
  parse: () => ({ entities: [] }),
  assess() {
    const events = [event("substance_changed")];
    return {
      meaningful: isMeaningful(events),
      significance: worstSignificance(events),
      events,
      confirmed: null,
      why: "substance_changed_undescribed",
    };
  },
};
