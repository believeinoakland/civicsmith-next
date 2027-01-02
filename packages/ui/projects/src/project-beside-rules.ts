// The acts of offices that the project set beside rules, on its page: which rules, which office and when it was set there,
// each leading to its own page (`ui/matter`), where what the evidence shows of it stands; and the way to set another.

import {
  called,
  layout,
  link,
  moment,
  row,
  said,
  section,
  state,
  strong,
  thing,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import type { Answer } from "./ops.ts";
import { joined, line, NEW_MATTER, space, subjectAmong, turning } from "./parts.ts";
import { isIn, type ProjectView, projectOf } from "./project-seen.ts";

type Listed = Answer<"determinations">["items"][number];

/** An act by the rules it is beside, as far as their names are known, which leads to its page. */
function actNamed(one: Listed, names: Answer<"namesOfNorms">): View {
  const rules = new Set(one.norms.map(({ norm }) => String(norm)));
  const cited = names.flatMap(({ id, name }) => (rules.has(String(id)) && name !== null ? [name.citation] : []));
  const known = [...new Set(cited)];
  const name = known.length === 0 ? said("screen.plan.an-act") : joined(known.map((each) => called(each)));
  return thing({
    kind: "determination",
    id: String(one.determination),
    name,
    card: [name, said("screen.matter.card")],
  });
}

/** The project's acts beside rules. No row says how a rule reads for the act: Civicsmith states that on the act's own page,
 *  with its evidence. */
// canon:e7r034 — Project
// canon:m3nb22 — A count is a disclosure
export function actsBeside(view: ProjectView): View {
  const { memory, readings, remember, address } = view;
  const isOpen = readings.work.is === "read" && readings.work.value.stage.life.is === "open";
  return section(
    "screen.project.beside-rules",
    layout(
      "stack",
      state(readings.besideRules, ({ given: { items, next }, each }) => {
        const read = each.flatMap((one) => (one.is === "read" ? [one.value] : []));
        const names = read.flatMap((one) => (one.of === "rules" ? one.is : []));
        const offices = read.flatMap((one) => (one.of === "offices" ? one.is : []));
        return together(
          items.length === 0
            ? memory.besideOn.length === 0 && next === null
              ? layout("note", said("screen.plan.no-acts"))
              : null
            : layout(
                "sheet",
                ...items.map((one) =>
                  row({
                    key: String(one.determination),
                    words: strong(actNamed(one, names)),
                    beneath: line(
                      subjectAmong(offices, String(one.act.office)),
                      together(said("screen.project.beside-recorded"), space, moment(one.at)),
                    ),
                    // That the act's event was withdrawn for the reader tells why the rest of it is withheld.
                    says:
                      one.act.withdrawn === true && one.act.event !== null
                        ? layout("small", said("screen.matter.event-withdrawn"))
                        : one.withheld
                          ? layout("small", said("screen.projects.some-withheld"))
                          : null,
                  }),
                ),
              ),
          turning("beside", memory.besideOn, next, (besideOn) => remember({ besideOn })),
        );
      }),
      isIn(view) && isOpen
        ? layout(
            "acts",
            link(
              `${NEW_MATTER}/${encodeURIComponent(projectOf(address))}`,
              withIcon("add", said("screen.matter.new-title")),
              { as: "button" },
            ),
          )
        : null,
    ),
  );
}
