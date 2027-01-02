// What an office is recorded as outside of, on its own page: a rule, or all that a body makes and adopts; and recording
// one more.

import {
  type Ask,
  act,
  field,
  fold,
  form,
  layout,
  look,
  said,
  section,
  state,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { chooseLaw, NOWHERE } from "./choosing.ts";
import { editionSays, statedBy } from "./edition-says.ts";
import { OPS } from "./ops.ts";
import { askHeld, atTimes, bundled, LABELS, menuAtOnce, namesFrom, note, removedSaid } from "./parts.ts";
import { type More, onceMore, type Part, type PersonView } from "./person-page.ts";
import { sourceIn, whomIn } from "./person-stating.ts";
import { OUTSIDE_KINDS, outsideDays, outsideGiven, outsideRow } from "./standard-outside.ts";
import { citations, KINDS } from "./standard-page.ts";

export const askOutside = (body: string): Ask<NonNullable<More["outside"]>> =>
  bundled(look(OPS.outsideOf, { body }), ({ outside }) => {
    const bodies = [...new Set(outside.flatMap(({ of }) => ("allOf" in of ? [of.allOf] : [])))];
    return {
      ...citations(outside.flatMap(({ of }) => ("norm" in of ? [of.norm] : []))),
      ...askHeld(outside.map(({ cites }) => cites.document)),
      ...(bodies.length > 0 && { [LABELS]: look(OPS.labelsOf, { ids: bodies }) }),
    } as Readonly<Record<string, Ask<unknown>>>;
  });

// canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
export function outsideOn({ entity, more, view }: Part): ViewPart {
  if (more.outside === undefined) return null;
  return section(
    "screen.person.outside",
    together(
      note("screen.person.outside-says"),
      state(more.outside, ({ given: { outside, removed }, more: asked }) =>
        together(
          removedSaid(removed, view.liking.language),
          outside.length === 0
            ? note("screen.standard.apart-none")
            : together(
                editionSays(statedBy(more.stated, entity.id), "outside"),
                layout(
                  "sheet",
                  ...outside.map((is) =>
                    outsideRow(is, namesFrom(asked), { page: "office", cited: { is: "read", value: { more: asked } } }),
                  ),
                ),
              ),
        ),
      ),
      fold(`outside-${view.memory.made.outside}`, "screen.person.record-outside", outsideWhat(view, entity.id)),
    ),
  );
}

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function outsideWhat(view: PersonView, office: string): View {
  const { memory, remember, readings } = view;
  const { outsideOf, outsideKinds, made } = memory;
  const at = (name: string): string => `outside-${name}-${made.outside}`;
  return form(
    menuAtOnce(
      at("of"),
      "screen.person.outside-what",
      [
        { value: "rule", words: said("screen.person.outside-rule") },
        { value: "body", words: said("screen.person.outside-body") },
      ],
      outsideOf,
      (value) => remember({ outsideOf: value }),
    ),
    outsideOf !== "rule"
      ? null
      : chooseLaw({
          key: "law",
          label: "screen.person.outside-which",
          help: "screen.standard.law-help",
          stands: memory.law,
          change: (law) => remember({ law }),
          found: atTimes(readings.law),
          kinds: OUTSIDE_KINDS,
          but: null,
        }),
    outsideOf !== "body"
      ? null
      : together(
          whomIn(view, "outside", "screen.standard.body", "screen.person.outside-body-help", office),
          menuAtOnce(
            at("kinds"),
            "screen.person.outside-kinds",
            [
              { value: "every", words: said("screen.standard.outside-every") },
              { value: "named", words: said("screen.person.outside-named") },
            ],
            outsideKinds,
            (value) => remember({ outsideKinds: value }),
          ),
          outsideKinds !== "named"
            ? null
            : field({
                name: at("named"),
                label: "screen.person.outside-which-kinds",
                takes: { any: OUTSIDE_KINDS.map((kind) => ({ value: kind, words: said(KINDS[kind]) })) },
                choices: "plain",
              }),
        ),
    outsideDays(at),
    sourceIn(view, "outside", "screen.standard.outside-source"),
    layout(
      "acts",
      act(OPS.recordOutside, {
        label: "screen.person.record-outside",
        tone: "primary",
        args: (given) => {
          const [rule, body, source] = [memory.law.chosen, memory.whom.outside.chosen, memory.source.outside.chosen];
          const kinds = outsideKinds === "named" ? given.ticked(at("named")) : null;
          if (outsideOf === "") return { missing: "screen.person.outside-needed" };
          if (outsideOf === "rule" && rule === null) return { missing: "screen.standard.law-needed" };
          if (outsideOf === "body" && body === null) return { missing: "screen.standard.body-needed" };
          if (outsideOf === "body" && (outsideKinds === "" || kinds?.length === 0))
            return { missing: "screen.person.outside-kinds-needed" };
          if (source === null) return { missing: "screen.subject.source-needed" };
          return outsideGiven(given, at, {
            of: outsideOf === "rule" ? { norm: rule?.id } : { allOf: body?.id, kinds },
            body: office,
            cites: source.passage,
          });
        },
        then: () =>
          remember({
            made: onceMore(memory, "outside"),
            outsideOf: "",
            outsideKinds: "",
            law: NOWHERE,
            whom: { ...memory.whom, outside: NOWHERE },
            source: { ...memory.source, outside: NOWHERE },
          }),
      }),
    ),
  );
}
