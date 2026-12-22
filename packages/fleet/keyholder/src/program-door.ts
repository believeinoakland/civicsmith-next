// The keyholder's side of the program host's two doors: what its Worker asks of a sign-in, and what comes out of a
// provider's own program's container: requests to the provider, and the files and the code of the sign-in, which `curl`
// carries there and back.

import type {
  GiveForm,
  ProgramSignInAbsent,
  ProgramSignInMalformed,
  ProgramSignInRef,
  ProgramUnknown,
  Refused,
  Unanswered,
} from "../contract.ts";
import { FORM, GIVE_PATHS } from "./browser.ts";
import type { Deps, Settings } from "./deps.ts";
import { PROGRAM_FILES_MAX, PROGRAM_FILES_MAX_BYTES } from "./limits.ts";
import { isProgram, mayReach, programDoor } from "./program-reach.ts";
import { codeOwner } from "./program-sign-in.ts";
import { base64url, bytesOf, digestOf } from "./seal.ts";
import { ANSWERED_BY, fieldsOf, isProgramSignInName, KEYHOLDER } from "./wire.ts";

const answer = (value: object): Response =>
  Response.json(value, { headers: { [ANSWERED_BY]: KEYHOLDER, "cache-control": "no-store" } });
const refused = <Code extends string>(code: Code): Refused<Code> => ({ ok: false, code });

const isPart = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9_-]{1,512}$/.test(value);

/** What a sign-in's files are sealed to: every part of what opens them, so that none opens them without the others. */
// canon:g9d4dd — A member's own subscription serves only that member
const ownerOf = (program: string, { signIn, member, holder }: ProgramSignInRef): string =>
  `program files ${JSON.stringify([signIn, program, member, holder])}`;

/** Answers one request of the program host's Worker. */
export async function answerProgramHost(deps: Deps, request: Request): Promise<Response> {
  const unknown = (field: string | null) =>
    answer({ ok: false, code: "request-unknown", field, build: deps.build } satisfies Unanswered);
  const name = new URL(request.url).pathname.slice(1);
  const fields = request.method === "POST" ? fieldsOf(await request.text()) : null;
  if (fields === null || !(name === "begin" || name === "state" || name === "end")) return unknown(null);
  if (!deps.installed.ok) return answer(deps.installed);
  const { signIn, member, holder, program, code } = fields;
  if (!isProgramSignInName(signIn)) return answer(refused<ProgramSignInMalformed>("program-sign-in-malformed"));
  const its = deps.programSignIn(signIn);
  if (name === "end") {
    await its.end();
    return answer({ ok: true });
  }
  if (name === "state") {
    const stands = await its.state();
    return answer(stands === null ? refused<ProgramSignInAbsent>("program-sign-in-absent") : { ok: true, ...stands });
  }
  if (typeof code !== "boolean") return unknown("code");
  if (!isPart(member) || !isPart(holder)) return answer(refused<ProgramSignInMalformed>("program-sign-in-malformed"));
  if (!isProgram(program)) return answer(refused<ProgramUnknown>("program-unknown"));
  const { ticket } = await its.begin(signIn, await digestOf(ownerOf(program, { signIn, member, holder })), code);
  return answer({ ok: true, give: ticket === null ? null : giveCode(deps.installed.settings, ticket) });
}

const giveCode = ({ address }: Settings, ticket: string): GiveForm => ({
  action: `${address}${GIVE_PATHS.program}`,
  ticket,
  ticketField: FORM.ticket,
  givenField: FORM.given,
});

const empty = (status: number): Response => new Response(null, { status });

/** Answers one request out of the container of `program`. */
export async function answerProgram(deps: Deps, program: string, request: Request): Promise<Response> {
  const url = new URL(request.url);
  if (url.protocol === "http:" && url.hostname === programDoor.host) return answerForFiles(deps, program, request, url);
  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  if (!mayReach(program, url)) return empty(403);
  // The program's token is in it. A redirect goes back to the program, whose next request is judged as this one was.
  return deps.fetch(new Request(request, { redirect: "manual" }));
}

/** The files of a sign-in by their places, each in base64url. */
type Files = Readonly<Record<string, string>>;

async function answerForFiles(deps: Deps, program: string, request: Request, url: URL): Promise<Response> {
  if (!deps.installed.ok) return empty(503);
  const { sealer } = deps.installed.settings;
  const { headers } = programDoor;
  const [signIn, member, holder] = [headers.signIn, headers.member, headers.holder].map((h) => request.headers.get(h));
  if (!isProgramSignInName(signIn) || !isPart(member) || !isPart(holder)) return empty(404);
  const owner = ownerOf(program, { signIn, member, holder });
  const digest = await digestOf(owner);
  const its = deps.programSignIn(signIn);
  const asked = `${request.method} ${url.pathname}`;

  if (asked === `POST ${programDoor.code}`) {
    const sealed = await its.takeCode(digest);
    const code = sealed === null ? null : await sealer.open(codeOwner(signIn), "program-code", sealed);
    return code === null ? empty(404) : new Response(`${code}\r`);
  }

  const lent = await its.lend(digest);
  if (lent === null) return empty(404);
  const text = lent.sealed === null ? "{}" : await sealer.open(owner, "program-files", lent.sealed);
  // The sealing key was changed, so they never open again.
  if (text === null) return empty(404);
  const kept = (fieldsOf(text) ?? {}) as Files;

  if (asked === `GET ${programDoor.files}`)
    return new Response(
      Object.keys(kept)
        .map((place) => `${place}\n`)
        .join(""),
    );
  if (asked === `GET ${programDoor.file}`) {
    const place = url.searchParams.get("path") ?? "";
    const bytes = Object.hasOwn(kept, place) ? bytesOf(kept[place] ?? "") : null;
    return bytes === null ? empty(404) : new Response(bytes);
  }
  if (asked !== `POST ${programDoor.files}`) return empty(404);
  const files = await filesIn(request);
  if (files === null || !areWhole(files, kept)) return Response.json({ ok: false, code: "files-not-whole" });
  const isKept = await its.keep(digest, await sealer.seal(owner, "program-files", JSON.stringify(files)));
  // The sign-in was ended meanwhile.
  return isKept ? Response.json({ ok: true }) : empty(404);
}

/** Whether a place is one under a home folder, and nothing that leads out of it. */
const isPlace = (path: string): boolean =>
  /^[\x20-\x7e]{1,512}$/.test(path) &&
  path.split("/").every((part) => part !== "" && part !== "." && part !== "..") &&
  !/["\\]/.test(path);

/** Reads the files a form brings, or `null` where it brings none, or more than a sign-in comes to. */
async function filesIn(request: Request): Promise<Files | null> {
  const length = Number(request.headers.get("content-length") ?? 0);
  // Over by no more than what a form says of each file.
  if (length > PROGRAM_FILES_MAX_BYTES + PROGRAM_FILES_MAX * 1024) return null;
  const form = await request.formData().catch(() => null);
  const files: Record<string, string> = {};
  let size = 0;
  for (const given of form?.values() ?? []) {
    if (typeof given === "string" || !isPlace(given.name)) return null;
    size += given.size;
    if (size > PROGRAM_FILES_MAX_BYTES) return null;
    files[given.name] = base64url(new Uint8Array(await given.arrayBuffer()));
  }
  const { length: count } = Object.keys(files);
  return count === 0 || count > PROGRAM_FILES_MAX ? null : files;
}

/** Files a database has beside its own while it is open: they come, go, and lie empty. */
const BESIDE = /-(?:wal|shm|journal)$/;

/** Whether files are a sign-in as a program leaves it: each written to its end, as far as it tells, and none of `before`
 *  gone. JSON is there to its end once it can be read; some programs write lines of comment above it. */
function areWhole(files: Files, before: Files): boolean {
  const isWhole = (place: string, bytes: Uint8Array): boolean => {
    const text = new TextDecoder().decode(bytes);
    if (text.trim() === "") return false;
    return !place.endsWith(".json") || isJson(text.replace(/^\s*\/\/.*$/gm, ""));
  };
  return (
    Object.entries(files).every(
      ([place, encoded]) => BESIDE.test(place) || isWhole(place, bytesOf(encoded) ?? new Uint8Array()),
    ) && Object.keys(before).every((place) => BESIDE.test(place) || Object.hasOwn(files, place))
  );
}

function isJson(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}
