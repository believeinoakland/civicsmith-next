// What kind of organization it is, as members recorded it: part of government, a company or another; and recording it.

import { codeWord } from "@civicsmith/edge-words";
import type { Sector, SectorHeld } from "@civicsmith/substrate-organisations";
import {
  act,
  field,
  fold,
  form,
  layout,
  moment,
  row,
  said,
  section,
  state,
  strong,
  subsection,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { gapless, inLine, menu, type Names, note, passageNamed, wentApart } from "./parts.ts";
import type { Part } from "./person-page.ts";
import { enteredFrom, sourceIn } from "./person-stating.ts";

const SECTORS = {
  government: true,
  company: true,
  nonprofit: true,
  association: true,
  political: true,
  religious: true,
  education: true,
  other: true,
} as const satisfies Readonly<Record<Sector, true>>;

const sectorRow = (names: Names, { sector, basis, by, at }: SectorHeld, nth: number): View => {
  const word = said(codeWord("organisations", sector));
  return row({
    key: `${nth}`,
    mark: withIcon("group"),
    words: nth === 0 ? strong(word) : word,
    beneath:
      basis === null
        ? inLine(said({ key: "screen.person.sector-by-word", values: { member: by } }), moment(at))
        : [
            passageNamed(names, basis),
            together(said({ key: "screen.person.recorded-by", values: { member: by } }), gapless, moment(at)),
          ],
  });
};

/** What was recorded of it, the latest first, since that is what counts; and recording it anew, which is also how it is
 *  put right. */
// canon:kk7x03 — Every organization carries a sector from a closed list
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function sectorOn(part: Part): ViewPart {
  const { entity, more, view } = part;
  if (more.sectors === undefined) return null;
  return section(
    "screen.person.sector",
    together(
      wentApart(more.sectorWent, view.liking.language),
      state(more.sectors, ({ given, names }) => {
        const [latest, ...before] = given.map((one, nth) => sectorRow(names, one, nth));
        if (latest === undefined)
          return note(entity.kind === "body" ? "screen.person.sector-none-body" : "screen.person.sector-none");
        return together(
          layout("sheet", latest),
          before.length === 0 ? null : subsection("screen.person.sector-before", layout("sheet", ...before)),
        );
      }),
      recording(part),
    ),
  );
}

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
function recording({ entity, view }: Part): View {
  const { memory, remember } = view;
  const key = `sector-${memory.made.sector}`;
  const { sectorBy } = memory;
  return fold(
    "sector",
    "screen.person.sector-record",
    form(
      note("screen.person.sector-help"),
      menu(
        `${key}-what`,
        "screen.person.sector",
        Object.keys(SECTORS).map((value) => ({ value, words: said(codeWord("organisations", value as Sector)) })),
      ),
      field({
        name: `${key}-by`,
        label: "screen.person.says-so",
        takes: {
          one: [
            { value: "document", words: said("screen.person.by-document") },
            { value: "word", words: said("screen.person.by-word") },
          ],
        },
        choices: "plain",
        atOnce: { stands: sectorBy, choose: (value) => remember({ sectorBy: value }) },
      }),
      sectorBy === "document" ? sourceIn(view, "sector", "screen.subject.source") : null,
      layout(
        "acts",
        act(OPS.setSector, {
          args: ({ chosen }) => {
            const [sector, source] = [chosen(`${key}-what`), memory.source.sector.chosen];
            if (sector === null || sector === "") return { missing: "screen.person.sector-needed" };
            if (sectorBy === "") return { missing: "screen.timeline.says-needed" };
            if (sectorBy === "document" && source === null) return { missing: "screen.subject.source-needed" };
            return { entity: entity.id, sector, basis: sectorBy === "document" ? source?.passage : null };
          },
          label: "screen.person.sector-record",
          tone: "primary",
          then: () => remember({ ...enteredFrom(memory, "sector", ["sector"], []), sectorBy: "" }),
        }),
      ),
    ),
  );
}
