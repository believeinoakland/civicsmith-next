// Giving a copy in a folder to a new Civicsmith: checked here first, then given there to be checked, and written once
// it is found whole. Every step goes on from how far that Civicsmith says it has come.
import { canonicalJson, type JsonValue, type Outcome, type Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  type ExportManifest,
  type ExportVerdict,
  type FormUnknown,
  type KindUnread,
  kindOf,
  type ManifestMalformed,
  readManifest,
  toBase64,
  verifyExport,
} from "@civicsmith/slice-export";
import {
  beginRestoration,
  checkPage,
  checkSourcePage,
  completeRestoration,
  filesWanted,
  firstInChoices,
  giveFile,
  givePart,
  judgeCopy,
  letFirstIn,
  RESTORE_RANGE_BYTES,
  readCopy,
  restorationProgress,
  writePage,
  writeSourcePage,
} from "@civicsmith/slice-restore";
import type { Civicsmith, CopyFolder, ProgramStatus } from "../contract.ts";
import { copyIn, fileName, MANIFEST, pageName, partName, readBytes, readText, sourceName } from "./folder.ts";
import { ask, placeText, type Session } from "./session.ts";

export type PutBackAsked = {
  readonly address: string;
  readonly reason: string;
  readonly fingerprint: Sha256Hex | null;
};

/** What a Civicsmith answers of a manifest it cannot read, as one of an earlier release may: asking again never helps. */
const UNREAD: ReadonlySet<string> = new Set<ManifestMalformed | FormUnknown | KindUnread>([
  "manifest_malformed",
  "form_unknown",
  "kind_unread",
]);

const giveRange = (
  civicsmith: Civicsmith,
  args: { readonly files: string; readonly sha256: string; readonly offset: number; readonly bytes: string },
) => ask(civicsmith, giveFile, args, { next: "offset" });

class Giver {
  readonly #session: Session;
  readonly #civicsmith: Civicsmith;
  readonly #folder: CopyFolder;

  constructor(session: Session, civicsmith: Civicsmith, folder: CopyFolder) {
    this.#session = session;
    this.#civicsmith = civicsmith;
    this.#folder = folder;
  }

  must<T>(outcome: Outcome<T, string>): T {
    return outcome.ok ? outcome.value : this.#session.refused(outcome.code);
  }

  async text(name: string): Promise<string> {
    const read = await readText(this.#folder, name);
    return read.ok ? read.value : this.#session.end(2, "program.copy_unreadable");
  }

  /** How far the restoration there has come, or `null` where none was begun. */
  async progress() {
    const page = {
      scope: "text",
      owner: "mark",
      table: "mark",
      of: "count",
      checked: "count",
      written: "count",
    } as const;
    const shape = { fingerprint: "text", step: "text", parts: "object", pages: [page], sources: "given" } as const;
    const asked = await ask(this.#civicsmith, restorationProgress, {}, shape);
    return !asked.ok && asked.code === "restoration_unbegun" ? null : this.must(asked);
  }

  async parts(from: number, of: number): Promise<void> {
    for (let part = from; part < of; part += 1) {
      const body = await this.text(partName(part));
      this.must(await ask(this.#civicsmith, givePart, { part, body }, { had: "count" }));
    }
  }

  /** Gives every page still to be checked, or written. */
  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  async pages(op: typeof checkPage | typeof writePage, had: "checked" | "written"): Promise<void> {
    for (const { scope, owner, table, of, [had]: from } of (await this.progress())?.pages ?? []) {
      const place = { scope, owner, table };
      for (let index = from; index < of; index += 1) {
        const body = await this.text(pageName(place, index));
        this.must(await ask(this.#civicsmith, op, { ...place, index, body }, { had: "count" }));
      }
    }
  }

  /** Gives every page of a complete copy's parts still to be checked, or kept, as it is sealed. */
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  async sources(
    { sources }: ExportManifest,
    op: typeof checkSourcePage | typeof writeSourcePage,
    had: "checked" | "written",
  ): Promise<void> {
    if (sources === undefined) return;
    const { making, pages, locks } = sources;
    const from = (await this.progress())?.sources?.[had] ?? this.#session.refused("unreachable");
    for (let at = from; at < locks.length * pages; at += 1) {
      const place = { part: Math.floor(at / pages), page: at % pages };
      const read = await readBytes(this.#folder, sourceName(making, place));
      if (!read.ok) return this.#session.end(2, "program.copy_unreadable");
      this.must(await ask(this.#civicsmith, op, { ...place, body: toBase64(read.value) }, { had: "count" }));
    }
  }

  async files(): Promise<void> {
    const file = { files: "text", sha256: "text", size: "count", next: "count" } as const;
    const given = new Set<string>();
    for (;;) {
      const { files: wanted } = this.must(await ask(this.#civicsmith, filesWanted, {}, { files: [file] }));
      if (wanted.length === 0) return;
      for (const { files, sha256, size, next } of wanted) {
        // One it said it held is not asked for again, so an answer that asks would never end.
        if (given.has(`${files} ${sha256}`)) return this.#session.refused("unreachable");
        given.add(`${files} ${sha256}`);
        let offset: number | null = next;
        while (offset !== null) {
          const bytes = toBase64(await this.#range(fileName(files, sha256), offset, size));
          const args: Parameters<typeof giveRange>[1] = { files, sha256, offset, bytes };
          const went: number | null = this.must(await giveRange(this.#civicsmith, args)).next;
          // Each range begins past the one before and within the file, for the same reason.
          if (went !== null && !(went > offset && went < size)) return this.#session.refused("unreachable");
          offset = went;
        }
      }
    }
  }

  // The bytes of one range, however few the folder gives at once.
  async #range(name: string, offset: number, size: number): Promise<Uint8Array> {
    const bytes = new Uint8Array(Math.max(0, Math.min(RESTORE_RANGE_BYTES, size - offset)));
    for (let at = 0; at < bytes.length; ) {
      const read = await this.#folder.read(name, offset + at, bytes.length - at);
      if (!read.ok || read.value.length === 0) return this.#session.end(2, "program.copy_unreadable");
      bytes.set(read.value, at);
      at += read.value.length;
    }
    return bytes;
  }

  async judge(): Promise<ExportVerdict> {
    for (;;) {
      const { verdict } = this.must(await ask(this.#civicsmith, judgeCopy, {}, { verdict: "verdict" }));
      if (verdict !== null) return verdict;
    }
  }

  /** Who may be named to get in first: the founder, or `null`, and the others. */
  async choices(): Promise<{ readonly founder: string | null; readonly others: readonly string[] }> {
    const shape = { founder: "mark", others: "texts" } as const;
    return this.must(await ask(this.#civicsmith, firstInChoices, {}, shape));
  }

  async complete(): Promise<void> {
    for (;;) {
      const { completed } = this.must(await ask(this.#civicsmith, completeRestoration, {}, { completed: "mark" }));
      if (completed !== null) return;
    }
  }
}

// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export async function putBack(session: Session, path: string, asked: PutBackAsked): Promise<ProgramStatus> {
  const folder = await session.folder(path, false);
  const { reason, fingerprint } = asked;
  // A copy an earlier release took states other tables than this program knows, which is for that Civicsmith to judge.
  const given = { copy: copyIn(folder), readings: session.own.readings, expects: null };
  const checked = await verifyExport({ ...given, fingerprint });
  if (!checked.ok) return session.end(2, "program.copy_unreadable");
  if (checked.value.verdict === "not_verified") {
    session.verdict(checked.value);
    await session.describe(given.copy);
    return 1;
  }
  const civicsmith = await session.connect(asked.address);
  const giver = new Giver(session, civicsmith, folder);
  const read = readManifest(JSON.parse(await giver.text(MANIFEST)));
  if (!read.ok) return session.end(2, "program.copy_unreadable");
  const manifest = canonicalJson(read.value.manifest as unknown as JsonValue);
  const named = [{ scope: "text", owner: "text", table: "text", why: "text" }] as const;
  const asking = await ask(civicsmith, readCopy, { manifest }, { misfits: named, empty: named });
  if (!asking.ok && UNREAD.has(asking.code)) {
    await session.describe(given.copy);
    return session.refused(asking.code, 1);
  }
  const found = giver.must(asking);
  if (found.misfits.length > 0) {
    await session.describe(given.copy);
    for (const { why, ...place } of found.misfits) session.tell("misfit", why, placeText(place));
    return 1;
  }
  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  session.say("program.taken", { what: read.value.manifest.export, at: read.value.manifest.made });
  for (const { why, ...place } of found.empty) session.tell("empty", why, placeText(place));
  await session.describe(given.copy);

  const before = await giver.progress();
  const isSame = before?.fingerprint === read.value.fingerprint && before.step !== "refused";
  if (!isSame) {
    const args = { manifest, fingerprint, reason };
    giver.must(await ask(civicsmith, beginRestoration, args, { export: "text", parts: "count" }));
  }
  return goOn(session, giver, read.value.manifest);
}

async function goOn(session: Session, giver: Giver, manifest: ExportManifest): Promise<ProgramStatus> {
  const { export: id, parts } = manifest;
  const at = await giver.progress();
  if (at === null || !Number.isSafeInteger(at.parts.had)) return session.refused("unreachable");
  if (at.step === "parts") await giver.parts(at.parts.had, parts.length);
  const step = (await giver.progress())?.step;
  if (step === "copy") {
    session.say("program.checking_there", { what: id });
    await giver.pages(checkPage, "checked");
    await giver.files();
    await giver.sources(manifest, checkSourcePage, "checked");
  }
  // Its verdict is the one that counts, and is told whichever it is, with what it could not check.
  const verdict = await giver.judge();
  session.verdict(verdict);
  if (verdict.verdict === "not_verified") return 1;
  if (step !== "rebuilt" && step !== "completed") {
    session.say("program.writing", { what: id });
    await giver.pages(writePage, "written");
    await giver.sources(manifest, writeSourcePage, "written");
  }
  await giver.complete();
  session.say("program.put_back", { what: id });
  session.tell("kind", kindOf(manifest));
  session.say("program.enter_again");
  session.say("program.unknown_secrets");
  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  const { founder, others } = await giver.choices();
  if (founder !== null) session.say("program.founder_first", { what: founder });
  for (const member of others) session.say("program.may_enter", { what: member });
  return 0;
}

export type LetInAsked = { readonly address: string; readonly member: string; readonly reason: string };

/** Lets an administrator in, in a copy put back or a team at work, and prints their one-time password. */
// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
// canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
export async function letIn(session: Session, { address, member, reason }: LetInAsked): Promise<ProgramStatus> {
  const civicsmith = await session.connect(address);
  const shape = { member: "text", link: "text", lapses: "text" } as const;
  const named = await ask(civicsmith, letFirstIn, { member, reason }, shape);
  if (!named.ok) return session.refused(named.code);
  const { member: what, link: password, lapses: ends } = named.value;
  session.say("program.let_in", { what, password, ends });
  return 0;
}
