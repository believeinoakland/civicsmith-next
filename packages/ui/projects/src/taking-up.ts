// Taking up a question that the assistant raised, on the project's page and on its dashboard: a member's act, by which it
// is asked, and which names whoever the question names.

import { act, form, type View } from "@civicsmith/ui-shell";
import { whomIn } from "./naming.ts";
import { OPS } from "./ops.ts";

/** The act on one question. Whom it names is asked once the program says that it names somebody in no public role. */
// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
export function takingUp(view: Parameters<typeof whomIn>[0], question: string): View {
  const whom = whomIn(view, `take-up-${question}`);
  return form(
    whom.shown,
    act(OPS.takeUpQuestion, {
      key: question,
      label: "screen.project.take-up",
      args: (given) => ({ question, words: null, acknowledged: whom.meant(given) }),
      ...whom.onRefused,
      then: () => view.remember({ naming: null }),
    }),
  );
}
