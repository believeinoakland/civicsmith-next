// What the things a counsel packet names are called: on its page, where a name leads to the thing, and in its file, which
// holds plain text.

import { codeWord, findWord } from "@civicsmith/edge-words";
import type { FaceLine } from "@civicsmith/slice-filings";
import {
  called,
  type Phrase,
  type Reading,
  said,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import type { Finding, Holds, Matter, More } from "./counsel-seen.ts";
import { questionOf } from "./counsel-seen.ts";
import { documentCalled, documentNamed } from "./holding.ts";
import { type Bit, editionMoved, namedHere, outsideNamed, outsideToCome } from "./outgoing.ts";
import { isUnread, joined, maybe, subjectNamed, valueOf } from "./parts.ts";

const labelIn = (labels: More["labels"], id: string): string | null =>
  valueOf(labels)?.find((one) => String(one.id) === id)?.label ?? null;
const normIn = ({ norms }: More, id: string) => valueOf(norms)?.find((one) => one.id === id)?.name ?? null;
/** What a name reads where it isn't told: that it couldn't be read, or what kind of thing it is. */
const orKind = (reading: Reading<unknown> | undefined, kind: Phrase): View =>
  said(isUnread(reading) ? "screen.action.name-unread" : kind);

export function questionNamed(more: More, id: string): View {
  const reading = more[`question:${id}`];
  const words = valueOf(reading)?.words;
  const name = words === undefined ? orKind(reading, "screen.find.kind-question") : written(words);
  return thing({ kind: "question", id, name, card: [name, said("screen.find.kind-question")] });
}
/** A determination, which has no name of its own, by the office whose act it judges. */
export function determinationNamed(more: More, id: string): View {
  const what = said("screen.start-action.a-determination");
  const name = thing({ kind: "determination", id, name: what, card: [what] });
  const reading = more[`determination:${id}`];
  const told = valueOf(reading);
  return told === null
    ? isUnread(reading)
      ? together(name, called(": "), said("screen.action.name-unread"))
      : name
    : together(name, called(": "), subjectNamed(told.more.labels, String(told.given.determination.act.office)));
}
export function normNamed(more: More, id: string): View {
  const held = normIn(more, id);
  const name = held === null ? orKind(more.norms, "screen.standard.title") : called(held.citation);
  return thing({ kind: "norm", id, name, card: [name, said("screen.standard.title")] });
}
/** A document by its name: as it was read by itself; or, of one that only shows a happening, of which there may be a
 *  thousand, as it was read with the others. */
export function documentIn(more: More, id: string): View {
  const own = more[`document:${id}`];
  const name = own === undefined ? namedHere(more, id) : undefined;
  return name === undefined
    ? documentNamed(id, own ?? (outsideToCome(more, id) as Reading<never> | undefined))
    : documentCalled(id, name);
}
export const matterNamed = (more: More, { is, id }: Pick<Matter, "is" | "id">): View =>
  is === "question" ? questionNamed(more, id) : determinationNamed(more, id);

/** The reading of a question that was asked for by itself, or with a determination that rests on it. */
const questionWithin = (more: More, id: string) => {
  const all = [
    more[`question:${id}`],
    ...Object.entries(more).flatMap(([key, reading]) =>
      key.startsWith("determination:")
        ? [valueOf(reading as More[`determination:${string}`])?.more[`question:${id}`]]
        : [],
    ),
  ];
  return all.find((one) => one?.is === "read") ?? all.find(isUnread);
};
/** Something established that a statement or a determination rests on: where it was published or checked, or whose it is,
 *  and what it says where that is known, or that it couldn't be read. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function findingBits(more: More, finding: Finding): readonly Bit[] {
  const id = questionOf(finding);
  const reading = id === null ? undefined : questionWithin(more, id);
  const words = valueOf(reading)?.words ?? null;
  const where: readonly Bit[] =
    finding.from === "held"
      ? [{ word: "screen.send.finding-held" }, { at: String(finding.checkedAt) }]
      : finding.from === "accepted"
        ? [
            { word: "screen.send.finding-accepted" },
            ...(finding.work === null ? [] : [{ name: String(finding.work.team) }]),
          ]
        : [
            {
              word: {
                key: "screen.send.finding-published",
                values: { case: String(finding.at.case), edition: finding.at.edition },
              },
            },
            ...(finding.movedFrom === undefined ? [] : [{ word: editionMoved(finding.movedFrom, finding.at.edition) }]),
          ];
  return words !== null
    ? [...where, { name: "—" }, { theirs: words }]
    : isUnread(reading)
      ? [...where, { name: "—" }, { word: "screen.brief-counsel.words-unread" }]
      : where;
}

type Happened = Holds["chronology"]["whatTheyDid"][number];
const SOURCES: Readonly<Record<string, Phrase>> = {
  time: "screen.timeline.from-events",
  money: "screen.timeline.from-money",
  steps: "screen.timeline.from-steps",
  published: "screen.timeline.from-published",
};
/** What the team published, by what stands on its docket. */
const PUBLISHED: Readonly<Record<string, Phrase>> = {
  edition_published: "screen.timeline.edition-published",
  response_received: "screen.timeline.response-received",
};
/** What a happening is, by its owner's word for it, else by where it comes from. */
export const happenedWord = ({ kind, source }: Happened): Phrase =>
  (source === "published"
    ? (PUBLISHED[kind] ?? findWord(`public-docket.entry-body.kind.${kind.replace(/^entry_/, "")}`)?.key)
    : findWord(`${source}.${kind}`)?.key) ??
  SOURCES[source] ??
  "screen.timeline.from-elsewhere";
const concerned = ({ concerns }: Happened): readonly string[] =>
  concerns.map(String).filter((id) => id.startsWith("ENT-"));
/** A happening: what it is, whom it concerns, and the documents that show it. */
export const happenedSaid = (more: More, one: Happened): View => {
  const name = said(happenedWord(one));
  const who = concerned(one);
  return together(
    one.source === "time" ? thing({ kind: "event", id: String(one.id), name, card: [name] }) : name,
    who.length === 0 ? null : together(called(": "), joined(who.map((id) => subjectNamed(maybe(more.labels), id)))),
  );
};
export const documentsOf = ({ cites }: Happened): readonly string[] => [
  ...new Set(cites.map(({ document }) => String(document))),
];

/** What each thing is called in words alone, where no name is a link: what `unnamed` gives where no name was read, which
 *  is its id where nothing else is said. */
export const inFile = (
  more: More,
  unnamed: (id: string, reading: Reading<unknown> | undefined) => string = (id) => id,
) => {
  const question = (id: string): string => {
    const reading = questionWithin(more, id);
    return valueOf(reading)?.words ?? unnamed(id, reading);
  };
  const entity = (id: string): string => labelIn(more.labels, id) ?? unnamed(id, more.labels);
  const document = (id: string): string => outsideNamed(more, id) ?? unnamed(id, outsideToCome(more, id));
  const determination = (id: string): readonly Bit[] => {
    const reading = more[`determination:${id}`];
    const told = valueOf(reading);
    const office = told === null ? null : labelIn(told.more.labels, String(told.given.determination.act.office));
    return [
      { word: "screen.start-action.a-determination" },
      { name: office === null ? unnamed(id, told === null ? reading : told.more.labels) : `${office} (${id})` },
    ];
  };
  return {
    ...{ question, entity, document, determination },
    action: (id: string): string =>
      valueOf(more[`action:${id}`])?.action.name.words ?? unnamed(id, more[`action:${id}`]),
    norm: (id: string): string => normIn(more, id)?.citation ?? unnamed(id, more.norms),
    concerned: (one: Happened): readonly string[] => concerned(one).map(entity),
  };
};

/** Why a day that a deadline runs from isn't there. */
export const dayUntold = (): View => undetermined(said("screen.brief-counsel.day-untold"));
type Stated = Extract<Holds["matters"][number], { readonly determination: unknown }>["states"][number];
/** Why Civicsmith states nothing of a rule here, which is told in place of any outcome. */
export const whyNone = ({ why }: Stated): Phrase => codeWord("action", why ?? "not_stated");

/** What its action has at stake here, and what has to be said of what the packet rests on. */
export const disclosedLines = ({ stake, discloses }: Holds): readonly FaceLine[] => [
  ...(stake === null ? [] : [{ line: "stake" as const, says: stake }]),
  ...discloses.map((what) => ({ line: "discloses" as const, what })),
];
