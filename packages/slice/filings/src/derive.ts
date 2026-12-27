// What follows from the rows: what each slot of a text was drawn from, by which another package's act finds what here
// must go with its own words, and a limit put on a document what rests on it. It is worked out whenever a text is
// written, and again once a copy is put back.
import { parseId } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { IMPORTED_EDITION_ID } from "@civicsmith/slice-import";
import {
  approvalsHeld,
  type FileRest,
  type FillHeld,
  fillSlot,
  fillsKept,
  passagesIn,
  said,
  signaturesHeld,
  staysSlot,
  thingsOf,
  versionsHeld,
} from "./held.ts";
import { runIn, type State } from "./state.ts";
import { DRAWN } from "./tables.ts";
import { jsonOf } from "./values.ts";

/** By what a slot is found: an act of `slice/action`; an edition of another team's case, whose publisher it names
 *  (`edition`) or of which it holds what a finding claims (`claim`); a document of which it holds a passage; or a thing
 *  of the record. */
export type DrawnFrom = "act" | "edition" | "claim" | "passage" | "thing";
type Drawn = readonly [act: string, slot: string, form: DrawnFrom, named: string];

/** What the lines and the exhibits of an approved file print of another package's: a line of the action's own stake and
 *  one of an override hold a member's words, by the acts that wrote them; one of another team's finding, whose it is.
 *  The stake a project declares stands in no file, but in a slot of its own. */
function printedIn({ lines, exhibits }: FileRest): readonly (readonly [DrawnFrom, string])[] {
  return [
    ...lines.flatMap((line): readonly (readonly [DrawnFrom, string])[] => {
      if (line.line === "stake") return [["act", line.says.act]];
      if (line.line !== "discloses") return [];
      const { what } = line;
      if (what.discloses === "override") return [["act", what.reason.act]];
      return what.discloses === "another_team" && what.work !== null
        ? [["edition", String(what.finding.imported)]]
        : [];
    }),
    ...exhibits.map(({ piece }) => ["thing", piece.document] as const),
  ];
}

/** What a blank holds words of, so that it goes with them, and a file that has it filled too. */
const wordsIn = (one: FillHeld): readonly (readonly [DrawnFrom, string])[] => [
  ...one.acts.map((act) => ["act", act] as const),
  ...thingsOf(one)
    .filter((thing) => parseId(IMPORTED_EDITION_ID, thing).ok)
    .map((edition) => ["claim", edition] as const),
  ...passagesIn(one).map((document) => ["passage", document] as const),
];
function drawnFrom(state: State, text: string): readonly Drawn[] {
  const versions = versionsHeld(state, text).map((version) => ({
    version,
    fills: fillsKept(state, version).filter((one) => one.value !== null),
  }));
  const fills = versions.flatMap(({ version, fills }) =>
    fills.flatMap((one) =>
      [
        ...wordsIn(one),
        ...[...thingsOf(one), ...passagesIn(one), ...one.through].map((thing) => ["thing", thing] as const),
      ].map(([form, named]): Drawn => [version.act, fillSlot(one.blank), form, named]),
    ),
  );
  // What stays of a blank that was emptied for another's sake goes with its own document.
  const stays = versions.flatMap(({ version }) =>
    fillsKept(state, version).flatMap(({ blank, passages }) =>
      passages.flatMap(({ place, of }): readonly Drawn[] => {
        const slot = staysSlot(blank, place);
        const isHeld = (said(state, version.act, slot)?.words ?? null) !== null;
        return isHeld ? of.map((document) => [version.act, slot, "passage", document]) : [];
      }),
    ),
  );
  // A file holds the words of its version whole, so what filled a blank of that stands in the file too.
  const words = new Map(versions.map(({ version, fills }) => [version.version, fills.flatMap(wordsIn)] as const));
  const files = approvalsHeld(state, text).flatMap(({ approval, version }) => {
    const file = said(state, approval, "file")?.words ?? null;
    if (file === null) return [];
    return [...(words.get(version) ?? []), ...printedIn(jsonOf<FileRest>(file))].map(
      ([form, named]): Drawn => [approval, "file", form, named],
    );
  });
  const signatures = signaturesHeld(state, text).flatMap(({ act, document }): readonly Drawn[] =>
    document === null ? [] : [[act, "document", "thing", document]],
  );
  return [...fills, ...stays, ...files, ...signatures];
}

export function derive(state: State, tx: Transaction, text: string): void {
  runIn(tx, sql`DELETE FROM ${DRAWN} WHERE outgoing = ${text}`);
  for (const [act, slot, form, named] of drawnFrom(state, text))
    runIn(
      tx,
      sql`INSERT OR IGNORE INTO ${DRAWN} (outgoing, act, slot, form, named) VALUES (${text}, ${act}, ${slot}, ${form}, ${named})`,
    );
}

/** The slots of texts drawn from any of what is named, by their text. */
export function slotsDrawn(
  state: State,
  form: DrawnFrom,
  named: readonly string[],
): readonly { readonly text: string; readonly act: string; readonly slot: string }[] {
  return named.flatMap((one) =>
    state
      .rows(sql`SELECT outgoing, act, slot FROM ${DRAWN} WHERE form = ${form} AND named = ${one}`)
      .map(({ outgoing, act, slot }) => ({ text: String(outgoing), act: String(act), slot: String(slot) })),
  );
}
