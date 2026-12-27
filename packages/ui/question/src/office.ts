// Whether what a member concludes is a finding against an office: the rule and the act that the record holds side by
// side, with what bears on whether the rule applied, and then the question, with neither answer chosen; and an answer that
// was kept, shown with its conclusion.

import { codeWord } from "@civicsmith/edge-words";
import {
  type Choice,
  called,
  empty,
  facts,
  field,
  fold,
  type Given,
  layout,
  link,
  type Missing,
  type Phrase,
  press,
  type RefusalCame,
  said,
  searchBox,
  state,
  strong,
  subsection,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import type { Answer, Takes } from "./ops.ts";
import { asked, documentFor, documentName, joined, space, valueIn } from "./parts.ts";
import {
  knownIn,
  knownOfVersion,
  type Naming,
  type Question,
  type QuestionView,
  type Stance,
  shownOf,
  type Version,
} from "./seen.ts";
import { legNamed } from "./strength.ts";
import { entityNamed, type Known, labelsAsk, placeOf, plainName, quotedWhole, toldOf } from "./targets.ts";

type OfficeAnswer = NonNullable<Takes<"conclude">["againstOffice"]>;
type Asked = Answer<"againstOffice">;
type Words = Asked["legs"][number]["rule"];
type Place = { readonly kind: string; readonly ref: string; readonly page?: number };
const missing = (what: Phrase): Missing => ({ missing: what });

/** The version the member is about to conclude on, once it is read. */
const chosenIn = ({ memory, readings }: QuestionView): Naming<Version> | null => {
  const read = valueIn(readings.concludingOn);
  return read?.given.name === memory.concluding.version ? read : null;
};
const knownOfChosen = (view: QuestionView, version: Naming<Version>, question: string): Known =>
  knownOfVersion(version, question, view.memory.every, view.address.within);

/** The fields' names: of one version alone, since what is ticked is what that version cites. */
const fieldsOf = ({ memory }: QuestionView) => {
  const of = (part: string): string => `office-${part}-${memory.concluding.version}-${memory.done}`;
  return {
    against: of("against"),
    found: of("found"),
    look: of("look"),
    pick: of("pick"),
    duty: of("duty"),
    applied: of("applied"),
    did: of("did"),
    cause: of("cause"),
    causeNone: of("cause-none"),
    causeShown: of("cause-shown"),
    effect: of("effect"),
    effectShown: of("effect-shown"),
    action: of("action"),
  } as const;
};

/** Words in their source's own print, each with where they stand; or the way there alone, where they can't be shown. */
function wordsShown(title: Phrase, all: Words, known: Known, question: string): View | null {
  if (all.length === 0) return null;
  return layout(
    "box",
    strong(said(title)),
    ...all.map(({ passage, words }) => {
      const at = passage as unknown as { readonly document: string; readonly extent?: Place } | null;
      const held = at === null ? undefined : toldOf(known, at.document, "document")?.held;
      const name = held === undefined ? said("screen.document.a-document") : documentName(held);
      return layout(
        "stack",
        words === null
          ? undetermined(said("screen.contradiction.no-words"))
          : layout("passage", quotedWhole(words as unknown as string)),
        layout(
          "small",
          at === null
            ? said("screen.contradiction.office-no-passage")
            : link(
                documentFor(at.document, question),
                at.extent === undefined ? name : together(name, called(", "), placeOf(at.extent)),
              ),
        ),
      );
    }),
  );
}

/** Finding an office by its name, where the one meant isn't among those found. */
function another(view: QuestionView, names: ReturnType<typeof fieldsOf>): View {
  const { memory, readings, remember } = view;
  const { bodies } = memory;
  return layout(
    "stack",
    strong(said("screen.contradiction.office-another")),
    searchBox(
      { name: names.look, label: "screen.contradiction.office-another" },
      press({
        key: "office",
        label: "screen.document.find",
        means: "screen.document.find-means",
        icon: "search",
        does: ({ typed }) => {
          const words = typed(names.look).trim();
          remember({ bodies: words === "" ? null : { words, chosen: null } });
        },
      }),
    ),
    bodies === null
      ? null
      : state(asked(readings.bodies), ({ items, next }) => [
          items.length === 0
            ? empty("screen.document.none-found")
            : field({
                name: names.pick,
                label: "screen.document.choose-one",
                takes: { one: items.map(({ id, label }) => ({ value: String(id), words: called(label) })) },
                choices: "menu",
                atOnce: {
                  stands: bodies.chosen?.id ?? "",
                  choose: (id) => {
                    const one = items.find((each) => String(each.id) === id);
                    remember({
                      bodies: { ...bodies, chosen: one === undefined ? null : { id, name: one.label } },
                    });
                  },
                },
              }),
          next === null ? null : layout("small", said("screen.places.office-right-more")),
        ]),
    bodies?.chosen == null ? null : layout("small", said("screen.document.chosen"), space, called(bodies.chosen.name)),
  );
}

/** What a yes names: the office, what it had to do and what it did, the cause, the effect and the action. */
// canon:nh6ewp — The published form of an obligation-against-act finding
function whatYesNames(view: QuestionView, { offices }: Asked, known: Known, reasons: readonly Choice[]): View {
  const names = fieldsOf(view);
  const { duty } = view.memory.concluding;
  const labels = toldOf(known, labelsAsk(offices).key, "labels")?.labels ?? [];
  const ticks = (name: string, label: Phrase, help?: Phrase): View =>
    field({ name, label, ...(help !== undefined && { help }), takes: { any: reasons }, choices: "plain" });
  const text = (name: string, label: Phrase, help: Phrase): View =>
    field({ name, label, help, takes: "line", ownWords: true });
  const over = duty === null ? [] : reasons.filter(({ value }) => duty.includes(value));
  return layout(
    "stack",
    offices.length === 0
      ? layout("small", said("screen.contradiction.office-none-found"))
      : field({
          name: names.found,
          label: "screen.contradiction.office-which",
          takes: {
            one: offices.map((id) => ({
              value: String(id),
              words: plainName(labels.find((one) => one.id === id)?.label ?? null),
            })),
          },
          choices: "plain",
        }),
    another(view, names),
    // The act was refused: what was named as what the office had to do doesn't bind it.
    duty === null
      ? null
      : layout(
          "note",
          said("screen.question.office-rule-not-binding"),
          over.length === 0 ? null : together(space, joined(over.map(({ words }) => words))),
        ),
    ticks(names.duty, "screen.contradiction.office-duty", "screen.contradiction.office-duty-help"),
    // canon:9bf6xc — A finding against an office never rests on a rule that didn't apply to what the office did
    field({
      name: names.applied,
      label: "screen.contradiction.office-applied",
      takes: { any: [{ value: "applied", words: said("screen.contradiction.office-applied-yes") }] },
      choices: "plain",
    }),
    ticks(names.did, "screen.contradiction.office-did"),
    text(names.cause, "screen.contradiction.office-cause", "screen.question.office-cause-help"),
    field({
      name: names.causeNone,
      label: "screen.contradiction.or",
      takes: { any: [{ value: "none", words: said("screen.question.office-cause-none") }] },
      choices: "plain",
    }),
    ticks(names.causeShown, "screen.contradiction.office-cause-shown", "screen.question.office-cause-shown-help"),
    text(names.effect, "screen.contradiction.office-effect", "screen.contradiction.office-effect-help"),
    ticks(names.effectShown, "screen.contradiction.office-effect-shown"),
    text(names.action, "screen.contradiction.office-action", "screen.contradiction.office-action-help"),
  );
}

/** The question itself, over what the record holds of it. */
function asking(view: QuestionView, question: string, version: Naming<Version>, read: Naming<Asked>): View {
  const { memory, remember } = view;
  const { concluding } = memory;
  const { given } = read;
  const known = knownIn("office", read);
  const cited = { basis: version.given.basis, known: knownOfChosen(view, version, question) };
  const named = (key: string): View => legNamed(cited, key, question);
  const reasons = cited.basis.legs.map(({ leg }) => ({ value: String(leg), words: named(leg) }));
  return layout(
    "stack",
    ...given.legs.map(({ leg, rule, act, bears }) =>
      layout(
        "stack",
        layout("small", said("screen.question.office-from"), space, named(leg)),
        layout(
          "areas",
          wordsShown("screen.contradiction.office-rule", rule, known, question),
          wordsShown("screen.contradiction.office-act", act, known, question),
        ),
        wordsShown("screen.contradiction.office-bears", bears, known, question),
      ),
    ),
    given.whole ? null : layout("note", said("screen.contradiction.office-untold")),
    field({
      name: fieldsOf(view).against,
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
        stands: concluding.against ?? "",
        choose: (value) =>
          remember({
            concluding: { ...concluding, against: value === "yes" || value === "no" ? value : null, duty: null },
          }),
      },
    }),
    concluding.against !== "yes"
      ? null
      : reasons.length > shownOf(cited.basis.legs, memory.every).length
        ? layout(
            "acts",
            press({
              key: "office-all",
              label: "screen.question.write-read-all",
              means: "screen.question.show-rest-means",
              does: () => remember({ every: true }),
            }),
          )
        : whatYesNames(view, given, known, reasons),
  );
}

/** Asks whether it is a finding against an office: openly where the version chosen has that asked, or where whether it
 *  has can't be told; and offered, folded, where it hasn't. */
// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export function askingOfOffice(view: QuestionView, question: string): View | null {
  const { memory, readings } = view;
  const version = chosenIn(view);
  if (memory.concluding.version === null || version === null) return null;
  return state(asked(readings.office), (read) => {
    const body = asking(view, question, version, read);
    return read.given.asked === false
      ? fold("office", "screen.question.office-offer", body)
      : subsection("screen.contradiction.office-ask", body);
  });
}

/** What the member answered, `null` where it isn't asked and they said nothing, or what is missing. */
export function officeAnswered(view: QuestionView, given: Given): Missing | { readonly answer: OfficeAnswer | null } {
  const { memory, readings } = view;
  const read = valueIn(readings.office)?.given ?? null;
  const { against } = memory.concluding;
  if (read === null) return missing("screen.contradiction.office-needed");
  if (against === null) return read.asked === false ? { answer: null } : missing("screen.contradiction.office-needed");
  if (against === "no") return { answer: { against: false } };
  const names = fieldsOf(view);
  const typed = (name: string): string => given.typed(name).trim();
  const [found, other] = [given.chosen(names.found), memory.bodies?.chosen?.id ?? null];
  if (found !== null && other !== null && found !== other) return missing("screen.contradiction.office-one-needed");
  const office = found ?? other;
  if (office === null) return missing("screen.contradiction.office-which-needed");
  // canon:wbsmnh — A finding against an office names what the office is measured against
  const [duty, applied] = [given.ticked(names.duty), given.ticked(names.applied).length > 0];
  if (duty.length === 0 || !applied) return missing("screen.contradiction.office-duty-needed");
  const did = given.ticked(names.did);
  if (did.length === 0) return missing("screen.contradiction.office-did-needed");
  const [cause, effect] = [typed(names.cause), typed(names.effect)];
  const [causeShown, effectShown] = [given.ticked(names.causeShown), given.ticked(names.effectShown)];
  const isUnestablished = given.ticked(names.causeNone).length > 0;
  if (cause === "" ? !isUnestablished : isUnestablished) return missing("screen.question.office-cause-needed");
  if ((cause === "" && causeShown.length > 0) || (effect === "" && effectShown.length > 0))
    return missing("screen.contradiction.office-shown-needed");
  const action = typed(names.action);
  if (action === "") return missing("screen.contradiction.office-action-needed");
  const part = (says: string, legs: readonly string[]) => (says === "" ? null : { says, legs });
  const answer = {
    ...{ against: true as const, office, duty, applied, did },
    ...{ cause: part(cause, causeShown), effect: part(effect, effectShown), action },
  };
  return { answer: answer as OfficeAnswer };
}

/** Asks that what doesn't bind the office be taken out where the act was refused for it, by the leg that the refusal
 *  names. */
// canon:jkdhqp — Otherwise a policy, a commitment included, or a standard is a benchmark, labeled "not binding on" the body
export const askForRule =
  ({ memory, remember }: QuestionView) =>
  ({ code, facts: told = [] }: RefusalCame): void => {
    if (code !== "office_duty_benchmark") return;
    const duty = told.flatMap(({ name, value }) => (name === "leg" && typeof value === "string" ? [value] : []));
    remember({ concluding: { ...memory.concluding, duty } });
  };

// ---- an answer that was kept ----

type Kept =
  NonNullable<Question["conclusion"]>["againstOffice"] | NonNullable<Stance["stance"]["conclusion"]>["againstOffice"];

/** A text of the answer: the member's words, or that they are gone and why. */
const textShown = (text: string | { readonly words: string | null; readonly gone: string | null }): View =>
  typeof text === "string"
    ? written(text)
    : text.words === null
      ? said(codeWord("project-stances", text.gone as "expunged"))
      : written(text.words);

/** The answer kept with a conclusion. A no is shown only where its member said no: one that is withheld, or that nobody
 *  was asked for, says so. Nothing is shown where there was nothing to ask. `named` gives a leg of the version its name. */
// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
export function officeKept(kept: Kept, labels: Answer<"labelsOf">, named: (leg: string) => View): View | null {
  if (kept === null) return null;
  if (kept === "withheld") return layout("small", said("screen.question.office-withheld"));
  if (kept === "not_asked") return layout("small", said(codeWord("basis.office-kept", kept)));
  if (!kept.against) return layout("small", said("screen.question.office-said-no"));
  const legs = (all: readonly string[]): View => joined(all.map(named), "; ");
  const partShown = (part: typeof kept.cause): View | null =>
    part === null
      ? null
      : together(
          textShown(part.says),
          part.legs.length === 0 ? null : together(called(" ("), legs(part.legs), called(")")),
        );
  const cause = partShown(kept.cause);
  const effect = partShown(kept.effect);
  return layout(
    "stack",
    layout("small", strong(said("screen.question.office-said-yes"))),
    facts([
      [
        "screen.question.office",
        entityNamed(kept.office, labels.find(({ id }) => String(id) === kept.office)?.label ?? null),
      ],
      ["screen.contradiction.office-rule", legs(kept.duty)],
      ["screen.contradiction.office-act", legs(kept.did)],
      [
        "screen.contradiction.office-cause",
        cause === null
          ? said("screen.question.office-cause-none")
          : kept.cause?.legs.length === 0
            ? together(cause, space, said("screen.question.office-cause-unshown"))
            : cause,
      ],
      ...(effect === null ? [] : [["screen.contradiction.office-effect", effect] as const]),
      ["screen.contradiction.office-action", textShown(kept.action)],
    ]),
  );
}
