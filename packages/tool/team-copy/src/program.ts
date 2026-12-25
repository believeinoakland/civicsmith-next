// The program but for its entry: what the arguments ask for, and doing it.
import { parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";
import { RENDERING_FORMATS, type RenderingFormat, verifyExport } from "@civicsmith/slice-export";
import type { OwnCivicsmith, ProgramHost, ProgramStatus, TeamCopyWords } from "../contract.ts";
import { copyIn } from "./folder.ts";
import { type LetInAsked, letIn, type PutBackAsked, putBack } from "./put-back.ts";
import { Ended, Session } from "./session.ts";
import { type TakeAsked, take } from "./take.ts";

type Asked =
  | { readonly does: "take"; readonly folder: string; readonly asked: TakeAsked }
  | { readonly does: "check"; readonly folder: string; readonly fingerprint: Sha256Hex | null }
  | { readonly does: "put-back"; readonly folder: string; readonly asked: PutBackAsked }
  | { readonly does: "let-in"; readonly folder: null; readonly asked: LetInAsked };

/** The options each command takes; `render` may be given again, and `complete` stands alone. */
const OPTIONS: Readonly<Record<string, readonly string[]>> = {
  take: ["from", "reason", "complete", "render"],
  check: ["fingerprint"],
  "put-back": ["to", "reason", "fingerprint"],
  "let-in": ["to", "reason"],
};

/** What the arguments ask for, or `null` where they are not of the form. */
// `let-in` names a member where the others name a folder.
function readArguments([does = "", folder, ...rest]: readonly string[]): Asked | null {
  const allowed = Object.hasOwn(OPTIONS, does) ? OPTIONS[does] : undefined;
  if (allowed === undefined || folder === undefined || folder === "" || folder.startsWith("--")) return null;
  const given = new Map<string, string[]>();
  for (let at = 0; at < rest.length; at += 1) {
    const option = rest[at]?.replace(/^--/, "") ?? "";
    if (!rest[at]?.startsWith("--") || !allowed.includes(option)) return null;
    if (option !== "render" && given.has(option)) return null;
    if (option !== "complete") at += 1;
    const value = option === "complete" ? "" : rest[at];
    if (value === undefined) return null;
    given.set(option, [...(given.get(option) ?? []), value]);
  }
  const one = (option: string): string | null => given.get(option)?.[0] ?? null;
  const typed = one("fingerprint");
  const parsed = typed === null ? null : parseSha256(typed);
  if (parsed?.ok === false) return null;
  const fingerprint = parsed === null ? null : parsed.value;
  if (does === "check") return { does, folder, fingerprint };
  const address = one(does === "take" ? "from" : "to");
  const reason = one("reason");
  if (address === null || reason === null) return null;
  if (does === "put-back") return { does, folder, asked: { address, reason, fingerprint } };
  if (does === "let-in") return { does, folder: null, asked: { address, reason, member: folder } };
  const formats = given.get("render") ?? [];
  if (!formats.every((format) => Object.hasOwn(RENDERING_FORMATS, format))) return null;
  const kind = given.has("complete") ? "complete" : "reduced";
  return { does: "take", folder, asked: { address, reason, kind, formats: formats as readonly RenderingFormat[] } };
}

// canon:hv0erp — An export carries its own manifest and is checked on both sides
async function check(session: Session, path: string, fingerprint: Sha256Hex | null): Promise<ProgramStatus> {
  const folder = await session.folder(path, false);
  const { readings, tables: expects } = session.own;
  const copy = copyIn(folder);
  const checked = await verifyExport({ copy, readings, expects, fingerprint });
  if (!checked.ok) return session.end(2, "program.copy_unreadable");
  session.verdict(checked.value);
  await session.describe(copy);
  return checked.value.verdict === "not_verified" ? 1 : 0;
}

export async function runProgram(
  args: readonly string[],
  host: ProgramHost,
  own: OwnCivicsmith,
  words: TeamCopyWords,
): Promise<ProgramStatus> {
  const session = new Session(host, own, words);
  const asked = readArguments(args);
  try {
    if (asked === null) return session.end(2, "program.usage");
    switch (asked.does) {
      case "take":
        return await take(session, asked.folder, asked.asked);
      case "check":
        return await check(session, asked.folder, asked.fingerprint);
      case "let-in":
        return await letIn(session, asked.asked);
      default:
        return await putBack(session, asked.folder, asked.asked);
    }
  } catch (error) {
    if (error instanceof Ended) return error.status;
    throw error;
  }
}
