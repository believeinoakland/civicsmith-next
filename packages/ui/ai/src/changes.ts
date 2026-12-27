// Every change to an owner's AI, the newest first, with who made it, when, and at which level.

import { codeWord } from "@civicsmith/edge-words";
import type { AiAccountId } from "@civicsmith/slice-ai-accounts";
import { type Ask, called, layout, list, look, moment, press, said, strong, type View } from "@civicsmith/ui-shell";
import type { PageOf } from "./limits.ts";
import { type Answer, OPS } from "./ops.ts";
import { line, memberNamed } from "./parts.ts";

export type Changes = Answer<"aiChanges">;
/** Where each page before this one ended, the first having begun at the newest. */
export type Turned = readonly NonNullable<Changes["next"]>[];

const PAGE = 25;
/** Asks for the page of changes that the member turned to. */
export const askChanges = (of: PageOf, turned: Turned): Ask<Changes> =>
  look(OPS.aiChanges, { of, after: turned.at(-1) ?? null, limit: PAGE });

/** One page of them. `nameOf` says what an account is called, `null` where it isn't known here. */
// canon:a77h97 — AI providers
// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
export function changesPart(
  { changes, next }: Changes,
  of: PageOf,
  turned: Turned,
  turn: (to: Turned) => void,
  nameOf: (account: AiAccountId) => string | null,
): View {
  return layout(
    "stack",
    changes.length === 0
      ? layout("note", said("screen.ai.changes-none"))
      : list(
          changes.map(({ by, at, what, account }) =>
            line(
              memberNamed(by),
              said(codeWord("ai-accounts.ai-change.what", what)),
              account === null ? null : strong(called(nameOf(account) ?? account)),
              moment(at),
              said(codeWord("ai-accounts.account-owner.kind", of.kind)),
            ),
          ),
        ),
    turned.length === 0 && next === null
      ? null
      : layout(
          "acts",
          turned.length === 0
            ? null
            : press({
                label: "screen.ai.changes-newer",
                means: "screen.ai.changes-newer-means",
                tone: "quiet",
                does: () => turn(turned.slice(0, -1)),
              }),
          next === null
            ? null
            : press({
                label: "screen.ai.changes-older",
                means: "screen.ai.changes-older-means",
                tone: "quiet",
                does: () => turn([...turned, next]),
              }),
        ),
  );
}
