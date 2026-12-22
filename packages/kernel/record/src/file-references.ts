// A bundle's files, read under the call's sight: what each file of a type names, as its owner's reader answers it, and
// the read that gives a file only to a call that sees all of it.
import type { Id, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type {
  BundleUnknown,
  BundleView,
  FileAsked,
  FileLarge,
  FileReferencesReader,
  FileReferencesRegistered,
  FilesUndeclared,
  FileUnknown,
  FileWithheld,
  InlineFile,
  RecordHold,
  TypeNotOwned,
} from "../contract.ts";
import { heldAndVisible } from "./held.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { seen } from "./reads.ts";
import { DOCUMENT, textOf } from "./rows.ts";

// canon:p80hn5 — A fact from a public document follows that document's visibility
export function registerFileReferences(
  given: RecordHold,
  type: ObjectTypeName,
  reader: FileReferencesReader,
): Outcome<true, TypeNotOwned | FileReferencesRegistered> {
  const hold = Hold.of(given);
  hold.kernel.starting();
  if (typeof reader !== "function") throw new TypeError("record: a reader of files' references is a function");
  if (!hold.pkg.types.has(type)) return refuse("type_not_owned");
  if (hold.kernel.fileReferences.has(type)) return refuse("file_references_registered");
  hold.kernel.fileReferences.set(type, reader);
  return accept(true);
}

/** The ids a reference is seen by: a passage's document, or the id named, or both where it carries both; `null` for a
 *  value that is no reference. */
function idsOf(reference: unknown): readonly Id<string>[] | null {
  if (typeof reference !== "object" || reference === null) return null;
  const { document, id } = reference as { readonly document?: unknown; readonly id?: unknown };
  const named = [document, id].filter((one) => one !== undefined);
  return named.length > 0 && named.every((one) => typeof one === "string") ? (named as Id<string>[]) : null;
}

/** Whether the call sees everything the file names, by its owner's answer; an answer that is no list withholds it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
function seesAllNamed(given: RecordHold, ctx: CallContext, reader: FileReferencesReader, file: FileAsked): boolean {
  const named: unknown = reader(file, ctx);
  if (!Array.isArray(named)) return false;
  const ids = new Set<Id<string>>();
  for (const reference of named as readonly unknown[]) {
    const seenBy = idsOf(reference);
    if (seenBy === null) return false;
    for (const one of seenBy) ids.add(one);
  }
  return [...ids].every((one) => heldAndVisible(given, ctx, one).ok);
}

// An inline file of a bundle the call sees, where the bundle is found, with its text, whatever it names.
function inlineFile(
  hold: Hold,
  ctx: CallContext,
  bundle: Id<string>,
  path: string,
): Outcome<
  { readonly view: BundleView; readonly file: InlineFile; readonly text: string },
  BundleUnknown | FileUnknown | FileLarge
> {
  const found = seen(hold, ctx, bundle);
  if (found === null) return refuse("bundle_unknown");
  const file = found.view.files.find((one) => one.path === path);
  if (file === undefined) return refuse("file_unknown");
  if (file.held === "large") return refuse("file_large");
  const text = textOf(found.reach, bundle, file.sha256);
  if (text === null) throw new Error("record: a held inline file's text is held");
  return accept({ view: found.view, file, text });
}

// canon:p80hn5 — A fact from a public document follows that document's visibility
export function readOwnFile(
  given: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
  path: string,
): Outcome<
  { readonly file: InlineFile; readonly text: string },
  BundleUnknown | FileUnknown | FileLarge | TypeNotOwned | FilesUndeclared
> {
  const hold = Hold.of(given);
  const found = inlineFile(hold, ctx, bundle, path);
  if (!found.ok) return found;
  const { view, file, text } = found.value;
  if (!hold.pkg.types.has(view.type)) return refuse("type_not_owned");
  if (!hold.kernel.fileReferences.has(view.type)) return refuse("files_undeclared");
  return accept({ file, text });
}

// canon:3sxgpd — The document's own bytes are the record's word on what it is
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function readFile(
  given: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
  path: string,
): Outcome<
  { readonly file: InlineFile; readonly text: string },
  BundleUnknown | FileUnknown | FileLarge | FileWithheld | FilesUndeclared
> {
  const hold = Hold.of(given);
  const found = inlineFile(hold, ctx, bundle, path);
  if (!found.ok) return found;
  const { view, file, text } = found.value;
  if (path !== DOCUMENT) {
    const reader = hold.kernel.fileReferences.get(view.type);
    if (reader === undefined) return refuse("files_undeclared");
    if (!seesAllNamed(given, ctx, reader, Object.freeze({ bundle, version: view.version, path, text }))) {
      return refuse("file_withheld");
    }
  }
  return accept({ file, text });
}
