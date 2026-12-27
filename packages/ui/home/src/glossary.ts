// The glossary: what the words and marks of these screens mean, all in one place. A mark's name and meaning, and what a
// state is called, are those that stand wherever it is met.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import {
  heading,
  layout,
  type Phrase,
  paragraph,
  row,
  type Screen,
  said,
  section,
  strong,
  subsection,
  tag,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { AT, sentences } from "./parts.ts";

type Nothing = Record<never, never>;
/** A word, and what it means. */
type Entry = readonly [name: Phrase, ...means: Phrase[]];

/** A fixed term by the place of its keys (`WordKey` of `edge/words` gives their forms). */
const term = (place: string): Entry => [`${place}.name` as WordKey, `${place}.means` as WordKey];

const MONEY: readonly Entry[] = [
  ["screen.glossary.acfr", "screen.glossary.acfr-means"],
  ["screen.glossary.cafr", "screen.glossary.cafr-means"],
  ["screen.glossary.gpf", "screen.glossary.gpf-means"],
  ["screen.glossary.fy", "screen.glossary.fy-means"],
];
const HONEST: readonly Entry[] = [
  ["screen.document.fingerprint", "screen.document.fingerprints-means", "screen.document.fingerprint-says"],
  ["screen.glossary.timestamp", "screen.glossary.timestamp-means"],
  ["screen.glossary.signature", "screen.glossary.signature-means"],
  ["screen.glossary.manifest", "screen.glossary.manifest-means"],
  ["screen.glossary.provenance", "screen.glossary.provenance-means"],
];

/** Every mark, by what it is there to say. */
const MARKS: readonly (readonly [title: Phrase, entries: readonly Entry[]])[] = [
  [
    "screen.glossary.how-sure",
    [
      ["screen.glossary.grade", "screen.glossary.grade-means", "mark.grade.A.means" as WordKey],
      term("mark.scale.capture"),
      term("mark.scale.connection"),
      term("mark.scale.testimony"),
      term("mark.strength"),
    ],
  ],
  [
    "screen.glossary.not-known",
    [
      term("mark.gap.undetermined"),
      term("mark.gap.withheld"),
      term("mark.gap.unrated"),
      term("mark.gap.nobody"),
      term("mark.gap.refused"),
    ],
  ],
  [
    "screen.glossary.whose",
    [
      term("mark.origin.machine"),
      term("mark.hint"),
      term("mark.hunch"),
      term("mark.origin.search"),
      term("mark.origin.elsewhere"),
      term("mark.origin.unevaluated"),
      term("mark.origin.accepted"),
      term("mark.origin.flagged"),
    ],
  ],
  [
    "screen.glossary.who-sees",
    [
      term("mark.band"),
      term("mark.path.working"),
      term("mark.path.shared-for-review"),
      term("mark.path.published"),
      term("mark.outward"),
    ],
  ],
  [
    "screen.glossary.waits",
    [term("mark.kind.to_do"), term("mark.kind.noticed"), term("mark.kind.status"), term("mark.due")],
  ],
  [
    "screen.glossary.weights",
    [
      term("mark.dots"),
      term("weight.reasoned"),
      term("weight.terminal"),
      term("weight.attested"),
      term("weight.irreversible"),
      term("mark.never-undone"),
    ],
  ],
];

/** What each state of a thing means, and what can be done with it then. */
// canon:pe961d — One design language, and what each state means is defined once
const STATES: readonly (readonly [title: Phrase, entries: readonly Entry[]])[] = [
  [
    "screen.glossary.of-document",
    [
      [codeWord("find", "awaiting_review"), "screen.glossary.awaiting-review"],
      ["screen.glossary.vouched", "screen.glossary.vouched-means"],
      [codeWord("review", "set_aside"), "screen.glossary.document-aside"],
      ["screen.glossary.retired", "screen.document.retired", "screen.document.retired-says"],
    ],
  ],
  [
    "screen.glossary.of-question",
    [
      [codeWord("inquiry", "surfaced"), "screen.glossary.surfaced"],
      [codeWord("inquiry", "open"), "screen.glossary.open"],
      [codeWord("inquiry", "concluded"), "screen.glossary.concluded"],
      [codeWord("inquiry", "deferred"), "screen.glossary.deferred"],
      [codeWord("inquiry", "dismissed"), "screen.glossary.dismissed"],
      [codeWord("inquiry", "divided"), "screen.glossary.divided"],
    ],
  ],
  [
    "screen.glossary.of-action",
    [
      [codeWord("action", "planned"), "screen.glossary.planned"],
      [codeWord("action", "active"), "screen.glossary.active"],
      [codeWord("action", "awaiting"), "screen.glossary.awaiting"],
      [codeWord("action", "resolved"), "screen.glossary.resolved"],
      [codeWord("action", "abandoned"), "screen.glossary.abandoned"],
    ],
  ],
  [
    "screen.glossary.of-anything",
    [
      [codeWord("find", "flagged"), "screen.glossary.flagged"],
      ["screen.find.only-watched", "screen.glossary.watched"],
    ],
  ],
];

const meaning = (...means: readonly Phrase[]): View | null => sentences(...means.map((one) => said(one)));
const terms = (entries: readonly Entry[]): View =>
  layout("sheet", ...entries.map(([name, ...means]) => row({ words: strong(said(name)), beneath: meaning(...means) })));
const states = (entries: readonly Entry[]): View =>
  layout(
    "sheet",
    ...entries.map(([name, ...means]) => row({ mark: tag(name, { as: "plain" }), words: meaning(...means) })),
  );

// canon:d61xqm — Glossary
// canon:4pa5z6 — A term is explained the first time a member meets it, never pushed again, and stays one tap away
export const glossary: Screen<Nothing, Nothing> = {
  id: "glossary",
  at: AT.glossary,
  frame: "working",
  title: "screen.glossary.title",
  place: "settings",
  memory: {},
  asks: () => ({}),
  draw: () =>
    together(
      heading("screen.glossary.purpose", "screen.glossary.title", said("screen.glossary.says")),
      // canon:zngj89 — Anything explained on hover is also reachable by keyboard and by touch
      paragraph(said("screen.glossary.explained")),
      section("screen.glossary.money", terms(MONEY)),
      section("screen.glossary.honest", terms(HONEST)),
      section("screen.glossary.marks", together(...MARKS.map(([title, entries]) => subsection(title, terms(entries))))),
      section(
        "screen.glossary.states",
        together(...STATES.map(([title, entries]) => subsection(title, states(entries)))),
      ),
    ),
};
