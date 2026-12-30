// The file of a counsel packet that a member hands over: all that the version holds in plain words, its marks on every part
// of it, and at the foot the exact text that the stamp is of, so that whoever gets it can check it.

import { codeWord } from "@civicsmith/edge-words";
import type { Phrase } from "@civicsmith/ui-shell";
import { disclosedLines, documentsOf, findingBits, happenedWord, inFile } from "./counsel-named.ts";
import type { Holds, More, Packet } from "./counsel-seen.ts";
import type { DueTold } from "./due.ts";
import type { Answer } from "./ops.ts";
import { type Bit, dueBits, exhibitLine, inParts, lineTold, plain, printed, stamped } from "./outgoing.ts";
import { draftWord, isUnread } from "./parts.ts";
import { blankSaid } from "./text-parts.ts";
import { type Blank, isDocument, isEntity, sourcesOf } from "./text-seen.ts";

type Line = readonly Bit[];
const word = (given: Phrase): Bit => ({ word: given });
/** What a value is, before it. */
const label = (given: Phrase): Bit => ({ name: `${plain(given)}:` });
const theirs = ({ words }: { readonly words: string | null }): Bit => ({ theirs: words });
const item = (...bits: Line): Line => [{ name: "-" }, ...bits];
const under = (...bits: Line): Line => [{ name: "   " }, ...bits];

/** What each thing is called here: where its name couldn't be read, its id and that it couldn't. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
const namesIn = (more: More) =>
  inFile(more, (id, reading) => (isUnread(reading) ? `${id} (${plain("screen.brief-counsel.name-unread")})` : id));
/** Under words that began as the assistant's draft, that they did. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
const drafted = (words: Holds["theories"][number]["says"]): readonly Line[] => {
  const mark = draftWord(words);
  return mark === null ? [] : [under(word(mark))];
};
/** What filled a blank of a template: what the record holds, by its name, or who gave it. */
function filledBy(more: More, blank: Blank): Line {
  if (blank.value === null) return [];
  const { entity, document } = namesIn(more);
  return typeof blank.from === "string"
    ? [word(codeWord("filings.blank-filled.from", blank.from))]
    : [
        word("changed" in blank.from ? "screen.send.from-changed" : "screen.send.from"),
        {
          name: [...new Set(sourcesOf(blank))]
            .map((id) => (isEntity(id) ? entity(id) : isDocument(id) ? document(id) : id))
            .join(", "),
        },
      ];
}

const AXES = ["capture", "connection", "testimony"] as const;
function matter(more: More, one: Holds["matters"][number]): readonly Line[] {
  const named = namesIn(more);
  if ("question" in one) {
    const { question, open, strength } = one;
    return [
      item({ theirs: named.question(String(question)) }),
      under(word(open ? "screen.brief-counsel.still-open" : "screen.brief-counsel.no-longer-open")),
      under(
        ...AXES.flatMap((axis): Line => {
          const { state, letter } = strength[axis];
          if (axis === "testimony" && state === "unrated") return [];
          return [
            word(codeWord("basis", axis)),
            state === "graded"
              ? { name: String(letter) }
              : word(state === "undetermined" ? codeWord("determinations", state) : "screen.letter.no-grade"),
            ...(state === "graded" && strength[axis].sourceWithheld ? [word("screen.project.rests-on-withheld")] : []),
          ];
        }),
      ),
    ];
  }
  const { determination, standing, rests, norms, states } = one;
  return [
    item(...named.determination(String(determination)), word(codeWord("determinations", standing.is))),
    ...(standing.is === "undetermined"
      ? standing.because.map((why) => under(word(codeWord("determinations", why))))
      : []),
    ...(standing.is === "superseded" ? [under(...named.determination(String(standing.by)))] : []),
    // What Civicsmith states goes whole, marked as its own, and no outcome beside it.
    ...norms.flatMap((norm) => [
      under({ name: `${named.norm(String(norm))}:` }),
      ...states
        .filter((told) => String(told.norm) === String(norm))
        .map((told) =>
          told.says === null
            ? under(word(codeWord("action", "not_stated")))
            : under(word("screen.matter.states"), { name: ":" }, { name: told.says }),
        ),
    ]),
    ...rests.map((finding) => under(...findingBits(more, finding))),
  ];
}

const dayOf = ({ when }: Holds["chronology"]["whatTheyDid"][number]): Bit =>
  when === null ? word("screen.timeline.undated") : { name: String(when.value) };
const lane = (more: More, title: Phrase, items: Holds["chronology"]["whatTheyDid"]): readonly Line[] => {
  const named = namesIn(more);
  return [
    [word(title)],
    ...(items.length === 0 ? [under(word("screen.brief-counsel.lane-none"))] : []),
    ...items.map((one) =>
      item(
        dayOf(one),
        word(happenedWord(one)),
        ...named.concerned(one).map((name) => ({ name })),
        ...documentsOf(one).map((id) => ({ name: `[${named.document(id)}]` })),
      ),
    ),
  ];
};

function came(more: More, one: Holds["pressure"][number]): readonly Line[] {
  const named = namesIn(more);
  if ("entry" in one) return [item(word("screen.hold.came-reply"), { name: named.action(String(one.action)) })];
  if ("filing" in one) return [item(word("screen.hold.came-filing"), { name: String(one.case) })];
  const { held } = one;
  return [
    item(word("screen.hold.came-outside")),
    under(
      "account" in held
        ? theirs(held.account)
        : held.document === null
          ? word("screen.brief-counsel.not-shown")
          : { name: named.document(String(held.document)) },
    ),
  ];
}

/** The parts of the file, in the page's order. */
function parts(packet: Packet, holds: Holds, more: More): readonly (readonly [Phrase, readonly Line[]])[] {
  const named = namesIn(more);
  const { chronology, brief } = holds;
  const none = (key: Phrase): readonly Line[] => [[word(key)]];
  const or = (lines: readonly Line[], key: Phrase): readonly Line[] => (lines.length === 0 ? none(key) : lines);
  const isDefense = packet.for === "defense";
  const lines = disclosedLines(holds);
  return [
    [
      "screen.brief-counsel.matters",
      or(
        holds.matters.flatMap((one) => matter(more, one)),
        "screen.brief-counsel.matters-none",
      ),
    ],
    ...(isDefense
      ? ([
          [
            "screen.brief-counsel.challenged",
            or(
              holds.challenged.flatMap(({ statement, findings }) => [
                item(theirs(statement)),
                ...drafted(statement),
                ...findings.map((finding) => under(...findingBits(more, finding))),
              ]),
              "screen.brief-counsel.challenged-none",
            ),
          ],
          [
            "screen.brief-counsel.pressure",
            or(
              holds.pressure.flatMap((one) => came(more, one)),
              "screen.brief-counsel.pressure-none",
            ),
          ],
        ] as const)
      : []),
    [
      "screen.brief-counsel.chronology",
      [
        ...lane(more, "screen.brief-counsel.they-did", chronology.whatTheyDid),
        ...lane(more, "screen.brief-counsel.we-did", chronology.whatWeDid),
        ...(chronology.cut ? none("screen.brief-counsel.chronology-cut") : []),
        ...(chronology.refused.length === 0 ? [] : none("screen.project-dashboard.story-unread")),
      ],
    ],
    [
      "screen.brief-counsel.exhibits",
      [
        holds.standard === null
          ? [word("screen.brief-counsel.standard-none")]
          : [word("screen.send.standard"), { name: holds.standard.says }, { name: holds.standard.accepts.join(", ") }],
        ...or(
          holds.exhibits.map((one) => item(...exhibitLine(one, named.document))),
          "screen.send.exhibits-none",
        ),
      ],
    ],
    [
      "screen.brief-counsel.rules",
      or(
        holds.norms.flatMap(({ norm, pieces }) => [
          item({ name: named.norm(String(norm)) }),
          ...[...new Set(pieces.map(({ document }) => String(document)))].map((id) =>
            under({ name: named.document(id) }),
          ),
        ]),
        "screen.brief-counsel.rules-none",
      ),
    ],
    [
      "screen.brief-counsel.theories",
      or(
        holds.theories.flatMap(({ says, remedy, norms, machine }) => [
          item(word("screen.brief-counsel.candidate"), { name: "—" }, theirs(says)),
          ...(machine ? [] : drafted(says)),
          ...(remedy === null ? [] : [under(word("screen.brief-counsel.remedy"), theirs(remedy))]),
          ...norms.map((norm) => under({ name: named.norm(String(norm)) })),
          ...(machine ? [under(word("screen.action.proposed-machine"))] : []),
        ]),
        "screen.brief-counsel.theories-none",
      ),
    ],
    [
      "screen.brief-counsel.deadlines",
      or(
        holds.deadlines.flatMap(({ rule, citation, of, due }) => [
          item(
            { name: `${rule.replaceAll("_", " ")} (${citation}):` },
            ...(due === null ? [word("screen.brief-counsel.file-day-untold")] : dueBits(due as DueTold)),
          ),
          ...(of === null
            ? []
            : [under(word("screen.brief-counsel.counted-from"), ...named.determination(String(of)))]),
        ]),
        isDefense ? "screen.brief-counsel.deadlines-none-defense" : "screen.brief-counsel.deadlines-none",
      ),
    ],
    ...(lines.length === 0
      ? []
      : ([["screen.brief-counsel.discloses", lines.map((one) => item(...printed(one, named.document)))]] as const)),
    [
      "screen.brief-counsel.brief",
      brief === null
        ? none("screen.brief-counsel.brief-none")
        : "blanks" in brief
          ? [
              [
                word("screen.brief-counsel.brief-template"),
                word({ key: "screen.send.version-n", values: { version: brief.version } }),
              ],
              [theirs(brief)],
              ...brief.blanks.flatMap((one) => [
                item(
                  word(blankSaid(one.name)),
                  one.value === null ? word("screen.brief-counsel.file-blank") : { theirs: one.value },
                ),
                ...(one.value === null ? [] : [under(...filledBy(more, one))]),
              ]),
            ]
          : [[theirs(brief)], ...drafted(brief)],
    ],
    [
      "screen.brief-counsel.organizations",
      or(
        holds.organizations.map(({ name, contacts, reread }) =>
          item(
            { name },
            ...contacts.map(({ how, value }) => ({ name: `${how}: ${value}` })),
            ...(reread ? [] : [word("screen.brief-counsel.not-reread")]),
          ),
        ),
        "screen.brief-counsel.organizations-none",
      ),
    ],
  ];
}

/** Puts it together. The words of a rule stay in the documents that hold them, which are named, since a text may be one
 *  that the team is allowed to keep and not to pass on. It names no member but as the stamp does, and tells neither why a
 *  rule has no statement or a blank no value nor what was removed: as the text that the stamp is of. */
// canon:n7d7y9 — Brief counsel
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function packetFile({ text, stamp }: Answer<"exportPacket">, packet: Packet, holds: Holds, more: More): string {
  const marks = packet.marked.map((mark) => plain(codeWord("counsel-packets", mark)));
  const stampLines = stamped({ stamp }).map(lineTold);
  const { counsel, action, project, tier } = packet;
  return inParts([
    [plain("screen.brief-counsel.file-title"), ...marks],
    stampLines.slice(0, -1),
    [
      lineTold([label("screen.brief-counsel.for"), word(codeWord("counsel-packets", packet.for))]),
      ...(counsel === null
        ? []
        : [
            lineTold([
              label("screen.brief-counsel.counsel"),
              counsel === "expunged"
                ? { theirs: null }
                : { name: [counsel.name, counsel.of, counsel.contact].filter(Boolean).join(", ") },
            ]),
          ]),
      ...(action === null
        ? []
        : [
            lineTold([
              label("screen.action.tier"),
              word(tier === "undetermined" ? codeWord("determinations", tier) : codeWord("case-facts", tier)),
            ]),
          ]),
      lineTold([label("screen.brief-counsel.why"), theirs(packet.why)]),
      lineTold([
        word({ key: "screen.send.version-n", values: { version: packet.version } }),
        { name: [packet.packet, action, project].filter((id) => id !== null).join(", ") },
        { at: String(packet.at) },
      ]),
      ...(holds.gone ? [plain("screen.brief-counsel.gone")] : []),
    ],
    ...parts(packet, holds, more).map(([title, lines]) => [
      `== ${plain(title)} ==`,
      marks.join(" · "),
      ...lines.map(lineTold),
    ]),
    ["—"],
    [...stampLines.slice(-1), plain("screen.letter.stamped-text"), text],
  ]);
}
