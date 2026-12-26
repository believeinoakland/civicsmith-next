// Taking an export into a folder: what the Civicsmith says is still to be taken, what the folder lacks of what was, the
// check of the whole, and once more what it finds torn, until the copy is whole and sealed.
import { canonicalJson, type JsonValue, type Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  beginExport,
  COPY_LACKS,
  completeExport,
  type ExportedFiles,
  type ExportVerdict,
  exportFiles,
  exportProgress,
  fromBase64,
  makeManifest,
  manifestPart,
  type RenderingFormat,
  type SourcePartsProgress,
  type TeamCopyKind,
  takeFile,
  takeMarkers,
  takePage,
  takeRendering,
  takeSourcePage,
  verifyExport,
} from "@civicsmith/slice-export";
import type { Civicsmith, CopyFolder, ProgramStatus } from "../contract.ts";
import {
  copyIn,
  encode,
  fileName,
  MANIFEST,
  makingName,
  PARTS,
  type Place,
  pageName,
  partName,
  placeName,
  RENDERINGS,
  readText,
  sourceName,
  TAKING,
} from "./folder.ts";
import { ask, placeText, type Session, type Signer } from "./session.ts";

export type TakeAsked = {
  readonly address: string;
  readonly reason: string;
  readonly kind: TeamCopyKind;
  readonly formats: readonly RenderingFormat[];
};

/** What the folder says of the export it holds: from where, and which; and of a complete copy, who signed for it, as was
 *  answered when it began, and which making of its parts the folder may hold pages of. */
type Taking = {
  readonly from: string;
  readonly export: string;
  readonly signed?: Signer;
  readonly making?: number;
};

/** How often the whole is made and checked again where the record moved on under it. */
const ROUNDS = 5;

/** How often in one round the tables that were written in since they were taken are taken again. Each pass takes fewer
 *  than the one before, and so sooner; what is written in still, the manifest names. */
const PASSES = 4;

/** How long to wait before asking again for parts that are being made, and in all in one run, in seconds. */
const PAUSE = 15;
const PAUSED_MOST = 600;

/** How many times in one run the parts may be made again. Chance alone has that done one time in two, so an honest
 *  Civicsmith hardly ever reaches it; one that would never end does. */
const MAKINGS = 20;

/** The findings that taking again can mend: what a record at work tears among tables read one after another, and what
 *  was lost or damaged on its way into the folder. */
const TORN: ReadonlySet<string> = new Set([
  "page_missing",
  "page_altered",
  "page_malformed",
  "page_misplaced",
  "file_missing",
  "file_altered",
  "text_missing",
  "history_broken",
  "row_misplaced",
  "source_page_missing",
  "source_page_altered",
]);

/** What a call answers where it is not refused. */
type Answered<F extends (...args: never[]) => Promise<unknown>> =
  Awaited<ReturnType<F>> extends infer O
    ? O extends { readonly ok: true; readonly value: infer T }
      ? T
      : never
    : never;

class Taker {
  readonly #session: Session;
  readonly #civicsmith: Civicsmith;
  readonly #folder: CopyFolder;
  readonly #export: string;
  #taking: Taking;
  /** The making the copy was completed with, once it is known. */
  #sealed: number | null = null;
  #paused = 0;
  /** How many makings of the parts this run let go of, none of which counts as a round of its own. */
  remade = 0;

  constructor(session: Session, civicsmith: Civicsmith, folder: CopyFolder, taking: Taking) {
    this.#session = session;
    this.#civicsmith = civicsmith;
    this.#folder = folder;
    this.#export = taking.export;
    this.#taking = taking;
  }

  /** The code answered is one of those the round is begun again for; any other ends the program. */
  #answer<T>(
    outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
    ...again: readonly string[]
  ): T | null {
    if (outcome.ok) return outcome.value;
    return again.includes(outcome.code) ? null : this.#session.refused(outcome.code);
  }

  async progress() {
    const shape = {
      kind: "text",
      completed: "any",
      tables: "list",
      uncarried: "list",
      markers: "list",
      renderings: "list",
      sources: "sources",
    } as const;
    const asked = await ask(this.#civicsmith, exportProgress, { export: this.#export }, shape);
    const progress = this.#answer(asked) ?? this.#session.refused("unreachable");
    await this.#letGo(progress.sources);
    return progress;
  }

  /** Destroys what the folder holds of a making of the parts that no longer stands, and says no more than that something
   *  is taken again, whatever the reason: no answer tells one. Where the copy was completed with another making, as in
   *  another folder, none is taken again, and that is said. */
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  async #letGo(sources: SourcePartsProgress | null | undefined): Promise<void> {
    const { making, ...taking } = this.#taking;
    if (making === undefined || !sources) return;
    const isCompleted = sources.stands === "completed";
    if (isCompleted) this.#sealed ??= await this.#sealedMaking();
    if (making === (sources.stands === "made" ? sources.making : isCompleted ? this.#sealed : null)) return;
    await this.#remove(makingName(making));
    await this.#note(taking);
    if (isCompleted) return this.#session.say("program.parts_other");
    this.#session.say("program.taking_again");
    this.remade += 1;
    if (this.remade > MAKINGS) this.#session.end(2, "program.parts_unmade");
  }

  /** The making a copy completed was sealed with, which its manifest alone tells. */
  async #sealedMaking(): Promise<number> {
    const { manifest } = this.#answer(await this.#manifest()) ?? this.#session.refused("unreachable");
    const making = manifest.sources?.making;
    return making !== undefined && Number.isSafeInteger(making) ? making : this.#session.refused("unreachable");
  }

  #manifest() {
    const shape = { manifest: "object", fingerprint: "text" } as const;
    return ask(this.#civicsmith, makeManifest, { export: this.#export }, shape);
  }

  async #note(taking: Taking): Promise<void> {
    await note(this.#session, this.#folder, taking);
    this.#taking = taking;
  }

  /** Says which kind the copy is and who signed for it, and ends the program where it is not the kind asked for, or where
   *  members choose passphrases still: for days, in which nothing is worth taking. */
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  async begin(asked: TeamCopyKind): Promise<void> {
    const { kind, sources } = await this.progress();
    this.#session.kind(kind, this.#taking.signed);
    if (kind !== asked) this.#session.end(2, "program.folder_kind");
    if (sources?.stands === "choosing") this.#session.end(2, "program.choosing", { ends: sources.until });
  }

  async #remove(name: string): Promise<void> {
    await this.#session.kept(this.#folder.remove(name));
  }

  // Each is asked in a loop that goes on from what it answered.
  listed(after: string | null) {
    const args = { export: this.#export, after };
    return ask(this.#civicsmith, exportFiles, args, { files: "list", after: "any" });
  }

  range(files: ExportedFiles, sha256: Sha256Hex, offset: number) {
    const args = { export: this.#export, files, sha256, offset };
    return ask(this.#civicsmith, takeFile, args, { holding: "text", bytes: "text", next: "any" });
  }

  rendered(format: RenderingFormat, after: string | null) {
    const args = { export: this.#export, format, after };
    return ask(this.#civicsmith, takeRendering, args, { body: "text", after: "any" });
  }

  // ---- pages ----

  /** Takes a table's pages, or a scope's markers, that are still to be taken or that the folder lacks, or all of them
   *  from the first where `afresh`. Answers whether it was carried to its end: a table may cease to travel meanwhile. */
  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  async #pages(
    place: Place,
    held: { readonly pages: number; readonly done: boolean },
    afresh: boolean,
  ): Promise<boolean> {
    if (afresh) await this.#remove(placeName(place));
    let count = 0;
    let { pages, done } = afresh ? { pages: 0, done: false } : held;
    for (let index = 0; !(done && index >= pages); index += 1) {
      if (index < pages && (await this.#folder.size(pageName(place, index))) !== null) continue;
      const taken = await this.#page(place, index);
      if (taken === null) return false;
      await this.#session.kept(this.#folder.write(pageName(place, index), encode(taken.body)));
      count += 1;
      // A page that is not as it was leaves the pages after it to be taken again.
      if (taken.dropped > 0) for (let old = index + 1; old < pages; old += 1) await this.#remove(pageName(place, old));
      if (taken.last || taken.dropped > 0 || index >= pages) {
        pages = index + 1;
        done = taken.last;
      }
    }
    if (count > 0) this.#session.say("program.took", { what: placeText(place), count });
    return true;
  }

  async #page(place: Place, index: number) {
    const shape = { body: "text", last: "flag", dropped: "count" } as const;
    const { scope, owner, table } = place;
    const at = { export: this.#export, scope, index };
    // The part was changed, or taken elsewhere, since its progress was read: the round begins again.
    if (owner === null || table === null)
      return this.#answer(await ask(this.#civicsmith, takeMarkers, at, shape), "page_out_of_order");
    const asked = await ask(this.#civicsmith, takePage, { ...at, owner, table }, shape);
    return this.#answer(asked, "page_out_of_order", "table_unknown", "rows_withheld");
  }

  /** Takes every page still to be taken, and destroys those of tables that no longer travel. */
  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  async pages(torn: ReadonlySet<string>): Promise<boolean> {
    const { kind, completed, tables, uncarried, markers } = await this.progress();
    // A copy completed is not taken apart: it holds what the record no longer does, and only another is without it.
    if (completed !== null && (tables.some((one) => one.removed) || markers.some((one) => one.stale))) {
      if (kind === "complete") this.#session.say("program.parts_unfollowed");
      return this.#session.end(2, "program.outdated");
    }
    for (const place of uncarried)
      if (await this.#holds(place)) {
        await this.#remove(placeName(place));
        this.#session.say("program.destroyed", { what: placeText(place) });
      }
    const moved = tables.filter((one) => one.moved && !one.removed).length;
    if (moved > 0) this.#session.say("program.taking_again", { count: moved });
    for (const { pages, done, removed, moved: isMoved, scope, owner, table } of tables) {
      const place = { scope, owner, table };
      if (removed) this.#session.say("program.destroyed", { what: placeText(place) });
      if (!(await this.#pages(place, { pages, done }, removed || isMoved || torn.has(placeName(place))))) return false;
    }
    for (const { pages, done, stale, scope } of markers) {
      const place = { scope, owner: null, table: null };
      // Markers are only added, so those left since are had from the last page on.
      if (stale) await this.#remove(pageName(place, pages - 1));
      const held = stale ? { pages: pages - 1, done: false } : { pages, done };
      if (!(await this.#pages(place, held, torn.has(placeName(place))))) return false;
    }
    return true;
  }

  /** Takes again the tables written in since they were taken, once everything else is there, and the files they name
   *  since, so that the tables stand together in the copy as far as the record's work allows. */
  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  async together(): Promise<boolean> {
    for (let pass = 0; pass < PASSES; pass += 1) {
      const written = (await this.progress()).tables.filter((one) => one.written);
      if (written.length === 0) return true;
      this.#session.say("program.taking_again", { count: written.length });
      for (const { pages, done, scope, owner, table } of written)
        if (!(await this.#pages({ scope, owner, table }, { pages, done }, true))) return false;
      if (!(await this.files(new Set()))) return false;
    }
    return true;
  }

  async #holds(place: Place): Promise<boolean> {
    return (await this.#folder.size(pageName(place, 0))) !== null;
  }

  // ---- files ----

  /** Takes every file still to be taken, or that the folder lacks, and destroys those told as removed. */
  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  async files(torn: ReadonlySet<string>): Promise<boolean> {
    let count = 0;
    let after: string | null = null;
    do {
      const page: Answered<Taker["listed"]> | null = this.#answer(await this.listed(after), "position_unknown");
      if (page === null) return false;
      for (const { files, sha256, next, removed } of page.files) {
        const name = fileName(files, sha256);
        const size = await this.#folder.size(name);
        if (removed) {
          if (size === null) continue;
          await this.#remove(name);
          this.#session.say("program.destroyed", { what: `${files} ${sha256}` });
          continue;
        }
        if (next === null && size !== null && !torn.has(name)) continue;
        // What was handed over and is not in the folder as it was is taken from the start.
        const from = next !== null && next === size && !torn.has(name) ? next : 0;
        if (!(await this.#file(files, sha256, from))) return false;
        count += 1;
      }
      after = page.after;
    } while (after !== null);
    if (count > 0) this.#session.say("program.took", { what: "files", count });
    return true;
  }

  async #file(files: ExportedFiles, sha256: Sha256Hex, from: number): Promise<boolean> {
    for (let offset: number | null = from; offset !== null; ) {
      const range: Answered<Taker["range"]> | null = this.#answer(
        await this.range(files, sha256, offset),
        "file_unnamed",
        "range_out_of_order",
      );
      if (range === null) return false;
      if (range.holding === "whole") {
        const bytes = fromBase64(range.bytes) ?? this.#session.refused("unreachable");
        await this.#session.kept(this.#folder.append(fileName(files, sha256), offset, bytes));
      }
      // Each range begins past the one before, so an answer that says otherwise would never end.
      if (range.next !== null && !(Number.isSafeInteger(range.next) && range.next > offset))
        return this.#session.refused("unreachable");
      offset = range.next;
    }
    return true;
  }

  // ---- a complete copy's parts ----

  /** Takes every page of a complete copy's parts that the folder lacks, as it is sealed, waiting while they are made;
   *  one completed gives none out any more. Answers whether they stood to the end. */
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
  async sources(torn: ReadonlySet<string>): Promise<boolean> {
    let { sources } = await this.progress();
    while (sources?.stands === "making") {
      if (this.#paused >= PAUSED_MOST) return this.#session.end(2, "program.parts_unmade");
      await this.#session.host.pause(PAUSE);
      this.#paused += PAUSE;
      ({ sources } = await this.progress());
    }
    if (sources?.stands !== "made") return true;
    const { making, parts, pages } = sources;
    // Noted before the first page is there, so that a folder never holds pages of a making it doesn't name.
    if (this.#taking.making !== making) await this.#note({ ...this.#taking, making });
    let count = 0;
    for (let at = 0; at < parts * pages; at += 1) {
      const place = { part: Math.floor(at / pages), page: at % pages };
      const name = sourceName(making, place);
      if ((await this.#folder.size(name)) !== null && !torn.has(name)) continue;
      const args = { export: this.#export, making, ...place };
      const asked = await ask(this.#civicsmith, takeSourcePage, args, { body: "text" });
      const taken = this.#answer(asked, "source_page_unknown");
      if (taken === null) return false;
      const bytes = fromBase64(taken.body) ?? this.#session.refused("unreachable");
      await this.#session.kept(this.#folder.write(name, bytes));
      count += 1;
    }
    if (count > 0) this.#session.say("program.took", { what: "sources", count });
    return true;
  }

  // ---- the manifest ----

  /** Has the manifest made and keeps it, and answers its fingerprint, or `null` where something is still to be taken. */
  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  async manifest(): Promise<Sha256Hex | null> {
    const made = this.#answer(await this.#manifest(), "export_incomplete");
    if (made === null || !Array.isArray(made.manifest.parts)) return null;
    await this.#remove(PARTS);
    for (const part of made.manifest.parts.keys()) {
      const args = { export: this.#export, part };
      const had = this.#answer(
        await ask(this.#civicsmith, manifestPart, args, { body: "text" }),
        "manifest_unmade",
        "part_unknown",
      );
      if (had === null) return null;
      await this.#session.kept(this.#folder.write(partName(part), encode(had.body)));
    }
    const text = canonicalJson(made.manifest as unknown as JsonValue);
    await this.#session.kept(this.#folder.write(MANIFEST, encode(text)));
    return made.fingerprint;
  }

  /** Seals the manifest checked; answers whether it could be, or something moved since. */
  async complete(fingerprint: Sha256Hex): Promise<boolean> {
    const args = { export: this.#export, fingerprint };
    const sealed = await ask(this.#civicsmith, completeExport, args, { completed: "text" });
    if (this.#answer(sealed, "export_incomplete", "manifest_unmade", "manifest_other") !== null) {
      // The parts in the folder were just checked against the manifest that is sealed.
      this.#sealed = this.#taking.making ?? null;
      return true;
    }
    // It may be the parts that are made again, which their progress tells, and then what was taken of them goes.
    if (this.#taking.making !== undefined) await this.progress();
    return false;
  }

  // ---- renderings ----

  /** Takes the record in an open standard, whole, or again where a row was removed since. */
  // canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
  async rendering(format: RenderingFormat): Promise<void> {
    await this.#remove(`${RENDERINGS}/${format}`);
    let count = 0;
    let after: string | null = null;
    do {
      const part: Answered<Taker["rendered"]> | null = this.#answer(await this.rendered(format, after));
      if (part === null) return;
      await this.#session.kept(this.#folder.write(`${RENDERINGS}/${format}/${count}.json`, encode(part.body)));
      count += 1;
      after = part.after;
    } while (after !== null);
    this.#session.say("program.took", { what: format, count });
  }
}

const note = (session: Session, folder: CopyFolder, taking: Taking): Promise<void> =>
  session.kept(folder.write(TAKING, encode(canonicalJson(taking))));

/** The export a folder holds, or one begun now and noted in it. A complete copy that is under way, whose folder was
 *  lost, is answered as the one begun. */
async function takingIn(
  session: Session,
  civicsmith: Civicsmith,
  folder: CopyFolder,
  { address, reason, kind }: TakeAsked,
): Promise<Taking> {
  const noted = await readText(folder, TAKING);
  if (noted.ok) {
    let taking: Partial<Taking> | null;
    try {
      taking = JSON.parse(noted.value) as Partial<Taking> | null;
    } catch {
      taking = null;
    }
    if (taking?.from !== address || typeof taking.export !== "string") return session.end(2, "program.folder_other");
    session.say("program.goes_on", { what: taking.export });
    const { export: id, signed, making } = taking;
    return {
      from: address,
      export: id,
      // The making becomes part of a name, so only a number is one, whatever the folder holds.
      ...(Number.isSafeInteger(making) ? { making } : {}),
      ...(typeof signed?.by === "string" && typeof signed.key === "string" ? { signed } : {}),
    };
  }
  if (noted.code === "copy_unreadable") return session.end(2, "program.copy_unreadable");
  if ((await folder.size(MANIFEST)) !== null) return session.end(2, "program.folder_other");
  session.lacks(COPY_LACKS[kind]);
  // A reduced copy is asked for as a Civicsmith that knows no other kind is asked for one.
  const args = kind === "reduced" ? { reason } : { reason, kind };
  const begun = await ask(civicsmith, beginExport, args, { export: "text", ends: "text", signed: "signed" });
  if (!begun.ok) return session.refused(begun.code);
  const { export: id, ends, signed } = begun.value;
  const by = signed ? { signed: { by: signed.by, key: signed.key } } : {};
  const taking: Taking = { from: address, export: id, ...by };
  await note(session, folder, taking);
  session.say("program.begun", { what: id, ends });
  return taking;
}

/** What to take again for what a check found: every table of the package a torn row or history is of, since a text or a
 *  version a row names stands in another table of the same package; a scope's markers; each file by its name; and each
 *  page of the parts, while they are given out. */
function tornBy(
  verdict: ExportVerdict,
  { tables, sources }: Pick<Awaited<ReturnType<Taker["progress"]>>, "tables" | "sources">,
): ReadonlySet<string> {
  const torn = new Set<string>();
  if (verdict.verdict !== "not_verified") return torn;
  for (const { code, at } of verdict.findings.listed) {
    if (!TORN.has(code)) continue;
    const { scope, owner, files, sha256, part, page } = at;
    if (code === "source_page_missing" || code === "source_page_altered") {
      if (sources?.stands === "made" && part !== undefined && page !== undefined)
        torn.add(sourceName(sources.making, { part, page }));
    } else if (files !== undefined && sha256 !== undefined) torn.add(fileName(files, sha256 as Sha256Hex));
    else if (owner === undefined) {
      if (scope !== undefined) torn.add(placeName({ scope, owner: null, table: null }));
    } else for (const one of tables) if (one.scope === scope && one.owner === owner) torn.add(placeName(one));
  }
  return torn;
}

// canon:cvdzrd — A full export of the working record needs the root of trust
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export async function take(session: Session, path: string, asked: TakeAsked): Promise<ProgramStatus> {
  const civicsmith = await session.connect(asked.address);
  const folder = await session.folder(path, true);
  const taking = await takingIn(session, civicsmith, folder, asked);
  const taker = new Taker(session, civicsmith, folder, taking);
  await taker.begin(asked.kind);
  let torn: ReadonlySet<string> = new Set();
  let last: ExportVerdict | null = null;
  for (let round = 0; round < ROUNDS + taker.remade; round += 1) {
    if (!(await taker.pages(torn)) || !(await taker.files(torn))) continue;
    // The parts come last, since a page of a making that no longer stands is taken for nothing.
    if (asked.kind === "complete" && !(await taker.sources(torn))) continue;
    if (!(await taker.together())) continue;
    torn = new Set();
    const fingerprint = await taker.manifest();
    if (fingerprint === null) continue;
    const { readings, tables: expects } = session.own;
    const checked = await verifyExport({ copy: copyIn(folder), readings, expects, fingerprint });
    if (!checked.ok) return session.end(2, "program.copy_unreadable");
    last = checked.value;
    if (last.verdict === "not_verified") {
      torn = tornBy(last, await taker.progress());
      if (torn.size === 0) break;
      session.say("program.taking_again", { count: torn.size });
      continue;
    }
    if (!(await taker.complete(fingerprint))) continue;
    const { renderings } = await taker.progress();
    const again = renderings.filter((one) => one.removed).map((one) => one.format);
    for (const format of new Set([...asked.formats, ...again])) await taker.rendering(format);
    session.say("program.completed", { what: taking.export });
    if (asked.kind === "complete") session.say("program.parts_unfollowed");
    session.verdict(last);
    await session.describe(copyIn(folder));
    return 0;
  }
  if (last === null || last.verdict !== "not_verified") return session.end(2, "program.restless");
  session.verdict(last);
  await session.describe(copyIn(folder));
  return 1;
}
