// What some words of an op's answer are of: every document, thing of the record and piece of a project's work that they
// name by its id, or by the digest that is the key of a table, a set or a draw. It is read from the ids and the digests
// that stand in what was asked and answered, so that no op's answer can come to name something more that nobody says.
import { INFORMATION_ID } from "@civicsmith/intake-capture";
import { type Id, type JsonValue, parseAnnotationId, parseId, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { WordsOf } from "@civicsmith/slice-run-kinds";

/** What the root knows of an id: whether the shared record holds it; whose work it is, where a project's; the
 *  documents removed within the last hour, whose words an op that was answering meanwhile may still have given; the
 *  projects that a thing held no more was limited to as it went, `null` where it was limited to none or nothing tells;
 *  what each table, set or draw of a key is seen by, as ids with the project it was made in, nothing where the digest
 *  is no such key; and the documents that hold a file. */
export type Known = {
  readonly isHeld: (id: Id<string>) => boolean;
  readonly workOf: (id: Id<string>) => Id<string> | null;
  readonly goneLately: () => ReadonlySet<string>;
  readonly limitAsGone: (id: Id<string>) => readonly Id<string>[] | null;
  readonly behindKey: (digest: Sha256Hex) => readonly Way[];
  readonly holding: (file: Sha256Hex) => readonly Id<string>[];
};

/** One way by which a thing is seen: the project it was made in, `null` for none, and every id it takes. */
export type Way = { readonly project: Id<string> | null; readonly ids: readonly Id<string>[] };
/** How an id stands: a document open to everybody, with all that was ever read in it, or another thing that the record
 *  holds, which is named and so judged by itself; one that is held otherwise, or of which that can't be told; or a
 *  document held no more, by which whoever could see it as it went still sees what rests on it. */
export type IdStands = "open" | "held" | "gone";
/** The ways that count, of several to see one thing. One that is open to the team is given alone, as anybody sees the
 *  thing by it; where there is none, all that still stand are, since it isn't known by which of them it was seen. */
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
export function counting(ways: readonly Way[], stands: (id: Id<string>) => IdStands): readonly Way[] {
  const open = ways.find(({ project, ids }) => project === null && ids.every((id) => stands(id) === "open"));
  if (open !== undefined) return [open];
  const held = ways.filter(({ ids }) => ids.every((id) => stands(id) !== "gone"));
  return held.length > 0 ? held : ways;
}

/** Any id of the record's grammar, whatever its kind. */
const ANY_ID = /^[A-Z]{2,}-\d{4}-[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const PROJECT = /^PROJ-/u;
const DIGEST = /^[0-9a-f]{64}$/u;
/** The id a text is, or that of what an annotation's stands on; `null` for any other text. */
function idIn(text: string): Id<string> | null {
  const annotation = parseAnnotationId(text);
  if (annotation.ok) return annotation.value.parts.target;
  return ANY_ID.test(text) ? (text as Id<string>) : null;
}
/** The project whose work an object says it is of, or is asked of. */
const projectIn = (value: JsonValue): Id<string> | null =>
  isObject(value) && typeof value.project === "string" && PROJECT.test(value.project)
    ? (value.project as Id<string>)
    : null;
const isObject = (value: unknown): value is { readonly [key: string]: JsonValue } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Takes what was asked and what was answered, and returns what the words are of. All that stands with a project's id,
 *  under the field `project`, is of that project's work, and so is all within it; what was asked of a project alone is
 *  of it, whatever the answer says. */
// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
export const named =
  ({ isHeld, workOf, goneLately, limitAsGone, behindKey }: Known) =>
  (asked: JsonValue, answered: JsonValue = null): WordsOf => {
    const documents = new Set<Id<string>>();
    const things = new Set<Id<string>>();
    const work = new Map<string, WordsOf["work"][number]>();
    let gone: ReadonlySet<string> | null = null;
    const names = (id: Id<string>, within: Id<string> | null) => {
      const isProject = PROJECT.test(id);
      const project = within ?? (isProject ? null : workOf(id));
      if (project !== null) work.set(`${project} ${id}`, { project, what: id });
      if (isProject) return;
      const isDocument = parseId(INFORMATION_ID, id).ok;
      if (isHeld(id)) (isDocument ? documents : things).add(id);
      else {
        // No word of one removed long ago is in the answer, but what rests on it is told to those alone who could see
        // it as it went. So a document that was limited is named among the things, by which it is judged as it went; among
        // the documents only where it has just gone, since words that are of one held no more are refused to every AI. Of
        // anything else the projects it was limited to are kept, each of them, whatever project it is of: one of several
        // may be kept from AI, and then the thing is too. Among the things it would pass for one held as it was read and
        // removed since, whose words are told to nobody.
        // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
        const limited = limitAsGone(id);
        if (!isDocument) for (const one of limited ?? []) work.set(`${one} ${id}`, { project: one, what: id });
        else {
          if (limited !== null) things.add(id);
          gone ??= goneLately();
          if (gone.has(id)) documents.add(id);
        }
      }
    };
    const walks = (value: JsonValue, outer: Id<string> | null): void => {
      if (typeof value === "string") {
        const id = idIn(value);
        if (id !== null) names(id, outer);
        // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
        else if (DIGEST.test(value))
          for (const { project, ids } of behindKey(value as Sha256Hex)) {
            const within = project ?? outer;
            if (within !== null) work.set(`${within} ${value}`, { project: within, what: value });
            for (const one of ids) names(one, project);
          }
      } else if (Array.isArray(value)) for (const one of value) walks(one, outer);
      else if (isObject(value)) {
        const within = projectIn(value) ?? outer;
        for (const [key, one] of Object.entries(value)) {
          walks(key, within);
          walks(one, within);
        }
      }
    };
    walks(asked, null);
    walks(answered, projectIn(asked));
    return { documents: [...documents], things: [...things], work: [...work.values()] };
  };

/** What the words of a published case are of, as an AI is given them: of nothing that is judged, since any stranger reads
 *  them. A paper that it names stays as closed as it is, since to open one is another look, judged by itself. That a team
 *  keeps all from AI ends the run before it reads. */
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const OF_ANYBODY: WordsOf = { documents: [], things: [], work: [] };

/** What the words of a case that came published from elsewhere are of, with what this team holds beside it: the documents that
 *  they name, judged as any other's are. What it names besides is the other team's, so the record is asked of no thing, and
 *  it is of no project's own. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export const namedInImported =
  (known: Known) =>
  (asked: JsonValue, answered: JsonValue = null): WordsOf => ({
    ...OF_ANYBODY,
    documents: named(known)(asked, answered).documents,
  });
