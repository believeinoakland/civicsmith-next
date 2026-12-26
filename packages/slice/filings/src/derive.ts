// What follows from the rows: what each slot of a text was drawn from, by which another package's act finds what here
// must go with its own words, and a limit put on a document what rests on it. It is worked out whenever a text is
// written, and again once a copy is put back.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { approvalsHeld, fillSlot, fillsHeld, said, signaturesHeld, versionsHeld } from "./held.ts";
import { runIn, type State } from "./state.ts";
import { DRAWN } from "./tables.ts";
import { jsonOf } from "./values.ts";

/** By what a slot is found: an act of `slice/action`, an edition of another team's case, or a thing of the record. */
export type DrawnFrom = "act" | "edition" | "thing";
type Drawn = readonly [act: string, slot: string, form: DrawnFrom, named: string];

/** What the lines and the exhibits of an approved file print of another package's: a line of the action's own stake and
 *  one of an override hold a member's words, by the acts that wrote them; one of another team's finding, whose it is.
 *  The stake a project declares stands in no file, but in a slot of its own. */
function printedIn({ lines, exhibits }: C.OutgoingFile): readonly (readonly [DrawnFrom, string])[] {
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

function drawnFrom(state: State, text: string): readonly Drawn[] {
  const versions = versionsHeld(state, text).map((version) => ({ version, fills: fillsHeld(state, version) }));
  const acts = new Map<number, readonly string[]>();
  const fills = versions.flatMap(({ version, fills }) => {
    const held = fills.filter((one) => one.value !== null);
    acts.set(
      version.version,
      held.flatMap((one) => one.acts),
    );
    return held.flatMap((one): Drawn[] => [
      ...one.acts.map((act): Drawn => [version.act, fillSlot(one.blank), "act", act]),
      ...(typeof one.from === "string" ? [] : one.from).map(
        (thing): Drawn => [version.act, fillSlot(one.blank), "thing", thing],
      ),
    ]);
  });
  // A file holds the words of its version whole, so what filled a blank of that stands in the file too.
  const files = approvalsHeld(state, text).flatMap(({ approval, version }) => {
    const file = said(state, approval, "file")?.words ?? null;
    if (file === null) return [];
    return [
      ...(acts.get(version) ?? []).map((act): Drawn => [approval, "file", "act", act]),
      ...printedIn(jsonOf<C.OutgoingFile>(file)).map(([form, named]): Drawn => [approval, "file", form, named]),
    ];
  });
  const signatures = signaturesHeld(state, text).flatMap(({ act, document }): readonly Drawn[] =>
    document === null ? [] : [[act, "document", "thing", document]],
  );
  return [...fills, ...files, ...signatures];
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
