// The offices the team deals with: how each stands, who holds it, and what an administrator says of it: that it is
// confirmed, or which office it really is.

import { codeWord } from "@civicsmith/edge-words";
import {
  type Ask,
  act,
  called,
  day,
  each,
  empty,
  field,
  fold,
  form,
  layout,
  look,
  moment,
  paragraph,
  press,
  type Reading,
  removedSaid,
  row,
  type ScreenView,
  said,
  screenAddress,
  searchBox,
  state,
  strong,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { asked, done, line, pageAt, space, type Turned, turning } from "./parts.ts";

type Labels = Answer<"labelsOf">;
type Page = Answer<"entityDirectory">;
type Office = Page["items"][number];
type Stand = Answer<"officesAsHeld">[number];
/** How the offices of a page stand, asked once for them all, and what those are called that some really are. */
type Stands = { readonly given: readonly Stand[]; readonly each: readonly Reading<Labels>[] };
type Listed = { readonly given: Page; readonly each: readonly Reading<Stands>[] };
/** Who held an office on a day, and what they are called. */
type Holding = { readonly given: Answer<"holderAt">; readonly each: readonly Reading<Labels>[] };

export type OfficeReads = {
  /** A page of the offices held, or of those found by their names. */
  readonly offices?: Listed;
  readonly found?: Listed;
  /** Those found for the one an office really is. */
  readonly right?: Listed;
  readonly holding?: Holding;
};
export type OfficeMemory = {
  /** The words last searched for among the offices, `null` while all are shown. */
  readonly words: string | null;
  /** The office whose holder is asked for, and the day that was asked. */
  readonly asked: { readonly office: string; readonly day: string; readonly zone: string } | null;
  readonly turned: Turned;
  /** The office being corrected, and the words by which the right one is looked for. */
  readonly correcting: { readonly office: string; readonly words: string } | null;
  /** How often a right one was looked for: each time has a choice of its own, with nothing chosen. */
  readonly searches: number;
  readonly filled: { readonly created: number; readonly held: number } | null;
  /** The offices added on this visit, by their names. */
  readonly added: readonly string[];
  /** One that was registered here, though confirming it failed. */
  readonly pending: { readonly office: string; readonly name: string } | null;
};
type Offices = Pick<
  ScreenView<OfficeReads & { readonly held: Answer<"heldPlaces">; readonly chosen: Answer<"profiles"> }, OfficeMemory>,
  "memory" | "readings" | "remember" | "now" | "liking"
>;

export const OFFICE_MEMORY: OfficeMemory = {
  words: null,
  asked: null,
  turned: [],
  correcting: null,
  searches: 0,
  filled: null,
  added: [],
  pending: null,
};
const PAGE = 25;
const KINDS = ["office"];

// ---- what is asked ----

const listed = (page: Ask<Page>): Ask<Listed> =>
  each(page, ({ items }) =>
    items.length === 0
      ? []
      : [
          each(look(OPS.officesAsHeld, { offices: items.map(({ id }) => id) }), (stands) => {
            const right = stands.flatMap(({ latest, readAs }) =>
              [latest?.correctedTo, readAs].filter((id) => id != null),
            );
            return right.length === 0 ? [] : [look(OPS.labelsOf, { ids: [...new Set(right)] })];
          }),
        ],
  );
const named = (words: string, after: string | null): Ask<Listed> =>
  listed(look(OPS.subjectsNamed, { words, kinds: KINDS, after, limit: PAGE }));

/** What is asked to name whoever an answer names as holding an office, or as having begun to. */
const namesOf = (given: Answer<"holderAt">): readonly Ask<Labels>[] => {
  const ids =
    given.holder !== null
      ? [given.holder]
      : "begun" in given
        ? given.begun.flatMap(({ from }) => ("entity" in from ? [from.entity] : []))
        : [];
  return ids.length === 0 ? [] : [look(OPS.labelsOf, { ids: [...new Set(ids)] })];
};

export const officeAsks = ({
  words,
  asked: whose,
  turned,
  correcting,
}: OfficeMemory): { readonly [K in keyof OfficeReads]: Ask<NonNullable<OfficeReads[K]>> } => ({
  ...(words === null
    ? {
        offices: listed(look(OPS.entityDirectory, { kinds: KINDS, order: "name", after: pageAt(turned), limit: PAGE })),
      }
    : { found: named(words, pageAt(turned)) }),
  ...(correcting !== null && { right: named(correcting.words, null) }),
  ...(whose !== null && {
    holding: each(
      look(OPS.holderAt, { office: whose.office, at: { value: whose.day, precision: "day", zone: whose.zone } }),
      namesOf,
    ),
  }),
});

// ---- one office ----

/** Somebody or something that an answer gives by its id alone, by its name. */
const byName = (id: string, labels: Reading<Labels> | undefined): View =>
  state(asked(labels), (names) => {
    const label = names.find((one) => one.id === id)?.label ?? null;
    const name = label === null ? said("screen.ties.unnamed") : called(label);
    return thing({ kind: "entity", id, name, card: [name] });
  });

type Begun = Extract<Answer<"holderAt">, { readonly begun: unknown }>["begun"][number];
const DOUBTS = {
  "~": "screen.subject.date-about",
  "?": "screen.subject.date-perhaps",
  "%": "screen.subject.date-perhaps-about",
} as const;
/** Since when somebody is recorded as holding an office, as closely as the source gives it; nothing where no day is
 *  known, as of an event that has none. */
function since({ valid: { valid } }: Begun): ViewPart {
  const { from } = valid;
  const at = from === null || typeof from === "string" ? from : (from.value ?? from.at ?? null);
  const date = at === null || typeof at === "string" ? at : at.value;
  if (date === null) return null;
  const [, on, doubt] = /^(\d{4}(?:-(?:0[1-9]|1[0-2])(?:-\d{2})?)?)(?:-XX)*([~?%])?$/.exec(date) ?? [];
  const shown = on === undefined ? (/T.*Z$/.test(date) ? moment(date) : called(date)) : day(on);
  return together(
    space,
    said("screen.subject.since"),
    space,
    doubt === undefined ? null : [said(DOUBTS[doubt as keyof typeof DOUBTS]), space],
    shown,
  );
}

/** Whoever began to hold an office, where no end of it is stated: by name, with since when, and that whether they still
 *  hold it isn't known. */
// canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
const begunToHold = (begun: readonly Begun[], labels: Reading<Labels> | undefined): View =>
  line(
    together(
      said("screen.subject.recorded-holder"),
      space,
      ...begun.flatMap((one, nth) => [
        nth === 0 ? null : called(", "),
        "entity" in one.from ? byName(one.from.entity, labels) : said("screen.ties.unnamed"),
        since(one),
      ]),
    ),
    undetermined(said(begun.length === 1 ? "screen.subject.holder-end-untold" : "screen.subject.holders-end-untold")),
  );

/** Who holds an office today, or why that can't be told. */
function holder({ given, each: [labels] }: Holding): View {
  if (given.holder !== null) return together(said("screen.places.held-by"), space, byName(given.holder, labels));
  if ("begun" in given) return begunToHold(given.begun, labels);
  if (given.undetermined === "no_line_covers") return said("screen.places.no-holder");
  return together(
    said("screen.places.held-by"),
    space,
    undetermined(said(codeWord("organisations", given.undetermined))),
  );
}
/** That something read of who holds it was removed with a passage of a letter. */
const holderWent = ({ readings, liking }: Offices): View | null => {
  const holding = asked(readings.holding);
  return holding.is !== "read"
    ? null
    : removedSaid(
        holding.value.given.removed,
        (letter) => screenAddress(["app", "document", ":subject"], { subject: letter }),
        liking.language,
      );
};

const today = (now: number): { readonly day: string; readonly zone: string } => ({
  day: new Intl.DateTimeFormat("en-CA", { dateStyle: "short" }).format(now),
  zone: new Intl.DateTimeFormat().resolvedOptions().timeZone,
});

/** Where an office came from: the rules of a place, by its name; a member, while no administrator has said anything of
 *  it; or nothing to say. */
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
function cameFrom({ seeded, latest }: Stand, held: Reading<Answer<"heldPlaces">>): View | null {
  if (seeded === null) return latest === null ? said("screen.places.office-named") : null;
  if (held.is !== "read") return said("screen.places.office-from-unread");
  const place = held.value.find(({ profile }) => profile === seeded.rule.profile);
  return place === undefined
    ? said("screen.places.office-from-gone")
    : together(said("screen.places.office-filled"), space, called(place.name));
}

/** What an administrator last said of it, and when. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
function spokenFor({ latest, readAs }: Stand, labels: Reading<Labels> | undefined): View | null {
  if (latest === null) return null;
  const values = { member: latest.by };
  const to = latest.correctedTo;
  // The office they named was corrected in its turn: they are held to what they said, not to where it leads now.
  if (readAs !== null && to !== null && to !== readAs)
    return line(
      together(said("screen.places.office-really"), space, byName(readAs, labels)),
      together(
        said({ key: "screen.places.office-corrected-to", values }),
        space,
        byName(to, labels),
        called(", "),
        moment(latest.at),
        called(", "),
        said("screen.places.office-corrected-too"),
      ),
    );
  const says =
    readAs === null
      ? said({ key: "screen.places.office-confirmed", values })
      : together(
          said("screen.places.office-really"),
          space,
          byName(readAs, labels),
          called(", "),
          said({ key: "screen.places.office-corrected", values }),
        );
  return together(says, called(", "), moment(latest.at));
}

/** One registered here is no longer to be confirmed by the next press, once something was said of it in the list. Of any
 *  other office nothing is remembered: another act may have changed what waits since this one was drawn. */
const spoken = ({ pending }: OfficeMemory, office: string): Partial<OfficeMemory> =>
  pending?.office === office ? { pending: null } : {};

/** Saying which office it really is, chosen among those held: neither itself nor one that is really another. */
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function correcting({ memory, readings, remember }: Offices, { id }: Office): View {
  const [find, choice] = [`find-${id}`, `right-${id}-${memory.searches}`];
  return layout(
    "stack",
    layout("note", said("screen.places.office-correct-says")),
    searchBox(
      { name: find, label: "screen.places.office-right-find" },
      press({
        key: "right",
        label: "screen.places.office-look",
        means: "screen.places.office-look-means",
        icon: "search",
        tone: "primary",
        does: ({ typed }) => {
          const words = typed(find).trim();
          remember({ correcting: words === "" ? null : { office: id, words }, searches: memory.searches + 1 });
        },
      }),
    ),
    memory.correcting?.office !== id
      ? null
      : state(asked(readings.right), ({ given: { items, next }, each: [stands] }) =>
          items.length === 0
            ? empty("screen.places.office-none")
            : state(asked(stands), ({ given }) => {
                const open = items.flatMap((one) => {
                  const stand = given.find(({ office }) => office === one.id);
                  return one.id === id || stand?.readAs !== null ? [] : [{ one, stand }];
                });
                return together(
                  open.length === items.length ? null : layout("note", said("screen.places.office-right-left")),
                  next === null ? null : layout("note", said("screen.places.office-right-more")),
                  open.length === 0
                    ? null
                    : together(
                        field({
                          name: choice,
                          label: "screen.places.office-right",
                          takes: {
                            one: open.map(({ one, stand }) => ({
                              value: one.id,
                              words: line(
                                called(one.label),
                                cameFrom(stand, readings.held),
                                spokenFor(stand, undefined),
                                together(said("screen.places.office-since"), space, moment(one.registered)),
                              ),
                            })),
                          },
                          choices: "plain",
                        }),
                        act(OPS.correctOffice, {
                          args: ({ chosen }) => {
                            const to = open.find(({ one }) => one.id === chosen(choice));
                            return to === undefined
                              ? { missing: "screen.places.office-right-needed" }
                              : { office: id, to: to.one.id };
                          },
                          then: () => remember({ correcting: null, ...spoken(memory, id) }),
                        }),
                      ),
                );
              }),
        ),
    layout("note", said("screen.places.office-right-missing")),
  );
}

/** What an administrator may say of an office as it stands. Confirming one that was corrected takes that back. */
// canon:8a58kc — Places and offices
function saying(view: Offices, office: Office, { latest, readAs }: Stand): View {
  const isCorrected = readAs !== null;
  return together(
    isCorrected ? layout("note", said("screen.places.office-takes-back")) : null,
    latest !== null && !isCorrected
      ? null
      : layout(
          "acts",
          act(OPS.confirmOffices, {
            args: () => ({ offices: [office.id] }),
            then: () => view.remember(spoken(view.memory, office.id)),
          }),
        ),
    isCorrected ? null : fold(`correct-${office.id}`, "screen.places.office-correct", correcting(view, office)),
  );
}

/** An office of the list. Who holds it is asked for one at a time, since each takes reads of its own. */
// canon:r4ymb1 — An office is an entity distinct from its holder
function officeRow(view: Offices, office: Office, stands: Stands | null, administers: boolean): View {
  const { memory, readings, remember, now } = view;
  const { id, label } = office;
  const isAsked = memory.asked?.office === id;
  const stand = stands?.given.find((one) => one.office === id) ?? null;
  return row({
    key: id,
    mark: withIcon("group"),
    words: strong(
      thing({ kind: "entity", id, name: called(label), card: [called(label), said("screen.places.an-office")] }),
    ),
    beneath: [
      line(
        stand === null ? null : cameFrom(stand, readings.held),
        stand === null ? null : spokenFor(stand, stands?.each[0]),
        isAsked ? state(asked(readings.holding), holder) : null,
      ),
      isAsked ? holderWent(view) : null,
    ],
    says: administers && stand !== null ? saying(view, office, stand) : null,
    end: isAsked
      ? null
      : press({
          label: "screen.places.holder",
          means: "screen.places.holder-means",
          tone: "quiet",
          does: () => remember({ asked: { office: id, ...today(now()) } }),
        }),
  });
}

// ---- the list ----

/** Every office held, a page at a time, or those whose names hold the words searched for. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function officesHeld(view: Offices, administers: boolean): View {
  const { memory, readings, remember } = view;
  const isAll = memory.words === null;
  const reading = asked(isAll ? readings.offices : readings.found);
  const goTo = (some: Partial<OfficeMemory>): void => remember({ asked: null, correcting: null, turned: [], ...some });
  return together(
    searchBox(
      { name: "office", label: "screen.places.office-find" },
      press({
        label: "screen.places.office-look",
        means: "screen.places.office-look-means",
        icon: "search",
        tone: "primary",
        does: ({ typed }) => goTo({ words: typed("office").trim() || null }),
      }),
    ),
    isAll
      ? null
      : layout(
          "acts",
          press({
            label: "screen.places.offices-all",
            means: "screen.places.offices-all-means",
            tone: "quiet",
            does: () => goTo({ words: null }),
          }),
        ),
    state(reading, ({ given: { items }, each: [stands] }) =>
      items.length === 0
        ? empty(isAll ? "screen.places.offices-none" : "screen.places.office-none")
        : together(
            stands?.is === "read"
              ? null
              : together(
                  layout("note", said("screen.places.offices-untold")),
                  state(asked(stands), () => null),
                ),
            layout(
              "sheet",
              ...items.map((one) => officeRow(view, one, stands?.is === "read" ? stands.value : null, administers)),
            ),
          ),
    ),
    turning("offices", memory.turned, reading.is === "read" ? reading.value.given.next : null, (turned) =>
      goTo({ turned }),
    ),
  );
}

// ---- entering them ----

/** Adding an office that the places don't have. One press registers it and confirms it: should confirming fail, the next
 *  press then only confirms. Each new one has a field of its own, so that the next begins blank. */
function adding({ memory, remember }: Offices): View {
  const { added, pending } = memory;
  const name = `office-${added.length}`;
  let label = pending?.name ?? "";
  return form(
    pending === null
      ? field({ name, label: "screen.setup.office", help: "screen.setup.office-help", takes: "line" })
      : paragraph(said({ key: "screen.setup.office-unconfirmed", values: { name: pending.name } })),
    act(OPS.confirmOffices, {
      key: "add",
      tone: "primary",
      label: "screen.setup.office-add",
      args: ({ typed }) =>
        pending !== null
          ? { offices: [pending.office] }
          : typed(name).trim() === ""
            ? { missing: "screen.setup.office-needed" }
            : { offices: [] },
      first: async (args, { typed }, send) => {
        if (pending !== null) return args;
        label = typed(name).trim();
        const { written } = await send(OPS.createEntity, { kind: "office", label, aliases: [] });
        remember({ pending: { office: written.entity, name: label } });
        return { offices: [written.entity] };
      },
      then: () => remember({ added: [...added, label], pending: null }),
    }),
  );
}

/** What came of entering them. Where the places chosen have none, that is said, and no two counts of nothing. */
const filledSaid = (filled: NonNullable<OfficeMemory["filled"]>, hasPlace: boolean): View =>
  hasPlace && filled.created + filled.held === 0
    ? layout("note", said("screen.setup.no-offices-held"))
    : done("screen.places.offices-filled", said({ key: "screen.setup.offices-entered", values: filled }));
/** Entering what the places publish, and an office they don't have. Nothing is sent while no place is chosen. */
// canon:qq5zxc — At setup, each office a profile names is created as a machine-written office entity
export const entering = (view: Offices): View => {
  const { memory, readings, remember } = view;
  const places = readings.chosen.is === "read" ? readings.chosen.value.profiles.length : null;
  return together(
    layout("note", said("screen.places.offices-says")),
    memory.filled === null ? null : filledSaid(memory.filled, (places ?? 0) > 0),
    act(OPS.seedOffices, {
      label: "screen.places.offices-fill",
      args: () => (places === 0 ? { missing: "screen.places.no-place-yet" } : {}),
      then: ({ written: { created, held } }) => remember({ filled: { created: created.length, held } }),
    }),
    memory.added.length === 0
      ? null
      : done("screen.places.office-added", line(...memory.added.map((one) => called(one)))),
    adding(view),
  );
};
