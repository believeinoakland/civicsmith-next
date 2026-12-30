// Action: how this kind of action goes, by the guides of the places and of the team, as facts; and everything that was done
// to it, from which words that may not be held are removed for good.

import { codeWord, findWord } from "@civicsmith/edge-words";
import type { ProcedureGuides } from "@civicsmith/slice-guides";
import {
  called,
  day,
  layout,
  type Phrase,
  press,
  row,
  rows,
  said,
  section,
  state,
  strong,
  subsection,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { entriesOf, entryInLine } from "./action-letters.ts";
import { type Action, type ActionView, mayHere } from "./action-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, byAndWhen, line, note, small, space, turning, wordsOf } from "./parts.ts";
import { removes, removingOne } from "./removing.ts";
import { kindSaid } from "./shown.ts";

// ---- how this kind goes ----

type Profiled = Extract<ProcedureGuides["profiles"], { readonly state: "held" }>["guide"];
type OfProfile = Extract<Profiled, { readonly given: true }>["value"];
type Routes = OfProfile["items"];
const routesSaid = (all: Routes): View =>
  layout(
    "sheet",
    ...all.map(({ route, expect, citation, after }, nth) =>
      row({
        key: `route-${nth}`,
        words: called(route),
        beneath: line(
          expect === null ? null : together(said(codeWord("guides", "expect")), called(": "), called(expect)),
          together(said(codeWord("guides", "citation")), called(": "), called(citation)),
        ),
        says:
          after.length === 0
            ? null
            : small(
                said(codeWord("guides", "after")),
                called(": "),
                ...after.map((one, at) => {
                  const own = findWord(`action-keeping.${one}`)?.key ?? null;
                  return together(
                    at === 0 ? null : called(", "),
                    own === null ? called(one.replaceAll("_", " ")) : said(own as Phrase),
                  );
                }),
              ),
      }),
    ),
  );
const profileGuide = ({ items, status, bases }: OfProfile): View =>
  layout(
    "stack",
    routesSaid(items),
    small(said(codeWord("guides", status))),
    ...bases.map(({ basis, confirmBy }) =>
      small(
        called(basis),
        confirmBy === null
          ? null
          : together(called(" "), said("screen.action.route-confirm-by"), space, day(confirmBy)),
      ),
    ),
  );
const withheldFrom = (one: { readonly given: false }): View => {
  void one;
  return small(said("screen.projects.some-withheld"));
};

/** The guides for this kind: what the places give, whole or in disagreement; then the team's own, each with whose it is.
 *  None is ranked, and none recommended. */
// canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
// canon:0g18m6 — Procedure guide
function guides({ label, profiles, team }: ProcedureGuides): View {
  const ofProfile = (one: Profiled): View => (one.given ? profileGuide(one.value) : withheldFrom(one));
  return layout(
    "stack",
    note(said(codeWord("guides", label))),
    small(said("screen.action.routes-unranked")),
    profiles.state === "held"
      ? ofProfile(profiles.guide)
      : profiles.state !== "undetermined"
        ? note(
            said(
              profiles.state === "missing"
                ? "screen.action.routes-missing"
                : profiles.state === "none_needed"
                  ? "screen.action.routes-none-needed"
                  : "screen.action.routes-not-given",
            ),
          )
        : together(
            note(said("screen.action.routes-differ")),
            ...profiles.guides.map(ofProfile),
            ...profiles.says.map(({ procedure, basis }) =>
              small(said(codeWord("guides", procedure)), called(" "), called(basis)),
            ),
          ),
    team.items.length === 0
      ? small(said("screen.action.routes-team-none"))
      : subsection(
          "screen.action.routes-team",
          together(
            ...team.items.map((one) => {
              if (!one.given) return withheldFrom(one);
              const { body, origin, standing } = one.value.guide;
              if (body === null || body.purpose !== "procedure") return small(said("screen.action.some-expunged"));
              const by = "by" in origin && typeof origin.by === "string" ? origin.by : null;
              const own = findWord(`guides.${String((standing as { readonly is?: unknown }).is ?? standing)}`)?.key;
              return layout(
                "stack",
                small(
                  own == null ? null : said(own as Phrase),
                  by === null
                    ? null
                    : together(called(" · "), said({ key: "screen.project.by", values: { member: by } })),
                ),
                routesSaid(body.items),
              );
            }),
          ),
        ),
    team.next === null ? null : small(said("screen.project.choices-part")),
  );
}

/** Showing the routes, which are asked for only then. */
// canon:xh9rrm — Action
export function routes(
  view: {
    readonly memory: { readonly routes: string | null };
    readonly readings: Pick<ActionView["readings"], "routes">;
    readonly remember: (some: { readonly routes: string | null }) => void;
  },
  action: Pick<Action, "kind" | "label">,
): View {
  const { memory, readings, remember } = view;
  const isShown = memory.routes !== null;
  return section(
    "screen.action.routes",
    layout(
      "stack",
      small(said("screen.action.routes-says"), space, kindSaid(action)),
      layout(
        "acts",
        press({
          key: "routes",
          label: isShown ? "screen.action.routes-hide" : "screen.action.routes-show",
          means: "screen.action.routes-means",
          on: isShown,
          does: () => remember({ routes: isShown ? null : String(action.kind) }),
        }),
      ),
      isShown ? state(asked(readings.routes), guides) : null,
    ),
  );
}

// ---- its history ----

const fieldSaid = (what: string): View | null => {
  const own = findWord(`action-dates.${what}`)?.key ?? findWord(`action.${what}`)?.key;
  return own == null ? null : said(own as Phrase);
};

/** One act on the action: what was done, the part it changed, the words it wrote, and by whom and when. */
function deed(view: ActionView, { act: id, did, what, by, at, wrote, on }: Answer<"actionHistory">["items"][number]) {
  const entry = entriesOf(view).find((letter) => String(letter.entry) === String(on));
  return {
    key: String(id),
    words: together(
      strong(said(codeWord("action-dates", did))),
      what === null ? null : together(called(": "), fieldSaid(what)),
      wrote === null ? null : together(called(" "), wordsOf(wrote)),
    ),
    beneath: line(
      by === null ? said("screen.action.by-civicsmith") : null,
      byAndWhen({ by: by === null ? null : String(by), at }),
      entry === undefined ? null : entryInLine(entry),
    ),
  };
}

/** Every act on the action, the newest first; and removing for good the words that one of them wrote. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
// canon:2fvj3r — Expunging
export function past(view: ActionView, action: Action): View {
  const { memory, readings, remember } = view;
  const { historyOn } = memory;
  const may = mayHere(view, action) && view.offers(OPS.expungeFromAction);
  const isShown = historyOn !== null;
  return section(
    "screen.action.history",
    layout(
      "stack",
      layout(
        "acts",
        press({
          key: "history",
          label: isShown ? "screen.action.history-hide" : "screen.action.history-show",
          means: "screen.action.history-means",
          on: isShown,
          does: () => remember({ historyOn: isShown ? null : [], ground: null }),
        }),
      ),
      !isShown
        ? null
        : state(asked(readings.history), ({ items, next }) =>
            together(
              may
                ? rows({
                    name: "acts",
                    rows: items.map((one) => ({
                      ...deed(view, one),
                      ...(one.did !== "date_passed" &&
                        one.did !== "expunged" && { pick: said(codeWord("action-dates", one.did)) }),
                    })),
                    empty: said("screen.action.history-none"),
                    hold: {
                      acts: () =>
                        together(
                          small(said("screen.action.remove-says")),
                          small(said("screen.intake.reason-stays")),
                          removes(view, "acts", ({ picked }) => picked("acts").map((id) => ({ act: id }))),
                        ),
                    },
                  })
                : items.length === 0
                  ? note(said("screen.action.history-none"))
                  : layout("sheet", ...items.map((one) => row(deed(view, one)))),
              turning("acts", historyOn, next, (to) => remember({ historyOn: to })),
              may ? removingOne(view, "gone", { proposalsOfGone: String(action.action) }) : null,
            ),
          ),
    ),
  );
}
