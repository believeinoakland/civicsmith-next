// How final a register's file is, as a member finds its source say it: asked for with the source's words and where they
// stand, and taken back.

import { codeWord } from "@civicsmith/edge-words";
import type { FileSettled } from "@civicsmith/slice-register-list";
import { field, fold, type Given, layout, type Missing, said, type View } from "@civicsmith/ui-shell";
import { choosing } from "./choosing.ts";
import { orNull } from "./parts.ts";
import { missing, passageFor, type RegistersView } from "./registers-seen.ts";

export type StandingSaid = FileSettled["standing"];
const STANDINGS = ["partial", "preliminary", "final", "amended", "undetermined"] as const;
/** What a member chooses to say nothing of it, so that a choice made by mistake can be taken back. */
const NOT_LOOKED = "not_looked";
const TAKEN_BACK = "withdrawn";
const PLACES = ["headings", "name", "address", "line", "document"] as const;

/** The fields by which a member says how final a file's source calls it, by the file's fields' name (`name`); and takes
 *  back what one said, where one did (`isSaid`). Nothing is chosen beforehand. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function standingAsked({ memory, readings, remember }: RegistersView, name: string, isSaid: boolean): View {
  const passage = passageFor(name);
  return fold(
    `${name}-standing-asked`,
    "screen.registers.standing-otherwise",
    layout(
      "stack",
      field({
        name: `${name}-standing`,
        label: "screen.registers.standing-asked",
        help: "screen.registers.standing-asked-help",
        takes: {
          one: [
            ...STANDINGS.map((standing) => ({ value: standing, words: said(codeWord("calc.standing", standing)) })),
            { value: NOT_LOOKED, words: said("screen.find-in.money-standing-not-looked") },
            ...(isSaid ? [{ value: TAKEN_BACK, words: said("screen.registers.standing-back") }] : []),
          ],
        },
        choices: "menu",
      }),
      field({
        name: `${name}-standing-words`,
        label: "screen.find-in.money-standing-words",
        help: "screen.find-in.money-standing-words-help",
        takes: "line",
      }),
      field({
        name: `${name}-standing-in`,
        label: "screen.registers.standing-in",
        takes: {
          one: PLACES.map((place) => ({ value: place, words: said(codeWord("register-list.passage", place)) })),
        },
        choices: "menu",
      }),
      field({
        name: `${name}-standing-line`,
        label: "screen.registers.standing-line",
        help: "screen.registers.standing-line-help",
        takes: "line",
      }),
      choosing({
        name: passage,
        label: "screen.registers.standing-passage",
        help: "screen.registers.standing-passage-help",
        chosen: memory.passages[name] ?? null,
        looking: memory.looking,
        found: readings.looked,
        look: (looking) => remember({ looking }),
        choose: (chosen) => remember({ looking: null, passages: { ...memory.passages, [name]: chosen } }),
      }),
    ),
  );
}

/** What the member says of it as the fields stand, `null` where nothing; or what is missing of it. */
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export function standingGiven(
  { memory }: RegistersView,
  { chosen, typed }: Given,
  name: string,
): Missing | { readonly standing: StandingSaid } {
  const standing = STANDINGS.find((one) => one === chosen(`${name}-standing`)) ?? null;
  const words = orNull(typed(`${name}-standing-words`));
  if (standing === null || standing === "undetermined") {
    if (words !== null) return missing("screen.registers.standing-needed");
    if (standing !== null) return { standing: { standing } };
    return { standing: chosen(`${name}-standing`) === TAKEN_BACK ? TAKEN_BACK : null };
  }
  if (words === null) return missing("screen.registers.standing-words-needed");
  const place = PLACES.find((one) => one === chosen(`${name}-standing-in`)) ?? null;
  if (place === null) return missing("screen.registers.standing-in-needed");
  if (place === "line") {
    const line = Number(typed(`${name}-standing-line`).trim());
    return Number.isSafeInteger(line) && line > 0
      ? { standing: { standing, words, passage: { in: place, line } } }
      : missing("screen.registers.standing-line-needed");
  }
  if (place !== "document") return { standing: { standing, words, passage: { in: place } } };
  const passage = memory.passages[name] ?? null;
  if (passage === null || passage.place === null) return missing("screen.registers.standing-passage-needed");
  return {
    standing: {
      standing,
      words,
      passage: { in: place, document: passage.id, place: passage.place } as Extract<
        StandingSaid,
        { readonly words: string }
      >["passage"],
    },
  };
}
