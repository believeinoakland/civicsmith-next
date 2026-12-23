// The words of `tool/browser-capture`'s codes on the team's own page, which receives a copy. The tool's own page has its
// words in `programs.ts`.

import type * as BrowserCapture from "@civicsmith/tool-browser-capture";
import { type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<BrowserCapture.ReceivingEnded | BrowserCapture.CopyKind | BrowserCapture.LeftOutKind>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  provenance: [
    "as_sent",
    "as_shown",
    "scripts",
    "field_entries",
    "hidden",
    "other_origins_frames",
    "media",
    "parts_unread",
  ],
  refusal: ["address_malformed", "address_not_https", "address_not_public", "own_host"],
} as const satisfies Elsewhere<Met>;

export const browserCapture = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    tool_too_old: "The browser tool is older than your team's Civicsmith accepts. Update it in your browser.",
    no_shared_protocol:
      "The browser tool and your team's Civicsmith are too far apart in version to work together. Update the tool, or ask an administrator whether your team's Civicsmith needs an update.",
    copy_too_large: "The copy is larger than this page takes. Save the page or file yourself, and add it as a file.",
    tool_stopped: "The browser tool stopped before the whole copy came.",
    tool_silent: "The browser tool stopped answering. Press it again on the page you want to give.",
    not_as_offered: "What came was not what the browser tool offered, so it was dropped.",
    address_not_judged: "Whether a copy from this address can be taken could not be checked. Try again.",
    you_stopped: "You stopped it.",
  },
  ELSEWHERE,
);
