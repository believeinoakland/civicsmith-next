// A register as its files are read, and a file of it opened.
import { REGISTER_LIMITS, type ReadFrom, readStretch } from "@civicsmith/found-register-files";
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
  const first = await readStretch(asked, from, FIRST_STRETCH);
  if (!first.ok) return first;
  const { told, rows, next } = first.value;
  const isThat = headingsFit(read.columns, told.headings) && told.headings.length <= REGISTER_LIMITS.columns;
  const hasNone = from === null && next === null && rows.length === 0;
  // canon:wwwc20 — A "no" always says which kind it is
  if (!isThat || (hasNone && of === "file")) return refuse("not_that_register");
  // Whoever reads on from there is given the stretch that was read to tell this, so its bytes are asked for once.
  let unread: typeof first | null = first;
  const stretch = async (after: ReadFrom | null, most: number) => {
    const held = after === from ? unread : null;
    unread = null;
    return held ?? readStretch(asked, after, most);
  };
  return accept({ told, stretch });
};
