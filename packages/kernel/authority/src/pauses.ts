// What a member's deactivation pauses: read from the packages that keep watches and sweeps, and shown to whoever
// deactivates the member within what they may see.
import { type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type {
  AuthorityRoot,
  MemberPauses,
  PauseKind,
  PauseReader,
  PauseReaderRegistered,
  PausesSeen,
  PausesUnready,
  StoodBehind,
  WillPause,
} from "../contract.ts";
import { Authority } from "./authority.ts";
import { accept, refuse } from "./outcome.ts";

const KINDS: readonly PauseKind[] = ["watch", "sweep"];

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
export function registerPauseReader(
  root: AuthorityRoot,
  kind: PauseKind,
  reader: PauseReader,
): Outcome<true, PauseReaderRegistered> {
  const auth = Authority.of(root);
  if (auth.pauseReaders.has(kind)) return refuse("pause_reader_registered");
  auth.pauseReaders.set(kind, reader);
  return accept(true);
}

// A reader that fails says nothing of what pauses, so it reads as one that could not be read, and is shown as such.
async function read(reader: PauseReader, member: Actor): Promise<readonly StoodBehind[] | null> {
  try {
    return await reader(member);
  } catch {
    return null;
  }
}

const inSight = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || ctx.sight.projects.some((seen) => seen === project);

/** What the member's deactivation would pause now, as the caller may see it. The value to give back covers only what
 *  the caller is shown, so that it never changes with what is withheld. */
// canon:nvzqqy — Of a hidden project, an administrator sees only its existence, name and owners
// canon:m3nb22 — A count is a disclosure
export async function pausesOf(
  auth: Authority,
  ctx: CallContext,
  member: Actor,
): Promise<Outcome<MemberPauses, PausesUnready>> {
  const readers: { readonly kind: PauseKind; readonly reader: PauseReader }[] = [];
  for (const kind of KINDS) {
    const reader = auth.pauseReaders.get(kind);
    if (reader === undefined) return refuse("pauses_unready");
    readers.push({ kind, reader });
  }
  const items: WillPause[] = [];
  const unread: PauseKind[] = [];
  let withheld = false;
  for (const { kind, reader } of readers) {
    const behind = await read(reader, member);
    if (behind === null) unread.push(kind);
    for (const { ref, project } of behind ?? [])
      if (project === null || inSight(ctx, project)) items.push({ kind, ref, project });
      else withheld = true;
  }
  items.sort((a, b) => (a.ref < b.ref ? -1 : a.ref > b.ref ? 1 : 0));
  const seen = sha256(JSON.stringify([member, items.map((i) => [i.kind, i.ref, i.project]), withheld, unread]));
  return accept({ items, withheld, unread, seen: seen as string as PausesSeen });
}

/** Whether what pauses must have been shown before the member is deactivated. */
export const mustBeSeen = (pauses: MemberPauses): boolean =>
  pauses.items.length > 0 || pauses.withheld || pauses.unread.length > 0;
