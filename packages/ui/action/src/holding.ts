// What a letter, or its receipt, is held as: a document that the record holds, or the member's own account of it; how that
// is chosen, and how it reads.

import { codeWord } from "@civicsmith/edge-words";
import type { Written } from "@civicsmith/slice-action";
import {
  called,
  field,
  type Given,
  gap,
  layout,
  linkBeside,
  type Missing,
  type Phrase,
  type Reading,
  said,
  screenAddress,
  thing,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import type { ActionView, Memory } from "./action-seen.ts";
import { choosingHeld, chosenShown } from "./choosing.ts";
import type { Answer } from "./ops.ts";
import { AT, isUnread, maybe, small, valueOf, worded, wordsOf } from "./parts.ts";

/** A document by the name it came with, else by its address, else as a source not captured is described. */
export function documentNamed(id: string, reading: Reading<Answer<"heldDocument">> | undefined): View {
  const held = valueOf(reading);
  const name = held?.name?.trim() || held?.address || held?.uncaptured || "";
  const shown =
    name !== ""
      ? called(name)
      : said(
          held !== null
            ? "screen.intake.no-name"
            : isUnread(reading)
              ? "screen.action.name-unread"
              : "screen.document.a-document",
        );
  return thing({ kind: "document", id, name: shown, card: [shown, said("screen.intake.document-card")] });
}
/** How something is held: by a document, which may be one the reader may not see, or by a member's own account. */
export const heldSaid = (
  held: { readonly document: string | null } | { readonly account: Pick<Written, "words"> },
  documents: (id: string) => Reading<Answer<"heldDocument">> | undefined,
): View =>
  "account" in held
    ? together(small(said("screen.action.by-account")), wordsOf(held.account))
    : held.document === null
      ? gap("withheld")
      : documentNamed(String(held.document), documents(String(held.document)));

const WORDS = {
  document: ["screen.action.held-document", "screen.action.held-document-means"],
  account: ["screen.action.held-account", "screen.action.held-account-means"],
} as const satisfies Readonly<Record<string, readonly Phrase[]>>;

/** What a screen on which that is chosen reads and keeps. */
export type HoldingView = {
  readonly memory: Pick<Memory, "holding" | "looking">;
  readonly remember: (some: Partial<Pick<Memory, "holding" | "looking">>) => void;
  readonly readings: Pick<ActionView["readings"], "held">;
};
/** Whether it is held by a document or an account, and which; `of` is the form it is for. `onlyDocument`
 *  says why, where a document alone will do, as for what was found elsewhere: it has to be in the record first, so the way
 *  to add it stands there, for the action's `project` where it has one, in another tab, since the form keeps nothing. */
// canon:j7jxx2 — A response is recorded wherever it is found
export function holdingFields(
  view: HoldingView,
  of: string,
  onlyDocument: Phrase | null = null,
  project: string | null = null,
): View {
  const { memory, readings, remember } = view;
  const holding = memory.holding.of === of ? memory.holding : { of, by: "" as const, document: null };
  const by = onlyDocument !== null ? "document" : holding.by;
  return layout(
    "stack",
    onlyDocument !== null
      ? together(
          small(said(onlyDocument)),
          holding.document !== null
            ? null
            : layout(
                "links",
                linkBeside(screenAddress(AT.add, { subject: project }), withIcon("add", said("screen.send.sent-add"))),
              ),
        )
      : field({
          name: `${of}-held`,
          label: "screen.action.held-by-what",
          help: "screen.action.held-help",
          takes: {
            one: (["document", "account"] as const).map((value) => ({
              value,
              words: said(WORDS[value][0]),
              means: WORDS[value][1],
            })),
          },
          atOnce: {
            stands: by,
            choose: (value) =>
              remember({ holding: { of, by: value === "document" ? value : "account", document: holding.document } }),
          },
        }),
    by === "account"
      ? field({
          name: `${of}-account`,
          label: codeWord("action", "account"),
          takes: "lines",
          most: 2_000,
          ownWords: true,
        })
      : by !== "document"
        ? null
        : holding.document !== null
          ? chosenShown(
              `${of}-document`,
              "screen.action.which-document",
              holding.document.name === "" ? said("screen.intake.no-name") : called(holding.document.name),
              null,
              () => remember({ holding: { ...holding, by, document: null } }),
            )
          : choosingHeld({
              name: "document",
              label: "screen.action.which-document",
              help: "screen.action.which-document-help",
              looking: memory.looking,
              look: (looking) => remember({ looking, holding: { ...holding, by } }),
              found: maybe(readings.held),
              choose: ({ id, name }) => remember({ looking: null, holding: { of, by, document: { id, name } } }),
            }),
  );
}
/** What those fields give, or what is missing of it. */
export function heldGiven({ memory }: Pick<HoldingView, "memory">, of: string, { typed }: Given, documentOnly = false) {
  const holding = memory.holding.of === of ? memory.holding : null;
  const by = documentOnly ? "document" : (holding?.by ?? "");
  const missing = (key: Phrase): Missing => ({ missing: key });
  if (by === "") return missing("screen.action.held-needed");
  if (by === "account") {
    const account = typed(`${of}-account`);
    return account.trim() === "" ? missing("screen.action.account-needed") : { held: { account: worded(account) } };
  }
  return holding?.document == null
    ? missing("screen.action.document-needed")
    : { held: { document: holding.document.id } };
}
