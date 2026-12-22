// What the keyholder keeps of the sign-ins in providers' own programs, as the code that runs those programs asks for it;
// and the door of their containers, by which comes all that leaves one: requests to the provider, and the files and the
// code of the sign-in, which `curl` carries there and back.

import {
  type KeepingCode,
  programDoor,
  programReach,
  type SignInId,
  type SignInKeeping,
} from "@civicsmith/fleet-provider-programs";
import type { GiveForm, ProgramSignInName, Refused } from "../contract.ts";
import { FORM, GIVE_PATHS } from "./browser.ts";
import type { Deps, ProgramSignInObject, Settings } from "./deps.ts";
import { PROGRAM_FILES_MAX, PROGRAM_FILES_MAX_BYTES } from "./limits.ts";
import { codeOwner } from "./program-sign-in.ts";
import { base64url, bytesOf, digestOf } from "./seal.ts";
import { fieldsOf, isProgramSignInName } from "./wire.ts";

const refused = <Code extends string>(code: Code): Refused<Code> => ({ ok: false, code });

const isPart = (value: unknown): value is string => typeof value === "string" && /^[A-Za-z0-9_-]{1,512}$/.test(value);

/** What a sign-in's files are sealed to: every part of what opens them, so that none opens them without the others. */
// canon:g9d4dd — A member's own subscription serves only that member
const ownerOf = (
  program: string,
  { signIn, member, holder }: { readonly signIn: string; readonly member: string; readonly holder: string },
): string => `program files ${JSON.stringify([signIn, program, member, holder])}`;

/** What is kept of the sign-ins, for the code that runs their programs. Each sign-in has an object of its own, which a
 *  failure of the platform's may keep from answering. */
export function keepingOver(deps: Pick<Deps, "installed" | "programSignIn">): SignInKeeping {
  const { installed } = deps;
  const asked = async <T>(work: (settings: Settings) => Promise<T>): Promise<T | Refused<KeepingCode>> => {
    if (!installed.ok) return refused("keyholder-missing");
    return work(installed.settings).catch(() => refused("container-unavailable"));
  };
  const objectOf = (signIn: SignInId): ProgramSignInObject => deps.programSignIn(nameOf(signIn));
  return {
    begin: ({ program, code, ...ref }) =>
      asked(async (settings) => {
        const owner = await digestOf(ownerOf(program, ref));
        const { ticket } = await objectOf(ref.signIn).begin(nameOf(ref.signIn), owner, code);
        return { ok: true, give: ticket === null ? null : giveCode(settings, ticket) } as const;
      }),
    state: (signIn) =>
      asked(async () => {
        const stands = await objectOf(signIn).state();
        return stands === null ? refused("sign-in-absent") : ({ ok: true, ...stands } as const);
      }),
    end: (signIn) =>
      asked(async () => {
        await objectOf(signIn).end();
        return { ok: true } as const;
      }),
  };
}

/** One sign-in has one name: the one its form and its files go by is the one its program runs under. */
const nameOf = (signIn: SignInId): ProgramSignInName => signIn as string as ProgramSignInName;

const giveCode = ({ address }: Settings, ticket: string): GiveForm => ({
  action: `${address}${GIVE_PATHS.program}`,
  ticket,
  ticketField: FORM.ticket,
  givenField: FORM.given,
});

const empty = (status: number): Response => new Response(null, { status });

/** Whether a program may send a request to `url`. */
function mayReach(program: string, url: URL): boolean {
  if (
    !Object.hasOwn(programReach, program) ||
    url.protocol !== "https:" ||
    url.port !== "" ||
    url.username !== "" ||
    url.password !== ""
  ) {
    return false;
  }
  // A server may read an encoded slash as one, and so another path than the one judged here.
  const plain = !/%2f|%5c/i.test(url.pathname);
  return (programReach[program] ?? []).some(
    ({ host, paths }) =>
      (host.startsWith("*.") ? url.hostname.endsWith(host.slice(1)) : url.hostname === host) &&
      (paths === undefined ||
        (plain && paths.some((path) => (path.endsWith("/") ? url.pathname.startsWith(path) : url.pathname === path)))),
  );
}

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
