// The officials the team deals with, a part of setup: the offices held, where each came from and who holds it; the list
// confirmed by whoever has looked through it; and entering more.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldPlace } from "@civicsmith/kernel-instance";
import type { Entity, EntityId, Page } from "@civicsmith/substrate-entities";
import type { HolderAt, OfficeState } from "@civicsmith/substrate-organisations";
import {
  type Ask,
  act,
  called,
  day,
  each,
  empty,
  field,
  form,
  layout,
  look,
  moment,
  type PartState,
  paragraph,
  press,
  type Reading,
  removedSaid,
  row,
  type ScreenView,
  said,
  screenAddress,
  state,
  strong,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { saved, wayTo } from "./parts.ts";

type Labels = readonly { readonly id: string; readonly label: string | null }[];
/** How the offices of a page stand, asked once for them all, and what those are called that some really are. */
type Stands = { readonly given: readonly OfficeState[]; readonly each: readonly Reading<Labels>[] };
/** Who held an office on a day, and what they are called. */
type Holding = { readonly given: HolderAt; readonly each: readonly Reading<Labels>[] };

/** Every office held, page after page: of each page how its offices stand, and the page after it. */
type Through = {
  readonly given: Page<Entity>;
  readonly each: readonly Reading<readonly OfficeState[] | Through>[];
};

export type OfficeReads = {
  /** A page of the offices held. */
  readonly offices?: { readonly given: Page<Entity>; readonly each: readonly Reading<Stands>[] };
  readonly holding?: Holding;
  /** All of them, by which the part is done or not, whatever page is turned to. */
  readonly through?: Through;
};
export type OfficeMemory = {
  /** The positions turned to in the list, the last being the page before them; none for its first page. */
  readonly turned: readonly string[];
  /** The office whose holder is asked for, and the day that was asked. */
  readonly asked: { readonly office: string; readonly day: string; readonly zone: string } | null;
  readonly filled: { readonly created: number; readonly held: number } | null;
  /** The offices added here, by the names given. */
  readonly added: readonly string[];
  /** One that was registered here, though confirming it failed. */
  readonly pending: { readonly office: EntityId; readonly name: string } | null;
};
type Offices = Pick<
  ScreenView<OfficeReads & { readonly held?: readonly HeldPlace[] }, OfficeMemory>,
  "memory" | "readings" | "remember" | "now" | "liking"
>;

export const OFFICE_MEMORY: OfficeMemory = { turned: [], asked: null, filled: null, added: [], pending: null };
const PAGE = 25;
/** The most that one read takes. */
const MOST = 200;

const awaited = <T>(reading: Reading<T | undefined> | undefined): Reading<T> =>
  (reading ?? { is: "waiting" }) as Reading<T>;
const space: View = called(" ");
/** Several facts in one line, a dot between them. */
const line = (...parts: readonly ViewPart[]): View =>
  together(...parts.filter((one) => one !== null).map((one, index) => (index === 0 ? one : [called(" · "), one])));

const through = (after: string | null): Ask<Through> =>
  each(
    look(OPS.entityDirectory, { kinds: ["office"], order: "name", after, limit: MOST }),
    ({ items, next }): readonly Ask<readonly OfficeState[] | Through>[] => [
      ...(items.length === 0 ? [] : [look(OPS.officesAsHeld, { offices: items.map(({ id }) => id) })]),
      ...(next === null ? [] : [through(next)]),
    ],
  );

/** What is asked to name whoever an answer names as holding an office, or as having begun to. */
const namesOf = (given: HolderAt): readonly Ask<Labels>[] => {
  const ids =
    given.holder !== null
      ? [given.holder]
      : "begun" in given
        ? given.begun.flatMap(({ from }) => ("entity" in from ? [from.entity] : []))
        : [];
  return ids.length === 0 ? [] : [look(OPS.labelsOf, { ids: [...new Set(ids)] })];
};

export const officeAsks = ({
  turned,
  asked,
}: OfficeMemory): { readonly [K in keyof OfficeReads]: Ask<NonNullable<OfficeReads[K]>> } => ({
  offices: each(
    look(OPS.entityDirectory, { kinds: ["office"], order: "name", after: turned.at(-1) ?? null, limit: PAGE }),
    ({ items }) =>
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
  ),
  through: through(null),
  ...(asked !== null && {
    holding: each(
      look(OPS.holderAt, { office: asked.office, at: { value: asked.day, precision: "day", zone: asked.zone } }),
      namesOf,
    ),
  }),
});

// ---- one office ----

/** Somebody or something that an answer gives by its id alone, by its name. */
const byName = (id: string, labels: Reading<Labels> | undefined): View =>
  state(awaited(labels), (names) => {
    const label = names.find((one) => one.id === id)?.label ?? null;
    const name = label === null ? said("screen.ties.unnamed") : called(label);
    return thing({ kind: "entity", id, name, card: [name] });
  });

/** Where an office came from: the rules of a place, by its name; or a member, while no administrator has said anything of
 *  it. Then what one last said of it, and when. */
// canon:4wkwsy — Open “The officials you deal with”: check the offices and who holds them, then confirm the list
function standing({ seeded, latest, readAs }: OfficeState, labels: Reading<Labels> | undefined, view: Offices): View {
  const held = awaited(view.readings.held);
  const place = held.is === "read" ? held.value.find(({ profile }) => profile === seeded?.rule.profile) : undefined;
  const from =
    seeded === null
      ? latest === null
        ? said("screen.places.office-named")
        : null
      : place !== undefined
        ? together(said("screen.places.office-filled"), space, called(place.name))
        : said(held.is === "read" ? "screen.places.office-from-gone" : "screen.places.office-from-unread");
  if (latest === null) return line(from);
  const values = { member: latest.by };
  const to = latest.correctedTo;
  // The office they named was corrected in its turn: they are held to what they said, not to where it leads now.
  if (readAs !== null && to !== null && to !== readAs)
    return line(
      from,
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
  return line(from, together(says, called(", "), moment(latest.at)));
}

type Begun = Extract<HolderAt, { readonly begun: unknown }>["begun"][number];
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
  const holding = awaited(readings.holding);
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

/** An office of the list. Who holds it is asked for one at a time, since each takes reads of its own. */
// canon:r4ymb1 — An office is an entity distinct from its holder
function officeRow(view: Offices, { id, label }: Entity, stands: Stands | null): View {
  const isAsked = view.memory.asked?.office === id;
  const stand = stands?.given.find(({ office }) => office === id) ?? null;
  return row({
    key: id,
    mark: withIcon("group"),
    words: strong(
      thing({ kind: "entity", id, name: called(label), card: [called(label), said("screen.places.an-office")] }),
    ),
    beneath: [
      line(
        stand === null ? null : standing(stand, stands?.each[0], view),
        isAsked ? state(awaited(view.readings.holding), holder) : null,
      ),
      isAsked ? holderWent(view) : null,
    ],
    end: isAsked
      ? null
      : press({
          label: "screen.places.holder",
          means: "screen.places.holder-means",
          tone: "quiet",
          does: () => view.remember({ asked: { office: id, ...today(view.now()) } }),
        }),
  });
}

// ---- the list ----

/** Confirming what the page shows and nothing else, so that no office is confirmed that nobody was shown. One that is
 *  really another stays so: confirming it would take that back. */
// canon:4wkwsy — Open “The officials you deal with”: check the offices and who holds them, then confirm the list
function confirming({ memory, remember }: Offices, { given: { items, next } }: Listed, { given }: Stands): View {
  const { pending, turned } = memory;
  const waiting = items.flatMap(({ id }) => {
    const stand = given.find(({ office }) => office === id);
    return stand?.latest === null ? [id] : [];
  });
  return together(
    waiting.length === 0
      ? layout("note", said("screen.setup.offices-confirmed"))
      : together(
          layout("note", said({ key: "screen.setup.offices-confirm-says", values: { count: waiting.length } })),
          given.some(({ readAs }) => readAs !== null)
            ? layout("note", said("screen.setup.offices-confirm-corrected"))
            : null,
        ),
    next === null ? null : layout("note", said("screen.setup.offices-confirm-more")),
    waiting.length === 0
      ? null
      : act(OPS.confirmOffices, {
          key: `page-${turned.length}`,
          label: "screen.setup.offices-confirm",
          args: () => ({ offices: waiting }),
          // Of any other office nothing is remembered: another act may have changed what waits since this one was drawn.
          then: () => (pending !== null && waiting.includes(pending.office) ? remember({ pending: null }) : undefined),
        }),
  );
}

function turning({ memory: { turned }, remember }: Offices, next: string | null): View | null {
  if (next === null && turned.length === 0) return null;
  const way = (label: "screen.settings.page-back" | "screen.settings.page-next", to: readonly string[]): View =>
    press({
      key: "offices",
      label,
      means: "screen.settings.page-means",
      icon: label === "screen.settings.page-back" ? "back" : "next",
      tone: "quiet",
      does: () => remember({ turned: to, asked: null }),
    });
  return layout(
    "acts",
    turned.length === 0 ? null : way("screen.settings.page-back", turned.slice(0, -1)),
    next === null ? null : way("screen.settings.page-next", [...turned, next]),
  );
}

type Listed = NonNullable<OfficeReads["offices"]>;
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function officesHeld(view: Offices): View {
  const reading = awaited(view.readings.offices);
  return together(
    state(reading, (listed) => {
      const { items } = listed.given;
      const [stands] = listed.each;
      if (items.length === 0) return empty("screen.places.offices-none");
      return together(
        stands?.is === "read"
          ? null
          : together(
              layout("note", said("screen.places.offices-untold")),
              state(awaited(stands), () => null),
            ),
        layout("sheet", ...items.map((one) => officeRow(view, one, stands?.is === "read" ? stands.value : null))),
        stands?.is === "read" ? confirming(view, listed, stands.value) : null,
      );
    }),
    turning(view, reading.is === "read" ? reading.value.given.next : null),
  );
}

const allSpokenFor = (reading: Through["each"][number]): boolean =>
  reading.is === "read" &&
  ("each" in reading.value
    ? reading.value.each.every(allSpokenFor)
    : reading.value.every(({ latest }) => latest !== null));

/** Done once offices are held and an administrator has spoken for every one of them, by what the record says. */
export function officesStand({ readings }: Offices): PartState {
  const all = awaited(readings.through);
  return all.is === "read" && all.value.given.items.length > 0 && allSpokenFor(all) ? "done" : "optional";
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
    : saved(said({ key: "screen.setup.offices-entered", values: filled }));
/** What the part holds. `places` is how many places the team has chosen, `null` where that isn't known: with none,
 *  nothing is sent. */
export const offices = (view: Offices, places: number | null): View => {
  const { memory, remember } = view;
  return together(
    layout("note", said("screen.setup.offices-says")),
    act(OPS.seedOffices, {
      args: () => (places === 0 ? { missing: "screen.setup.no-place-yet" } : {}),
      reason: "none",
      then: ({ written: { created, held } }) => remember({ filled: { created: created.length, held } }),
    }),
    memory.filled === null ? null : filledSaid(memory.filled, (places ?? 0) > 0),
    // canon:spk1pb — The founder reviews the offices, seats and holders Civicsmith filled in
    layout("note", said("screen.setup.offices-seats")),
    layout("note", said("screen.setup.offices-check")),
    wayTo("places"),
    officesHeld(view),
    memory.added.length === 0 ? null : saved(called(memory.added.join(", "))),
    adding(view),
  );
};
