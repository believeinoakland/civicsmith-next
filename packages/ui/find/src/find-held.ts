// What a member holds together: until when, what changed in it since it was picked, and what is done with all of it.

import { codeWord, foreignCodeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  form,
  layout,
  link,
  moment,
  press,
  row,
  said,
  screenAddress,
  section,
  state,
  strong,
  subsection,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type FindView, type Held, letGoOf, type Shown } from "./find-seen.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  asked,
  asText,
  cited,
  documentAmong,
  isDocument,
  kindNamed,
  laneNamed,
  line,
  listedNamed,
  placeOf,
  questionField,
  roleField,
  sentences,
  space,
} from "./parts.ts";
import { alikeSaid, judgedNamed } from "./told-apart.ts";

/** How much of a set is read at a time. */
const PAGE = 100;

/** What a set was made of, in words. */
const madeOf = ({ search }: Pick<Held, "search">): View =>
  search === null
    ? said("screen.find.held-picked")
    : line(said("screen.find.held-search"), called(`“${search.ask.query}”`), said(laneNamed(search.lane)));

/** What changed under a set since it was made. It never moves by itself: what came since is told, and stays out. */
// canon:q1egev — The hold strip: how many, until when, and what changed since they were picked
// canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
function drifted({ drift }: Shown["selection"]): View {
  const { changed, gone, untold, came } = drift;
  const why =
    came.came === "untold"
      ? (foreignCodeWord("@civicsmith/slice-find" as never, came.why) ??
        foreignCodeWord("@civicsmith/kernel-authority" as never, came.why))
      : null;
  return sentences(
    changed + gone === 0 ? said("screen.find.held-same") : null,
    changed === 0 ? null : said({ key: "screen.find.held-changed", values: { count: changed } }),
    gone === 0 ? null : said({ key: "screen.find.held-gone", values: { count: gone } }),
    untold === 0 ? null : said({ key: "screen.find.held-untold", values: { count: untold } }),
    came.came === "counted" && came.n > 0
      ? said({
          key: came.bounded ? "screen.find.held-came-at-least" : "screen.find.held-came",
          values: { count: came.n },
        })
      : null,
    came.came === "untold" ? said(codeWord("find.came.came", "untold")) : null,
    why === null ? null : said(why),
  );
}

/** One set, and what is done with it. */
function heldSet(view: FindView, held: Held): View {
  const { memory, remember } = view;
  const { selection: id, picked, made, until } = held;
  const opened = memory.opened?.selection.selection === id ? memory.opened : null;
  const last = memory.held?.selection === id ? memory.held : null;
  return together(
    row({
      key: id,
      mark: withIcon("hold"),
      words: [
        strong(said({ key: "screen.find.held-count", values: { count: picked } })),
        called(" · "),
        said("screen.find.held-until"),
        space,
        moment(asText(until)),
      ],
      beneath: line(madeOf(held), together(said("screen.find.held-made"), space, moment(asText(made)))),
      says: together(
        last === null || last.leftOut + last.undetermined === 0
          ? null
          : sentences(
              last.leftOut === 0 ? null : said({ key: "screen.find.held-left-out", values: { count: last.leftOut } }),
              last.undetermined === 0
                ? null
                : said({ key: "screen.find.held-undetermined", values: { count: last.undetermined } }),
            ),
        layout(
          "acts",
          link(screenAddress(AT.findIn, { subject: id }), withIcon("search", said("screen.find.find-in-these")), {
            as: "button",
          }),
          opened === null
            ? act(OPS.readSelection, {
                key: id,
                label: "screen.find.held-open",
                args: () => ({ selection: id, after: null, limit: PAGE }),
                then: ({ written: shown }) => remember({ opened: shown, cited: [] }),
              })
            : press({
                key: id,
                label: "screen.find.held-close",
                means: "screen.find.held-close-means",
                does: () => remember({ opened: null }),
              }),
          act(OPS.releaseSelection, {
            key: id,
            label: "screen.find.held-let-go",
            tone: "quiet",
            args: () => ({ selection: id }),
            then: ({ written: { released } }) => remember(letGoOf(memory, id, released)),
          }),
        ),
        opened === null ? null : inside(view, opened),
      ),
    }),
  );
}

/** What is in a set, and citing it in a question: each document or passage by an act of its own, as a source of its own,
 *  so that the question weighs them one at a time and one it cites already is left as it was. */
// canon:kp10sn — Bulk is the same act scoped to a selection
function inside(view: FindView, { selection, things, next }: Shown): View {
  const { memory, readings, remember } = view;
  const { within: named, questions } = readings;
  const known = named?.is === "read" ? named.value.given.items : [];
  const beside = named?.is === "read" ? named.value.given.beside : undefined;
  const documents = named?.is === "read" ? named.value.each : [];
  const citable = things.some(({ held }) => "document" in held || isDocument(asText(held.id)));
  const fields = `cite-${selection.selection}`;
  return layout(
    "stack",
    layout("small", drifted(selection)),
    !citable
      ? null
      : subsection(
          "screen.find.cite-together",
          layout("small", said("screen.find.cite-together-says")),
          state(asked(questions), (open) =>
            form(
              questionField(`${fields}-in`, "screen.document.cite-in", open),
              open.items.length === 0 ? null : roleField(`${fields}-role`),
            ),
          ),
        ),
    layout(
      "sheet",
      ...things.map(({ held, since }) => {
        const [id, place] = "document" in held ? [asText(held.document), held.place] : [asText(held.id), null];
        const key = place === null ? id : `${id}-${place.ref}`;
        const item = place === null ? known.find((one) => one.id === id) : undefined;
        const cites = place !== null || isDocument(id);
        return row({
          key,
          words:
            place !== null || item === undefined
              ? cites
                ? documentAmong(documents, id)
                : said("screen.find.a-record")
              : (judgedNamed(beside, item.kind, item.id) ?? listedNamed(item)),
          beneath: line(
            place === null ? (item === undefined ? null : said(kindNamed(item.kind))) : placeOf(place),
            place === null ? alikeSaid(beside, id) : null,
            said(codeWord("find.held-now.since", since)),
            memory.cited.includes(key) ? strong(said("screen.find.cited")) : null,
          ),
          end:
            !cites || memory.cited.includes(key)
              ? null
              : act(OPS.citeLeg, {
                  key,
                  label: "screen.find.cite-one",
                  args: ({ chosen }) =>
                    cited({ document: id, place }, chosen(`${fields}-in`), chosen(`${fields}-role`)),
                  then: () => remember({ cited: [...memory.cited, key] }),
                }),
        });
      }),
    ),
    next === null
      ? null
      : layout(
          "acts",
          act(OPS.readSelection, {
            key: `${selection.selection}-on`,
            label: "screen.find.held-more",
            args: () => ({ selection: selection.selection, after: next, limit: PAGE }),
            then: ({ written: more }) => remember({ opened: { ...more, things: [...things, ...more.things] } }),
          }),
        ),
  );
}

/** Everything the member holds together now, for them alone. */
// canon:wfdzn6 — A selection is held by the system, not by the client
export function heldTogether(view: FindView): View | null {
  const { memory, readings, remember } = view;
  const { mine } = readings;
  const none = mine.is === "read" && mine.value.length === 0;
  if (mine.is === "waiting" || (none && memory.let === null)) return null;
  return section(
    "screen.find.held",
    together(
      memory.let === null ? null : layout("note", said("screen.find.held-let")),
      none
        ? null
        : state(mine, (all) =>
            together(
              layout("small", said("screen.find.held-says")),
              layout("sheet", ...all.map((held) => heldSet(view, held))),
              all.length < 2
                ? null
                : layout(
                    "acts",
                    act(OPS.releaseSelection, {
                      key: "all",
                      label: "screen.find.held-let-all",
                      tone: "quiet",
                      args: () => ({ selection: null }),
                      then: ({ written: { released } }) => remember(letGoOf(memory, null, released)),
                    }),
                  ),
            ),
          ),
    ),
    { means: "screen.find.held-means" },
  );
}
