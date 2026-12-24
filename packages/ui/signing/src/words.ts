// The words this package hands to a screen, by their keys in `edge/words`.

import type { ScreenWordKey } from "@civicsmith/edge-words";
import type { SigningRefusal } from "../contract.ts";

export const DEVICE_KEY_NAME: ScreenWordKey = "screen.signing.device-key-name";
export const KEY_ADVICE: ScreenWordKey = "screen.signing.advice";

export const SIGNING_WORDS: Readonly<Record<SigningRefusal, ScreenWordKey>> = {
  passphrase_short: "screen.signing.passphrase-short",
  passphrase_wrong: "screen.signing.passphrase-wrong",
  browser_cannot_sign: "screen.signing.browser-cannot-sign",
  device_keeps_nothing: "screen.signing.device-keeps-nothing",
  kept_key_unreadable: "screen.signing.kept-key-unreadable",
  other_key_kept: "screen.signing.other-key-kept",
  key_file_unreadable: "screen.signing.key-file-unreadable",
  device_unconfirmed: "screen.signing.device-unconfirmed",
  device_cannot_sign: "screen.signing.device-cannot-sign",
  device_key_elsewhere: "screen.signing.device-key-elsewhere",
  device_key_other: "screen.signing.device-key-other",
  text_unsignable: "screen.signing.text-unsignable",
};
