// How a member is named in the stamp of what they send: as the team, their project, the name they go by, or their own.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  field,
  type Given,
  type Phrase,
  type ScreenView,
  said,
  together,
  type View,
} from "@civicsmith/ui-shell";

type Me = Pick<ScreenView<unknown, unknown>, "me">;
const LEVELS = ["team", "project", "cover", "name"] as const;

/** The choice of it, `project` only for what is of one. */
export const creditField = ({ me }: Me, hasProject: boolean, label: Phrase, help: Phrase): View =>
  field({
    name: "credit",
    label,
    help,
    takes: {
      one: LEVELS.filter(
        (level) => (level !== "project" || hasProject) && (level !== "cover" || me?.cover != null),
      ).map((value) => ({
        value,
        words:
          value === "cover" || value === "name"
            ? together(
                said(value === "name" ? "screen.case.credit-by-name" : codeWord("basis", value)),
                called(": "),
                called(String(value === "cover" ? me?.cover : me?.member)),
              )
            : said(codeWord("basis", value)),
      })),
    },
    choices: "plain",
  });
/** What was chosen, as an act or a read takes it, or `null` where nothing was. */
export function creditGiven({ me }: Me, { chosen }: Pick<Given, "chosen">) {
  const level = LEVELS.find((one) => one === chosen("credit"));
  if (level === undefined) return null;
  if (level === "team" || level === "project") return { level };
  const name = level === "cover" ? me?.cover : me?.member;
  return name == null ? null : { level, name: String(name) };
}
