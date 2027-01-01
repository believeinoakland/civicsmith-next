// The sets of statements a lens is made of: those of the team and of the project, one of them read whole with its
// history, and the acts that move it, adopt it and take its adoption back.

import { codeWord } from "@civicsmith/edge-words";
import type { BiasSet, SetEntry } from "@civicsmith/slice-bias";
import {
  act,
  called,
  empty,
  facts,
  fold,
  layout,
  moment,
  type Phrase,
  paragraph,
  press,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  tag,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import {
  type BiasView,
  decidesFor,
  isInside,
  kindSaid,
  labelOf,
  mayWrite,
  subjectApart,
  subjectNamed,
  worded,
} from "./bias-seen.ts";
import { beginning, revising, writing } from "./bias-writing.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, line, memberNamed, space, turning } from "./parts.ts";

const version = (number: number): View => said({ key: "screen.bias.version", values: { number } });
const standing = (stands: BiasSet["shown"]["standsAt"]): View =>
  tag(codeWord("bias", stands), { as: stands === "adopted" ? "good" : "plain" });

// ---- the list ----

const listOf = ({ remember }: BiasView, { items }: Answer<"biasSets">, none: Phrase = "screen.bias.sets-none"): View =>
  items.length === 0
    ? empty(none)
    : layout(
        "sheet",
        ...items.map(({ set, title, state: stands, standing: number, offered }) =>
          row({
            key: set,
            mark: withIcon("flagged"),
            words: strong(written(title)),
            beneath: line(
              version(number),
              offered === null ? null : said({ key: "screen.bias.version-offered", values: { number: offered } }),
            ),
            end: together(
              standing(stands),
              space,
              press({
                label: "screen.bias.open",
                means: "screen.bias.open-means",
                tone: "quiet",
                does: () => remember({ set, offered: false, historyTurned: [] }),
              }),
            ),
          }),
        ),
      );

const all = (view: BiasView): View => {
  const { address, memory, readings, remember } = view;
  return together(
    layout("note", said("screen.bias.sets-says")),
    mayWrite(view)
      ? layout(
          "acts",
          press({
            label: "screen.bias.write",
            means: "screen.bias.write-means",
            icon: "add",
            tone: "primary",
            does: () => remember(beginning(view, address.subject)),
          }),
        )
      : null,
    address.subject === null
      ? null
      : section(
          "screen.bias.sets-project",
          state(asked(readings.sets), (page) =>
            together(
              // Of one that they aren't in, only that they can see none.
              listOf(view, page, isInside(view) === true ? "screen.bias.sets-none" : "screen.bias.sets-none-seen"),
              turning("sets", memory.setsTurned, page.next, (setsTurned) => remember({ setsTurned })),
            ),
          ),
        ),
    section(
      "screen.bias.sets-team",
      state(asked(readings.teamSets), (page) =>
        together(
          listOf(view, page),
          turning("team-sets", memory.teamSetsTurned, page.next, (teamSetsTurned) => remember({ teamSetsTurned })),
        ),
      ),
    ),
  );
};

// ---- one set ----

const contentOf = (view: BiasView, { content }: BiasSet): View =>
  together(
    content.opening === null ? null : written(content.opening),
    content.statements.length === 0
      ? empty("screen.bias.statements-none")
      : layout(
          "sheet",
          ...content.statements.map((one) =>
            row({
              key: one.id,
              mark: withIcon("flagged"),
              words: [
                strong(kindSaid(one)),
                called(" · "),
                said("screen.bias.about"),
                space,
                subjectNamed(view, one.subject),
              ],
              beneath: subjectApart(view, one.subject),
              says: worded(
                one.text,
                line(
                  together(said("screen.bias.why"), space, written(one.justification)),
                  one.locked ? said("screen.bias.locked") : null,
                  one.citations.length === 0
                    ? null
                    : said({ key: "screen.bias.cites", values: { count: one.citations.length } }),
                  one.overrides === null
                    ? null
                    : said(one.text === null ? "screen.bias.sets-aside-team" : "screen.bias.replaces-team"),
                ),
              ),
            }),
          ),
        ),
    facts([
      [
        "screen.bias.does-not-enforce",
        content.doesNotEnforce === null
          ? said("screen.bias.does-not-enforce-unstated")
          : written(content.doesNotEnforce),
      ],
      ...(content.source === null
        ? []
        : ([
            [
              "screen.bias.drawn-from",
              line(
                written(content.source.name),
                content.source.address === null ? null : called(content.source.address),
                content.source.retrieved === null
                  ? null
                  : together(said("screen.bias.read-on"), space, called(content.source.retrieved)),
              ),
            ],
          ] as const)),
    ]),
  );

/** What may be done with a revision's state: whoever may revise a set offers it and takes the offer back; who decides
 *  for whom it was made accepts its words, and retires it once they are accepted. */
// canon:8ja166 — A bias set moves only along its permitted states
// canon:2j6wq5 — Declare a bias set and adopt it
const moving = (view: BiasView, set: BiasSet): View | null => {
  const { shown, project } = set;
  const { revision, standsAt } = shown;
  const beside = revision !== set.standing;
  const move = (to: "draft" | "proposed" | "adopted" | "retired", label: Parameters<typeof said>[0], quiet = false) =>
    act(OPS.moveBiasSet, {
      key: `${revision}-${to}`,
      label,
      ...(quiet && { tone: "quiet" as const }),
      args: ({ reason }) => ({ set: set.set, revision, to, reason }),
      then: () => view.remember({ offered: false }),
    });
  const [writes, decides] = [mayWrite(view, project), decidesFor(view, project)];
  const moves =
    standsAt === "draft"
      ? [
          writes && set.content.statements.length > 0 ? move("proposed", "screen.bias.offer") : null,
          writes ? move("retired", "screen.bias.retire", true) : null,
        ]
      : standsAt === "proposed"
        ? [
            decides ? move("adopted", "screen.bias.accept") : null,
            writes && !beside ? move("draft", "screen.bias.back-to-draft", true) : null,
            writes ? move("retired", beside ? "screen.bias.withdraw-offer" : "screen.bias.retire", true) : null,
          ]
        : standsAt === "adopted" && decides
          ? [move("retired", "screen.bias.retire", true)]
          : [];
  return moves.every((one) => one === null) ? null : layout("acts", ...moves);
};

/** Adopting the revision shown, for the team or the project this was opened from, and taking an adoption back. */
// canon:w9sxtm — An adoption pins exactly the revision the member read and chose
// canon:8fjfcz — An adoption carries the adopter's own reason, in their words
const adopting = (view: BiasView, { set, project: madeFor, shown }: BiasSet): View | null => {
  const { subject: project } = view.address;
  const { lens } = view.readings;
  const level = project === null ? "team" : "project";
  if (!decidesFor(view, project) || (madeFor !== null && madeFor !== project)) return null;
  const adoptions =
    lens.is === "read"
      ? [
          ...(lens.value.given.lens.inForce === true ? lens.value.given.lens.sets : []),
          ...lens.value.given.lens.pinsNotInForce,
        ].filter((one) => one.set === set && one.level === level)
      : [];
  const pinned = adoptions.some(({ revision }) => revision === shown.revision);
  const offers = ["proposed", "adopted"].includes(shown.standsAt) && !pinned;
  if (!offers && adoptions.length === 0) return null;
  return section(
    project === null ? "screen.bias.adopt-team" : "screen.bias.adopt-project",
    together(
      offers
        ? together(
            layout(
              "note",
              said(shown.standsAt === "adopted" ? "screen.bias.adopt-says" : "screen.bias.adopt-offered-says"),
            ),
            act(OPS.adoptBiasSet, {
              key: String(shown.revision),
              label: "screen.bias.adopt",
              tone: "primary",
              args: ({ reason }) => ({ set, revision: shown.revision, project, reason }),
            }),
          )
        : null,
      adoptions.length === 0
        ? null
        : together(
            layout(
              "small",
              said("screen.bias.adopted-now"),
              space,
              ...adoptions.map(({ revision }, index) => [index === 0 ? null : called(", "), version(revision)]),
            ),
            act(OPS.withdrawBiasAdoption, {
              tone: "quiet",
              args: ({ reason }) => ({ set, project, reason }),
            }),
          ),
    ),
    { means: "screen.bias.adopt-means" },
  );
};

const entry = (one: SetEntry): View => {
  const [by, at] = one.entry === "revised" ? [one.revision.by, one.revision.at] : [one.by, one.at];
  const what =
    one.entry === "revised"
      ? version(one.revision.revision)
      : one.entry === "taken_up"
        ? said(codeWord("bias", one.uptake))
        : one.entry === "moved"
          ? together(version(one.revision), called(" · "), said(codeWord("bias", one.to)))
          : together(
              version(one.revision),
              called(" · "),
              said(codeWord("bias", one.project === null ? "team" : "project")),
            );
  return row({
    key: `${one.entry}-${at}`,
    mark: withIcon("changed"),
    words: [strong(said(codeWord("bias", one.entry))), called(" · "), what],
    beneath: together(memberNamed(by), called(", "), moment(at)),
    says: one.reason === null ? null : written(one.reason),
  });
};

const oneSet = (view: BiasView, set: BiasSet): View => {
  const { memory, readings, remember } = view;
  const offered = memory.offered === false ? null : asked(readings.offered);
  const showing = (shown: BiasSet): View =>
    together(
      paragraph(
        version(shown.shown.revision),
        space,
        standing(shown.shown.standsAt),
        space,
        line(
          together(memberNamed(shown.shown.by), called(", "), moment(shown.shown.at)),
          said(shown.project === null ? "screen.bias.teams" : "screen.bias.projects"),
        ),
      ),
      contentOf(view, shown),
      moving(view, shown),
      adopting(view, shown),
    );
  // A new revision starts from the one offered where there is one, so that nobody replaces an offer they have not read.
  const base = set.offered === null ? set : offered?.is === "read" ? offered.value.given : null;
  return together(
    subsection({ key: "screen.bias.set-named", values: { title: set.content.title } }),
    layout(
      "acts",
      press({
        label: "screen.bias.all-sets",
        means: "screen.bias.all-sets-means",
        icon: "back",
        tone: "quiet",
        does: () => remember({ set: null, offered: false }),
      }),
      base === null || set.state === "retired" || !mayWrite(view, set.project)
        ? null
        : press({
            label: "screen.bias.revise",
            means: "screen.bias.revise-means",
            does: () =>
              remember(
                beginning(
                  view,
                  base.project,
                  revising(base, (id) => labelOf(readings, id)),
                ),
              ),
          }),
    ),
    set.offered === null
      ? null
      : layout(
          "box",
          said({ key: "screen.bias.offered-beside", values: { number: set.offered } }),
          press({
            label: offered === null ? "screen.bias.show-offered" : "screen.bias.show-standing",
            means: "screen.bias.show-offered-means",
            does: () => remember({ offered: offered === null ? (set.offered ?? false) : false }),
          }),
        ),
    offered === null ? showing(set) : state(offered, ({ given }) => showing(given)),
    // canon:7rne9a — Amending an adopted set makes a new revision of the same set
    fold(
      "record",
      "screen.bias.record",
      state(asked(readings.history), ({ items, next }) =>
        together(
          layout("sheet", ...items.map(entry)),
          turning("history", memory.historyTurned, next, (historyTurned) => remember({ historyTurned })),
        ),
      ),
    ),
  );
};

export const sets = (view: BiasView): View =>
  view.memory.writing !== null
    ? writing(view, view.memory.writing)
    : view.memory.set !== null
      ? state(asked(view.readings.set), ({ given }) => oneSet(view, given))
      : all(view);
