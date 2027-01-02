// A source: what became known of somebody who gave the team material, who may read it, what they agreed to, and who
// they are. What only its readers are told is shown beside nothing else: a member asks for each, and that they looked is
// recorded. What the source agreed to, or anyone can already read, is open to every member who sees the entry.

import { codeWord } from "@civicsmith/edge-words";
import type { CapturePage } from "@civicsmith/intake-capture";
import type { ConsentTo } from "@civicsmith/intake-inbox";
import type { SourcePartStanding } from "@civicsmith/intake-source-parts";
import type {
  ConsentDoubt,
  ConsentEntry,
  DetailRead,
  EvidenceRead,
  GenuineStated,
  Revealed,
  Revealing,
  readDetail,
  Shown,
  ShownGenuine,
  Source,
  SourceAttribute,
  SourceEntry,
  SourceEvidence,
} from "@civicsmith/intake-sources";
import type { labelsOf } from "@civicsmith/substrate-entities";
import type { SourceLink, SourceLinkHeld } from "@civicsmith/substrate-people";
import { apartIn, apartSaid, askChosen, type Chosen, chosenApart, type Found, lookForWhom } from "@civicsmith/ui-apart";
import {
  type Arguments,
  type Ask,
  act,
  called,
  day,
  each,
  empty,
  type Given as FieldsGiven,
  field,
  fold,
  form,
  gap,
  heading,
  identifier,
  layout,
  link,
  list,
  look,
  type Missing,
  moment,
  type OpRef,
  type Phrase,
  paragraph,
  press,
  type Reading,
  type RefOf,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  searchBox,
  section,
  state,
  strong,
  tag,
  thing,
  together,
  toKeep,
  turnedAway,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { askNames, type Given, type GivenNamed, givenName } from "./given-names.ts";
import { known } from "./known.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  documentAt,
  earlierMissing,
  orNull,
  pageAt,
  partMayHold,
  type Turned,
  toOwnPart,
  turning,
} from "./parts.ts";
import { type Ground, groundOf, grounds } from "./removing.ts";
import { clockTyped, dayOf, instantOf, isDayAlone, lastInstantOf } from "./when.ts";

type AnswerOf<O> = RefOf<O> extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
type DetailTold = AnswerOf<typeof readDetail>;
type Reads = {
  readonly source: Source;
  readonly consents: CapturePage<ConsentEntry>;
  readonly given: Given;
  readonly givenNamed: GivenNamed;
  /** What was given, and for each document among it (`documentsOf`) what was last said to show it genuine. */
  readonly genuine: { readonly given: Given; readonly each: readonly Reading<CapturePage<GenuineStated>>[] };
  readonly looks: CapturePage<DetailRead>;
  readonly people: Found;
  /** That it is said who the source is, as far as the member is named to read it; and what those persons are called whom
   *  they asked to be told. */
  readonly links: readonly SourceLinkHeld[];
  readonly called: AnswerOf<typeof labelsOf>;
  /** The same, each with what tells them from another of their name. */
  readonly apart: { readonly given: AnswerOf<typeof labelsOf>; readonly each: readonly Reading<Chosen>[] };
  readonly open: readonly Shown[];
  readonly parts: SourcePartStanding;
};
type Kind = Revealed["kind"];
type How = Revealing["how"];
type KnownTo = SourceEntry["knownTo"];
type Memory = {
  /** How many things were recorded here: each has fields of its own, so that nothing of one is left in the next. */
  readonly recorded: number;
  readonly kind: Kind | null;
  readonly how: How | null;
  readonly knownTo: KnownTo | null;
  /** What the member asked to read while on this screen, by its entry or its consent. */
  readonly told: Readonly<Record<string, DetailTold | undefined>>;
  readonly rests: Readonly<Record<string, EvidenceRead | null>>;
  /** The entry that is being removed for good, and on what ground. */
  readonly removing: string | null;
  readonly ground: Ground | null;
  readonly asked: string | null;
  readonly sought: string | null;
  /** Whom the member asked to be told that the source is, by the link's id. */
  readonly who: Readonly<Record<string, SourceLink | undefined>>;
  readonly turnedConsents: Turned;
  readonly turnedGiven: Turned;
  readonly turnedLooks: Turned;
};
type Told = ScreenView<Reads, Memory>;

const PAGE = 25;
/** When something was agreed to: a day given without a time is said as that day alone. */
// canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
const whenSaid = (given: string): View => (isDayAlone(given) ? day(dayOf(given)) : moment(given));
const EVERYTHING = "everything" as const;
const PSEUDONYM = "pseudonym";
const space = called(" ");
const KINDS = ["name", "attribute", "link", "mistaken"] as const satisfies Kind[];
const ATTRIBUTES = ["occupation", "employer", "role", "other"] as const satisfies SourceAttribute[];
const HOWS = ["source", "filing", "third_party", "hostile"] as const satisfies How[];
const KNOWN = ["member", "team", "public"] as const satisfies KnownTo[];
const GENUINE = ["issuer", "public_copy", "other"] as const satisfies ShownGenuine["by"][];
const among = <T extends string>(all: readonly T[], value: string | null): T | null =>
  all.find((one) => one === value) ?? null;

/** What a source may consent to, and to whom it may be shown, whose words are the inbox's, where they answer it. */
const ASKED = [EVERYTHING, PSEUDONYM, "team", "public"] as const;
type Asked = (typeof ASKED)[number];
const isAsked = (code: string): code is Asked => ASKED.some((one) => one === code);
const word = (code: Parameters<typeof codeWord<"sources">>[1] | Asked): View =>
  said(isAsked(code) ? codeWord("inbox", code) : codeWord("sources", code));
const entryNamed = ({ revealed }: SourceEntry): View =>
  word(revealed.kind === "attribute" ? revealed.attribute : revealed.kind);
/** An entry's name with the day it was recorded, which tells it from another of its kind. */
const entryAt = (entry: SourceEntry): View => together(entryNamed(entry), called(", "), moment(entry.at));
const stands = ({ supersededBy }: SourceEntry): boolean => supersededBy === null;
const isDetail = ({ revealed }: SourceEntry): boolean => revealed.kind === "name" || revealed.kind === "attribute";
const isClaim = ({ how }: SourceEntry): boolean => how === "hostile";

// ---- what became known ----

function evidence(rests: EvidenceRead | null): View {
  if (rests === null) return paragraph(said("screen.source.no-evidence"));
  const { words, cites } = rests;
  return paragraph(
    said("screen.source.evidence-is"),
    space,
    written(words),
    cites === null
      ? null
      : [
          space,
          cites === "not_seen" || cites === "gone"
            ? word(cites)
            : "document" in cites
              ? documentAt(cites.document)
              : "address" in cites
                ? identifier(cites.address)
                : link(screenAddress(AT.inbox, { subject: cites.item }), said("screen.source.its-item")),
        ],
  );
}

/** What a consent or a withdrawal rests on. That nothing is answered may be a closed part's doing once any copy was put
 *  back, and is said to be nothing else than that it may. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
const consentEvidence = ({ parts }: Told["readings"], rests: EvidenceRead | null): View =>
  rests !== null || (parts?.is === "read" && parts.value.copies.length === 0)
    ? evidence(rests)
    : paragraph(said("screen.source.evidence-closed"), space, toOwnPart(parts));

/** What a reader asked to be told of one entry. Of one that is held and answers nothing, a part of the team's copy that is
 *  still closed has it. */
function told(
  { parts }: Told["readings"],
  { detail }: SourceEntry,
  { value, link: other, evidence: rests, claim }: DetailTold,
): View {
  // canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
  if (detail === "held" && value === null && other === null && rests === null && claim === null)
    return layout("box", paragraph(said("screen.source.still-closed"), space, toOwnPart(parts)));
  return layout(
    "box",
    paragraph(
      other !== null
        ? link(screenAddress(AT.source, { subject: other }), said("screen.source.other-source"))
        : value === null
          ? said("screen.source.not-stored")
          : strong(written(value)),
    ),
    claim === null
      ? null
      : paragraph(
          said("screen.source.claimed-by"),
          space,
          written(claim.by),
          called(", "),
          called(claim.on),
          called("."),
        ),
    evidence(rests),
  );
}

/** What is open to every member who sees it, without its reading being written down. */
const opened = ({ readings }: Told): readonly Shown[] => (readings.open?.is === "read" ? readings.open.value : []);

function entryRow(view: Told, source: string, entry: SourceEntry): View {
  const { memory, remember, me } = view;
  const id = entry.entry;
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  const seen = entry.detail === "expunged" ? undefined : memory.told[id];
  const open = opened(view).some(({ detail }) => detail !== PSEUDONYM && detail.entry === id);
  const removing = memory.removing === id;
  const removable = entry.detail !== "expunged" && entry.revealed.kind !== "mistaken";
  return row({
    key: id,
    mark: withIcon(isClaim(entry) ? "flagged" : "subject"),
    words: [
      strong(entryNamed(entry)),
      space,
      entry.supersededBy === null
        ? null
        : tag("screen.source.replaced", { as: "faint", means: "screen.source.replaced-means" }),
    ],
    beneath: [
      word(entry.how),
      together(said("screen.source.known-to"), space, word(entry.knownTo)),
      // canon:97pwfh — The team may record that a detail is known without storing it
      entry.detail === "not_stored" ? said("screen.source.known-not-stored") : null,
      entry.detail === "expunged" ? said("screen.source.removed") : null,
      ...entry.consented.map((audience) =>
        said(audience === "public" ? "screen.source.agreed-public" : "screen.source.agreed-team"),
      ),
      said({ key: "screen.source.recorded-by", values: { member: entry.by } }),
      moment(entry.at),
    ],
    says: [
      // canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
      isClaim(entry) && !entry.confirmed ? paragraph(said("screen.source.not-confirmed")) : null,
      // canon:zy2aav — A stored detail names who may read it, and every read is logged
      paragraph(
        said({ key: "screen.source.readers-are", values: { members: entry.readers.join(", ") } }),
        entry.mayRead || entry.detail !== "held"
          ? null
          : [space, open ? said("screen.source.is-open") : gap("withheld")],
      ),
      seen === undefined ? null : told(view.readings, entry, seen),
      removing
        ? together(
            partMayHold(view.readings.parts),
            ...grounds(id, memory.ground, (ground) => remember({ ground })),
            act(OPS.expungeDetail, {
              on: source,
              key: id,
              args: (given) => {
                const ground = groundOf(id, memory.ground, given);
                return "missing" in ground ? ground : { source, entry: id, ground, reason: given.reason };
              },
              reason: "asked",
              // The evidence of each consent to it is gone too, so nothing that was read here is held on to.
              then: () => remember({ told: { ...memory.told, [id]: undefined }, rests: {}, removing: null }),
            }),
          )
        : null,
      layout(
        "acts",
        entry.mayRead && seen === undefined && entry.detail !== "expunged"
          ? act(OPS.readDetail, {
              key: id,
              args: () => ({ source, entry: id }),
              then: ({ written: came }) => remember({ told: { ...memory.told, [id]: came } }),
            })
          : null,
        removable && me?.capabilities.includes("contribute")
          ? press({
              key: id,
              label: removing ? "screen.source.keep-it" : "screen.source.remove",
              means: "screen.source.remove-means",
              tone: "quiet",
              on: removing,
              does: () => remember({ removing: removing ? null : id, ground: null }),
            })
          : null,
      ),
    ],
  });
}

// ---- recording what became known ----

const of = ({ memory }: Told, name: string): string => `${name}-${memory.recorded}`;
const linesTyped = (typed: string): readonly string[] => [
  ...new Set(typed.split(/[\s,]+/).filter((one) => one !== "")),
];
const readersField = (view: Told, name: string, help: Phrase): View =>
  field({
    name: of(view, name),
    label: "screen.source.readers",
    help,
    takes: "lines",
    starts: view.me?.member ?? "",
  });
const evidenceFields = (view: Told, name: string, label: Phrase, help: Phrase): readonly View[] => [
  field({ name: of(view, name), label, help, takes: "lines", ownWords: true }),
  field({ name: of(view, `${name}-at`), label: "screen.source.evidence-at", takes: "line" }),
];
function evidenceOf(view: Told, name: string, { typed }: FieldsGiven): Arguments<SourceEvidence> | Missing {
  const words = typed(of(view, name)).trim();
  const address = orNull(typed(of(view, `${name}-at`)));
  return words === ""
    ? { missing: "screen.source.evidence-needed" }
    : { words, cites: address === null ? null : { address } };
}

const entryChoice = (
  view: Told,
  name: string,
  label: Phrase,
  none: Phrase,
  all: readonly SourceEntry[],
): View | null =>
  all.length === 0
    ? null
    : field({
        name: of(view, name),
        label,
        takes: {
          one: [
            { value: "", words: said(none) },
            ...all.map((entry) => ({ value: entry.entry, words: entryAt(entry) })),
          ],
        },
        choices: "menu",
      });

/** The id in what a member gives of another source: its address in this Civicsmith, or the id alone. */
const sourceGiven = (typed: string): string => typed.trim().split("/").at(-1) ?? "";

function revealedOf(view: Told, { typed, chosen }: FieldsGiven): Arguments<Revealed> | Missing {
  const { kind } = view.memory;
  if (kind === null) return { missing: "screen.source.what-needed" };
  if (kind === "mistaken") return { kind };
  if (kind === "link") {
    const to = sourceGiven(typed(of(view, "other")));
    return to === "" ? { missing: "screen.source.other-needed" } : { kind, to };
  }
  const stored = chosen(of(view, "stored"));
  const value = typed(of(view, "value")).trim();
  if (stored === null) return { missing: "screen.source.stored-needed" };
  if (stored === "store" && value === "") return { missing: "screen.source.value-needed" };
  const kept = stored === "store" ? value : null;
  if (kind === "name") return { kind, value: kept };
  const attribute = among(ATTRIBUTES, chosen(of(view, "attribute")));
  return attribute === null ? { missing: "screen.source.attribute-needed" } : { kind, attribute, value: kept };
}
function revealingOf(view: Told, { typed }: FieldsGiven): Arguments<Revealing> | Missing {
  const { how } = view.memory;
  if (how === null) return { missing: "screen.source.how-needed" };
  if (how !== "hostile") return { how };
  const [claimedBy, claimedOn] = [typed(of(view, "claimed-by")).trim(), typed(of(view, "claimed-on")).trim()];
  return claimedBy === "" || claimedOn === ""
    ? { missing: "screen.source.claim-needed" }
    : { how, claimedBy, claimedOn };
}

// canon:22hhnv — A disclosure says what, how and to whom, with evidence
function recording(view: Told, { source, history }: Source): View {
  const { memory, remember } = view;
  const detail = memory.kind === "name" || memory.kind === "attribute";
  const standing = history.filter(stands);
  const claims = standing.filter((entry) => isClaim(entry) && !entry.confirmed);
  return section(
    "screen.source.record",
    layout(
      "panel",
      form(
        field({
          name: "kind",
          label: "screen.source.what",
          takes: { one: KINDS.map((value) => ({ value, words: word(value) })) },
          choices: "plain",
          atOnce: { stands: memory.kind ?? "", choose: (value) => remember({ kind: among(KINDS, value) }) },
        }),
        memory.kind === "attribute"
          ? field({
              name: of(view, "attribute"),
              label: "screen.source.attribute",
              takes: { one: ATTRIBUTES.map((value) => ({ value, words: word(value) })) },
              choices: "plain",
            })
          : null,
        detail
          ? [
              field({
                name: of(view, "stored"),
                label: "screen.source.stored",
                takes: {
                  one: [
                    { value: "store", words: said("screen.source.store") },
                    { value: "known", words: said("screen.source.known-only") },
                  ],
                },
                choices: "plain",
              }),
              field({
                name: of(view, "value"),
                label: "screen.source.value",
                help: "screen.source.value-help",
                takes: "line",
                ownWords: true,
              }),
            ]
          : null,
        memory.kind === "link"
          ? field({
              name: of(view, "other"),
              label: "screen.source.other",
              help: ["screen.source.other-help", "screen.source.other-apart"],
              takes: "line",
            })
          : null,
        field({
          name: "how",
          label: "screen.source.how",
          takes: { one: HOWS.map((value) => ({ value, words: word(value) })) },
          choices: "plain",
          atOnce: { stands: memory.how ?? "", choose: (value) => remember({ how: among(HOWS, value) }) },
        }),
        memory.how === "hostile"
          ? [
              field({
                name: of(view, "claimed-by"),
                label: "screen.source.claimant",
                help: "screen.source.claimant-help",
                takes: "line",
                ownWords: true,
              }),
              field({ name: of(view, "claimed-on"), label: "screen.source.claimed-on", takes: "day" }),
            ]
          : null,
        field({
          name: "known-to",
          label: "screen.source.who-has-it",
          takes: { one: KNOWN.map((value) => ({ value, words: word(value) })) },
          choices: "plain",
          atOnce: { stands: memory.knownTo ?? "", choose: (value) => remember({ knownTo: among(KNOWN, value) }) },
        }),
        detail && memory.knownTo === "public" && memory.how !== "hostile"
          ? field({
              name: of(view, "public-at"),
              label: "screen.source.public-at",
              help: "screen.source.public-at-help",
              takes: "line",
            })
          : null,
        readersField(view, "readers", "screen.source.entry-readers-help"),
        ...evidenceFields(view, "evidence", "screen.source.evidence", "screen.source.evidence-help"),
        entryChoice(view, "replaces", "screen.source.replaces", "screen.source.replaces-none", standing),
        detail && memory.how !== "hostile"
          ? entryChoice(view, "confirms", "screen.source.confirms", "screen.source.confirms-none", claims)
          : null,
        claims.length === 0 ? null : layout("small", said("screen.source.confirms-says")),
        // canon:b4dqn5 — The member records what becomes known about the source, never revealing it first
        layout("small", said("screen.shell.call-sources")),
        layout(
          "acts",
          act(OPS.recordDisclosure, {
            on: source,
            args: (given) => {
              const revealed = revealedOf(view, given);
              if ("missing" in revealed) return revealed;
              const revealing = revealingOf(view, given);
              if ("missing" in revealing) return revealing;
              if (memory.knownTo === null) return { missing: "screen.source.who-needed" };
              const readers = linesTyped(given.typed(of(view, "readers")));
              if (readers.length === 0) return { missing: "screen.source.readers-needed" };
              const rests = evidenceOf(view, "evidence", given);
              if ("missing" in rests) return rests;
              const supersedes = given.chosen(of(view, "replaces")) || null;
              if (revealed.kind === "mistaken" && supersedes === null)
                return { missing: "screen.source.mistaken-needs" };
              const address = orNull(given.typed(of(view, "public-at")));
              const open = detail && memory.knownTo === "public" && memory.how !== "hostile" && address !== null;
              return {
                source,
                revealed,
                revealing,
                knownTo: memory.knownTo,
                publicAt: open ? { address } : null,
                evidence: rests,
                readers,
                supersedes,
                confirms: (detail && memory.how !== "hostile" && given.chosen(of(view, "confirms"))) || null,
              };
            },
            reason: "own",
            tone: "primary",
            then: () => remember({ recorded: memory.recorded + 1, kind: null, how: null, knownTo: null }),
          }),
        ),
        layout("small", said("screen.source.record-says")),
      ),
    ),
  );
}

// ---- what may be published ----

/** What a source may be asked to agree to, by the value it has in the list: their pseudonym, each detail, and that a
 *  hostile claim be confirmed. */
const consentable = ({ pseudonym, history }: Source): readonly { readonly value: string; readonly words: View }[] => [
  ...(pseudonym === null ? [] : [{ value: PSEUDONYM, words: word("pseudonym") }]),
  ...history
    .filter((entry) => stands(entry) && isDetail(entry))
    .map((entry) => ({
      value: entry.entry,
      words: isClaim(entry) ? together(said("screen.source.confirming"), space, entryAt(entry)) : entryAt(entry),
    })),
];
function consentOf(view: Told, { history }: Source, { chosen }: FieldsGiven): Arguments<ConsentTo> | Missing {
  const which = chosen(of(view, "consent-to"));
  if (which === null) return { missing: "screen.source.which-needed" };
  if (which === EVERYTHING) return { missing: "screen.source.everything-only-back" };
  const entry = history.find((one) => one.entry === which);
  // canon:gdav1q — A hostile disclosure is the exposer's claim, not confirmed by the team
  if (entry !== undefined && isClaim(entry)) return { confirm: entry.entry };
  const audience = chosen(of(view, "audience"));
  return audience === "team" || audience === "public"
    ? { detail: which === PSEUDONYM ? PSEUDONYM : { entry: which }, audience }
    : { missing: "screen.source.audience-needed" };
}
/** When a source said it: the time where the member has it, else the first instant of the day for an agreement, and for
 *  one taken back its last, or now where it is today, so that neither outlives what came after it. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
function whenGiven(view: Told, { typed }: FieldsGiven, gives: ConsentEntry["gives"]): string | Missing {
  const on = typed(of(view, "given-day")).trim();
  const time = typed(of(view, "given-clock")).trim();
  if (on !== "" && time === "")
    return gives === "consent" ? instantOf(on, "00:00") : lastInstantOf(on, new Date(view.now()));
  const clock = clockTyped(time);
  return on === "" || clock === null ? { missing: "screen.source.day-needed" } : instantOf(on, clock);
}

/** Whether what a consent rests on went with the detail it was about. */
function evidenceGone({ of: what }: ConsentEntry, { history }: Source): boolean {
  if (what === EVERYTHING) return false;
  const about = "confirm" in what ? what.confirm : what.detail === PSEUDONYM ? null : what.detail.entry;
  return history.some(({ entry, detail }) => entry === about && detail === "expunged");
}

/** Whether an agreement is said to be of a day before the entry it is about was recorded. It may be so, since a member may
 *  record later what they were told then; it may be a slip of the day too, so it is said. */
function beforeEntry({ of: what, gives, given }: ConsentEntry, { history }: Source): boolean {
  if (gives !== "consent" || what === EVERYTHING) return false;
  const about = "confirm" in what ? what.confirm : what.detail === PSEUDONYM ? null : what.detail.entry;
  const entry = history.find((one) => one.entry === about);
  return entry !== undefined && Date.parse(given) < new Date(entry.at).setHours(0, 0, 0, 0);
}

/** What was agreed to or taken back, in one line. */
function agreedTo({ of: what }: ConsentEntry, { history }: Source): View {
  if (what === EVERYTHING) return word(EVERYTHING);
  const at = (id: string): View => {
    const entry = history.find((one) => one.entry === id);
    return entry === undefined ? said("screen.source.a-detail") : entryAt(entry);
  };
  if ("confirm" in what) return together(said("screen.source.confirming"), space, at(what.confirm));
  return together(
    what.detail === PSEUDONYM ? word("pseudonym") : at(what.detail.entry),
    called(", "),
    said(what.audience === "public" ? "screen.source.to-everyone" : "screen.source.to-team"),
  );
}

/** What the team may be told now, as it stands, and why. */
// canon:k6sc1p — A source's identity is a ladder
const openNow = ({ readings }: Told, { history }: Source): View =>
  state(
    readings.open,
    (all) =>
      together(
        paragraph(strong(said("screen.source.open-now"))),
        layout(
          "sheet",
          ...all.map((one, index) => {
            const entry = one.detail === PSEUDONYM ? undefined : one.detail.entry;
            const about = history.find((other) => other.entry === entry);
            return row({
              key: entry ?? `${PSEUDONYM} ${index}`,
              mark: withIcon("subject"),
              words: together(word(one.is), called(": "), strong(written(one.value))),
              beneath: [
                about === undefined ? null : moment(about.at),
                one.basis === "consent"
                  ? said("screen.source.open-agreed")
                  : together(
                      said("screen.source.open-public"),
                      space,
                      "document" in one.where ? documentAt(one.where.document) : identifier(one.where.address),
                    ),
              ],
            });
          }),
        ),
      ),
    { none: (all) => all.length === 0, empty: together() },
  );

/** That an agreement is in doubt, and the member's saying which holds; or what a member said. Whose withdrawal it is stands
 *  only where it is another source's that the member sees: of any other the same is said, seen or not. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
function inDoubt(
  { source }: Source,
  { consent, of: to, mayRead }: ConsentEntry,
  { withdrawal, given, source: whose, settled }: ConsentDoubt,
  writes: boolean,
): View {
  if (settled !== null)
    return paragraph(
      said("screen.source.was-in-doubt"),
      space,
      whenSaid(given),
      called(". "),
      said(codeWord("sources.consent-doubt.holds", settled.holds)),
      called(". "),
      said({ key: "screen.source.recorded-by", values: { member: settled.by } }),
      called(", "),
      moment(settled.at),
      called(". "),
      written(settled.reason),
    );
  const settle = (holds: "consent" | "withdrawal"): View =>
    act(OPS.settleConsent, {
      on: source,
      key: `${consent} ${withdrawal} ${holds}`,
      args: ({ reason }) => ({ source, consent, withdrawal, holds, reason }),
      label: codeWord("sources.consent-doubt.holds", holds),
    });
  // That an agreement holds shows its detail again, so only one of its readers says it.
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  const mayHold = mayRead || typeof to === "string" || !("detail" in to) || to.detail === PSEUDONYM;
  return layout(
    "box",
    paragraph(
      strong(said("screen.source.in-doubt")),
      space,
      said("screen.source.in-doubt-since"),
      space,
      whenSaid(given),
      called(". "),
      said("screen.source.in-doubt-until"),
    ),
    whose === null || whose === source
      ? null
      : paragraph(link(screenAddress(AT.source, { subject: whose }), said("screen.source.in-doubt-whose"))),
    writes ? layout("acts", mayHold ? settle("consent") : null, settle("withdrawal")) : null,
    writes && !mayHold ? layout("small", said("screen.source.agreement-readers")) : null,
  );
}

/** The doubts of a consent that are still told: all, but once a withdrawal was said to hold against it, which ended it
 *  for good, only what members said. */
function doubtsTold({ doubts }: ConsentEntry): readonly ConsentDoubt[] {
  const ended = doubts.some(({ settled }) => settled?.holds === "withdrawal");
  return ended ? doubts.filter(({ settled }) => settled !== null) : doubts;
}

// canon:f5684r — A consent covers one entry for one audience
function publishing(view: Told, about: Source, writes: boolean): View {
  const { memory, readings, remember } = view;
  const { source } = about;
  return section(
    "screen.source.publish",
    together(
      layout("note", said("screen.source.publish-says")),
      openNow(view, about),
      state(
        readings.consents,
        ({ items, next }) =>
          together(
            layout(
              "sheet",
              ...items.map((one) => {
                const id = one.consent;
                const gone = evidenceGone(one, about);
                const rests = gone ? undefined : memory.rests[id];
                return row({
                  key: id,
                  mark: withIcon(one.gives === "consent" ? "accepted" : "close"),
                  words: [
                    strong(said(codeWord("sources.consent-entry.gives", one.gives))),
                    called(": "),
                    agreedTo(one, about),
                  ],
                  beneath: [
                    whenSaid(one.given),
                    one.bySecret
                      ? said("screen.source.by-secret")
                      : said({ key: "screen.source.recorded-by", values: { member: one.recordedBy } }),
                    beforeEntry(one, about) ? said("screen.source.before-entry") : null,
                  ],
                  says: [
                    ...doubtsTold(one).map((doubt) => inDoubt(about, one, doubt, writes)),
                    rests === undefined ? null : consentEvidence(readings, rests),
                    one.mayRead && !one.bySecret && !gone && rests === undefined
                      ? act(OPS.readConsentEvidence, {
                          key: id,
                          args: () => ({ source, consent: id }),
                          tone: "quiet",
                          then: ({ written: came }) => remember({ rests: { ...memory.rests, [id]: came.evidence } }),
                        })
                      : null,
                  ],
                });
              }),
            ),
            turning("consents", memory.turnedConsents, next, (turnedConsents) => remember({ turnedConsents })),
          ),
        {
          none: ({ items }) => items.length === 0 && memory.turnedConsents.length === 0,
          empty: empty("screen.source.consents-none"),
        },
      ),
      writes ? agreeing(view, about) : null,
    ),
  );
}
/** What a source agreed to or took back, as a member writes it down; or a question they can answer themselves. */
function agreeing(view: Told, about: Source): View {
  const { memory, remember } = view;
  const { source, pseudonym } = about;
  const all = consentable(about);
  const again = { recorded: memory.recorded + 1 };
  return layout(
    "panel",
    earlierMissing(view.readings.parts),
    form(
      field({
        name: of(view, "consent-to"),
        label: "screen.source.which",
        takes: { one: [...all, { value: EVERYTHING, words: said("screen.source.everything") }] },
        choices: "plain",
      }),
      field({
        name: of(view, "audience"),
        label: "screen.source.audience",
        help: "screen.source.audience-help",
        takes: {
          one: [
            { value: "team", words: word("team") },
            { value: "public", words: word("public") },
          ],
        },
        choices: "plain",
      }),
      field({ name: of(view, "given-day"), label: "screen.source.day", takes: "day" }),
      field({
        name: of(view, "given-clock"),
        label: "screen.source.clock",
        help: "screen.add.clock-help",
        takes: "line",
      }),
      ...evidenceFields(view, "agreement", "screen.source.agreement", "screen.source.agreement-help"),
      layout(
        "acts",
        act(OPS.recordConsent, {
          on: source,
          args: (given) => {
            const to = consentOf(view, about, given);
            if ("missing" in to) return to;
            // canon:zy2aav — A stored detail names who may read it, and every read is logged
            const unread = about.history.some(
              ({ entry, mayRead }) => !mayRead && given.chosen(of(view, "consent-to")) === entry,
            );
            if (unread && "detail" in to) return { missing: "screen.source.agreement-readers" };
            const at = whenGiven(view, given, "consent");
            if (typeof at !== "string") return at;
            const rests = evidenceOf(view, "agreement", given);
            return "missing" in rests ? rests : { source, to, given: at, evidence: rests };
          },
          reason: "own",
          label: "screen.source.record-agreement",
          tone: "primary",
          then: () => remember(again),
        }),
        act(OPS.recordWithdrawal, {
          on: source,
          args: (given) => {
            const everything = given.chosen(of(view, "consent-to")) === EVERYTHING;
            const what: Arguments<ConsentEntry["of"]> | Missing = everything
              ? EVERYTHING
              : consentOf(view, about, given);
            if (typeof what !== "string" && "missing" in what) return what;
            const at = whenGiven(view, given, "withdrawal");
            if (typeof at !== "string") return at;
            const rests = evidenceOf(view, "agreement", given);
            return "missing" in rests ? rests : { source, of: what, given: at, evidence: rests };
          },
          reason: "own",
          label: "screen.source.record-withdrawal",
          then: () => remember(again),
        }),
        pseudonym === null
          ? null
          : act(OPS.askConsent, {
              on: source,
              args: (given) => {
                const to = consentOf(view, about, given);
                return "missing" in to ? to : { source, to };
              },
              tone: "quiet",
              then: ({ written: came }) => remember({ asked: came.ask }),
            }),
      ),
      memory.asked === null
        ? null
        : layout("box", paragraph(said("screen.source.asked")), toKeep({ text: memory.asked })),
      layout("small", said("screen.source.agreement-stays")),
      layout("small", said("screen.source.withdrawal-binds")),
    ),
  );
}

// ---- who they are ----

/** Whether this member can say who the source is, which nobody else is told. */
// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
const vouching = ({ source, known: said_ }: Source): View =>
  section(
    "screen.source.you",
    layout(
      "box",
      paragraph(
        said(said_ === null ? "screen.source.you-unsaid" : said_ ? "screen.source.you-do" : "screen.source.you-do-not"),
      ),
      layout(
        "acts",
        said_ === true
          ? null
          : act(OPS.sayKnowsSource, {
              on: source,
              args: () => ({ source, knows: true }),
              label: "screen.source.say-do",
            }),
        said_ === false
          ? null
          : act(OPS.sayKnowsSource, {
              on: source,
              args: () => ({ source, knows: false }),
              label: "screen.source.say-do-not",
            }),
      ),
      layout("small", said("screen.source.you-says")),
    ),
  );

/** One link that names the member among its readers: who said it and when, who may read it and who did; and whom it
 *  names with what shows it, once they ask, since that is written down. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
// canon:zy2aav — A stored detail names who may read it, and every read is logged
function linkRow(
  { memory, readings, remember }: Told,
  { link: id, sight, cannotRead, by, at, reads }: SourceLinkHeld,
): View {
  const who = memory.who[id];
  const label =
    readings.called?.is === "read"
      ? (readings.called.value.find((one) => one.id === who?.person)?.label ?? null)
      : null;
  const nth =
    readings.apart?.is === "read" ? readings.apart.value.given.findIndex((one) => one.id === who?.person) : -1;
  const apart = readings.apart?.is === "read" ? chosenApart(readings.apart.value.each[nth]) : null;
  return row({
    key: id,
    mark: withIcon("subject"),
    words: strong(said("screen.source.person-said")),
    beneath: [said({ key: "screen.source.recorded-by", values: { member: by } }), moment(at)],
    says: [
      paragraph(
        said({
          key: "screen.source.readers-are",
          values: { members: sight.filter((member) => !cannotRead.includes(member)).join(", ") },
        }),
      ),
      cannotRead.length === 0
        ? null
        : paragraph(said({ key: "screen.apart.readers-cannot", values: { members: cannotRead.join(", ") } })),
      who === undefined
        ? null
        : layout(
            "box",
            paragraph(
              thing({
                kind: "entity",
                id: who.person,
                name: label === null ? said("screen.source.that-person") : called(label),
                card: [said("screen.source.person-card")],
              }),
            ),
            apart === null ? null : paragraph(apart),
            paragraph(said("screen.source.evidence-is"), space, written(who.evidence)),
          ),
      reads.length === 0
        ? null
        : fold(
            `reads-${id}`,
            "screen.source.person-reads",
            list(
              reads.map((one) =>
                together(
                  said({ key: "screen.source.read-by", values: { member: one.by } }),
                  called(", "),
                  moment(one.at),
                ),
              ),
            ),
          ),
      who === undefined
        ? layout(
            "acts",
            act(OPS.readSourceLink, {
              key: id,
              args: () => ({ link: id }),
              then: ({ written: came }) => remember({ who: { ...memory.who, [id]: came } }),
            }),
          )
        : null,
    ],
  });
}

/** Who the source is said to be, to those who may read it. To anybody else nothing says that there is such a link. */
// canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
const saidToBe = (view: Told): View | null => {
  const { links } = view.readings;
  return links?.is === "read" && links.value.length > 0
    ? layout("sheet", ...links.value.map((one) => linkRow(view, one)))
    : links?.is === "refused" || links?.is === "unreached"
      ? state(links, () => null)
      : null;
};

function person(view: Told, { source }: Source, writes: boolean): View | null {
  const { memory, readings, remember } = view;
  const people = readings.people?.is === "read" ? readings.people.value.items : [];
  // canon:b2hfhj — There is one entity per person across every role and every source
  const alike = apartIn(readings.people?.is === "read" ? readings.people.value : { items: [] });
  const stands = saidToBe(view);
  if (!writes) return stands === null ? null : section("screen.source.person", stands);
  return section(
    "screen.source.person",
    together(
      stands,
      layout(
        "panel",
        paragraph(said("screen.source.person-says")),
        searchBox(
          { name: of(view, "person-name"), label: "screen.source.person-name" },
          press({
            label: "screen.source.look-up",
            means: "screen.source.look-up-means",
            icon: "search",
            tone: "primary",
            does: ({ typed }) => remember({ sought: typed(of(view, "person-name")).trim() }),
          }),
        ),
        memory.sought === "" ? layout("note", said("screen.find.look-words-needed")) : null,
        memory.sought === null || memory.sought === ""
          ? null
          : state(
              readings.people,
              ({ next }) =>
                form(
                  next === null ? null : layout("small", said("screen.source.person-more")),
                  field({
                    name: of(view, "person"),
                    label: "screen.source.which-person",
                    takes: {
                      one: people.map(({ id, label }) => {
                        const apart = alike.get(id);
                        return {
                          value: id,
                          words: together(
                            called(label),
                            apart === undefined ? null : [called(" · "), apartSaid(apart)],
                          ),
                        };
                      }),
                    },
                    choices: "plain",
                  }),
                  field({
                    name: of(view, "person-why"),
                    label: "screen.source.evidence",
                    help: "screen.source.evidence-help",
                    takes: "lines",
                    ownWords: true,
                  }),
                  readersField(view, "person-readers", "screen.source.readers-help"),
                  layout(
                    "acts",
                    act(OPS.linkSourceToPerson, {
                      args: ({ typed, chosen }) => {
                        const which = chosen(of(view, "person"));
                        const why = typed(of(view, "person-why")).trim();
                        const sight = linesTyped(typed(of(view, "person-readers")));
                        if (which === null) return { missing: "screen.source.person-needed" };
                        if (why === "") return { missing: "screen.source.evidence-needed" };
                        if (sight.length === 0) return { missing: "screen.source.readers-needed" };
                        return { source, person: which, evidence: why, sight };
                      },
                      reason: "own",
                      label: "screen.source.say-person",
                      tone: "primary",
                      then: () => remember({ recorded: memory.recorded + 1, sought: null }),
                    }),
                  ),
                  layout("small", said("screen.source.person-again")),
                ),
              { none: () => people.length === 0, empty: empty("screen.source.person-none") },
            ),
      ),
    ),
  );
}

// ---- what they gave ----

const documentsOf = ({ items }: Given): readonly string[] => [
  ...new Set(items.flatMap(({ document }) => (document === null ? [] : [document]))),
];

/** What was last said to show a document genuine, by whom and when; and how it does, or that the words stayed behind. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
function shownGenuine({ readings }: Told, document: string | null): View | null {
  if (document === null || readings.genuine?.is !== "read") return null;
  const { given, each: all } = readings.genuine.value;
  const stated = all[documentsOf(given).indexOf(document)];
  if (stated === undefined || stated.is === "waiting") return null;
  return state(stated, ({ items: [last] }) =>
    last === undefined || last.shown === null
      ? null
      : [
          paragraph(
            said("screen.source.shown-genuine"),
            space,
            said(codeWord("sources.shown-genuine.by", last.shown.by)),
            called(". "),
            said({ key: "screen.source.recorded-by", values: { member: last.by } }),
            called(", "),
            moment(last.at),
            called("."),
          ),
          last.shown.who === null
            ? paragraph(said("screen.source.genuine-words-stayed"))
            : paragraph(written(last.shown.who), called(": "), written(last.shown.how)),
        ],
  );
}

function gave(view: Told): View {
  const { readings, memory, remember } = view;
  return section(
    "screen.source.gave",
    state(
      readings.given,
      ({ items, next }) =>
        together(
          layout(
            "sheet",
            ...items.map(({ item, document, at }) => {
              const named = givenName(readings.givenNamed, { item, document });
              return row({
                key: `${item} ${document}`,
                mark: withIcon("document"),
                words: named ?? moment(at),
                beneath: [
                  named === null ? null : moment(at),
                  item === null
                    ? null
                    : thing({
                        kind: "inbox_item",
                        id: item,
                        name: said("screen.source.its-item"),
                        card: [said("screen.inbox.card")],
                      }),
                  document === null ? null : documentAt(document, "screen.inbox.its-document"),
                ],
                says: shownGenuine(view, document),
              });
            }),
          ),
          turning("given", memory.turnedGiven, next, (turnedGiven) => remember({ turnedGiven })),
        ),
      {
        none: ({ items }) => items.length === 0 && memory.turnedGiven.length === 0,
        empty: empty("screen.source.gave-none"),
      },
    ),
  );
}

/** What shows a document of theirs genuine, whoever they are: said of one document at a time. */
function genuine(view: Told): View | null {
  const documents =
    view.readings.given?.is === "read" ? view.readings.given.value.items.filter((one) => one.document !== null) : [];
  if (documents.length === 0) return null;
  const name = (part: string): string => of(view, `genuine-${part}`);
  return fold(
    "genuine",
    "screen.source.genuine",
    form(
      paragraph(said("screen.source.genuine-says")),
      field({
        name: name("document"),
        label: "screen.source.genuine-which",
        takes: {
          one: documents.map(({ item, document, at }) => {
            const named = givenName(view.readings.givenNamed, { item, document });
            return {
              value: document ?? "",
              words: together(
                named === null ? null : [named, called(" · ")],
                said("screen.source.came"),
                space,
                moment(at),
              ),
            };
          }),
        },
        choices: "plain",
      }),
      field({
        name: name("by"),
        label: "screen.source.genuine-by",
        takes: {
          one: GENUINE.map((value) => ({
            value,
            words: said(codeWord("sources.shown-genuine.by", value)),
          })),
        },
        choices: "plain",
      }),
      field({ name: name("who"), label: "screen.source.genuine-who", takes: "line", ownWords: true }),
      field({ name: name("how"), label: "screen.source.genuine-how", takes: "lines", ownWords: true }),
      // canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
      layout("note", said("screen.source.genuine-published")),
      layout(
        "acts",
        act(OPS.recordShownGenuine, {
          args: ({ typed, chosen, reason }) => {
            const document = chosen(name("document"));
            const by = among(GENUINE, chosen(name("by")));
            const [who, how] = [typed(name("who")).trim(), typed(name("how")).trim()];
            if (document === null || by === null || who === "" || how === "")
              return { missing: "screen.source.genuine-needed" };
            return {
              document,
              shown: { by, who, how },
              reason,
            };
          },
          reason: "asked",
          then: () => view.remember({ recorded: view.memory.recorded + 1 }),
        }),
      ),
    ),
  );
}

// canon:zy2aav — A stored detail names who may read it, and every read is logged
const lookedAt = ({ readings, memory, remember, me }: Told, about: Source | null): View =>
  fold(
    "reads",
    "screen.source.reads",
    together(
      layout("small", said(me?.administrator ? "screen.source.reads-all" : "screen.source.reads-own")),
      state(
        readings.looks,
        ({ items, next }) =>
          together(
            layout(
              "sheet",
              ...items.map(({ of: what, by, at }, index) => {
                const entry = "entry" in what ? about?.history.find((one) => one.entry === what.entry) : undefined;
                return row({
                  key: `${at} ${index}`,
                  words: said({ key: "screen.source.read-by", values: { member: by } }),
                  beneath: [
                    entry === undefined
                      ? said("consent" in what ? "screen.source.an-agreement" : "screen.source.a-detail")
                      : entryAt(entry),
                    moment(at),
                  ],
                });
              }),
            ),
            turning("looks", memory.turnedLooks, next, (turnedLooks) => remember({ turnedLooks })),
          ),
        {
          none: ({ items }) => items.length === 0 && memory.turnedLooks.length === 0,
          empty: empty("screen.source.reads-none"),
        },
      ),
    ),
  );

// ---- the screen ----

// canon:6yvt2d — A source
export const source: Screen<Reads, Memory> = {
  id: "source",
  at: AT.source,
  frame: "working",
  title: "screen.source.title",
  place: "queue",
  opens: ["source"],
  path: () => [{ words: said("screen.inbox.title"), to: screenAddress(AT.inbox) }],
  memory: {
    recorded: 0,
    kind: null,
    how: null,
    knownTo: null,
    told: {},
    rests: {},
    removing: null,
    ground: null,
    asked: null,
    sought: null,
    who: {},
    turnedConsents: [],
    turnedGiven: [],
    turnedLooks: [],
  },
  asks: ({ subject }, memory, _me, _beside, now): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
    const given = (source: string) => look(OPS.givenBy, { source, after: pageAt(memory.turnedGiven), limit: PAGE });
    const persons = [...new Set(Object.values(memory.who).flatMap((one) => (one === undefined ? [] : [one.person])))];
    const asked: { [K in keyof Reads]?: Ask<Reads[K]> } =
      subject === null
        ? {}
        : {
            source: look(OPS.source, { source: subject }),
            open: look(OPS.mayBeShown, { source: subject, audience: "team" }),
            consents: look(OPS.consents, { source: subject, after: pageAt(memory.turnedConsents), limit: PAGE }),
            given: given(subject),
            givenNamed: each(given(subject), askNames),
            genuine: each(given(subject), (all) =>
              documentsOf(all).map((document) => look(OPS.shownGenuineStated, { document, after: null, limit: 1 })),
            ),
            parts: look(OPS.sourcePartStanding, {}),
            looks: look(OPS.detailReads, { source: subject, after: pageAt(memory.turnedLooks), limit: PAGE }),
            links: look(OPS.sourceLinksOf, { source: subject, person: null }),
            ...(persons.length > 0 && {
              called: look(OPS.labelsOf, { ids: persons }),
              apart: each(look(OPS.labelsOf, { ids: persons }), (all) => all.map(({ id }) => askChosen(id, now))),
            }),
            ...(memory.sought && {
              people: lookForWhom(memory.sought, ["person"], now, PAGE),
            }),
          };
    return asked as { readonly [K in keyof Reads]: Ask<Reads[K]> };
  },
  draw: (view) => {
    const { address, readings, me } = view;
    const lede = together(said("screen.source.lede"), space, said("screen.source.who-reads"));
    // canon:gd690k — A source is held as a dated, attributed history of disclosures
    if (address.subject === null)
      return together(
        heading("screen.source.purpose", "screen.source.title", lede),
        layout("note", said("screen.source.from-inbox")),
        layout("links", link(screenAddress(AT.inbox), said("screen.inbox.title"))),
      );
    const writes = me?.capabilities.includes("contribute") ?? false;
    return together(
      heading("screen.source.purpose", "screen.source.title", lede),
      state(readings.source, (about) =>
        together(
          known(about),
          about.pseudonym === null
            ? null
            : layout(
                "sheet",
                row({
                  mark: withIcon("subject"),
                  words: together(said("screen.source.pseudonym"), space, strong(called(about.pseudonym))),
                  beneath: about.pseudonymConsented.map((audience) =>
                    said(audience === "public" ? "screen.source.agreed-public" : "screen.source.agreed-team"),
                  ),
                  says: said("screen.inbox.secret-says"),
                }),
              ),
          about.withdrawalWaiting
            ? turnedAway(
                said("screen.inbox.holds-publication"),
                space,
                link(screenAddress(AT.inbox), said("screen.source.record-it")),
              )
            : null,
          section(
            "screen.source.became-known",
            about.history.length === 0
              ? empty("screen.source.nothing-known")
              : layout("sheet", ...about.history.map((entry) => entryRow(view, about.source, entry))),
          ),
          writes ? recording(view, about) : null,
          publishing(view, about, writes),
          writes ? vouching(about) : null,
          person(view, about, writes),
        ),
      ),
      gave(view),
      writes ? genuine(view) : null,
      lookedAt(view, readings.source?.is === "read" ? readings.source.value : null),
    );
  },
};
