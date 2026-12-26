// What a test of this package does: it has an entry prepared, reads and signs it, and places it by the public docket's
// own steps, for what a test needs to stand there already.
import assert from "node:assert/strict";
import { NS_DOCKET } from "@civicsmith/found-signatures";
import { archiveEntries, beginUpload, putUploadPart } from "@civicsmith/intake-gathering";
import { approveRedaction, redactDocument } from "@civicsmith/intake-withholding";
import { type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { Op, RefusalFact } from "@civicsmith/kernel-ops";
import { fileToDocket } from "@civicsmith/slice-docket";
import {
  appendDocketEntry,
  clearEntry,
  type DocketEntry,
  type EntryBody,
  readDocketEntry,
  readyEntry,
  verifyDocketEntry,
} from "@civicsmith/slice-public-docket";
import { actor, bytesOf, type CallerName, value } from "@civicsmith/world-docket";
import { nextEntry, type Publishing, placeEntry as placeOn, sign } from "@civicsmith/world-published/publishers";
import {
  type EntryAsked,
  type EntryPrepared,
  type ListingAsked,
  type Placed,
  placeEntry,
  placings,
  prepareEntry,
  type Signed,
} from "../../contract.ts";
import type { World } from "./world.ts";

export const prepared = (w: World, asked: EntryAsked, by: CallerName = "bo"): Promise<EntryPrepared> =>
  w.done(by, prepareEntry, asked);
/** The code an entry can't be prepared with, and what the refusal tells: each fact's value, or its code, by its name. */
export async function unprepared(w: World, asked: EntryAsked, by: CallerName = "bo") {
  const answer = (await w.ask(by, prepareEntry, asked)) as
    | { readonly ok: true }
    | { readonly ok: false; readonly code: string; readonly facts?: readonly RefusalFact[] };
  if (answer.ok) return { code: "accepted", tells: [] };
  return { code: answer.code, tells: (answer.facts ?? []).map((one) => [one.name, one.code ?? one.value]) };
}
export const entryOf = ({ text }: EntryPrepared): DocketEntry => value(readDocketEntry(text));
export const bodyOf = <K extends EntryBody["kind"]>(one: EntryPrepared, kind: K): Extract<EntryBody, { kind: K }> => {
  const { body } = entryOf(one);
  assert.equal(body.kind, kind);
  return body as Extract<EntryBody, { kind: K }>;
};

export const LETTER = "We answer the case in full.\n";
/** A letter the person the case names sent, filed to be public. */
export async function letterFiled(
  w: World,
  of: Id<"CASE">,
  over: { readonly namesPrivatePerson?: boolean } = {},
  text = LETTER,
) {
  const document = await w.read(text);
  const states = {
    kind: "response",
    case: of,
    edition: 1,
    reason: "They wrote to us.",
    inPlaceOf: null,
    homeDetails: "none",
    from: { who: "subject", name: "Dana Whitfield" },
    received: w.today(),
    origin: "a letter by post",
    contests: true,
    namesPrivatePerson: false,
    where: { on: "public" },
    ...over,
  } as const;
  const { filing } = await w.done("ann", fileToDocket, { states, rests: { document, came: null } });
  return { filing, document };
}

type Owner = "bo" | "cy";
/** What an owner signs of an entry prepared: it, its text, and their signature over its statement. */
export const signedFor = async <A extends EntryAsked>(
  w: World,
  asked: A,
  { text, statement }: EntryPrepared,
  by: Owner = "bo",
): Promise<Signed<A>> => ({ asked, text, signature: await sign(w.keyOf(by), NS_DOCKET, bytesOf(statement)) });
/** Has an entry prepared, and signs it as it is given. */
export const preparedAndSigned = async <A extends EntryAsked>(
  w: World,
  asked: A,
  by: Owner = "bo",
): Promise<Signed<A>> => signedFor(w, asked, await prepared(w, asked, by), by);
/** Has a listing prepared, signs it and places it. */
export const placed = async (w: World, asked: ListingAsked, by: Owner = "bo"): Promise<Placed> =>
  w.done(by, placeEntry, await preparedAndSigned(w, asked, by));
/** The code an act that places something signed is refused with, and what the refusal tells; "stopped" where the
 *  instance was stopped in it. */
export async function unplaced<A extends EntryAsked, T extends JsonValue, K extends string>(
  w: World,
  op: Op<Signed<A>, T, K, "authored">,
  signed: Signed<A>,
  by: CallerName = "bo",
) {
  const answer = (await w.ask(by, op, signed).catch((thrown: Error) => {
    if (thrown.message !== "the instance is stopped") throw thrown;
    return { ok: false, code: "stopped" };
  })) as { readonly ok: true } | { readonly ok: false; readonly code: string; readonly facts?: readonly RefusalFact[] };
  if (answer.ok) return { code: "accepted", tells: [] };
  return { code: answer.code, tells: (answer.facts ?? []).map((one) => [one.name, one.code ?? one.value]) };
}
/** Sends what an owner signed, and stops the instance as a key's standing is asked after the time given: the first is as
 *  the signature is verified, the next once the placing is kept. */
export async function stoppedAt<A extends EntryAsked, T extends JsonValue, K extends string>(
  w: World,
  asking: number,
  op: Op<Signed<A>, T, K, "authored">,
  signed: Signed<A>,
): Promise<void> {
  w.here.stopsAt = w.here.asked + asking;
  assert.equal((await unplaced(w, op, signed)).code, "stopped");
  w.here.stopsAt = null;
}
/** How each placing of a case's docket stands as a member sees it, newest first. */
export const standing = async (w: World, of: string, by: CallerName = "ann") =>
  (await w.done(by, placings, { case: of, after: null, limit: 50 })).items.map((one) => {
    const { stands } = one;
    return [one.entry, one.place, stands.is, ...(stands.is === "stopped" ? [stands.why] : [])];
  });

/** Places a signed entry that carries no file by the public docket's own steps, and answers its number: as a call does
 *  that is stopped before this package follows. */
export async function placedAside(
  w: World,
  { text, signature }: Signed<EntryAsked>,
  by: Owner = "bo",
): Promise<number> {
  const ctx = await w.as(by);
  const verified = value(await verifyDocketEntry(w.publicDocket, ctx, { text, signature }, actor(by)));
  const cleared = value(clearEntry(w.publicDocket, verified, "by_signer", { brings: null }));
  return value(appendDocketEntry(w.publicDocket, value(await readyEntry(w.publicDocket, ctx, cleared)))).entry;
}
/** Places an entry prepared that carries no file, as its owner signs its statement, and answers its number. */
export const placedAlone = async (w: World, one: EntryPrepared, by: Owner = "bo"): Promise<number> =>
  placedAside(w, await signedFor(w, { place: "take_back", case: "", entry: 1, reason: "" }, one, by), by);

/** Places an entry that is not prepared here, such as one that brings a document. */
export async function placedBeside(
  w: World,
  of: Id<"CASE">,
  body: EntryBody,
  over: Partial<Omit<DocketEntry, "body">> = {},
  brings: Id<string> | null = null,
): Promise<number> {
  const publishing: Publishing = {
    docket: w.publicDocket,
    publication: w.publication,
    clock: w.clock,
    team: w.here.team as Publishing["team"],
  };
  const signer = { ctx: await w.as("bo"), member: actor("bo"), key: w.keyOf("bo") };
  return placeOn(publishing, signer, nextEntry(publishing, of, body, over), { brings });
}

/** A ZIP file that holds these texts, each stored as it is. */
export function zipOf(files: Readonly<Record<string, string>>): Uint8Array {
  const parts: Uint8Array[] = [];
  const listed: Uint8Array[] = [];
  const numbers = (...of: readonly (readonly [number, 2 | 4])[]): Uint8Array => {
    const out = new DataView(new ArrayBuffer(of.reduce((sum, [, size]) => sum + size, 0)));
    let at = 0;
    for (const [n, size] of of) {
      if (size === 2) out.setUint16(at, n, true);
      else out.setUint32(at, n, true);
      at += size;
    }
    return new Uint8Array(out.buffer);
  };
  const size = (of: readonly Uint8Array[]) => of.reduce((sum, { length }) => sum + length, 0);
  for (const [named, text] of Object.entries(files)) {
    const [name, body] = [bytesOf(named), bytesOf(text)];
    // The time of day, the day, the checksum, both sizes, and how long the name and what goes with it are.
    const facts = [
      [0, 2],
      [0x5a21, 2],
      [checksum(body), 4],
      [body.length, 4],
      [body.length, 4],
      [name.length, 2],
      [0, 2],
    ] as const;
    const at = size(parts);
    listed.push(
      numbers([0x02014b50, 4], [20, 2], [20, 2], [0, 2], [0, 2], ...facts, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4]),
      name,
    );
    parts.push(numbers([0x04034b50, 4], [20, 2], [0, 2], [0, 2], ...facts), name, body);
  }
  const count = Object.keys(files).length;
  const end = [
    [0x06054b50, 4],
    [0, 2],
    [0, 2],
    [count, 2],
    [count, 2],
    [size(listed), 4],
    [size(parts), 4],
    [0, 2],
  ];
  const all = [...parts, ...listed, numbers(...(end as [number, 2 | 4][]))];
  const zip = new Uint8Array(size(all));
  let at = 0;
  for (const one of all) {
    zip.set(one, at);
    at += one.length;
  }
  return zip;
}
/** The CRC-32 that a ZIP file states of each of its files. */
function checksum(of: Uint8Array): number {
  let sum = 0xffffffff;
  for (const byte of of) {
    sum ^= byte;
    for (let i = 0; i < 8; i += 1) sum = (sum >>> 1) ^ (sum & 1 ? 0xedb88320 : 0);
  }
  return ~sum >>> 0;
}

/** A redacted copy that ann made of a document with a tool of her own, approved for the whole team. */
export async function redacted(w: World, document: Id<string>, copy: Uint8Array): Promise<Id<string>> {
  const facts = {
    sha256: sha256(copy),
    bytes: copy.length,
    name: "copy",
    mediaType: null,
    evidence: "document",
  } as const;
  const { upload } = await w.done("ann", beginUpload, {
    ...facts,
    arrival: { came: "given", from: "ann, who made it", where: null },
    letter: "B",
    weighing: { classification: "fact", criticality: "supporting" },
    purpose: { question: null, project: null },
    limitedTo: null,
  });
  await w.done("ann", putUploadPart, { upload, index: 0, bytes: copy });
  const removal = { place: { at: "page", page: 0 }, class: "home_address", reason: "It is a home." } as const;
  const { redaction } = await w.done("ann", redactDocument, {
    document,
    removals: [removal],
    copy: { made: "by_member", upload },
  });
  await w.settle();
  const { approved } = await w.done("ann", approveRedaction, { redaction, copyTo: "team", reason: "It is clean." });
  await w.settle();
  return approved?.document ?? assert.fail("the copy was not approved");
}

/** The documents that an archive's files are held as, by their names in it. */
export async function filesOf(w: World, archive: Id<string>): Promise<Readonly<Record<string, Id<string>>>> {
  const { entries } = await w.done("ann", archiveEntries, { document: archive, state: null, after: null, limit: 50 });
  return Object.fromEntries(
    entries.items.map(({ name, state }) => [
      name,
      ("document" in state ? state.document : null) ?? assert.fail(`${name} is held as nothing: ${state.entry}`),
    ]),
  );
}
