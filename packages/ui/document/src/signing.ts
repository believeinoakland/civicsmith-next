// A member's signed account of how they captured a document. The text is signed in their own browser, by the key it
// keeps for them or one they bring as a file.

import { act, field, fold, form, layout, paragraph, said, type View } from "@civicsmith/ui-shell";
import { keptKey, readKeyFile, SIGNING_WORDS, signWith } from "@civicsmith/ui-signing";
import { OPS } from "./ops.ts";
import type { DocumentView } from "./seen.ts";

/** What a member's signatures on their own statements are declared to be for (`NS_RATIFY` of `found/signatures`). */
const NAMESPACE = "bio-ratify" as const;
/** The text that is signed: `captureAccountStatement` of `found/signatures`, whose value would bring its program to the
 *  browser. The tests hold the two together. */
export const accountText = (capture: string, words: string): string => `bio-capture-account ${capture}\n${words}`;

/** Signing an account of the capture, with what the signature says and what it doesn't. */
// canon:bxjjh5 — An attested act's surface states what the signature asserts and what it does not
export function ownAccount(view: DocumentView, document: string, capture: string | null): View | null {
  const { me, offers, readings } = view;
  if (capture === null || me === null || !offers(OPS.addCaptureAccount)) return null;
  // The fields stand only where the act does: for the member who captured it, as the program says.
  // canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
  const asked = readings.needs.is === "read" ? readings.needs.value : [];
  const own = asked.find(({ op }) => op.name === OPS.addCaptureAccount.name);
  if (own === undefined || own.refusals.some(({ code }) => String(code) === "not_the_capturer")) return null;
  return fold(
    "account",
    "screen.document.sign-account",
    form(
      layout("note", said("screen.document.sign-account-says")),
      field({
        name: "account-words",
        label: "screen.document.account-words",
        help: "screen.document.account-words-help",
        takes: "lines",
        ownWords: true,
      }),
      field({ name: "account-passphrase", label: "screen.document.key-passphrase", takes: "password" }),
      field({
        name: "account-key",
        label: "screen.document.key-file",
        help: "screen.document.key-file-help",
        takes: { file: ".json,application/json" },
      }),
      paragraph(said("screen.document.sign-account-not")),
      act(OPS.addCaptureAccount, {
        on: document,
        label: "screen.document.sign-account",
        reason: "none",
        phone: "larger",
        args: ({ typed }) => {
          const words = typed("account-words").trim();
          if (words === "") return { missing: "screen.document.account-words-needed" };
          // The signature and its key are put in once the member's key has made them.
          return { document, words, signature: "", key: "" };
        },
        first: async (args, given) => {
          const file = given.file("account-key");
          const key = file === null ? keptKey(window, me.member) : await readKeyFile(file);
          if (!key.ok) return { missing: SIGNING_WORDS[key.code] };
          if (key.value === null) return { missing: "screen.document.no-key-here" };
          // A device asks its owner itself, so only a key opened by a passphrase waits for one.
          const { kind } = key.value;
          const passphrase = given.typed("account-passphrase");
          if (kind === "personal" && passphrase === "") return { missing: "screen.document.key-passphrase-needed" };
          const signed = await signWith(
            window,
            key.value,
            kind === "personal" ? { kind, passphrase } : { kind },
            NAMESPACE as never,
            [accountText(capture, args.words)],
          );
          return signed.ok
            ? { ...args, signature: signed.value.signatures[0] ?? "", key: signed.value.key }
            : { missing: SIGNING_WORDS[signed.code] };
        },
      }),
    ),
  );
}
