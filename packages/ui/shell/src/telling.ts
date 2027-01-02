// The question at every removal for good: whether what goes tells who a source is. It stands at each, with the same words
// whether or not a litigation hold stands, and nothing of it is read from the program: so nothing here tells that one does.
import { type Content, element, type Phrase, sayIt } from "./view.ts";

/** What the member answers, as the act's request carries it. */
export type Tells = "yes" | "no" | "unknown";
const ANSWERS: readonly (readonly [Tells, Phrase])[] = [
  ["yes", "screen.shell.tells-yes"],
  ["no", "screen.shell.tells-no"],
  ["unknown", "screen.shell.tells-unknown"],
];

/** The question with its three answers, none chosen beforehand. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const tellingAsked = (chosen: Tells | null, id: string, answers: (tells: Tells) => void): Content =>
  element(
    "div",
    { class: "cs-field", "data-tells": true },
    [
      element("p", { id: `${id}-tells` }, [sayIt("screen.shell.tells")]),
      element(
        "div",
        { role: "radiogroup", "aria-labelledby": `${id}-tells`, "aria-describedby": `${id}-tells-why` },
        ANSWERS.flatMap(([tells, label], n): readonly Content[] => [
          element("label", {}, [
            element(
              "input",
              { type: "radio", name: `${id}-tells`, value: tells, checked: chosen === tells, "data-first": n === 0 },
              [],
              { key: tells, on: { change: () => answers(tells) } },
            ),
            { is: "text", text: " " },
            sayIt(label),
          ]),
          { is: "text", text: " " },
        ]),
      ),
      element("span", { class: "help", id: `${id}-tells-why` }, [sayIt("screen.shell.tells-why")]),
    ],
    { key: "tells" },
  );
