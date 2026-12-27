// Whether what a member concludes is a finding against an office: the rule and the act that the record holds side by
// side, with what bears on whether the rule applied, and then the question, with neither answer chosen.

import type { OfficeAnswer } from "@civicsmith/slice-basis";
import {
  type Choice,
  called,
  field,
  type Given,
  layout,
  type Missing,
  type Phrase,
  paragraph,
  said,
  state,
  strong,
  subsection,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { quoteOf } from "./citing.ts";
import type { TensionView } from "./contradiction.ts";
import type { Answer } from "./ops.ts";
import { asText, documentAt, line } from "./parts.ts";
import { chosenFor, finder } from "./picking.ts";

type Asked = Answer<"againstOffice">;
type Words = Asked["legs"][number]["rule"];
/** The legs of the version concluded on, by the number each has on the screen. */
type Legs = Answer<"readVersion">["basis"]["legs"];

/** The kinds that an office or a public body is held as. */
export const OFFICE_KINDS = ["office", "body", "institution"] as const;
/** The finder's name for an office that wasn't found. */
export const OFFICE_FINDER = "office";
const NAMES = {
  against: "against-office",
  office: "office-found",
  duty: "office-duty",
  applied: "office-applied",
  did: "office-did",
  cause: "office-cause",
  causeShown: "office-cause-shown",
  effect: "office-effect",
  effectShown: "office-effect-shown",
  action: "office-action",
} as const;

/** What was read for the version concluded on: what is asked, with what the offices found are called; else `null`. */
function askedIn({ readings: { office } }: TensionView) {
  const read = office?.is === "read" ? office.value.each[0] : undefined;
  return read?.is === "read" ? read.value : null;
}
const legsIn = ({ readings: { concludedOn } }: TensionView): Legs => {
  const read = concludedOn.is === "read" ? concludedOn.value.each[0] : undefined;
  return read?.is === "read" ? read.value.basis.legs : [];
};

/** Words in their source's own print with the way to them, or the way to them alone. */
const wordsShown = (title: Phrase, all: Words): View | null =>
  all.length === 0
    ? null
    : layout(
        "box",
        strong(said(title)),
        ...all.map(({ passage, words }) =>
          layout(
            "stack",
            words === null
              ? undetermined(said("screen.contradiction.no-words"))
              : layout("passage", written(asText(words))),
            layout(
              "small",
              passage === null
                ? said("screen.contradiction.office-no-passage")
                : documentAt(asText(passage.document), "screen.document.a-document"),
            ),
          ),
        ),
      );

/** The version's reasons to tick, each by its number and note. */
const reasons = (legs: Legs): readonly Choice[] =>
  legs.map(({ leg, note }, at) => ({
    value: String(leg),
    words: line(
      said({ key: "screen.contradiction.reason-number", values: { number: at + 1 } }),
      note === null ? null : called(quoteOf(note)),
    ),
  }));
const ticks = (name: string, label: Phrase, legs: Legs, help?: Phrase): View =>
  field({ name, label, ...(help !== undefined && { help }), takes: { any: reasons(legs) }, choices: "plain" });
const text = (name: string, label: Phrase, help: Phrase): View =>
  field({ name, label, help, takes: "line", ownWords: true });

/** What a yes names: the office, what it had to do and what it did, and the cause, the effect and the action. */
function whatYesNames(view: TensionView, { offices }: Asked, names: Answer<"labelsOf"> | null): View {
  const legs = legsIn(view);
  return together(
    offices.length === 0
      ? layout("small", said("screen.contradiction.office-none-found"))
      : field({
          name: NAMES.office,
          label: "screen.contradiction.office-which",
          takes: {
            one: offices.map((id) => {
              const label = names?.find((one) => one.id === asText(id))?.label ?? null;
              return { value: asText(id), words: label === null ? called(asText(id)) : called(label) };
            }),
          },
          choices: "plain",
        }),
    finder(view, {
      name: OFFICE_FINDER,
      label: "screen.contradiction.office-another",
      found: view.readings.bodies,
      offers: ({ items }) => items.map(({ id, label }) => ({ id, name: label })),
    }),
    ticks(NAMES.duty, "screen.contradiction.office-duty", legs, "screen.contradiction.office-duty-help"),
    // canon:9bf6xc — A finding against an office never rests on a rule that didn't apply to what the office did
    field({
      name: NAMES.applied,
      label: "screen.contradiction.office-applied",
      takes: { any: [{ value: "applied", words: said("screen.contradiction.office-applied-yes") }] },
      choices: "plain",
    }),
    ticks(NAMES.did, "screen.contradiction.office-did", legs),
    text(NAMES.cause, "screen.contradiction.office-cause", "screen.contradiction.office-cause-help"),
    ticks(NAMES.causeShown, "screen.contradiction.office-cause-shown", legs),
    text(NAMES.effect, "screen.contradiction.office-effect", "screen.contradiction.office-effect-help"),
    ticks(NAMES.effectShown, "screen.contradiction.office-effect-shown", legs),
    text(NAMES.action, "screen.contradiction.office-action", "screen.contradiction.office-action-help"),
  );
}

/** Asks whether it is a finding against an office, where the version concluded on has that asked. */
// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export function askingOfOffice(view: TensionView): View | null {
  const { memory, remember, readings } = view;
  if (memory.version === null) return null;
  return state(readings.office, ({ each: [read] }) =>
    read === undefined
      ? null
      : state(read, ({ given, each: [labels] }) => {
          if (given.asked === false) return null;
          const numbers = legsIn(view).map(({ leg }) => String(leg));
          return subsection(
            "screen.contradiction.office-ask",
            ...given.legs.map(({ leg, rule, act, bears }) =>
              together(
                numbers.includes(String(leg))
                  ? paragraph(
                      said({
                        key: "screen.contradiction.reason-number",
                        values: { number: numbers.indexOf(String(leg)) + 1 },
                      }),
                    )
                  : null,
                layout(
                  "areas",
                  wordsShown("screen.contradiction.office-rule", rule),
                  wordsShown("screen.contradiction.office-act", act),
                ),
                wordsShown("screen.contradiction.office-bears", bears),
              ),
            ),
            given.whole ? null : layout("note", said("screen.contradiction.office-untold")),
            field({
              name: NAMES.against,
              label: "screen.contradiction.office-ask",
              help: "screen.contradiction.office-ask-help",
              takes: {
                one: [
                  { value: "no", words: said("screen.contradiction.office-no") },
                  { value: "yes", words: said("screen.contradiction.office-yes") },
                ],
              },
              choices: "plain",
              atOnce: {
                stands: memory.against ?? "",
                choose: (value) => remember({ against: value === "yes" || value === "no" ? value : null }),
              },
            }),
            memory.against === "yes" ? whatYesNames(view, given, labels?.is === "read" ? labels.value : null) : null,
          );
        }),
  );
}

/** What the member answered, `null` where nothing is asked, or what is missing. */
export function officeAnswered(view: TensionView, given: Given): Missing | { readonly answer: OfficeAnswer | null } {
  const asked = askedIn(view);
  const missing = (phrase: Phrase): Missing => ({ missing: phrase });
  if (asked === null) return missing("screen.contradiction.office-needed");
  if (asked.given.asked === false) return { answer: null };
  const { against } = view.memory;
  if (against === null) return missing("screen.contradiction.office-needed");
  if (against === "no") return { answer: { against: false } };
  const typed = (name: string): string => given.typed(name).trim();
  const [found, other] = [given.chosen(NAMES.office), chosenFor(view.memory, OFFICE_FINDER)?.id ?? null];
  if (found !== null && other !== null && found !== other) return missing("screen.contradiction.office-one-needed");
  const office = found ?? other;
  if (office === null) return missing("screen.contradiction.office-which-needed");
  // canon:wbsmnh — A finding against an office names what the office is measured against
  const [duty, applied] = [given.ticked(NAMES.duty), given.ticked(NAMES.applied).length > 0];
  if (duty.length === 0 || !applied) return missing("screen.contradiction.office-duty-needed");
  const did = given.ticked(NAMES.did);
  if (did.length === 0) return missing("screen.contradiction.office-did-needed");
  const part = (says: string, legs: readonly string[]) => (says === "" ? null : { says, legs });
  const [cause, effect] = [typed(NAMES.cause), typed(NAMES.effect)];
  const [causeShown, effectShown] = [given.ticked(NAMES.causeShown), given.ticked(NAMES.effectShown)];
  if ((cause === "" && causeShown.length > 0) || (effect === "" && effectShown.length > 0))
    return missing("screen.contradiction.office-shown-needed");
  const action = typed(NAMES.action);
  if (action === "") return missing("screen.contradiction.office-action-needed");
  const answer = {
    ...{ against: true as const, office, duty, applied, did },
    ...{ cause: part(cause, causeShown), effect: part(effect, effectShown), action },
  };
  return { answer: answer as OfficeAnswer };
}
