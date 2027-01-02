// The question whether what somebody removes bears on a dispute they were told of. It is asked where an act is refused
// since it can't be told whether a litigation hold covers the thing, and only of a member who was told of one: so much the
// program answers them, and nobody else learns by it that a hold stands.
import type { Came, Program } from "./reach.ts";
import { type Content, element, type Phrase, sayIt } from "./view.ts";

const TOLD = "asked_to_keep";
const SAYS = "say_it_bears";

/** A dispute as the member was told of it, and what they answer, `null` until they do. */
type Dispute = { readonly hold: string; readonly says: string; bears: boolean | null };
export type Bearing = readonly Dispute[];

const disputeIn = (one: unknown): readonly Dispute[] => {
  const { hold, dispute } = (one ?? {}) as Readonly<Record<string, unknown>>;
  return typeof hold === "string" && typeof dispute === "string" ? [{ hold, says: dispute, bears: null }] : [];
};
/** The disputes that the member was told of, none chosen for beforehand; or `null` where there is none to ask of, or that
 *  could not be read. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export async function bearingOf(program: Program): Promise<Bearing | null> {
  const came = await program.send(TOLD, {}, null);
  const holds = came.is === "read" ? (came.value as { readonly holds?: unknown } | null)?.holds : null;
  const all = Array.isArray(holds) ? holds.flatMap(disputeIn) : [];
  return all.length === 0 ? null : all;
}

/** What could be an id among everything an act is given: a short text of one piece. */
export function idsIn(args: unknown): readonly string[] {
  const found = new Set<string>();
  const within = (value: unknown): void => {
    if (typeof value === "string") {
      if (value !== "" && value.length <= 200 && !/\s/.test(value)) found.add(value);
    } else if (typeof value === "object" && value !== null) for (const one of Object.values(value)) within(one);
  };
  within(args);
  return [...found].slice(0, 1000);
}

export const isAnswered = (bearing: Bearing): boolean => bearing.every(({ bears }) => bears !== null);
/** Sends what the member answered of everything in `named`: what the act names, and what its refusal said that a hold was
 *  asked over, which an act on a part of something doesn't name. */
export const sayBearing = (program: Program, bearing: Bearing, named: unknown): Promise<Came> =>
  program.send(
    SAYS,
    { of: idsIn(named), holds: bearing.map(({ hold, bears }) => ({ hold, bears: bears === true })) },
    null,
  );

/** The question, with each dispute's sentence and its two answers. */
export const bearingAsked = (bearing: Bearing, id: string, redraw: () => void): Content =>
  element(
    "div",
    { class: "cs-field", "data-bears": true },
    [
      element("p", {}, [sayIt("screen.shell.bears")]),
      ...bearing.map((one, n) => {
        const answer = (bears: boolean, label: Phrase): Content =>
          element("label", {}, [
            element("input", { type: "radio", name: `${id}-bears-${n}`, checked: one.bears === bears }, [], {
              key: bears ? "yes" : "no",
              on: {
                change: () => {
                  one.bears = bears;
                  redraw();
                },
              },
            }),
            { is: "text", text: " " },
            sayIt(label),
          ]);
        return element(
          "div",
          { role: "radiogroup", "aria-labelledby": `${id}-dispute-${n}` },
          [
            element("p", { id: `${id}-dispute-${n}`, class: "rec" }, [{ is: "text", text: one.says }]),
            answer(true, "screen.shell.bears-yes"),
            { is: "text", text: " " },
            answer(false, "screen.shell.bears-no"),
          ],
          { key: one.hold },
        );
      }),
    ],
    { key: "bears" },
  );
