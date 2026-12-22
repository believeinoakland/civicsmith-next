// Giving a copy in a folder to a new Civicsmith: checked here first, then given there to be checked, and written once
// it is found whole. Every step goes on from how far that Civicsmith says it has come.
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type ExportManifest,
  type ExportVerdict,
  readManifest,
  toBase64,
  verifyExport,
} from "@civicsmith/slice-export";
import {
  beginRestoration,
  checkPage,
  completeRestoration,
  filesWanted,
  giveFile,
  givePart,
  judgeCopy,
  RESTORE_RANGE_BYTES,
  readCopy,
  restorationProgress,
  writePage,
} from "@civicsmith/slice-restore";
import type { Civicsmith, CopyFolder, ProgramStatus } from "../contract.ts";
import { copyIn, fileName, MANIFEST, pageName, partName, readText } from "./folder.ts";
import { ask, placeText, type Session } from "./session.ts";

export type PutBackAsked = {
  readonly address: string;
  readonly reason: string;
  readonly fingerprint: string | null;
};

const giveRange = (
  civicsmith: Civicsmith,
  args: { readonly files: string; readonly sha256: string; readonly offset: number; readonly bytes: string },
) => ask(civicsmith, giveFile, args, { next: "any" });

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
    const shape = { fingerprint: "text", step: "text", parts: "object", pages: "list" } as const;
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

  async files(): Promise<void> {
    for (;;) {
      const { files: wanted } = this.must(await ask(this.#civicsmith, filesWanted, {}, { files: "list" }));
      if (wanted.length === 0) return;
      for (const { files, sha256, size, next } of wanted) {
        let offset: number | null = next;
        while (offset !== null) {
          const bytes = toBase64(await this.#range(fileName(files, sha256), offset, size));
          const args: Parameters<typeof giveRange>[1] = { files, sha256, offset, bytes };
          offset = this.must(await giveRange(this.#civicsmith, args)).next;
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
      const { verdict } = this.must(await ask(this.#civicsmith, judgeCopy, {}, { verdict: "any" }));
      if (verdict !== null) return verdict;
    }
  }

  async complete(): Promise<void> {
    for (;;) {
      const { completed } = this.must(await ask(this.#civicsmith, completeRestoration, {}, { completed: "any" }));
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
  const checked = await verifyExport({ ...given, fingerprint: fingerprint as never });
  if (!checked.ok) return session.end(2, "program.copy_unreadable");
  if (checked.value.verdict === "not_verified") {
    session.verdict(checked.value);
    return 1;
  }
  const civicsmith = await session.connect(asked.address);
  const giver = new Giver(session, civicsmith, folder);
  const read = readManifest(JSON.parse(await giver.text(MANIFEST)));
  if (!read.ok) return session.end(2, "program.copy_unreadable");
  const manifest = canonicalJson(read.value.manifest as unknown as JsonValue);
  const found = giver.must(await ask(civicsmith, readCopy, { manifest }, { misfits: "list", empty: "list" }));
  for (const { why, ...place } of found.misfits) session.say(`misfit.${why}`, { what: placeText(place) });
  if (found.misfits.length > 0) return 1;
  for (const { why, ...place } of found.empty) session.say(`empty.${why}`, { what: placeText(place) });

  const before = await giver.progress();
  const isSame = before?.fingerprint === read.value.fingerprint && before.step !== "refused";
  if (!isSame) {
    const args = { manifest, fingerprint, reason };
    giver.must(await ask(civicsmith, beginRestoration, args, { export: "text", parts: "count" }));
  }
  return goOn(session, giver, read.value.manifest);
}

async function goOn(session: Session, giver: Giver, { export: id, parts }: ExportManifest): Promise<ProgramStatus> {
  const at = await giver.progress();
  if (at === null) return session.refused("unreachable");
  if (at.step === "parts") await giver.parts(at.parts.had, parts.length);
  const step = (await giver.progress())?.step;
  if (step === "copy") {
    session.say("program.checking_there", { what: id });
    await giver.pages(checkPage, "checked");
    await giver.files();
  }
  if (step !== "rebuilt" && step !== "completed") {
    const verdict = await giver.judge();
    if (verdict.verdict === "not_verified") {
      session.verdict(verdict);
      return 1;
    }
    session.say("program.writing", { what: id });
    await giver.pages(writePage, "written");
  }
  await giver.complete();
  session.say("program.put_back", { what: id });
  session.say("program.enter_again");
  return 0;
}
