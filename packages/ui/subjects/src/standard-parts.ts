// What the forms on a rule's page choose: a passage, somebody, another rule, and which provision of a rule does something
// or has it done to it. A provision is one that its rule's page lists; where none is named, that is said, and never read
// as the whole.

import type { NormRead } from "@civicsmith/substrate-norm-binding";
import type { HeldPortion, Norm } from "@civicsmith/substrate-norms";
import {
  called,
  layout,
  link,
  type Missing,
  type Phrase,
  type Reading,
  said,
  state,
  strong,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { chooseLaw, chooseSource, chooseWhom } from "./choosing.ts";
import { atTimes, menu, menuAtOnce, type Named, type Names, note, passageNamed, placed, standardAt } from "./parts.ts";
import {
  BODIES,
  type LawKey,
  type PartKey,
  provision,
  type SourceKey,
  type StandardView,
  type WhomKey,
} from "./standard-page.ts";
import { type EventsRead, eventSaid } from "./timeline-page.ts";

/** Choosing a passage: of the whole record, or, where the documents are named, of these alone. */
export const sourceIn = (
  { memory, remember, readings }: StandardView,
  key: SourceKey,
  label: Phrase,
  { documents, help }: { readonly documents?: readonly string[]; readonly help?: Phrase } = {},
): View =>
  chooseSource({
    key: `source-${key}`,
    label,
    ...(help !== undefined && { help }),
    stands: memory.source[key],
    change: (stands) =>
      remember({ source: { ...memory.source, [key]: stands }, ...(documents !== undefined && { within: documents }) }),
    found: atTimes(readings[`source-${key}`]),
  });
/** What may be looked for in each place. */
export const kindsOf = (key: WhomKey) => (key === "proceeding" ? (["proceeding"] as const) : BODIES);
export const whomIn = ({ memory, remember, readings }: StandardView, key: WhomKey, label: Phrase, help: Phrase): View =>
  chooseWhom({
    key: `whom-${key}`,
    label,
    help,
    stands: memory.whom[key],
    change: (stands) => remember({ whom: { ...memory.whom, [key]: stands } }),
    found: atTimes(readings[`whom-${key}`]),
    kinds: kindsOf(key),
    but: null,
  });
/** Choosing another rule. What was said of a provision of one is never taken for another's. */
export const lawIn = (
  { memory, remember, readings }: StandardView,
  key: LawKey,
  label: Phrase,
  help: Phrase,
  kinds: readonly Norm["kind"][] | null,
  but: string | null,
): View =>
  chooseLaw({
    key: `law-${key}`,
    label,
    help,
    stands: memory.law[key],
    change: (stands) =>
      remember({
        law: { ...memory.law, [key]: stands },
        ...(key in memory.part && { part: { ...memory.part, [key]: "" } }),
      }),
    found: atTimes(readings[`law-${key}`]),
    kinds,
    but,
  });
/** Choosing one of what happened that somebody took part in. */
export const eventIn = (name: string, label: Phrase, events: Reading<EventsRead> | undefined): View =>
  state(events ?? { is: "waiting" }, ({ given: { items, more }, names }) =>
    items.length === 0
      ? note("screen.money.moved-none")
      : together(
          menu(
            name,
            label,
            items.map((event) => ({ value: event.id, words: eventSaid({ event, names }) })),
          ),
          more ? note("screen.money.moved-more") : null,
        ),
  );

// ---- which provision ----

export const [WHOLE, UNTOLD, PART] = ["whole", "untold", "part "] as const;
/** The provision that a choice names, or `null`. */
export const partOf = (chosen: string): HeldPortion["path"] | null =>
  chosen.startsWith(PART) ? (chosen.slice(PART.length) as HeldPortion["path"]) : null;

/** The rule whose provisions are chosen among, as it was read: the page's own, or another that was chosen. */
const readOf = ({ readings }: StandardView, key: PartKey): Reading<Named<NormRead>> =>
  atTimes(key === "own" ? readings.read : readings[`parts-${key}`]) ?? { is: "waiting" };
/** Whether another rule still has to be chosen first. */
const isUnchosen = ({ memory }: StandardView, key: PartKey): boolean =>
  key !== "own" && memory.law[key].chosen === null;
/** The provision that was chosen, where the rule still lists it. */
const chosenOf = (view: StandardView, key: PartKey): HeldPortion | null => {
  const read = readOf(view, key);
  const path = partOf(view.memory.part[key]);
  return read.is === "read" ? (read.value.given.portions.find((one) => one.path === path) ?? null) : null;
};

/** The provisions that a rule's page lists, to choose one of, and what else can be answered. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
const partIn = (
  { memory, remember }: StandardView,
  key: PartKey,
  label: Phrase,
  portions: readonly HeldPortion[],
  others: readonly { readonly value: string; readonly words: Phrase }[],
  help?: Phrase,
): View =>
  menuAtOnce(
    `part-${key}-${memory.made[key === "own" ? "relate" : key]}`,
    label,
    [
      ...portions.map(({ path }) => ({ value: `${PART}${path}`, words: together(provision(path)) })),
      ...others.map(({ value, words }) => ({ value, words: said(words) })),
    ],
    memory.part[key],
    (value) => remember({ part: { ...memory.part, [key]: value } }),
    help,
  );
/** The passage that a provision was entered with, by which it is cited. */
const citedBy = (label: Phrase, { passage, placeUndetermined }: HeldPortion, names: Names): View =>
  layout("stack", strong(said(label)), layout("box", passageNamed(names, placed(passage, placeUndetermined))));
/** The page of the rule on which a provision has to be entered first. */
const ruleOf = ({ memory }: StandardView, key: PartKey): ViewPart => {
  const law = key === "own" ? null : memory.law[key].chosen;
  return law === null ? null : layout("links", link(standardAt(law.id), called(law.citation)));
};

/** Which provision, and the passage that shows it. */
export type SaidBy = { readonly path: HeldPortion["path"] | null; readonly cites: HeldPortion["passage"] };
/** The provision by which a rule does something to another, and its passage: one that is listed is cited by the passage it
 *  was entered with, so that the two never disagree; else the passage is looked for, and no provision is named. `whole`
 *  says that the rule may do it as a whole, which is asked apart from a provision that isn't listed. */
// canon:m1nrdd — An imposition binds from the imposing law's own in-force date
// canon:8ghvb1 — Undetermined is a first-class answer
export function doneBy(
  view: StandardView,
  key: PartKey,
  source: SourceKey,
  words: { readonly label: Phrase; readonly help?: Phrase; readonly passage: Phrase },
  whole = false,
): { readonly fields: ViewPart; readonly given: () => SaidBy | Missing } {
  const { memory } = view;
  const stands = memory.part[key];
  const read = readOf(view, key);
  const one = chosenOf(view, key);
  const search = sourceIn(view, source, words.passage);
  const isAsked = (portions: readonly HeldPortion[]): boolean => whole || portions.length > 0;
  return {
    fields: isUnchosen(view, key)
      ? null
      : state(read, ({ given: { portions }, names }) =>
          isAsked(portions)
            ? together(
                partIn(
                  view,
                  key,
                  words.label,
                  portions,
                  [
                    ...(whole ? [{ value: WHOLE, words: "screen.standard.part-as-whole" as const }] : []),
                    { value: UNTOLD, words: "screen.standard.part-unlisted" },
                  ],
                  words.help,
                ),
                one !== null
                  ? citedBy("screen.standard.part-passage", one, names)
                  : stands === UNTOLD || stands === WHOLE
                    ? together(
                        stands === UNTOLD
                          ? note(whole ? "screen.standard.part-own-untold" : "screen.standard.part-unlisted-says")
                          : null,
                        search,
                      )
                    : null,
              )
            : together(note("screen.standard.part-none"), ruleOf(view, key), search),
        ),
    given: () => {
      if (
        read.is !== "read" ||
        (one === null && stands !== UNTOLD && stands !== WHOLE && isAsked(read.value.given.portions))
      )
        return { missing: "screen.standard.part-needed" };
      if (one !== null) return { path: one.path, cites: one.passage };
      const { chosen } = memory.source[source];
      return chosen === null ? { missing: "screen.subject.source-needed" } : { path: null, cites: chosen.passage };
    },
  };
}

/** What of another rule something is done to: the whole of it, or a provision that its page lists, shown with its passage,
 *  so that whoever takes the wrong one can see it. One that isn't listed, or can't be told, can't be recorded: a link that
 *  names none means the whole. So the page says where to enter it first. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:13aqb8 — A relation cites a passage of the "from" norm the viewer may read, and a relation from a portion to itself is refused
export function doneTo(
  view: StandardView,
  key: PartKey,
  label: Phrase,
): { readonly fields: ViewPart; readonly given: () => { readonly path: HeldPortion["path"] | null } | Missing } {
  const stands = view.memory.part[key];
  const one = chosenOf(view, key);
  return {
    fields: isUnchosen(view, key)
      ? null
      : state(readOf(view, key), ({ given: { portions }, names }) =>
          together(
            partIn(view, key, label, portions, [
              { value: WHOLE, words: "screen.standard.part-all" },
              { value: UNTOLD, words: "screen.standard.part-unknown" },
            ]),
            one !== null ? citedBy("screen.standard.part-its-passage", one, names) : null,
            stands === UNTOLD ? together(note("screen.standard.part-enter-first"), ruleOf(view, key)) : null,
          ),
        ),
    given: () => {
      if (stands === WHOLE) return { path: null };
      if (one !== null) return { path: one.path };
      return { missing: stands === UNTOLD ? "screen.standard.part-first" : "screen.standard.part-needed-to" };
    },
  };
}

/** A provision that has to be named, with the passage it was entered with; `first` says why, where it isn't listed. */
export function provisionNamed(
  view: StandardView,
  key: PartKey,
  words: { readonly label: Phrase; readonly passage: Phrase; readonly first: Phrase },
): {
  readonly fields: ViewPart;
  readonly given: () => { readonly path: HeldPortion["path"]; readonly cites: HeldPortion["passage"] } | Missing;
} {
  const one = chosenOf(view, key);
  const stands = view.memory.part[key];
  return {
    fields: isUnchosen(view, key)
      ? null
      : state(readOf(view, key), ({ given: { portions }, names }) =>
          together(
            partIn(view, key, words.label, portions, [{ value: UNTOLD, words: "screen.standard.part-unlisted" }]),
            one !== null ? citedBy(words.passage, one, names) : null,
            stands === UNTOLD ? together(note(words.first), ruleOf(view, key)) : null,
          ),
        ),
    given: () =>
      one !== null
        ? { path: one.path, cites: one.passage }
        : { missing: stands === UNTOLD ? "screen.standard.part-first" : "screen.standard.part-needed" },
  };
}
