// A member's own declared ties: each with how it would be told, adding one, taking one back, and where one meets a
// project's work.

import { codeWord } from "@civicsmith/edge-words";
import type { Capacity, Line, LineKind } from "@civicsmith/substrate-organisations";
import {
  askChosen,
  type Chosen as ChosenRead,
  chosenApart,
  type Found,
  labelSaid,
  lookForWhom,
} from "@civicsmith/ui-apart";
import {
  type Ask,
  act,
  called,
  each,
  empty,
  field,
  fold,
  form,
  heading,
  layout,
  list,
  look,
  moment,
  type Phrase,
  press,
  type Reading,
  type RowParts,
  row,
  type Screen,
  type ScreenView,
  said,
  searchBox,
  section,
  state,
  strong,
  subsection,
  thing,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type AboutRead, apartAmong, askAbout, chosenNamed, labelAmong, offering } from "./about.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, done, line, pageAt, projectNamed, type Standings, space, type Turned, turning } from "./parts.ts";

/** Something the record holds, chosen for a tie. */
type Chosen = { readonly id: string; readonly name: string };
type Reads = {
  readonly ties: { readonly given: readonly Line[]; readonly each: readonly Reading<AboutRead>[] };
  readonly told: { readonly given: Answer<"tieDisclosuresOf">; readonly each: Standings };
  readonly matches: { readonly given: Answer<"tieMatches">; readonly each: Standings };
  readonly found?: Found;
  /** What tells the one chosen for a tie from another of their name. */
  readonly apart?: ChosenRead;
};
type Memory = {
  readonly kind: TieKind | null;
  /** The words last searched for, empty where the press came with nothing typed, and what was chosen of what they found. */
  readonly words: string | null;
  readonly chosen: Chosen | null;
  /** How many were added on this visit: the fields of the next begin blank. */
  readonly added: number;
  /** How many things the record didn't hold were entered: so too the fields of the next. */
  readonly entered: number;
  readonly turned: Turned;
};
type Ties = ScreenView<Reads, Memory>;

/** The most found to choose from, and the most matches on a page. */
const FOUND = 25;
const PAGE = 25;

// ---- what a tie is called ----

/** The ties a member may declare, as they would say them, each a kind of line of a person. That somebody is an associate
 *  of another is not among them: only a document can say it. */
const TIE_KINDS = {
  holds: "screen.ties.kind-work",
  owns_interest_in: "screen.ties.kind-interest",
  related_to: "screen.ties.kind-relative",
  belongs_to: "screen.ties.kind-member",
  educated_at: "screen.ties.kind-studied",
  credentialed_by: "screen.ties.kind-license",
} as const satisfies Partial<Record<LineKind, Phrase>>;
type TieKind = keyof typeof TIE_KINDS;
const KINDS = Object.keys(TIE_KINDS) as readonly TieKind[];
const isTieKind = (kind: string): kind is TieKind => kind in TIE_KINDS;

const CAPACITIES: readonly Capacity[] = [
  "employee",
  "contractor",
  "elected",
  "appointed",
  "acting",
  "interim",
  "ex_officio",
  "board_member",
  "officer_or_director",
  "partner",
  "military_service",
  "volunteer",
  "other",
];

/** How a case would name the member, from the least said to the most. */
// canon:1ttscf — A case concerning the tied entity discloses the tie at the attribution level the member chooses
const ATTRIBUTIONS = {
  team: "screen.ties.as-team",
  project: "screen.ties.as-project",
  cover: "screen.ties.as-cover",
  name: "screen.ties.as-name",
} as const satisfies Record<NonNullable<Line["attribution"]>, Phrase>;
/** The same of another member, as an administrator reads it. */
const THEIR_ATTRIBUTIONS = {
  team: "screen.members.tie-as-team",
  project: "screen.members.tie-as-project",
  cover: "screen.members.tie-as-cover",
  name: "screen.members.tie-as-name",
} as const satisfies Record<NonNullable<Line["attribution"]>, Phrase>;
/** The choice of it. Whoever may choose their cover reads there that it can be worked out whose it is, and the tie with it. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
const attributionField = ({ me }: Pick<Ties, "me">, name: string, label: Phrase): View =>
  field({
    name,
    label,
    ...(me?.cover != null && { help: "screen.letter.cover-compared" as const }),
    takes: { one: Object.entries(ATTRIBUTIONS).map(([value, words]) => ({ value, words: said(words) })) },
    choices: "plain",
  });

/** What is read of a member's ties: each, and of what they are to the names and what tells each apart. */
export type TiesRead = Reads["ties"];
/** What asks for the ties of a member, `null` for the one who asks. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const tiesAsked = (member: string | null, now: () => number): Ask<TiesRead> =>
  each(look(OPS.tiesOf, { member }), (all) => askAbout(tiedTo(all), now));
const tiedTo = (all: readonly Line[]): readonly string[] => all.map(({ to }) => to.entity);
/** What tells whom a tie is to from another of their name, as far as whoever reads it may see that. */
const apartOf = (ties: Reading<TiesRead>, entity: string): View | null =>
  ties.is === "read" ? apartAmong(tiedTo(ties.value.given), ties.value.each, entity) : null;

const nameOf = (ties: Reading<TiesRead>, entity: string): View => {
  const held = ties.is === "read" ? labelAmong(ties.value.each, entity) : undefined;
  const name = held?.label == null ? said("screen.ties.unnamed") : called(held.label);
  return thing({
    kind: "entity",
    id: entity,
    name,
    card: [name, ...(held?.kind == null ? [] : [said(codeWord("entities", held.kind))])],
  });
};
const tieSaid = (ties: Reading<TiesRead>, { kind, capacity, to }: Line, theirs = false): View =>
  together(
    strong(said(isTieKind(kind) && !theirs ? TIE_KINDS[kind] : codeWord("organisations", kind))),
    capacity === null ? null : [called(" · "), said(codeWord("organisations", capacity))],
    called(" · "),
    nameOf(ties, to.entity),
  );

// ---- the list ----

/** Who sees a tie and why it is asked, said before the list and never at each act again. */
// canon:ttfbje — A member's ties are seen by that member and by administrators
// canon:6nq846 — Respect the member
const whyAsked: View = fold(
  "why-asked",
  "screen.ties.why",
  layout(
    "columns",
    layout(
      "stack",
      strong(said("screen.ties.why-asked")),
      list([
        said("screen.ties.why-trust"),
        said("screen.ties.why-case"),
        said("screen.ties.why-signing"),
        said("screen.ties.why-only"),
      ]),
    ),
    layout(
      "stack",
      strong(said("screen.ties.who-sees")),
      list([
        said("screen.ties.sees-inside"),
        said("screen.ties.sees-outside"),
        said("screen.ties.sees-court"),
        // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
        said("screen.ties.sees-copy"),
        said("screen.ties.sees-change"),
      ]),
    ),
  ),
  { firstVisit: true },
);

const wordsOf = ({ basis }: Line): string => ("testimony" in basis ? basis.testimony.statement : "");

/** A tie as its member has it, who may take it back, or as an administrator reads it (`theirs`). */
const tieRow = (ties: Reading<TiesRead>, tie: Line, theirs: boolean): RowParts => ({
  key: tie.id,
  mark: withIcon(tie.kind === "related_to" ? "subject" : "group"),
  words: tieSaid(ties, tie, theirs),
  beneath: line(
    apartOf(ties, tie.to.entity),
    together(said("screen.ties.declared"), space, moment(tie.at)),
    tie.attribution === null
      ? null
      : together(
          said("screen.ties.a-case-would"),
          space,
          said((theirs ? THEIR_ATTRIBUTIONS : ATTRIBUTIONS)[tie.attribution]),
        ),
  ),
  says: written(wordsOf(tie)),
  end:
    tie.withdrawn === null && !theirs
      ? act(OPS.withdrawLine, {
          label: "screen.ties.remove",
          args: ({ reason }) => ({ line: tie.id, reason }),
        })
      : null,
});

const listed = (ties: Reading<TiesRead>, theirs: boolean): View =>
  state(ties, ({ given }) => {
    const [standing, back] = [
      given.filter((one) => one.withdrawn === null),
      given.filter((one) => one.withdrawn !== null),
    ];
    return together(
      standing.length === 0
        ? empty(theirs ? "screen.members.ties-none" : "screen.ties.none")
        : layout("sheet", ...standing.map((tie) => row(tieRow(ties, tie, theirs)))),
      back.length === 0
        ? null
        : fold(
            "taken-back",
            theirs ? "screen.members.ties-taken-back" : "screen.ties.taken-back",
            layout(
              "sheet",
              ...back.map((tie) =>
                row({
                  ...tieRow(ties, tie, theirs),
                  beneath: line(
                    apartOf(ties, tie.to.entity),
                    together(
                      said({ key: "screen.ties.taken-back-by", values: { member: tie.withdrawn?.by ?? "" } }),
                      space,
                      tie.withdrawn === null ? null : moment(tie.withdrawn.at),
                    ),
                  ),
                  says: tie.withdrawn?.reason == null ? null : written(tie.withdrawn.reason),
                }),
              ),
            ),
          ),
    );
  });

/** The ties of another member, as an administrator reads them. */
// canon:656s3h — Your ties
// canon:ttfbje — A member's ties are seen by that member and by administrators
export const theirTies = (ties: Reading<TiesRead>): View => listed(ties, true);

// ---- adding one ----

/** Finding whom or what the tie is to among what the record holds, or naming it there. */
function whom({ memory, remember, readings }: Ties): View {
  const { words, chosen, added } = memory;
  if (chosen !== null)
    return layout(
      "box",
      together(said("screen.ties.whom-chosen"), space, strong(chosenNamed(chosen))),
      chosenApart(readings.apart as Reading<ChosenRead> | undefined, labelSaid),
      press({
        label: "screen.ties.whom-other",
        means: "screen.ties.whom-other-means",
        tone: "quiet",
        does: () => remember({ chosen: null, words: null }),
      }),
    );
  const name = `whom-${added}`;
  return layout(
    "stack",
    strong(said("screen.ties.whom")),
    layout("small", said("screen.ties.whom-help")),
    searchBox(
      { name, label: "screen.ties.whom" },
      press({
        label: "screen.ties.find",
        means: "screen.ties.find-means",
        icon: "search",
        does: ({ typed }) => remember({ words: typed(name).trim() }),
      }),
    ),
    words === "" ? layout("note", said("screen.find.look-words-needed")) : null,
    words === null || words === ""
      ? null
      : together(
          state((readings.found ?? { is: "waiting" }) as Reading<Found>, (found) =>
            found.items.length === 0
              ? empty("screen.ties.none-found")
              : offering(found, "whom-found", (chosen) => remember({ chosen })),
          ),
          naming({ memory, remember }),
        ),
  );
}

/** The kinds of thing a tie is most often to; any other is entered where it is studied. */
const NAMED_KINDS = ["person", "institution", "body", "movement"] as const;
/** Entering one the record doesn't hold. Its name is the whole team's to see from then on; the tie is not. */
function naming({ memory: { added, entered }, remember }: Pick<Ties, "memory" | "remember">): View {
  const [named, sort] = [`new-name-${added}-${entered}`, `new-kind-${added}-${entered}`];
  return fold(
    "name-one",
    "screen.ties.not-listed",
    layout(
      "stack",
      layout("note", said("screen.ties.not-listed-says")),
      field({ name: named, label: "screen.ties.new-name", takes: "line" }),
      field({
        name: sort,
        label: "screen.ties.new-kind",
        takes: { one: NAMED_KINDS.map((value) => ({ value, words: said(codeWord("entities", value)) })) },
        choices: "plain",
      }),
      act(OPS.createEntity, {
        label: "screen.ties.enter",
        args: ({ typed, chosen }) => {
          const [label, kind] = [typed(named).trim(), chosen(sort)];
          if (label === "") return { missing: "screen.ties.new-name-needed" };
          return kind === null ? { missing: "screen.ties.new-kind-needed" } : { kind, label, aliases: [] };
        },
        next: async ({ written: { entity } }, { typed }) =>
          remember({ chosen: { id: entity, name: typed(named).trim() }, entered: entered + 1 }),
      }),
    ),
  );
}

// canon:0acjgk — Each member declares their own ties; nobody declares another's
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function adding(view: Ties): View {
  const { memory, remember } = view;
  const { kind, chosen: whomChosen, added } = memory;
  const [note, attribution, capacity] = [`note-${added}`, `attribution-${added}`, `capacity-${added}`];
  return section(
    "screen.ties.add",
    together(
      added > 0 ? done("screen.ties.added", said("screen.ties.added-says")) : null,
      form(
        field({
          name: "kind",
          label: "screen.ties.kind",
          takes: { one: KINDS.map((value) => ({ value, words: said(TIE_KINDS[value]) })) },
          choices: "menu",
          atOnce: { stands: kind ?? "", choose: (value) => remember({ kind: isTieKind(value) ? value : null }) },
        }),
        kind === "holds"
          ? field({
              name: capacity,
              label: "screen.ties.capacity",
              takes: {
                one: CAPACITIES.map((value) => ({ value, words: said(codeWord("organisations", value)) })),
              },
              choices: "menu",
            })
          : null,
        whom(view),
        field({
          name: note,
          label: "screen.ties.note",
          help: "screen.ties.note-help",
          takes: "line",
          ownWords: true,
        }),
        attributionField(view, attribution, "screen.ties.disclosed"),
        layout("note", said("screen.ties.disclosed-says")),
        act(OPS.declareTie, {
          label: "screen.ties.add-act",
          tone: "primary",
          reason: "own",
          args: ({ typed, chosen }) => {
            const words = typed(note).trim();
            const as = chosen(attribution);
            const held = chosen(capacity);
            if (kind === null) return { missing: "screen.ties.kind-needed" };
            if (kind === "holds" && held === null) return { missing: "screen.ties.capacity-needed" };
            if (whomChosen === null) return { missing: "screen.ties.whom-needed" };
            if (words === "") return { missing: "screen.ties.note-needed" };
            if (as === null) return { missing: "screen.ties.disclosed-needed" };
            return {
              entity: whomChosen.id,
              kind,
              capacity: kind === "holds" ? held : null,
              note: words,
              attribution: as,
            };
          },
          then: () => remember({ kind: null, chosen: null, words: null, added: added + 1 }),
        }),
      ),
    ),
  );
}

// ---- where one meets a project's work ----

/** What the machine noticed, which is no judgment of anybody's, and telling the project of it. */
// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
// canon:g8h2z0 — A member may disclose a declared tie to a project that concerns the tied entity, before publication, at the attribution level they choose
function meeting(view: Ties): View | null {
  const { readings, memory, remember } = view;
  const { matches, told } = readings;
  // Nothing noticed is no news, so nothing is said of it.
  if (matches.is === "read" && matches.value.given.items.length === 0 && memory.turned.length === 0) return null;
  const alreadyTold = told.is === "read" ? told.value.given : [];
  return section(
    "screen.ties.met",
    together(
      layout("note", said("screen.ties.met-says")),
      state(matches, ({ given: { items, next }, each: standings }) =>
        together(
          layout(
            "sheet",
            ...items.map(({ project, tie, entity, at }) => {
              const name = `tell-${project}-${tie}`;
              const isTold = alreadyTold.some((one) => one.tie === tie && one.project === project);
              return row({
                key: `${project}-${tie}`,
                mark: withIcon("noticed"),
                words: line(projectNamed(project, standings), nameOf(view.readings.ties, entity)),
                beneath: line(
                  apartOf(view.readings.ties, entity),
                  together(said("screen.ties.met-noticed"), space, moment(at)),
                ),
                says: isTold
                  ? said("screen.ties.told-already")
                  : fold(
                      name,
                      "screen.ties.tell",
                      layout(
                        "stack",
                        layout("note", said("screen.ties.tell-says")),
                        attributionField(view, name, "screen.ties.tell-as"),
                        act(OPS.discloseTie, {
                          key: name,
                          args: ({ chosen }) => {
                            const as = chosen(name);
                            return as === null
                              ? { missing: "screen.ties.tell-as-needed" }
                              : { tie, project, attribution: as };
                          },
                        }),
                      ),
                    ),
              });
            }),
          ),
          turning("matches", memory.turned, next, (turned) => remember({ turned })),
        ),
      ),
    ),
  );
}

const disclosed = (view: Ties): View | null => {
  const { told, ties } = view.readings;
  if (told.is === "read" && told.value.given.length === 0) return null;
  const all = ties.is === "read" ? ties.value.given : [];
  return subsection(
    "screen.ties.told",
    state(told, ({ given, each: standings }) =>
      layout(
        "sheet",
        ...given.map(({ tie, project, attribution, at }) => {
          const held = all.find(({ id }) => id === tie);
          return row({
            key: `${project}-${tie}`,
            mark: withIcon("project"),
            words: line(
              projectNamed(project, standings),
              held === undefined ? null : tieSaid(view.readings.ties, held),
            ),
            beneath: line(
              held === undefined ? null : apartOf(view.readings.ties, held.to.entity),
              said(ATTRIBUTIONS[attribution]),
              moment(at),
            ),
          });
        }),
      ),
    ),
  );
};

const standingOf = (project: string) => look(OPS.projectStanding, { project });

// canon:656s3h — Your ties
export const ties: Screen<Reads, Memory> = {
  id: "ties",
  at: AT.ties,
  frame: "working",
  title: "screen.ties.title",
  place: "settings",
  memory: { kind: null, words: null, chosen: null, added: 0, entered: 0, turned: [] },
  asks: (_address, { words, chosen, turned }, _me, _beside, now) => ({
    ties: tiesAsked(null, now),
    told: each(look(OPS.tieDisclosuresOf, { member: null }), (all) => all.map(({ project }) => standingOf(project))),
    matches: each(look(OPS.tieMatches, { member: null, after: pageAt(turned), limit: PAGE }), ({ items }) =>
      items.map(({ project }) => standingOf(project)),
    ),
    ...(chosen !== null && { apart: askChosen(chosen.id, now) }),
    ...(words !== null && words !== "" && { found: lookForWhom(words, null, now, FOUND) }),
  }),
  draw: (view) =>
    together(
      heading("screen.ties.purpose", "screen.ties.title", said("screen.ties.says")),
      whyAsked,
      listed(view.readings.ties, false),
      meeting(view),
      disclosed(view),
      adding(view),
    ),
};
