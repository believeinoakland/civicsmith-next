// A register as its files are read, and a file of it opened.
import {
  type FileStretch,
  REGISTER_LIMITS,
  type ReadFrom,
  type RegisterBytes,
  readStretch,
} from "@civicsmith/found-register-files";
import { sha256 } from "@civicsmith/kernel-grammar";
import { joinTransaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Described, describe, headingsFit, noteMet, waitsFor } from "./described.ts";
import { noteListed, State } from "./state.ts";
import { accept, digestOf, headingForm, refuse } from "./values.ts";

/** How much of a file is read to tell what it is: the first stretch of whoever goes on to read it. */
export const FIRST_STRETCH = 262_144;

const thenOf = ({ name, source, address }: Described): C.RegisterThen => ({ name, source, address });

/** How a register's rows are read now, with the stamp of it. Only what `RegisterStamp` names is in the stamp, so a
 *  name, a source or a limit put right cuts no reading. */
function readOf(one: Described): C.RegisterRead | null {
  if (one.read === null) return null;
  const { files, form, columns, key } = one.read;
  const rows = {
    access: one.access,
    files: files.map((file) => ({ ...file, part: file.name })),
    form,
    columns,
    key,
    answers: one.answers,
    rowsFor: one.rowsFor,
  };
  return {
    register: one.register,
    stamp: digestOf(rows) as C.RegisterStamp,
    listed: one.stated === null ? "profiles" : "member",
    then: thenOf(one),
    ...rows,
  };
}

export const registerRead: typeof C.registerRead = (list, register) => {
  const state = State.of(list);
  const one = describe(state, state.now(), register);
  if (one === null) return refuse("register_unknown");
  if (one.listed.from === "no_longer_listed") return refuse("no_longer_listed");
  const waits = waitsFor(one);
  if (waits !== null) return refuse(waits);
  const read = readOf(one);
  if (read === null) return refuse("columns_unsaid");
  const kept = new Set(read.columns.flatMap(({ heading, keeps }) => (keeps ? headingForm(heading) : [])));
  if (kept.size === 0 || read.key.some((heading) => !kept.has(headingForm(heading)))) return refuse("columns_unsaid");
  return accept(read);
};

export const describedThen = thenOf;

/** The file a register, as it is read, has as a part; there is one, or the caller made the key up. */
function fileOf(read: C.RegisterRead, part: string): C.RegisterRead["files"][number] {
  const file = read.files.find((one) => one.part === part);
  if (file === undefined) throw new TypeError(`register-list: ${read.register} has no part of that key`);
  return file;
}

export const noteFileMet: typeof C.noteFileMet = (list, tx, read, part, met) => {
  const state = State.of(list);
  noteMet(state, joinTransaction(tx, state.given.store), read.register, fileOf(read, part), read.form, met);
};

type Fingerprint = Extract<FileStretch, { readonly next: null }>["sha256"];
declare const TextDecoder: new () => { decode(bytes: Uint8Array): string };
/** An answer for one number that holds nothing its headings could be read from, as one stretch of no rows: a list in
 *  JSON with none in it, or blank text where the headings stand elsewhere. `null` for any other, as one that says that
 *  its source failed. */
// canon:wwwc20 — A "no" always says which kind it is
async function answerOfNone(
  form: C.RegisterForm,
  bytes: RegisterBytes,
  elsewhere: readonly string[] | null,
): Promise<FileStretch | null> {
  const headings = form.as === "delimited" && form.headings.stand === "given" ? form.headings.headings : elsewhere;
  if (form.as === "spreadsheet" || (form.as === "delimited" && headings === null)) return null;
  const pieces: Uint8Array[] = [];
  let size = 0;
  for await (const piece of bytes.from(0)) {
    pieces.push(piece);
    size += piece.length;
    if (size > FIRST_STRETCH) return null;
  }
  const whole = new Uint8Array(size);
  let at = 0;
  for (const piece of pieces) {
    whole.set(piece, at);
    at += piece.length;
  }
  const text = new TextDecoder().decode(whole);
  if (form.as === "json_rows" ? !isListOfNone(text) : text.trim() !== "") return null;
  const told = {
    inside: null,
    form: form.as === "delimited" ? { ...form, encoding: form.encoding ?? ("utf-8" as const) } : form,
    headings: form.as === "delimited" ? (headings ?? []) : [],
    size,
    closed: null,
  };
  return { told, rows: [], bytesRead: size, next: null, bytes: size, sha256: sha256(whole) as unknown as Fingerprint };
}
/** Whether a text is JSON whose list has nothing in it, by itself or within an object that tells of no error. */
function isListOfNone(text: string): boolean {
  const holdsNone = (value: unknown): boolean => {
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value !== "object" || value === null) return false;
    const { error, errors, ...rest } = value as Readonly<Record<string, unknown>>;
    const isError = [error, errors].some((one) => Boolean(one) && !(Array.isArray(one) && one.length === 0));
    return !isError && Object.values(rest).some(holdsNone);
  };
  try {
    return holdsNone(JSON.parse(text));
  } catch {
    return false;
  }
}

export const openRegisterFile: typeof C.openRegisterFile = async (
  list,
  read,
  part,
  bytes,
  headings,
  from,
  of = "file",
) => {
  const state = State.of(list);
  const file = fileOf(read, part);
  noteListed(state, state.now());
  const asked = { bytes, inside: file.inside, form: read.form, headings };
  let first = await readStretch(asked, from, FIRST_STRETCH);
  if (!first.ok) {
    const isAnswer = of === "answer" && first.code === "no_rows" && from === null && file.inside === null;
    const none = isAnswer ? await answerOfNone(read.form, bytes, headings) : null;
    if (none === null) return first;
    // A list of none names no heading, so there is nothing by which it could be another register's.
    if (read.form.as === "json_rows")
      return accept({ told: none.told, stretch: async () => ({ ok: true, value: none }) });
    first = { ok: true, value: none };
  }
  const { told, rows, next } = first.value;
  if (!headingsFit(read.columns, told.headings) || told.headings.length > REGISTER_LIMITS.columns)
    return refuse("not_that_register");
  // canon:wwwc20 — A "no" always says which kind it is
  if (of === "file" && from === null && next === null && rows.length === 0) return refuse("no_rows");
  // Whoever reads on from there is given the stretch that was read to tell this, so its bytes are asked for once.
  let unread: typeof first | null = first;
  const stretch = async (after: ReadFrom | null, most: number) => {
    const held = after === from ? unread : null;
    unread = null;
    return held ?? readStretch(asked, after, most);
  };
  return accept({ told, stretch });
};
