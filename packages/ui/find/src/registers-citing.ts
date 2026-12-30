// A row as a file has it, made something to cite, and cited in a question.

import {
  act,
  called,
  form,
  identifier,
  layout,
  moment,
  type Phrase,
  paragraph,
  said,
  state,
  strong,
  type View,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { asked, asText, cited, documentAt, questionField, roleField, space } from "./parts.ts";
import { givenSaid } from "./registers-files.ts";
import type { RegistersView, Row } from "./registers-seen.ts";

type Version = Row["latest"];
/** What is cited: the row, one of its versions, and the document it is asked for by, `null` for the latest. `key` tells
 *  it from what else can be cited on the screen. */
type Citable = {
  readonly key: string;
  readonly row: string;
  readonly version: Version;
  readonly document: string | null;
};

/** The act that makes a version of a row something to cite, until it is; nothing of one that is held back. */
// canon:hf5a4g — Every reference points at content, in one target vocabulary
export const citeIt = (
  { memory, remember }: RegistersView,
  { key, row, version, document }: Citable,
  label: Phrase,
): View | null =>
  memory.cited.includes(key) || version.heldFrom !== null
    ? null
    : act(OPS.citeRow, {
        key,
        label,
        args: () => ({ row, document }),
        then: () => remember({ cited: [...memory.cited, key] }),
      });

/** What was made something to cite, as an extract of the file it came from, and citing it in a question. */
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export function citedSo({ memory, readings, remember }: RegistersView, { key, version }: Citable): View | null {
  if (!memory.cited.includes(key)) return null;
  const { source, document, place } = version;
  const fields = `leg-${key}`;
  return layout(
    "box",
    paragraph(
      said("screen.registers.extract"),
      space,
      givenSaid(source.origin),
      called(", "),
      ...(source.sha256 === null
        ? [said("screen.registers.fingerprint-gone")]
        : [said("screen.registers.fingerprint"), space, identifier(asText(source.sha256))]),
      called(", "),
      moment(asText(version.at)),
      called(". "),
      said("screen.registers.kept-in"),
      space,
      documentAt(asText(document)),
      // A kept file of a register that a member named has that register's id in its name, and never what it is called.
      called(" ("),
      called(version.then.name),
      called(")."),
    ),
    memory.legs.includes(key)
      ? strong(said("screen.find.cited"))
      : state(asked(readings.questions), (open) =>
          form(
            questionField(`${fields}-in`, "screen.document.cite-in", open),
            open.items.length === 0 ? null : roleField(`${fields}-role`),
            open.items.length === 0
              ? null
              : layout(
                  "acts",
                  act(OPS.citeLeg, {
                    key: fields,
                    label: "screen.registers.cite-in",
                    args: ({ chosen }) =>
                      cited({ document: asText(document), place }, chosen(`${fields}-in`), chosen(`${fields}-role`)),
                    then: () => remember({ legs: [...memory.legs, key] }),
                  }),
                ),
          ),
        ),
  );
}
