// What tells things in a list that their names don't: a determination, which has no name, by the act it is of and the
// rules it sets that beside; and subjects of one name by their numbers and when they were added. Of a determination no
// outcome is said here: its own page does.

import { codeWord } from "@civicsmith/edge-words";
import { alikeIn, apartOf, askApart } from "@civicsmith/ui-apart";
import {
  type Ask,
  called,
  day,
  each,
  look,
  type Reading,
  said,
  taken,
  thing,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { asText, joined, kindNamed, line } from "./parts.ts";

/** What of an act and its rules is called what: the office, the rules, and the event where the reader may see it. */
type Named =
  | { readonly of: "office"; readonly is: Answer<"labelsOf"> }
  | { readonly of: "rules"; readonly is: Answer<"namesOfNorms"> }
  | { readonly of: "event"; readonly is: Answer<"readEvent"> };
type Act = Pick<Answer<"readDetermination">["determination"], "act" | "norms">;
type Judged = { readonly act: Act; readonly each: readonly Reading<Named>[] };
type Entity = Parameters<typeof apartOf>[0];
/** What was read of determinations and of subjects of one name, by their ids. */
export type Beside = {
  readonly judged: Readonly<Record<string, Reading<Judged>>>;
  readonly alike: Readonly<Record<string, Entity>>;
};

/** Whether something of a kind is a determination, which the record holds by no name. */
export const isJudged = (kind: unknown): boolean => String(kind) === "determination";
/** The most determinations of a list that are asked for, each by its own page. */
const JUDGED = 50;
const askJudged = (determination: string): Ask<Judged> =>
  taken(
    each(look(OPS.readDetermination, { determination }), ({ determination: { act, norms } }): readonly Ask<Named>[] => [
      taken(look(OPS.labelsOf, { ids: [asText(act.office)] }), (is): Named => ({ of: "office", is })),
      taken(
        look(OPS.namesOfNorms, { ids: [...new Set(norms.map(({ norm }) => asText(norm)))] }),
        (is): Named => ({ of: "rules", is }),
      ),
      ...(act.event === null
        ? []
        : [taken(look(OPS.readEvent, { event: asText(act.event) }), (is): Named => ({ of: "event", is }))]),
    ]),
    ({ given: { determination }, each: names }): Judged => ({ act: determination, each: names }),
  );

/** One of these as it is read: a determination, or the record of a subject. */
export type ApartRead = { readonly judged: Judged } | { readonly entity: NonNullable<Entity[number]> };
/** Something listed, as far as its kind and its name tell it apart. */
type Listed = { readonly id: string; readonly kind: unknown; readonly name: string | null };
/** Those of a list that their names don't tell apart, by what each is. */
function unnamedIn(all: readonly Listed[]): { readonly judged: readonly string[]; readonly alike: readonly string[] } {
  const named = all.flatMap(({ id, kind, name }) =>
    String(kind) === "subject" && name !== null ? [{ id, label: name, aliases: [] }] : [],
  );
  return {
    judged: all
      .filter(({ kind, name }) => isJudged(kind) && !name?.trim())
      .slice(0, JUDGED)
      .map(({ id }) => id),
    alike: alikeIn(named).map(({ id }) => id),
  };
}
/** Asks for each of those. What a subject is isn't known in a list, so its record alone is asked for, and no post. */
// canon:b2hfhj — There is one entity per person across every role and every source
export function apartAsks(all: readonly Listed[]): readonly Ask<ApartRead>[] {
  const { judged, alike } = unnamedIn(all);
  return [
    ...judged.map((id) => taken(askJudged(id), (is): ApartRead => ({ judged: is }))),
    ...alike.flatMap((id) =>
      askApart(id, () => 0)
        .slice(0, 1)
        .map((record) => taken(record, (is): ApartRead => ({ entity: { is: "read", value: is } }))),
    ),
  ];
}
/** What came of those asks, in their order, by the ids they were made of; `undefined` where there were none. */
export function besideIn(all: readonly Listed[], came: readonly Reading<ApartRead>[]): Beside | undefined {
  const { judged, alike } = unnamedIn(all);
  if (judged.length + alike.length === 0) return undefined;
  const at = (n: number): Reading<ApartRead> => came[n] ?? { is: "waiting" };
  return {
    judged: Object.fromEntries(
      judged.map((id, n) => {
        const one = at(n);
        return [id, one.is !== "read" ? one : "judged" in one.value ? { is: "read", value: one.value.judged } : WAITS];
      }),
    ),
    alike: Object.fromEntries(
      alike.map((id, n) => {
        const one = at(judged.length + n);
        return [id, [one.is !== "read" ? one : "entity" in one.value ? one.value.entity : WAITS]];
      }),
    ),
  };
}
const WAITS = { is: "waiting" } as const;

/** What a determination is called in a list, in the place of a name: whose act it is of, what the act was and when, and
 *  the rules it is set beside. What couldn't be read, or isn't the reader's to see, is left out, and its page says why;
 *  `null` where nothing of it is there. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
function judgedSaid(read: Reading<Judged>): View | null {
  if (read.is !== "read") return read.is === "waiting" ? null : said("screen.action.name-unread");
  const { act, each: names } = read.value;
  const told = names.flatMap((one) => (one.is === "read" ? [one.value] : []));
  const [office, rules, event] = [
    told.find((one) => one.of === "office")?.is.find(({ id }) => asText(id) === asText(act.act.office))?.label ?? null,
    told.find((one) => one.of === "rules")?.is.flatMap(({ name }) => (name === null ? [] : [name.citation])) ?? [],
    told.find((one) => one.of === "event")?.is,
  ];
  const when = event === undefined || event.putOff ? null : event.when;
  return line(
    office === null ? null : called(office),
    said(event === undefined ? "screen.standard.an-act" : codeWord("time", event.kind)),
    when === null ? null : when.precision === "day" ? day(when.value) : called(when.value.replace("T", " ")),
    rules.length === 0 ? null : joined(rules.map((citation) => called(citation))),
  );
}
/** That name for something listed, `null` for anything but a determination that was asked for. */
export function judgedNamed(beside: Beside | undefined, kind: unknown, id: string): View | null {
  const read = isJudged(kind) ? beside?.judged[id] : undefined;
  const name = read === undefined ? null : judgedSaid(read);
  return name === null ? null : thing({ kind: "determination", id, name, card: [name, said(kindNamed(String(kind)))] });
}
/** What tells a subject from another of its name in the same list, where there is one. */
// canon:b2hfhj — There is one entity per person across every role and every source
export const alikeSaid = (beside: Beside | undefined, id: string): View | null => {
  const came = beside?.alike[id];
  return came === undefined ? null : together(apartOf(came));
};
