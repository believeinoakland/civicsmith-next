// What a leg rests on, as its row says it: the words of a passage, a finding's claim, a rule, a figure, a duty or a
// connection, each asked of its owner; and what of the two that conflict has to be marked beside it.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import {
  type Ask,
  called,
  each,
  figure,
  link,
  look,
  moment,
  origin,
  type Reading,
  type RemovedFrom,
  said,
  tag,
  taken,
  thing,
  together,
  undetermined,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import {
  byWhom,
  documentFor,
  documentName,
  isObservation,
  joined,
  member,
  space,
  untold,
  valueIn,
  valueOf,
} from "./parts.ts";

export type Leg = Answer<"readQuestion">["basis"]["legs"][number];
/** What an op answers as plain data (`AsData`), each text of which is again said to be one. */
type Plain<T> = T extends string | number | boolean | null
  ? T
  : T extends { readonly charAt: unknown }
    ? string
    : { readonly [Key in keyof T]: Plain<T[Key]> };
export type Target = Plain<Leg["target"]>;
export const targetOf = ({ target }: Pick<Leg, "target">): Target => target as unknown as Target;
type Content = Answer<"readContent">;
type Read = Answer<"readText">;

/** What was read of one thing that legs name. */
export type Told =
  | { readonly of: "content"; readonly content: Content }
  | { readonly of: "document"; readonly held: Answer<"heldDocument"> }
  | { readonly of: "removal"; readonly removal: Answer<"removalTold"> }
  | { readonly of: "words"; readonly read: Read }
  | { readonly of: "observation"; readonly observation: Answer<"readObservation"> }
  | { readonly of: "question"; readonly question: Answer<"readQuestion"> }
  | { readonly of: "published"; readonly page: Answer<"readPublishedFinding"> }
  | { readonly of: "imported"; readonly named: Answer<"editionNamed"> }
  | { readonly of: "rule"; readonly rule: Answer<"readNorm">; readonly words: readonly Reading<Read>[] }
  | { readonly of: "calculation"; readonly calculation: Answer<"readCalculation"> }
  | { readonly of: "duty"; readonly names: Answer<"namesOfObligations"> }
  | { readonly of: "labels"; readonly labels: Answer<"labelsOf"> }
  | { readonly of: "project"; readonly project: Answer<"projectStanding"> }
  | { readonly of: "marks"; readonly marks: Answer<"marksOn"> };

/** Something to be asked of what legs name, by a key that finds its answer again. */
export type Wanted = { readonly key: string; readonly ask: Ask<Told> };

export const projectAsk = (project: string): Wanted => ({
  key: project,
  ask: taken(look(OPS.projectStanding, { project }), (standing) => ({ of: "project" as const, project: standing })),
});
export const documentAsk = (document: string): Wanted => ({
  key: document,
  ask: taken(look(OPS.heldDocument, { document }), (held) => ({ of: "document" as const, held })),
});
/** What is asked of a passage that is there no more: whether its document was removed for good, and by which act. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
const removalKey = (document: string): string => valueOf("removal", document);
const removalAsk = (leg: Leg): readonly Wanted[] => {
  const target = targetOf(leg);
  if (target.kind !== "content" || isObservation(target.document)) return [];
  if (!leg.conditions.some(({ what }) => what === "gone")) return [];
  const { document } = target;
  const ask = taken(look(OPS.removalTold, { document }), (removal) => ({ of: "removal" as const, removal }));
  return [{ key: removalKey(document), ask }];
};
export const questionAsk = (question: string): Wanted => ({
  key: question,
  ask: taken(look(OPS.readQuestion, { question }), (read) => ({ of: "question" as const, question: read })),
});
export const labelsAsk = (ids: readonly string[]): Wanted => ({
  key: valueOf("labels", ...ids),
  ask: taken(look(OPS.labelsOf, { ids }), (labels) => ({ of: "labels" as const, labels })),
});

/** What each published edition says of a finding. */
export const publishedAsk = (question: string): Wanted => ({
  key: valueOf("published", question),
  ask: taken(look(OPS.readPublishedFinding, { question, after: null, limit: PUBLISHED_AT_ONCE }), (page) => ({
    of: "published" as const,
    page,
  })),
});

/** Where a leg's own thing is found among what was read. */
export const keyOf = (target: Target): string => {
  switch (target.kind) {
    case "content":
      return valueOf(target.document, target.address);
    case "inquiry":
      return target.inquiry;
    case "published_case":
      return valueOf("published", target.finding);
    case "imported_finding":
      return valueOf("imported", target.imported, target.finding);
    case "standard":
      return valueOf(target.norm, target.portion);
    case "calculation":
      return target.calculation;
    case "occurrence":
      return target.obligation;
    case "derived_connection":
      return valueOf("labels", target.from, target.to);
  }
};

/** What is asked to say what one leg rests on. */
function wantedOf(target: Target): readonly Wanted[] {
  const key = keyOf(target);
  switch (target.kind) {
    case "content": {
      const { document, address } = target;
      return [
        {
          key,
          ask: taken(look(OPS.readContent, { document, address }), (content) => ({ of: "content" as const, content })),
        },
        isObservation(document)
          ? {
              key: document,
              ask: taken(look(OPS.readObservation, { observation: document }), (observation) => ({
                of: "observation" as const,
                observation,
              })),
            }
          : documentAsk(document),
      ];
    }
    case "inquiry":
      return [questionAsk(target.inquiry)];
    case "published_case":
      return [publishedAsk(target.finding)];
    case "imported_finding": {
      const { imported, finding } = target;
      return [
        {
          key,
          ask: taken(look(OPS.editionNamed, { id: imported, finding }), (named) => ({
            of: "imported" as const,
            named,
          })),
        },
      ];
    }
    case "standard": {
      const { norm, portion } = target;
      return [
        {
          key,
          ask: taken(
            // A portion's words stand in the document that holds the rule's text, and are read there.
            each(look(OPS.readNorm, { norm }), ({ portions }) =>
              portions
                .filter(({ path }) => portion !== null && path === portion)
                .map(({ passage }) =>
                  look(OPS.readText, { document: passage.document, from: { place: passage.extent }, limit: 1 }),
                ),
            ),
            ({ given, each: words }) => ({ of: "rule" as const, rule: given, words }),
          ),
        },
      ];
    }
    case "calculation":
      return [
        {
          key,
          ask: taken(look(OPS.readCalculation, { calculation: target.calculation }), (calculation) => ({
            of: "calculation" as const,
            calculation,
          })),
        },
      ];
    case "occurrence":
      return [
        {
          key,
          ask: taken(look(OPS.namesOfObligations, { ids: [target.obligation] }), (names) => ({
            of: "duty" as const,
            names,
          })),
        },
      ];
    case "derived_connection":
      return [labelsAsk([target.from, target.to])];
  }
}
/** The most published editions that a finding relied on is looked for among. */
const PUBLISHED_AT_ONCE = 50;

/** One side that may conflict with another, as `marksOn` is asked for it. */
export type Side =
  | { readonly passage: { readonly document: string; readonly address: string } }
  | { readonly rule: { readonly norm: string; readonly portion: string } }
  | { readonly claim: { readonly question: string; readonly version: string } }
  | { readonly conclusion: { readonly question: string; readonly project: string } };
/** What of a leg may stand on one side of a contradiction, as `marksOn` is asked for it: a passage, a rule at one of its
 *  portions, or the claim of the version that a finding relied on is read at. */
export function sideOf(leg: Leg): Side | null {
  const target = targetOf(leg);
  const { inherits } = leg;
  if (target.kind === "content") return { passage: { document: target.document, address: target.address } };
  if (target.kind === "standard" && target.portion !== null)
    return { rule: { norm: target.norm, portion: target.portion } };
  if (target.kind === "inquiry" && typeof inherits?.version === "string")
    return { claim: { question: target.inquiry, version: inherits.version } };
  return null;
}
/** The most sides that one asking takes. */
export const MARKED_AT_ONCE = 200;
export const marksKey = (sides: readonly Side[]): string => valueOf("marks", sides.slice(0, MARKED_AT_ONCE));
/** What marks stand on each of these sides, answered in their order. */
// canon:6nq9zr — A stale mark, a qualifier and a tension are read wherever the side is shown, and never written onto it
export const marksAsk = (sides: readonly Side[]): Wanted => ({
  key: marksKey(sides),
  ask: taken(look(OPS.marksOn, { sides: sides.slice(0, MARKED_AT_ONCE) }), (marks) => ({
    of: "marks" as const,
    marks,
  })),
});
/** What is asked to say what things are, nothing twice, and nothing of what contradicts them. */
export const wantedOnly = (targets: readonly Target[]): readonly Wanted[] => [
  ...new Map(targets.flatMap(wantedOf).map((one) => [one.key, one])).values(),
];
/** All that is asked to show these legs, nothing twice; `claims` are the other sides whose marks are wanted with them. */
export function wantedFor(legs: readonly Leg[], claims: readonly Side[]): readonly Wanted[] {
  const all = new Map(
    legs.flatMap((leg) => [...wantedOf(targetOf(leg)), ...removalAsk(leg)]).map((one) => [one.key, one]),
  );
  const sides = sidesOf(legs, claims);
  return [...all.values(), ...(sides.length === 0 ? [] : [marksAsk(sides)])];
}
export const sidesOf = (legs: readonly Leg[], claims: readonly Side[]): readonly Side[] => [
  ...claims,
  ...legs.flatMap((leg) => sideOf(leg) ?? []),
];

/** What was read, found again by its key. */
export type Known = (key: string) => Reading<Told>;
export function knownOf(wanted: readonly Wanted[], readings: readonly Reading<Told>[]): Known {
  const all = new Map(wanted.map(({ key }, at) => [key, readings[at] ?? { is: "waiting" as const }]));
  return (key) => all.get(key) ?? { is: "waiting" };
}
/** The answer of one kind at a key, `null` where it isn't read. */
export function toldOf<Of extends Told["of"]>(known: Known, key: string, of: Of): Extract<Told, { of: Of }> | null {
  const told = valueIn(known(key));
  return told?.of === of ? (told as Extract<Told, { of: Of }>) : null;
}

// ---- how each is said ----

/** A place as the ops answer one: its kind, how a person reads it, its page where it has one, counted from zero, and of
 *  cells their sheet and which they are. */
type Placed = {
  readonly kind: string;
  readonly ref: string;
  readonly page?: number;
  readonly sheet?: string;
  readonly cell?: string;
  readonly range?: string;
};
/** What the reader of a file of one table, as a CSV file is, calls its sheet, which the file itself has no name for. */
const NO_SHEET = "csv";
/** A place as it is said: a page by its number, cells of a file of one table by theirs, any other as its reader names
 *  it. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export const placeOf = ({ kind, ref, page, sheet, cell, range }: Placed): View => {
  if (kind === "document") return said("screen.document.whole");
  if (sheet === NO_SHEET && range !== undefined)
    return said({ key: "screen.document.cells", values: { cells: range } });
  if (sheet === NO_SHEET && cell !== undefined) return said({ key: "screen.document.cell", values: { cell } });
  return page === undefined ? called(ref) : said({ key: "screen.document.page", values: { page: page + 1 } });
};

/** The most characters of a passage that a row shows; the rest is read where the passage stands. */
const QUOTED = 400;
export const quoted = (words: string): View => {
  const plain = words.replace(/\s+/g, " ").trim();
  return plain.length > QUOTED ? written(`“${plain.slice(0, QUOTED).trimEnd()}…”`) : quotedWhole(words);
};
/** Words that a member is about to take over, cite or judge by, to their last one. */
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export const quotedWhole = (words: string): View => {
  const plain = words.replace(/\s+/g, " ").trim();
  return plain === "" ? said("screen.document.no-words") : written(`“${plain}”`);
};
/** The words of a passage as its source has them, or why there are none to show. */
export function wordsOf({ text }: Pick<Content, "text">, show: (words: string) => View = quoted): View {
  if (text.words === null)
    return "membersOnly" in text && text.membersOnly
      ? said("screen.question.words-members-only")
      : undetermined(said(codeWord("content", text.why)));
  return show(text.words);
}

/** What there is to know of words before anybody takes them for the document's own, wherever they were found. */
export type SaidOfWords = Pick<
  Content,
  "hidden" | "machineRead" | "typed" | "wordsWider" | "readInPart" | "useLimit"
> & { readonly envelope: boolean; readonly released: boolean };
/** What is answered of a passage where it is read by itself, and not where it is found. */
type Beyond = Pick<Content, "text" | "attestations" | "releases">;
/** That of a passage marked before. */
export const saidOfContent = (content: Omit<Content, keyof Beyond> & Partial<Beyond>): SaidOfWords => ({
  hidden: content.hidden || (stretchesOf(content.text) ?? []).some(({ hidden }) => hidden),
  machineRead: content.machineRead,
  typed: content.typed,
  wordsWider: content.wordsWider,
  readInPart: content.readInPart,
  useLimit: content.useLimit,
  envelope: (stretchesOf(content.text) ?? []).some(({ says }) => says === "envelope"),
  released: (content.releases ?? []).length > 0,
});
const stretchesOf = (text: Content["text"] | undefined) =>
  text !== undefined && "stretches" in text ? text.stretches : null;

/** What is said of a passage's words beside them: that they stand beside the document's text, are hidden in it or were
 *  read by a machine, that a wider place's were taken, that more stands there than was read, and the limit on their use. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export const besideWords = (of: SaidOfWords): readonly View[] => [
  ...(of.envelope ? [said("screen.document.beside-the-text")] : []),
  ...(of.hidden ? [said("screen.document.hidden")] : []),
  ...(of.machineRead ? [origin({ by: "machine", facts: said("screen.document.machine-read") })] : []),
  ...(of.typed ? [said("screen.question.typed")] : []),
  ...(of.wordsWider ? [said("screen.document.words-wider")] : []),
  ...(of.readInPart ? [said(codeWord("content", "read_in_part"))] : []),
  ...(of.released ? [said("screen.find.was-released")] : []),
  ...(of.useLimit === null
    ? []
    : [
        together(
          said("screen.document.use-limit"),
          space,
          called(of.useLimit.law),
          called(": "),
          written(of.useLimit.words),
        ),
      ]),
];
const beside = (content: Content, leg: Pick<Leg, "readInPart" | "wordsWider">): readonly View[] => {
  const of = saidOfContent(content);
  return besideWords({
    ...of,
    wordsWider: leg.wordsWider || of.wordsWider,
    readInPart: leg.readInPart || of.readInPart,
  });
};

type Edition = Answer<"readPublishedFinding">["published"][number];
/** What was taken from a published edition since, and that something later of its case may be missing here, for whoever
 *  would build on it. */
// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
export const sinceEdition = ({ removed, laterMissing }: Edition): readonly View[] => [
  ...(removed === null
    ? []
    : [
        ...removed.by.map(({ at, reason }) =>
          together(said("screen.question.edition-deleted"), space, moment(at), called(": "), written(`“${reason}”`)),
        ),
        together(
          said("screen.question.edition-deleted-means"),
          space,
          removed.next === null
            ? said("screen.question.edition-instead-none")
            : said({ key: "screen.question.edition-instead", values: { edition: removed.next } }),
        ),
      ]),
  ...(laterMissing === null ? [] : [said("screen.question.edition-later-missing")]),
];

/** What a leg rests on, as its row says it: its words; where they are from; what has to be known beside them; a short
 *  name, by which other parts of the screen speak of it; and whose origin it carries where it isn't the team's. `went` is
 *  told of what was read in a letter and removed since, by which it may read otherwise. */
export type Said = {
  readonly words: View;
  readonly from: readonly View[];
  readonly notes: readonly View[];
  readonly went?: readonly RemovedFrom[];
  readonly name: View;
};

type Figure = Extract<Answer<"readCalculation">["results"]["value"], { readonly figure: unknown }>["figure"];
/** A figure as its digits have it, in its currency or unit. */
function figureText(of: Figure): string {
  const grouped = (digits: string): string => digits.replace("-", "−").replace(/\B(?=(\d{3})+(?!\d))(?<!\.\d*)/g, ",");
  const amount =
    "value" in of ? `${of.sign === "-" ? "−" : ""}${grouped(of.value)}` : `${grouped(of.low)}–${grouped(of.high)}`;
  const unit = of.unit === "percent" ? "%" : of.unit === undefined ? "" : ` ${of.unit}`;
  return `${of.currency === undefined ? "" : `${of.currency} `}${amount}${unit}`;
}

type Results = Answer<"readCalculation">["results"];
/** What a step took a share or a ratio from, as the last such step of a calculation tells it; `null` where none did, or
 *  one of the two can't be told. */
function partsOf({ trace }: Results): { readonly part: string; readonly whole: string } | null {
  const output = trace.findLast(({ op }) => op === "share" || op === "ratio")?.output;
  if (typeof output !== "object" || output === null || !("numerator" in output)) return null;
  const { numerator, denominator } = output;
  return "undetermined" in numerator || "undetermined" in denominator
    ? null
    : { part: figureText(numerator), whole: figureText(denominator) };
}
/** A part of one in a hundred, to one place. */
const percent = (share: string): string => `${Math.round(Number(share) * 1_000) / 10}%`;
/** A number without the noughts that its last places hold. */
const plainly = (value: string): string => (value.includes(".") ? value.replace(/\.?0+$/, "") : value);
/** What a figure worked out came to: a share or a ratio never without what it was taken from. */
// canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
function cameTo({ results, kind }: Pick<Answer<"readCalculation">, "results" | "kind">, held: Figure): View {
  const parts = partsOf(results);
  const { denominator } = results;
  if (parts !== null && "value" in held && held.sign !== "-")
    return joined([
      said({ key: "screen.calculation.of", values: parts }),
      called(kind === "share" ? percent(held.value) : figureText({ ...held, value: plainly(held.value) })),
    ]);
  return joined([
    called(figureText(held)),
    denominator === null
      ? null
      : said({ key: "screen.calculation.out-of", values: { whole: figureText(denominator) } }),
  ]);
}

/** What stands in place of a leg whose own thing isn't read. */
const unread = (leg: Leg, reading: Reading<unknown>): Said => ({
  words: untold(reading),
  from: [said(codeWord("basis", leg.target.kind))],
  notes: [],
  name: said(codeWord("basis", leg.target.kind)),
});

/** That the document of a passage was removed for good, where the member could see it: `null` where nothing says so. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function removedFrom(target: Target, known: Known): View | null {
  const told = target.kind === "content" ? toldOf(known, removalKey(target.document), "removal") : null;
  if (told === null) return null;
  const { at, act } = told.removal;
  return act === null
    ? together(said("screen.document.removed"), space, moment(at))
    : together(
        said({ key: "screen.inbox.removed-by", values: { member: act.by } }),
        called(", "),
        moment(at),
        called(". "),
        said(codeWord("store", act.ground)),
        called("."),
      );
}

/** The codes by which the edition a leg names is held no more, or has no such finding. */
const NOT_THERE: readonly string[] = ["edition_not_held", "edition_expunged", "imported_finding_unknown"];

/** The label of something the registry holds, as a choice shows it. */
export const plainName = (label: string | null): View =>
  label === null ? said("screen.question.not-named") : called(label);
/** Something the registry holds, by its label. */
export const entityNamed = (id: string, label: string | null): View => {
  const name = plainName(label);
  return thing({ kind: "entity", id, name, card: [name, said("screen.find.kind-subject")] });
};

/** A finding by its claim, or as the question it still is, which leads to its page. */
const findingNamed = (id: string, words: string): View => {
  const name = written(words);
  return thing({ kind: "question", id, name, card: [name, said("screen.question.card")] });
};

// canon:cz5tcg — Leg
export function saidOf(leg: Leg, known: Known, question: string): Said {
  const target = targetOf(leg);
  const reading = known(keyOf(target));
  if (reading.is !== "read") {
    const isMissing =
      target.kind === "imported_finding" && reading.is === "refused" && NOT_THERE.includes(reading.refusal.code);
    const went = reading.is === "refused" ? removedFrom(target, known) : null;
    const instead = isMissing ? undetermined(said("screen.question.edition-not-found")) : went;
    return instead === null ? unread(leg, reading) : { ...unread(leg, reading), words: instead };
  }
  const told = reading.value;
  if (target.kind === "content" && told.of === "content") {
    const { content } = told;
    const place = placeOf(content.place);
    if (isObservation(target.document)) {
      const account = toldOf(known, target.document, "observation")?.observation;
      const whose =
        account === undefined
          ? said("screen.find.kind-observation")
          : together(said("screen.question.account-of"), space, byWhom(account.by, account.at));
      return {
        words: wordsOf(content),
        from: [whose],
        notes: beside(content, leg),
        name:
          account === undefined ? whose : said({ key: "screen.question.account-by", values: { member: account.by } }),
      };
    }
    const held = toldOf(known, target.document, "document");
    const name = held === null ? said("screen.document.a-document") : documentName(held.held);
    const document = thing({
      kind: "document",
      id: target.document,
      name,
      card: [name, said("screen.intake.document-card")],
    });
    return {
      words: wordsOf(content),
      from: [document, link(documentFor(target.document, question), place)],
      notes: [
        ...beside(content, leg),
        ...(content.heldFrom === null
          ? []
          : [
              undetermined(
                said(
                  foreignCodeWord("@civicsmith/intake-file-safety" as never, content.heldFrom) ??
                    "screen.document.held-unworded",
                ),
              ),
            ]),
      ],
      name: joined([name, place]),
    };
  }
  if (target.kind === "inquiry" && told.of === "question") {
    const { words, claim, state } = told.question;
    const named = findingNamed(target.inquiry, claim ?? words);
    return {
      words: named,
      from: [said(claim === null ? "screen.question.a-question" : "screen.question.a-finding"), stateOf(state)],
      notes: [],
      name: named,
    };
  }
  if (target.kind === "published_case" && told.of === "published") {
    const edition = told.page.published.find((one) => one.in.case === target.case && one.in.edition === target.edition);
    const from = [
      said("screen.question.published-finding"),
      ...(edition === undefined ? [] : [called(edition.title)]),
      together(said("screen.question.edition"), space, figure(target.edition)),
    ];
    return edition === undefined
      ? {
          words: undetermined(said("screen.question.edition-not-found")),
          from,
          notes: [],
          name: said("screen.question.published-finding"),
        }
      : {
          words: findingNamed(target.finding, edition.claim),
          from,
          notes: sinceEdition(edition),
          name: written(edition.claim),
        };
  }
  if (target.kind === "imported_finding" && told.of === "imported") {
    const { displayName: team, finding } = told.named;
    const acceptance = finding?.acceptance ?? null;
    return {
      words: finding === null ? undetermined(said("screen.question.edition-not-found")) : written(finding.claim),
      from: [
        origin({ by: "elsewhere", team: team === null ? said("screen.question.another-team") : called(team) }),
        together(said("screen.question.edition"), space, figure(target.edition)),
        ...(acceptance === null
          ? []
          : [together(said("screen.question.accepted-by"), space, byWhom(acceptance.by, acceptance.at))]),
      ],
      notes: [said("screen.question.imported-carries")],
      name: finding === null ? said(codeWord("basis", "imported_finding")) : written(finding.claim),
    };
  }
  if (target.kind === "standard" && told.of === "rule") {
    const { norm } = told.rule;
    const name = called(norm.citation);
    const rule = thing({
      kind: "norm",
      id: target.norm,
      name,
      card: [name, said("screen.question.rule-card")],
    });
    const portion = target.portion === null ? null : called(target.portion);
    const [words] = told.words;
    const [unit] = valueIn(words)?.items ?? [];
    return {
      words:
        target.portion === null
          ? said("screen.question.whole-rule")
          : unit !== undefined
            ? quoted(unit.text)
            : words === undefined
              ? undetermined(said("screen.question.rule-words-not-held"))
              : untold(words),
      from: [rule, ...(portion === null ? [] : [portion])],
      notes:
        unit === undefined
          ? []
          : [
              // The passage may be shorter than the stretch it begins in, or go on after it.
              said("screen.subject.words-begin"),
              ...(unit.machineRead ? [origin({ by: "machine", facts: said("screen.document.machine-read") })] : []),
            ],
      went: norm.removed,
      name: joined([name, portion]),
    };
  }
  if (target.kind === "calculation" && told.of === "calculation") {
    const { calculation } = told;
    const name = written(calculation.question);
    const { value } = calculation.results;
    return {
      words: thing({
        kind: "calculation",
        id: target.calculation,
        name,
        card: [name, said("screen.question.calculation-card")],
      }),
      from: [
        said("screen.question.worked-out"),
        "figure" in value
          ? together(said("screen.question.came-to"), space, cameTo(calculation, value.figure))
          : "rows" in value
            ? together(said("screen.question.came-to"), space, figure(value.rows))
            : "comparison" in value
              ? said(codeWord("analysis", value.comparison))
              : undetermined(said("screen.question.no-result")),
        calculation.accepted === null
          ? said("screen.calculation.not-accepted")
          : together(said("screen.question.accepted-by"), space, member(calculation.accepted.by)),
      ],
      notes: [],
      went: [...(calculation.targetRemoved ?? []), ...(calculation.figuresRemoved ?? [])],
      name,
    };
  }
  if (target.kind === "occurrence" && told.of === "duty") {
    const name = told.names[0]?.name ?? null;
    if (name === null) return unread(leg, { is: "refused", refusal: { code: "failed" }, op: null });
    const act = written(name.act);
    return {
      words: thing({
        kind: "obligation",
        id: target.obligation,
        name: act,
        card: [act, said("screen.question.duty-card")],
      }),
      from: [
        said("screen.question.a-duty"),
        link(
          `/app/due-date/${encodeURIComponent(target.obligation)}/${encodeURIComponent(target.occurrence)}`,
          said("screen.question.this-time"),
        ),
      ],
      notes: name.withdrawn ? [said(codeWord("question-reading", "obligation_withdrawn"))] : [],
      name: act,
    };
  }
  if (target.kind === "derived_connection" && told.of === "labels") {
    const end = (id: string): View => entityNamed(id, told.labels.find((one) => one.id === id)?.label ?? null);
    const both = together(end(target.from), called(" → "), end(target.to));
    return {
      words: both,
      from: [
        said(codeWord("basis", "derived_connection")),
        called(target.relationship.replaceAll("_", " ")),
        together(said("screen.question.as-of"), space, called(target.asOf)),
      ],
      notes: [],
      name: both,
    };
  }
  return unread(leg, { is: "unreached" });
}

/** What something that is no leg here is called, by what it would rest on were it one. */
export const nameOf = (target: Target, known: Known, question: string): View =>
  saidOf({ target, readInPart: false, wordsWider: false, inherits: null } as unknown as Leg, known, question).name;

/** Where a question stands, in a framed word. */
export const stateOf = (state: Answer<"readQuestion">["state"]): View =>
  tag(codeWord("inquiry", state), { as: state === "concluded" ? "good" : "plain" });
