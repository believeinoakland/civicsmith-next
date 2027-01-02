// The published numbers of whatever the page is about, each with what it was read from; adding one, and taking one back.

import type { Entity, SchemeIdentifier } from "@civicsmith/substrate-entities";
import {
  act,
  called,
  field,
  fold,
  form,
  layout,
  row,
  said,
  section,
  state,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { ALL_SPACES, type Named, type Names, note, passageNamed, period, removedSaid, spaceWord } from "./parts.ts";
import type { Part } from "./person-page.ts";
import { enteredFrom, sourceIn } from "./person-stating.ts";

/** One number, by its kind. Where the answer names no document the member may not see it, so none is never said. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
const numberRow = (names: Names, entity: Entity["id"], one: SchemeIdentifier): View =>
  row({
    key: `${one.space} ${one.value}`,
    mark: withIcon("subject"),
    words: [spaceWord(one.space), called(": "), strong(called(one.value))],
    beneath: [
      one.valid === null ? null : period(one.valid),
      one.basis === null
        ? said("screen.person.number-no-document")
        : passageNamed(names, { ...one.basis, ...(one.unchecked !== undefined && { unchecked: one.unchecked }) }),
      act(OPS.withdrawIdentifier, {
        key: `${one.space} ${one.value}`,
        args: ({ reason }) => ({ entity, space: one.space, value: one.value, reason }),
        tone: "quiet",
      }),
    ],
  });

/** The numbers by which documents and registers know it, which tell it from another of its name. */
// canon:27322k — Person
export function numbersOn(part: Part): ViewPart {
  const { more, view } = part;
  if (more.numbers === undefined) return null;
  return section(
    "screen.person.numbers",
    together(
      state(more.numbers, ({ given: { id, identifiers, removed }, names }: Named<Entity>) =>
        together(
          removedSaid(removed, view.liking.language),
          identifiers.length === 0
            ? note("screen.person.numbers-none")
            : layout("sheet", ...identifiers.map((one) => numberRow(names, id, one))),
        ),
      ),
      adding(part),
    ),
  );
}

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function adding({ entity, view }: Part): View {
  const { memory, remember } = view;
  const key = `number-${memory.made.number}`;
  return fold(
    "number",
    "screen.person.number-add",
    form(
      field({
        name: `${key}-kind`,
        label: "screen.person.number-kind",
        help: "screen.person.number-kind-help",
        takes: { one: ALL_SPACES.map((value) => ({ value, words: spaceWord(value) })) },
        choices: "menu",
      }),
      field({
        name: `${key}-value`,
        label: "screen.person.number-written",
        help: "screen.person.number-written-help",
        takes: "line",
      }),
      note("screen.person.number-source-says"),
      sourceIn(view, "number", "screen.subject.source"),
      layout(
        "acts",
        act(OPS.addIdentifier, {
          label: "screen.person.number-add",
          tone: "primary",
          args: ({ typed, chosen }) => {
            const [space, value] = [chosen(`${key}-kind`), typed(`${key}-value`).trim()];
            if (space === null || space === "") return { missing: "screen.person.number-kind-needed" };
            if (value === "") return { missing: "screen.person.number-needed" };
            const source = memory.source.number;
            // Words typed for a passage and none chosen: the number would be recorded without it.
            if (source.chosen === null && source.words !== "") return { missing: "screen.subject.source-needed" };
            return { entity: entity.id, space, value, valid: null, basis: source.chosen?.passage ?? null };
          },
          then: () => remember(enteredFrom(memory, "number", ["number"], [])),
        }),
      ),
    ),
  );
}
