// The words of the page that a member reads where a file for a lawyer isn't given, as the main program is built with them:
// it can't hold every word, which would bring over a megabyte into it.
import type { FileRefusedCode, FileRefusedWords } from "@civicsmith/app-plane";
import { refusalWords, type ScreenWordKey, say } from "@civicsmith/edge-words";

const AGAIN: ScreenWordKey = "screen.hold.file-refused-again";
/** A refusal's words, as a screen says them; of a code of the program's own door what the screens say is so, and to try
 *  again, since what they say besides is of a page that asks again by itself. */
const HAVE: Readonly<Record<FileRefusedCode, ScreenWordKey | null>> = {
  ...{ arguments_malformed: null, not_a_session: null, file_part_unknown: null },
  ...{ taking_unknown: null, not_yours_to_download: null, taking_not_open: null, taking_over: null },
  ...{ own_file_unknown: null, own_file_not_ready: null, own_file_over: null },
  ...{ credential_malformed: null, credential_unknown: null, credential_expired: null, credential_revoked: null },
  request_malformed: "screen.shell.request-malformed",
  origin_refused: "screen.shell.origin-refused",
  path_unknown: "screen.shell.path-unknown",
  being_put_back: "screen.shell.being-put-back",
  not_started: "screen.shell.not-started",
  failed: "screen.shell.failed",
};
const saidOf = (code: string, key: ScreenWordKey | null): readonly [says: string, next: string] => {
  if (key !== null) return [say(key), say(AGAIN)];
  const { says, next } = refusalWords({ code });
  return [say(says), say(next)];
};

// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export const FILE_REFUSED_WORDS: FileRefusedWords = {
  title: say("screen.hold.file-refused"),
  codes: Object.fromEntries(
    Object.entries(HAVE).map(([code, key]) => [code, saidOf(code, key)]),
  ) as FileRefusedWords["codes"],
  back: say("screen.hold.file-refused-back"),
};
