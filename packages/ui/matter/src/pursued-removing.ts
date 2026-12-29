// Removing for good words that members wrote on an escalation, or on why there is none.

import { codeWord } from "@civicsmith/edge-words";
import { act, field, fold, form, layout, said, together, type View } from "@civicsmith/ui-shell";
import { type MatterView, pursuitOn } from "./matter-seen.ts";
import { OPS } from "./ops.ts";
import { small, space, valueIn, wordsOf } from "./parts.ts";
import type { Escalation, Whether } from "./pursued-seen.ts";
import { groundOf, grounds } from "./removing.ts";

const TEXTS = "pursuit-texts";
/** The form for it, `null` where nobody's words stand there. Each act's words go together, and are named by what was done. */
// canon:2fvj3r — Expunging
export function removingFromPursuit(
  view: MatterView,
  whether: Whether | null,
  escalation: Escalation | null,
): View | null {
  const history = valueIn(pursuitOn(view).history)?.items ?? [];
  // The history is read a page long, and the opening is the oldest of it.
  const isListed = history.some(({ did }) => did === "opened");
  const opened = escalation === null || isListed ? [] : [{ why: escalation.why, did: "opened" as const }];
  const written = [
    ...(whether?.declines ?? []).map(({ why }) => ({ why, words: said("screen.matter.declined-why") })),
    ...[...opened, ...history].flatMap(({ did, why }) =>
      why === null ? [] : [{ why, words: said(codeWord("escalation.escalation-act.did", did)) }],
    ),
  ].filter(({ why }) => why.words !== null);
  if (written.length === 0) return null;
  const { ground } = view.memory;
  return fold(
    "removing-pursuit",
    "screen.matter.remove-pursuit-words",
    form(
      layout("note", said("screen.matter.removing-pursuit-says")),
      field({
        name: TEXTS,
        label: "screen.matter.which-words",
        takes: {
          any: written.map(({ why, words }) => ({
            value: String(why.act),
            words: together(words, space, wordsOf(why)),
          })),
        },
      }),
      grounds(ground, TEXTS, (to) => view.remember({ ground: to })),
      small(said("screen.intake.reason-stays")),
      layout(
        "acts",
        act(OPS.expungeFromEscalation, {
          reason: "asked",
          args: (given) => {
            const texts = given.ticked(TEXTS);
            if (texts.length === 0) return { missing: "screen.project.texts-needed" };
            const why = groundOf(ground, TEXTS, given);
            return "missing" in why ? why : { acts: texts, ...why, reason: given.reason };
          },
          then: () => view.remember({ ground: null }),
        }),
      ),
    ),
  );
}
