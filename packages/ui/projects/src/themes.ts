// The team's themes: every one, newest first, and declaring one; and one theme, with what members placed in it and, apart
// from that, its hunches and what was taken out.

import {
  type Address,
  type Ask,
  act,
  called,
  each,
  explained,
  field,
  fold,
  form,
  heading,
  layout,
  link,
  look,
  moment,
  origin,
  paragraph,
  press,
  type Reading,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  searchBox,
  section,
  setAside,
  state,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  asked,
  courtBefore,
  courtBeforeAny,
  documentAmong,
  FIND,
  line,
  orNull,
  pageAt,
  placeOf,
  sentences,
  space,
  type Turned,
  themeNamed,
  turning,
  wentFrom,
} from "./parts.ts";

type One = Answer<"readTheme">;
type Placement = One["members"][number];
type Reads = {
  /** The themes listed, each with what stands in it, which says how many are placed. */
  readonly listed: { readonly given: Answer<"themes">; readonly each: readonly Reading<One>[] };
  /** The one the address names, with its documents, by which they are called. */
  readonly one: { readonly given: One; readonly each: readonly Reading<Answer<"heldDocument">>[] };
  readonly court: Answer<"courtNotice">;
  /** The themes that hold the name being written for a new one, asked only then. */
  readonly alike?: Answer<"themes">;
};
type Memory = {
  readonly words: string;
  readonly turned: Turned;
  /** The name of a theme being declared, as the member last paused on it. */
  readonly naming: string;
};
type ThemesView = ScreenView<Reads, Memory>;

const PAGE = 20;
/** The most placements of a listed theme that are counted, and the most of one theme that are shown. */
const COUNTED = 100;
const SHOWN = 500;
/** The most documents asked for by their ids to say what they are called. */
const NAMED = 100;

/** A name as it is compared: neither its case nor its spaces tell two themes apart. */
const plain = (name: string): string => name.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();

const asks = ({ subject }: Address, { words, turned, naming }: Memory) => ({
  ...(subject === null
    ? {
        listed: each(look(OPS.themes, { words: orNull(words), after: pageAt(turned), limit: PAGE }), ({ items }) =>
          items.map(({ id }) => look(OPS.readTheme, { theme: id, limit: COUNTED })),
        ),
        ...(plain(naming) !== "" && {
          alike: look(OPS.themes, { words: plain(naming), after: null, limit: SHOWN }),
        }),
        court: look(OPS.courtNotice, {}),
      }
    : {
        one: each(look(OPS.readTheme, { theme: subject, limit: SHOWN }), ({ members, hunches, takenOut }) =>
          [
            ...new Set(
              [...members, ...hunches, ...takenOut.placements.map(({ placement }) => placement)].map(
                ({ target }) => target.document,
              ),
            ),
          ]
            .slice(0, NAMED)
            .map((document) => look(OPS.heldDocument, { document })),
        ),
        court: look(OPS.courtNotice, {}),
      }),
});

/** Who declared a theme, by their handle, and when. */
// canon:8989en — Every reading of a theme shows the declarer's handle; member id and cover reach administrators alone
const declaredBy = ({ declarerHandle, at }: One["theme"]): View =>
  line(said({ key: "screen.themes.declared-by", values: { member: declarerHandle } }), moment(at));
const testOf = ({ test }: One["theme"]): View => together(said("screen.themes.belongs"), space, written(test));

/** That something read in a letter that stood in a theme went, once the theme is read. */
const wentIn = (view: ThemesView, read: Reading<One> | undefined): View | null =>
  read?.is === "read" ? wentFrom(view, read.value.removed) : null;

// ---- every theme ----

/** How many are placed in a theme and how many hunches it has, of those the member may see. */
const countsOf = (read: Reading<One> | undefined): View | null => {
  if (read?.is !== "read") return null;
  const { members, hunches } = read.value;
  const count = (all: readonly Placement[], some: "placed" | "hunches"): View =>
    said({
      key: all.length >= COUNTED ? `screen.themes.${some}-least` : `screen.themes.${some}`,
      values: { count: all.length },
    });
  return line(count(members, "placed"), count(hunches, "hunches"));
};

const DECLARE: typeof OPS.declareTheme.name = "declare_theme";

/** The themes that have the very name being written for a new one, each with its test: it refuses nothing. */
// canon:s58h2s — Themes
function namesakes({ memory, readings }: ThemesView): View | null {
  const alike = asked(readings.alike);
  const all = alike.is === "read" ? alike.value.items.filter(({ name }) => plain(name) === plain(memory.naming)) : [];
  return all.length === 0
    ? null
    : together(
        layout("note", said("screen.themes.same-name")),
        layout(
          "sheet",
          ...all.map((theme) =>
            row({
              key: `same-${theme.id}`,
              mark: withIcon("connection"),
              words: together(themeNamed(theme), paragraph(testOf(theme))),
              beneath: declaredBy(theme),
            }),
          ),
        ),
      );
}

/** Declaring a theme, by its name and the test any member can check a placement by. */
// canon:gq7zq1 — A theme carries its test, and cannot be declared without one
function declaring(view: ThemesView): View {
  const { readings, remember, go } = view;
  const before = courtBefore(asked(readings.court), DECLARE);
  return fold(
    "declare",
    "screen.themes.declare",
    form(
      field({
        name: "name",
        label: "screen.themes.name",
        help: "screen.themes.name-help",
        takes: "line",
        ownWords: true,
        paused: (naming) => remember({ naming }),
      }),
      namesakes(view),
      field({
        name: "test",
        label: "screen.themes.belongs-when",
        help: "screen.themes.test-help",
        takes: "line",
        ownWords: true,
      }),
      before.note,
      layout(
        "acts",
        act(OPS.declareTheme, {
          label: "screen.themes.declare-it",
          tone: "primary",
          reason: "none",
          args: ({ typed }) => {
            const [name, test] = [typed("name").trim(), typed("test").trim()];
            if (name === "") return { missing: "screen.themes.name-needed" };
            return test === "" ? { missing: "screen.themes.test-needed" } : { name, test };
          },
          ...before.after,
          then: ({ written: { id } }) => {
            remember({ naming: "" });
            go(screenAddress(AT.themes, { subject: id }));
          },
        }),
      ),
    ),
  );
}

function every(view: ThemesView): View {
  const { memory, readings, remember } = view;
  return together(
    heading(
      "screen.themes.purpose",
      "screen.themes.title",
      sentences(said("screen.themes.gathers"), said("screen.themes.never")),
    ),
    section(
      "screen.themes.every",
      together(
        searchBox(
          { name: "words", label: "screen.themes.words", starts: memory.words },
          press({
            label: "screen.themes.search",
            means: "screen.themes.search-means",
            icon: "search",
            tone: "primary",
            does: ({ typed }) => remember({ words: typed("words").trim(), turned: [] }),
          }),
        ),
        state(asked(readings.listed), ({ given: { items, next }, each: read }) =>
          together(
            items.length === 0
              ? layout("note", said(memory.words === "" ? "screen.themes.none" : "screen.themes.none-such"))
              : layout(
                  "sheet",
                  ...items.map((theme, at) =>
                    row({
                      key: theme.id,
                      mark: withIcon("connection"),
                      words: together(themeNamed(theme), paragraph(testOf(theme))),
                      beneath: together(line(countsOf(read[at]), declaredBy(theme)), wentIn(view, read[at])),
                    }),
                  ),
                ),
            turning("themes", memory.turned, next, (turned) => remember({ turned })),
          ),
        ),
      ),
    ),
    declaring(view),
  );
}

// ---- one theme ----

const placingHunch = (proposal: string, key: string): View =>
  act(OPS.acceptThemeProposal, {
    key,
    label: "screen.document.theme-belongs",
    args: () => ({ proposal, taken: { uptake: "as_proposed" as const } }),
  });

/** Something in a theme: placed there, which only the member who placed it takes out; or a hunch, which counts for nothing
 *  until a member places it, and which any member may place or reject. */
// canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
// canon:e59nnh — Only the member who made a connection, attached a source or placed material in a theme withdraws it
function placed(view: ThemesView, one: Placement, at: number, documents: Reads["one"]["each"]): View {
  const { theme, target, standing, byHandle, note, proposal } = one;
  const isHunch = standing === "hunch";
  const key = `${standing}-${at}`;
  const isTheirs = byHandle === view.me?.member;
  return row({
    key,
    mark: withIcon(isHunch ? "hunch" : "capture"),
    words: line(documentAmong(documents, target.document), placeOf(target.extent)),
    beneath: line(
      isHunch ? origin({ by: "machine" }) : null,
      said({
        key: isHunch ? "screen.document.theme-proposed-by" : "screen.document.theme-placed-by",
        values: { member: byHandle },
      }),
      moment(one.at),
    ),
    // A member's own placement may go without one, and says nothing then.
    ...((isHunch || note !== null) && { says: explained(note) }),
    end: layout(
      "acts",
      isHunch && proposal !== null
        ? placingHunch(proposal, key)
        : isHunch
          ? act(OPS.placeInTheme, {
              key,
              label: "screen.document.theme-belongs",
              reason: "none",
              args: () => ({ theme, target, note: null }),
            })
          : null,
      isHunch || isTheirs
        ? act(OPS.withdrawFromTheme, {
            key,
            label: isHunch ? "screen.document.theme-reject" : "screen.themes.take-out",
            args: ({ reason }) => ({ theme, target, reason }),
            ...courtBefore(asked(view.readings.court), OPS.withdrawFromTheme.name).after,
          })
        : null,
    ),
  });
}

type Out = One["takenOut"]["placements"][number];
const outNamed = ({ placement: { target } }: Out, documents: Reads["one"]["each"]): View =>
  line(documentAmong(documents, target.document), placeOf(target.extent));

/** What was taken out by the member who placed it, when and why. */
const takenOutRow = (one: Out, at: number, documents: Reads["one"]["each"]): View =>
  row({
    key: `out-${at}`,
    mark: withIcon("capture"),
    words: outNamed(one, documents),
    beneath: line(
      said({ key: "screen.themes.taken-out-by", values: { member: one.endedByHandle } }),
      moment(one.endedAt),
    ),
    says: explained(one.reason),
  });

/** The hunches that members set aside, apart, each to be placed by the act that accepts an open one. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
const asideHunches = (all: readonly Out[], isCut: boolean, documents: Reads["one"]["each"]): View | null =>
  setAside(
    "hunches",
    all.map((one, at) => {
      const { placement, endedByHandle, endedAt, reason, taken } = one;
      const { proposal, note } = placement;
      return {
        key: `${at}`,
        mark: origin({ by: "machine" }),
        words: outNamed(one, documents),
        by: { who: called(endedByHandle), at: endedAt },
        reason,
        says: explained(note),
        ...(taken !== undefined && { taken: { by: called(taken.byHandle), at: taken.at } }),
        ...(proposal !== null && { act: layout("acts", placingHunch(proposal, `aside-${at}`)) }),
      };
    }),
    { rest: isCut ? layout("small", said("screen.shell.aside-more")) : null },
  );

const oneTheme = (view: ThemesView): View =>
  state(
    asked(view.readings.one),
    ({ given: { theme, members, hunches, truncated, takenOut, removed }, each: documents }) => {
      const withdrawn = takenOut.placements.filter(({ ended }) => ended === "withdrawn");
      return together(
        heading("screen.themes.one-purpose", { thing: called(theme.name), card: [testOf(theme)] }, testOf(theme)),
        layout("small", declaredBy(theme)),
        layout("note", said("screen.themes.gathers"), space, said("screen.themes.never")),
        hunches.length > 0 || members.some(({ byHandle }) => byHandle === view.me?.member)
          ? courtBeforeAny(asked(view.readings.court), OPS.withdrawFromTheme.name)
          : null,
        wentFrom(view, removed),
        section(
          "screen.themes.placed-in-it",
          members.length === 0
            ? layout("note", said("screen.find.theme-empty"))
            : layout("sheet", ...members.map((one, at) => placed(view, one, at, documents))),
          { means: "screen.themes.placed-in-it-means" },
        ),
        hunches.length === 0
          ? null
          : section(
              "screen.themes.not-placed",
              together(
                layout("note", said("screen.themes.hunch-is")),
                layout("sheet", ...hunches.map((one, at) => placed(view, one, at, documents))),
              ),
            ),
        truncated ? layout("small", said("screen.find.theme-cut")) : null,
        asideHunches(
          takenOut.placements.filter(({ ended }) => ended === "rejected"),
          takenOut.truncated,
          documents,
        ),
        withdrawn.length === 0
          ? null
          : section(
              "screen.themes.taken-out",
              together(
                layout("sheet", ...withdrawn.map((one, at) => takenOutRow(one, at, documents))),
                takenOut.truncated ? layout("small", said("screen.themes.taken-out-cut")) : null,
              ),
              { means: "screen.themes.taken-out-means" },
            ),
        layout("small", said("screen.themes.place-from"), space, link(FIND, said("screen.themes.find-one"))),
      );
    },
  );

// canon:s58h2s — Themes
export const themes: Screen<Reads, Memory> = {
  id: "themes",
  at: AT.themes,
  frame: "working",
  title: "screen.themes.title",
  place: "projects",
  opens: ["theme"],
  named: ({ address, readings: { one } }) =>
    address.subject !== null && one?.is === "read" ? called(one.value.given.theme.name) : null,
  path: ({ address }) =>
    address.subject === null ? [] : [{ words: said("screen.themes.title"), to: screenAddress(AT.themes, {}) }],
  memory: { words: "", turned: [], naming: "" },
  asks: (address, memory) => asks(address, memory) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view) => (view.address.subject === null ? every(view) : oneTheme(view)),
};
