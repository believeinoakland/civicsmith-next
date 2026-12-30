// Which reading of the question is shown, and what that reading is.

import { codeWord } from "@civicsmith/edge-words";
import {
  called,
  field,
  layout,
  origin,
  paragraph,
  quiet,
  said,
  tag,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { accusesShown } from "./accusing.ts";
import { byWhom, joined, line, projectNamed, space, valueIn, valueOf } from "./parts.ts";
import {
  addressOf,
  isSetAside,
  type Listed,
  projectName,
  type Question,
  type QuestionView,
  type Shown,
  shownOf,
  stanceIn,
} from "./seen.ts";
import { tensionsOn } from "./tension.ts";

const NOW = valueOf(null);

/** Which of the readings is shown. The page shows what is cited as the reading chosen counts it, and one that a member
 *  put out of sight or rejected is left out of the choice, unless it is the one shown. */
// canon:vdg0d2 — Nothing is chosen for a member unseen: any default is visible and changeable at the moment it applies
export function readingChosen(view: QuestionView, shown: Shown): View | null {
  const stands = stanceIn(view)?.stance.stands?.version ?? null;
  // Where the version asked for couldn't be read, it is that one which stands chosen, so that another can be.
  const chosenNow = shown.inPlaceOf === null ? shown.version : (view.memory.reading?.version ?? stands);
  const all = valueIn(view.readings.versions)?.given.items ?? [];
  const versions = all.filter((one) => !isSetAside(one) || addressOf(one) === chosenNow);
  if (versions.length === 0 && shown.version === null) return null;
  const here = versions.filter((one) => {
    const address = addressOf(one);
    return address === chosenNow || address === stands || (!one.hidden && one.state !== "rejected");
  });
  const words = (one: Listed): View =>
    joined(
      [
        called(one.name),
        said(codeWord("inquiry", one.state)),
        addressOf(one) === stands ? said("screen.question.project-stands") : null,
      ],
      " · ",
    );
  return field({
    name: "reading",
    label: "screen.question.reading-shown",
    help: "screen.question.reading-shown-help",
    takes: {
      one: [
        { value: NOW, words: said("screen.question.reading-now") },
        ...here.map((version) => ({ value: valueOf(addressOf(version)), words: words(version) })),
      ],
    },
    choices: "menu",
    atOnce: {
      stands: valueOf(chosenNow),
      choose: (chosen) =>
        view.remember({
          reading: { version: here.map(addressOf).find((address) => valueOf(address) === chosen) ?? null },
          ...{ without: null, rewording: null },
        }),
    },
  });
}

/** What the reading shown says of itself: which account it is, what it claims, who wrote it and where it stands. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function readingIs(view: QuestionView, question: Question, shown: Shown): View | null {
  const { account, claims } = shown;
  if (account === null) return null;
  const { address } = view;
  const stands = stanceIn(view)?.stance.stands ?? null;
  const [claim] = claims;
  return layout(
    "stack",
    account.claim === null
      ? layout("small", said("screen.question.claims-nothing"))
      : paragraph(together(said("screen.question.claims"), space, written(`“${account.claim}”`))),
    accusesShown(view, question, account),
    layout("small", written(account.description)),
    layout(
      "small",
      line(
        tag(codeWord("inquiry", account.state), { as: account.state === "accepted" ? "good" : "plain" }),
        account.by.by === "machine"
          ? origin({ by: "machine", facts: said("screen.question.reading-by-machine") })
          : together(said("screen.question.written-by"), space, byWhom(account.by.member, account.at)),
        address.within !== null && stands?.version === shown.version
          ? together(projectNamed(address.within, projectName(view)), space, said("screen.question.stands-on-this"))
          : null,
      ),
    ),
    account.legLeftBehind ? layout("small", said("screen.question.leg-left-behind")) : null,
    account.regrouped === null
      ? null
      : layout(
          "small",
          quiet(
            together(
              said("screen.question.regrouped"),
              space,
              byWhom(account.regrouped.by, account.regrouped.at),
              called(": "),
              written(`“${account.regrouped.why}”`),
            ),
          ),
        ),
    claim === undefined
      ? null
      : tensionsOn(
          { view, question: String(address.subject) },
          shown,
          shownOf(shown.basis.legs, view.memory.every),
          claim,
          "claim",
        ),
  );
}
