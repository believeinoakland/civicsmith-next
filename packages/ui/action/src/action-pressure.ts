// Action: pressure that came with a reply, marked by a member and kept as evidence, apart from the other letters; with the
// ways on from it. And the litigation holds that reach the action.

import { codeWord } from "@civicsmith/edge-words";
import type { PressureShown } from "@civicsmith/slice-action";
import {
  act,
  field,
  form,
  gap,
  layout,
  link,
  type Phrase,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { entriesOf, entryInLine, lettersCut } from "./action-letters.ts";
import type { Action, ActionView, Entry } from "./action-seen.ts";
import { OPS } from "./ops.ts";
import { AT, byAndWhen, courtBefore, note, small, toCounsel, worded, wordsOf } from "./parts.ts";

export const PRESSURES = ["legal", "retaliation", "discrediting", "other"] as const;
type Kind = PressureShown["kind"];
export const isPressure = (given: string | null): given is Kind =>
  (PRESSURES as readonly (string | null)[]).includes(given);
/** The fields by which something is said to be pressure: of what kind, and what the member notes of it. */
export const pressureFields = (of: string, none: Phrase | null = null): View =>
  together(
    field({
      name: `${of}-kind`,
      label: "screen.action.pressure-kind",
      takes: {
        one: [
          ...PRESSURES.map((value) => ({ value, words: said(codeWord("docket.pressure-kind", value)) })),
          ...(none === null ? [] : [{ value: "none", words: said(none) }]),
        ],
      },
      choices: "plain",
    }),
    field({
      name: `${of}-note`,
      label: "screen.action.pressure-note",
      help: "screen.action.pressure-note-help",
      takes: "lines",
      most: 500,
      ownWords: true,
    }),
  );

/** Marking a reply as pressure, or saying that it is none after all. */
// canon:2ch1t7 — Pressure is evidence
export function pressing(view: ActionView, { entry, pressure }: Entry): View {
  const id = String(entry);
  const of = `pressure-${id}`;
  const before = courtBefore(view.readings.court, OPS.markReplyPressure.name);
  const then = (): void => view.remember({ open: null });
  return layout(
    "stack",
    form(
      pressureFields(of),
      before.note,
      act(OPS.markReplyPressure, {
        key: id,
        args: ({ chosen, typed }) => {
          const [kind, words] = [chosen(`${of}-kind`), typed(`${of}-note`)];
          if (!isPressure(kind)) return { missing: "screen.action.pressure-kind-needed" };
          if (words.trim() === "") return { missing: "screen.action.pressure-note-needed" };
          return { entry: id, pressure: { kind, note: worded(words) } };
        },
        ...before.after,
        then,
      }),
    ),
    pressure === null
      ? null
      : act(OPS.markReplyPressure, {
          key: `${id}-none`,
          label: "screen.action.pressure-none",
          tone: "quiet",
          args: () => ({ entry: id, pressure: null }),
          then,
        }),
  );
}

/** The marks that stand, each with who marked it and why, and where to go from it; a legal threat leads to the hold. */
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
// canon:2ch1t7 — Pressure is evidence
export function pressure(view: ActionView, action: Action): View | null {
  const marked = entriesOf(view).filter(({ stands, pressure: one }) => stands && one !== null);
  if (marked.length === 0) return null;
  const isThreat = marked.some(({ pressure: one }) => one?.kind === "legal");
  return section(
    "screen.action.pressure",
    layout(
      "stack",
      layout(
        "sheet",
        ...marked.flatMap((entry) =>
          entry.pressure === null
            ? []
            : [
                row({
                  key: String(entry.entry),
                  words: together(strong(said(codeWord("docket.pressure-kind", entry.pressure.kind)))),
                  beneath: entryInLine(entry),
                  says: together(wordsOf(entry.pressure.note), small(byAndWhen(entry.pressure))),
                }),
              ],
        ),
      ),
      lettersCut(view),
      note(said("screen.action.pressure-says")),
      !isThreat
        ? null
        : together(
            small(said("screen.action.threat-says")),
            layout(
              "acts",
              link(
                screenAddress(AT.hold, { subject: String(action.action) }),
                withIcon("hold", said("screen.action.to-hold")),
                { as: "button" },
              ),
              toCounsel(String(action.action), { as: "button" }),
            ),
          ),
    ),
    { means: "screen.action.pressure-section-means" },
  );
}

/** The holds that reach the action, or that it can't be told whether one does; never "none" on what one reader sees. The
 *  way to them is there for every member, since whoever sees the action may place one. */
// canon:7vkb7r — Litigation hold
// canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
export function held(view: ActionView, action: Action): View | null {
  const to = screenAddress(AT.hold, { subject: String(action.action) });
  if (action.held === false)
    return view.me?.active === true ? layout("links", link(to, withIcon("hold", said("screen.action.to-hold")))) : null;
  const leads = link(to, said("screen.action.to-hold"), { as: "button" });
  return layout(
    "box",
    strong(said(action.held === null ? "screen.action.hold-untold" : "screen.action.on-hold")),
    action.held === null ? undetermined(said("screen.action.hold-untold-why")) : said("screen.action.on-hold-says"),
    state(view.readings.holds, ({ items }) =>
      items.length === 0
        ? null
        : layout(
            "sheet",
            ...items.map((one) =>
              row({
                key: String(one.hold),
                words: wordsOf(one.why),
                beneath: byAndWhen(one),
                says: one.withheld ? gap("withheld") : null,
              }),
            ),
          ),
    ),
    view.me?.active === true ? layout("acts", leads) : null,
  );
}
