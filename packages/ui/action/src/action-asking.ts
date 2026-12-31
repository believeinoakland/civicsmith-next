// Action: a question opened from it, or from one of its letters, in its project, where it has one.

import { act, field, form, layout, said, thing, together, type View } from "@civicsmith/ui-shell";
import type { Action, ActionView } from "./action-seen.ts";
import { nowNaming, whomIn } from "./naming.ts";
import { OPS } from "./ops.ts";
import { courtBefore, note, space, worded } from "./parts.ts";

/** Writing the question. The action is where it comes from, and nothing it says is evidence in it. */
// canon:2f9qtn — An action is never a leg
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export function asking(
  view: ActionView,
  { action, project }: Pick<Action, "action" | "project">,
  entry: string | null,
): View {
  const { memory, readings, remember } = view;
  const of = `ask-${entry ?? "action"}`;
  const before = courtBefore(readings.court, OPS.askFromAction.name);
  const whom = whomIn(view, of);
  if (memory.asked?.of === of) {
    const { question } = memory.asked;
    return layout(
      "box",
      said("screen.action.asked"),
      space,
      thing({
        kind: "question",
        id: question,
        name: said("screen.action.asked-open"),
        card: [said("screen.find.kind-question")],
      }),
    );
  }
  return form(
    note(said("screen.action.ask-says")),
    project === null ? note(said("screen.action.ask-no-project")) : null,
    field({
      name: of,
      label: "screen.action.ask-words",
      help: "screen.action.ask-help",
      takes: "lines",
      most: 500,
      ownWords: true,
      paused: (words) => remember({ naming: nowNaming(memory.naming, of, "words", words) }),
    }),
    whom.shown,
    before.note,
    act(OPS.askFromAction, {
      key: of,
      label: "screen.action.ask-open",
      args: (given) => {
        const words = given.typed(of);
        return words.trim() === ""
          ? { missing: "screen.action.ask-needed" }
          : {
              from: { action: String(action), entry },
              asks: worded(words),
              acknowledged: whom.meant(given),
            };
      },
      ...whom.onRefused,
      ...before.after,
      then: ({ written: { question } }) => remember({ naming: null, asked: { question: String(question), of } }),
    }),
  );
}

/** What stands above everything else while a date passed with nothing recorded: that the silence may be worth asking
 *  about, and the way to do it. */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
export const askingOfSilence = (view: ActionView, action: Action): View =>
  together(said("screen.action.silence-says"), asking(view, action, null));

/** What stands there while a date passed with a reply recorded: that a member says whether it brought what was due. */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
export const askingOfReply = (): View => said("screen.action.replied-says");
