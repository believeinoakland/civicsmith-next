// One turn of a reading or of a plan's count: which step comes next, by the state it is in (`moves.ts`), and what each
// does. Every wait, every read of a file and every digest comes before the transaction that says the step is done, so one
// stopped anywhere goes on from the last that was.

import { type ReadFrom, readStretch } from "@civicsmith/found-register-files";
import { arrivalsOf, documentFacts, type InformationId } from "@civicsmith/intake-capture";
import { useOf } from "@civicsmith/intake-file-safety";
import { type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  fileSaid,
  noteFileMet,
  openRegisterFile,
  type RegisterFileOpened,
  registerRead,
} from "@civicsmith/slice-register-list";
import {
  arrivingRow,
  type FileCovers,
  type FileOnceGone,
  type FileReadFrom,
  type FileToPlace,
  markRows,
  partStands,
  type ReadingId,
  type RegisterId,
  type RegisterRead,
  type RowArrived,
  type RowKnown,
  rowsMeeting,
  type SourceFileId,
  STRETCH_ROWS_MAX,
  type StretchCompared,
  setAgainstHeld,
  sourceFileOf,
} from "@civicsmith/slice-registers";
import { Aside, type AsideEntry, FilesAway, inOrder, notePiece, setAside } from "./aside.ts";
import { judged, keeps } from "./keeping.ts";
import { FAILURES_MOST } from "./moves.ts";
import {
  type Awaited as Awaiting,
  claim,
  dataOf,
  dueAfterFailure,
  type EndedWhy,
  fileInHand,
  filterOf,
  hasCome,
  isFurther,
  isPartHeld,
  lookedIn,
  moved,
  type Run,
  type RunFile,
  runOf,
  unclaim,
  type Working,
  workOf,
} from "./runs.ts";
import { betterOf, coversOf, datedBy, sameCovers, standingBy } from "./settled.ts";
import {
  DocumentBytes,
  FILES,
  type FileBytes,
  type Given,
  limitsOf,
  SourceBytes,
  Stopped,
  Unchanged,
  WHOLE_BYTES_MOST,
} from "./source.ts";
import { runIn, running, type State } from "./state.ts";
import { ASKED, LOOK_OWED, PIECE, READING, READING_FILE, WORK } from "./tables.ts";
import { spelled } from "./values.ts";

/** About how much of a file is read and set aside at a time, and in one turn of the scheduler's. */
const STRETCH_BYTES = 4 * 1024 * 1024;
const TURN_BYTES = 8 * 1024 * 1024;
/** How many pages of rows held go into one piece, as those a file is to look for are listed. */
const LISTED_PAGES = 10;
/** How long a run sits out that waits for another's part, or for the files of the team; and at most, one that waits for
 *  what is asked afresh whenever anything is due. */
const WAITS_MS = 60_000;
const WAITS_LONG_MS = 24 * 60 * 60_000;

/** How a turn's step went: on to the next, or it waits until it is due, or it ended or was taken from this turn. */
export type Went = { readonly run: Run; readonly waits: boolean } | null;
export type Budget = { bytes: number };
export const budgetOf = (): Budget => ({ bytes: TURN_BYTES });

/** Has a run go on for one turn, until it waits, ends or has used what the turn may read. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export async function advance(
  state: State,
  ctx: CallContext,
  asked: Pick<Run, "kind" | "run">,
  budget: Budget,
): Promise<void> {
  const mark = claim(state, asked.run);
  if (mark === null) return;
  const turn = new Turn(state, ctx, mark, budget);
  try {
    let run = runOf(state, asked.kind, asked.run);
    while (run !== null && run.ended === null) {
      const went: Went = await turn.step(run);
      if (went === null || went.waits) break;
      run = went.run;
      // A file that its source serves only whole comes in one go: a later turn would ask for all of it again.
      if (budget.bytes <= 0 && !(run.state === "arriving" && turn.isWhole)) break;
    }
  } finally {
    await turn.end();
    unclaim(state, asked.run, mark);
  }
}

/** The bytes and the opened file of the stretch before, so that a turn that reads several asks the source once. */
type Open = { readonly name: string; readonly bytes: FileBytes; opened: RegisterFileOpened | null };

export class Turn {
  readonly state: State;
  readonly ctx: CallContext;
  readonly mark: string;
  readonly budget: Budget;
  private open: Open | null = null;
  constructor(state: State, ctx: CallContext, mark: string, budget: Budget) {
    this.state = state;
    this.ctx = ctx;
    this.mark = mark;
    this.budget = budget;
  }
  get isWhole(): boolean {
    return this.open?.bytes.given?.inStretches === false;
  }
  async end(): Promise<void> {
    const { open } = this;
    this.open = null;
    await open?.bytes.end();
  }
  moves(
    run: Run,
    ...more: Parameters<typeof moved> extends [unknown, unknown, unknown, unknown, ...infer R] ? R : never
  ): Went {
    const next = moved(this.state, this.ctx, run, this.mark, ...more);
    return next === null ? null : { run: next, waits: false };
  }
  /** It is asked again after a while, or once what it awaits has come, and nothing of it is counted as a failure. */
  waits(run: Run, awaited: Awaiting | null = null): Went {
    const due = this.state.instant(awaited === null ? WAITS_MS : WAITS_LONG_MS);
    this.state.transact(null, (tx) => ({
      ok: true as const,
      value: runIn(
        tx,
        sql`UPDATE ${WORK} SET due = ${due}, waits = ${awaited} WHERE run = ${run.run} AND claim = ${this.mark}`,
      ),
    }));
    return { run, waits: true };
  }

  async step(run: Run): Promise<Went> {
    const work = workOf(this.state, run.run);
    if (work === null) return null;
    const gone = this.mustEnd(run);
    if (gone !== null) return this.ends(run, work, gone);
    const why = running(this.state, { by: run.by, project: run.project, unattended: run.because === "watched" });
    // A count whose maker left has nobody to tell it to; a reading waits for whoever takes it over.
    if (run.kind === "count" && why.includes("member_gone")) return this.ends(run, work, { why: "member_gone" });
    if (run.kind === "reading" && why.length > 0) return this.waits(run, "runs");
    try {
      switch (run.state) {
        case "to_do":
        case "arriving":
          return await this.arrives(run, work);
        case "aside":
          return this.toCompare(run, work);
        case "comparing":
          return await this.compares(run, work);
        case "keeping":
          return await keeps(this, run, work);
        default:
          return judged(this, run);
      }
    } catch (thrown) {
      if (thrown instanceof FilesAway) return this.waits(run);
      if (thrown instanceof Unchanged) return this.isAsBefore(run, thrown);
      if (thrown instanceof Stopped) return this.stopped(run, work, thrown);
      throw thrown;
    }
  }

  /** Why a run can't go on whatever it does: the register is another than it began with, or its document is gone, limited
   *  or out of use. Asked at every step, and of the register again in each commit that writes rows. */
  private mustEnd(run: Run): EndedWhy | null {
    // From here on, what is being kept comes in whatever becomes of the register.
    if (run.state === "verdict" || run.state === "taking") return null;
    const read = registerRead(this.state.given.list, run.register);
    if (!read.ok || read.value.stamp !== run.stamp) return { why: "register_changed" };
    if (run.from.at === "source") return null;
    const code = documentRefused(this.state, this.ctx, run.from.document);
    return code === null ? null : { why: "source", code: code as unknown as ForeignCode };
  }
  private ends(run: Run, work: Working, cut: EndedWhy): Went {
    return this.moves(run, "ended_early", {
      cut,
      also: (tx) => lookAtLeaving(this.state, tx, this.ctx, run, hasCome(run, work)),
    });
  }
  /** What stopped the bytes of the file in hand, as the run goes on from it. */
  private async stopped(run: Run, work: Working, why: Stopped): Promise<Went> {
    await this.end();
    const { address } = fileInHand(run);
    const { headings, reached } = why;
    const looks = (tx: Transaction): void => {
      const asked = headings ?? address;
      if (asked === null || !why.wasAsked) return;
      // Each asking for the headings is a look of its own; a file some of which came is one, written as it is left.
      if (reached !== null) {
        if (headings !== null) lookedIn(this.state, tx, this.ctx, run, asked, { got: "part" });
        return;
      }
      // A source that gives another file than before, or the whole and not the rest, gave something.
      if (why.cut.why !== "source" && hasCome(run, work)) return;
      lookedIn(this.state, tx, this.ctx, run, asked, { got: "nothing", code: codeOf(why.cut) });
    };
    const further = headings === null ? { reached } : {};
    if (why.event === "held_off") {
      const isUnread = codeOf(why.cut) === ("browser_unread" as unknown as ForeignCode);
      const due = why.until ?? this.state.instant(isUnread ? WAITS_LONG_MS : 5 * WAITS_MS);
      const went = this.moves(run, "held_off", {
        due,
        also: looks,
        ...further,
        ...(isUnread ? { waits: "browser" } : {}),
      });
      return went === null ? null : { ...went, waits: true };
    }
    if (why.event === "failed") {
      const failures = isFurther(further.reached, work.reached) ? 0 : work.failures;
      const due = dueAfterFailure(this.state, failures);
      if (due !== null) {
        const went = this.moves(run, "failed", { due, also: looks, ...further });
        return went === null ? null : { ...went, waits: true };
      }
      if (failures + 1 < FAILURES_MOST) throw new TypeError("register imports: a failure had no next try");
    }
    return this.moves(run, why.event === "failed" ? "failed_out" : why.event, {
      cut: why.cut,
      also: (tx) => {
        looks(tx);
        lookAtLeaving(this.state, tx, this.ctx, run, hasCome(run, work) || (headings === null && reached !== null));
      },
    });
  }

  // ---- a file as it arrives ----

  private async bytesOf(run: Run, file: RunFile, given: Given | null): Promise<Open> {
    const name = `${run.run}:${file.n}`;
    if (this.open !== null && this.open.name === name) return this.open;
    await this.end();
    let bytes: FileBytes;
    if (run.from.at === "document") {
      bytes = await DocumentBytes.of(this.state, this.ctx, run.from.document);
    } else {
      const directedBy = { directed: "act", kind: "register", act: run.owner as never } as const;
      const source = new SourceBytes(this.state, this.ctx, file.address ?? "", directedBy, given);
      if (given === null) await source.open(0, before(this.state, this.ctx, run, file)?.served ?? null);
      const { inStretches, size } = source.given ?? {};
      if (inStretches === false && (size ?? 0) > WHOLE_BYTES_MOST) {
        await source.end();
        throw new Stopped("file_refused", { why: "source_whole" }, { wasAsked: true });
      }
      bytes = source;
    }
    this.open = { name, bytes, opened: null };
    return this.open;
  }
  /** The source holds the file that this import read last: that is noted on the look before, and nothing is compared. */
  private isAsBefore(run: Run, told: Unchanged): Went {
    const file = fileInHand(run);
    const last = before(this.state, this.ctx, run, file);
    // An asking of the source, so a turn that asks once ends with it.
    this.budget.bytes -= 1;
    // Something came in between the asking and the answer: it is asked for the whole.
    if (last === null || last.got === null) return this.waits(run);
    const { said, data, dated, standing, got, served, listed, unchanged } = last;
    return this.moves(run, "unchanged", {
      file: { said, data, dated, standing, got: { ...got, at: told.at }, served, listed, unchanged },
      also: (tx) =>
        file.address === null ? undefined : lookedIn(this.state, tx, this.ctx, run, file.address, { got: "unchanged" }),
    });
  }
  private async arrives(run: Run, work: Working): Promise<Went> {
    const { read } = work;
    const file = fileInHand(run);
    if (run.state === "to_do" && partStands(this.state.given.registers, read, file.part, null) === null)
      return this.waits(run);
    if (work.headings === null && hasHeadingsApart(read)) return this.asksHeadings(run, read);
    const headings = work.headings ?? { names: null, addresses: [] };
    const open = await this.bytesOf(run, file, work.given);
    if (open.opened === null) {
      const opened = await openRegisterFile(
        this.state.given.list,
        read,
        file.part,
        open.bytes,
        headings.names,
        work.place as ReadFrom | null,
        file.number === null ? "file" : "answer",
      );
      if (!opened.ok) {
        const cut: EndedWhy =
          opened.code === "not_that_register"
            ? { why: "headings_changed" }
            : { why: "source", code: opened.code as ForeignCode };
        return this.moves(run, "file_refused", {
          cut,
          also: (tx) => {
            this.notesMet(tx, run, read, file, open.bytes.given, headings.addresses, null);
            this.looksPart(tx, run, open.bytes.given);
          },
        });
      }
      open.opened = opened.value;
    }
    const { opened, bytes } = open;
    if (run.state === "to_do") return this.given(run, read, file, opened, bytes, headings.addresses);
    if (file.listed === null) return this.lists(run, read, file);
    return this.stretch(run, work, file, opened, bytes);
  }
  /** Asks for the headings once for the whole run: a file asked of the source, and so a look. */
  // canon:sygewt — Every look is recorded, including one that found nothing
  private async asksHeadings(run: Run, read: RegisterRead): Promise<Went> {
    const got = await headingsOf(this.state, this.ctx, run, read);
    this.budget.bytes -= 1;
    const kept = this.state.transact(this.ctx, (tx) => {
      const [work] = runIn(
        tx,
        sql`UPDATE ${WORK} SET headings = ${JSON.stringify(got)}, failures = 0 WHERE run = ${run.run} AND claim = ${this.mark} RETURNING run`,
      );
      if (work !== undefined && got.address !== null)
        lookedIn(this.state, tx, this.ctx, run, got.address, { got: "whole" });
      return { ok: true as const, value: work !== undefined };
    });
    return kept.value ? { run, waits: false } : null;
  }
  private looksPart(tx: Transaction, run: Run, given: Given | null): void {
    const { address } = fileInHand(run);
    if (address !== null && given !== null) lookedIn(this.state, tx, this.ctx, run, address, { got: "part" });
  }
  private notesMet(
    tx: Transaction,
    run: Run,
    read: RegisterRead,
    file: RunFile,
    given: Given | null,
    headingAddresses: readonly string[],
    told: RegisterFileOpened["told"] | null,
  ): void {
    const facts =
      run.from.at === "document"
        ? documentFacts(this.state.given.capturing, [run.from.document as InformationId])[0]
        : null;
    const addresses = given?.addresses ?? (facts?.address ? [facts.address] : []);
    noteFileMet(this.state.given.list, tx, read, file.part, { addresses, headingAddresses, told });
  }
  /** The file is given and opened: what it was met by is noted, and what it covers is settled. */
  // canon:kq53rp — Files of different periods of a register stand side by side, and neither replaces the other
  private given(
    run: Run,
    read: RegisterRead,
    file: RunFile,
    opened: RegisterFileOpened,
    bytes: FileBytes,
    headingAddresses: readonly string[],
  ): Went {
    const { told } = opened;
    const from = cameFrom(this.state, run, read, file, told, bytes);
    const said = saidOf(this.state, this.ctx, run, read, file, told, from);
    const covers = coversOf(said.covers?.covers ?? null, file.confirmed);
    const leftOut = told.headings.flatMap((heading) => {
      const column = read.columns.find((one) => one.heading === heading);
      return column === undefined
        ? [{ heading, why: "not_said" as const }]
        : column.keeps
          ? []
          : [{ heading, why: column.why }];
    });
    const noted = (tx: Transaction): void => this.notesMet(tx, run, read, file, bytes.given, headingAddresses, told);
    // No row comes in at a member's asking of a part whose period no member confirmed.
    const isMembers = run.because === "member_asked";
    const isUnconfirmed = run.kind === "reading" && (covers.covers === null || file.confirmed === null);
    // Nor any of one whose period nobody says: where nobody asked, the other files are read all the same.
    if (covers.covers === null && !isMembers) {
      this.budget.bytes -= 1;
      return this.moves(run, "unsaid", {
        file: { said },
        also: (tx) => {
          noted(tx);
          this.looksPart(tx, run, bytes.given);
        },
      });
    }
    if (isMembers && (isUnconfirmed || covers.another)) {
      return this.moves(run, "file_refused", {
        cut: { why: "period_unconfirmed", part: file.part, said },
        file: { said },
        also: (tx) => {
          noted(tx);
          this.looksPart(tx, run, bytes.given);
        },
      });
    }
    const { given } = bytes;
    const dated = datedBy(said.dated, file.stated);
    const standing = standingBy(said.standing, file.stated);
    const servedAt = run.from.at === "source" ? from.at : null;
    return this.moves(run, "given", {
      given,
      file: {
        said,
        data: { covers: covers.covers, isConfirmed: covers.isConfirmed },
        dated,
        standing,
        reason: reasonHere(file, { covers: covers.covers, dated, standing, servedAt }),
        got: from,
        served:
          given === null
            ? null
            : { etag: given.etag, lastModified: given.lastModified, fetch: given.fetch, servedBy: given.servedBy },
        wasCut: leftOut.length > 0,
        leftOut,
        // Of a file nobody says the period of, no row held is looked for.
        ...(covers.covers === null ? { listed: this.state.instant() } : {}),
      },
      also: noted,
    });
  }
  /** Lists the rows held that the file speaks for, one piece at a time, before any row of it arrives. */
  private async lists(run: Run, read: RegisterRead, file: RunFile): Promise<Went> {
    const data = dataOf(file);
    if (data === null) throw new TypeError("register imports: rows are listed of a file of no period");
    const { registers } = this.state.given;
    const rows: AsideEntry[] = [];
    let after = file.comparedTo;
    let isDone = false;
    for (let page = 0; page < LISTED_PAGES && !isDone; page += 1) {
      const got = await rowsMeeting(registers, read, data, filterOf(run, file), after, STRETCH_ROWS_MAX);
      rows.push(...got.rows.map(({ row, known }) => ({ known, covered: row })));
      after = got.next;
      isDone = got.next === null;
    }
    const made = await setAside(this.state, run.run, "covered", pieces(this.state, run.run, "covered"), rows);
    return this.moves(run, "stretch", {
      // Until the first row is compared, how far the listing came stands where the comparing's place will.
      file: isDone ? { listed: this.state.instant(), comparedTo: null } : { comparedTo: after },
      also: (tx) => notePiece(tx, run.run, "covered", made),
    });
  }
  /** One stretch of the file: its rows cut down to what is kept, those wanted or covered set aside, and of any other only
   *  what tells it. */
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  private async stretch(
    run: Run,
    work: Working,
    file: RunFile,
    opened: RegisterFileOpened,
    bytes: FileBytes,
  ): Promise<Went> {
    const got = await opened.stretch(work.place as ReadFrom | null, STRETCH_BYTES);
    if (!got.ok) {
      return this.moves(run, "file_refused", {
        cut: { why: "source", code: got.code as ForeignCode },
        also: (tx) => this.looksPart(tx, run, bytes.given),
      });
    }
    const { value } = got;
    this.budget.bytes -= STRETCH_BYTES;
    const taken = await takeRows(
      this.state,
      run,
      work.read,
      file,
      opened.told,
      value.rows,
      new Aside(this.state, run.run, ["covered"]),
    );
    const made = await setAside(this.state, run.run, "came", pieces(this.state, run.run, "came"), taken.entries);
    const emptied: Record<string, number> = { ...file.emptied };
    for (const [heading, cells] of Object.entries(taken.emptied)) emptied[heading] = (emptied[heading] ?? 0) + cells;
    const isLast = value.next === null;
    const from = file.got;
    if (from === null) throw new TypeError("register imports: a file arrives that was never given");
    if (isLast) this.budget.bytes -= 1;
    const wasCut = file.wasCut || taken.wasCut;
    return this.moves(run, isLast ? "last_stretch" : "stretch", {
      given: bytes.given,
      place: value.next,
      file: {
        wasCut,
        emptied,
        got:
          value.next === null
            ? { ...from, bytes: value.bytes, sha256: value.sha256 as unknown as Sha256Hex, cut: wasCut }
            : from,
        add: { ...taken.figures, bytes: (value.next === null ? value.bytes : value.bytesRead) - file.figures.bytes },
      },
      also: (tx) => {
        notePiece(tx, run.run, "came", made);
        // The whole of what was asked has come: that is the look, whatever its rows then prove to be.
        if (isLast && file.address !== null) lookedIn(this.state, tx, this.ctx, run, file.address, { got: "whole" });
      },
    });
  }

  // ---- comparing ----

  /** Waits until no other run compares or keeps rows of the part, and goes by what a member settled of this very file. */
  private toCompare(run: Run, work: Working): Went {
    const file = fileInHand(run);
    if (file.got === null) throw new TypeError("register imports: a file is compared that never came");
    if (isPartHeld(this.state, run, file.part)) return this.waits(run);
    const stands = partStands(this.state.given.registers, work.read, file.part, file.got);
    if (stands === null) return this.waits(run);
    const { settled } = stands;
    if (settled === null) return this.moves(run, "part_free");
    const covers = file.data?.covers ?? null;
    if (covers === null || !sameCovers(settled.data.covers, covers)) {
      const { confirmed } = settled;
      return this.moves(run, "settled_otherwise", {
        file: {
          confirmed: {
            covers: settled.data.covers,
            shown: file.said?.covers?.covers ?? null,
            by: confirmed?.by ?? run.by,
            at: confirmed?.at ?? this.state.instant(),
          },
        },
      });
    }
    return this.moves(run, "part_free", {
      file: {
        dated: settled.dated,
        standing: settled.standing,
        ...(settled.confirmed === null
          ? {}
          : {
              data: { covers, isConfirmed: true },
              confirmed: { covers, shown: file.said?.covers?.covers ?? null, ...settled.confirmed },
            }),
      },
    });
  }
  private async compares(run: Run, work: Working): Promise<Went> {
    const file = fileInHand(run);
    const placed = toPlace(file);
    // Another took the part while this one was paused.
    if (isPartHeld(this.state, run, file.part)) return this.moves(run, "stale");
    // Nobody says what it covers, so nothing held is set against it: a count alone comes so far, and each is new.
    if (placed === null) return this.moves(run, "all_compared", { file: { add: { added: file.figures.wanted } } });
    const aside = new Aside(this.state, run.run, ["came", "covered"]);
    const { entries, upTo } = await aside.following(file.comparedTo, STRETCH_ROWS_MAX);
    const compared = await setAgainstHeld(this.state.given.registers, this.ctx, {
      read: work.read,
      file: placed,
      after: file.comparedTo,
      upTo,
      ...parted(entries),
    });
    const { added, changed, behind, gone, notFound, held, passedOver } = compared.rows;
    const change = { comparedTo: upTo, add: { added, changed, behind, gone, notFound, held, passedOver } };
    this.budget.bytes -= STRETCH_ROWS_MAX * 100;
    const event = upTo === null ? "all_compared" : "compared";
    if (run.kind === "count") return this.moves(run, event, { file: change });
    return this.marks(run, file, compared, event, change);
  }
  /** Marks a stretch of a reading's rows and sets aside those to be kept, with its counts in one commit. */
  private async marks(
    run: Run,
    file: RunFile,
    compared: StretchCompared,
    event: "compared" | "all_compared",
    change: { readonly comparedTo: RowKnown | null; readonly add: Record<string, number> },
  ): Promise<Went> {
    const keep = compared.keep.map((row, n) => ({ known: String(n).padStart(8, "0") as RowKnown, keep: row }));
    const made = await setAside(
      this.state,
      run.run,
      "keep",
      pieces(this.state, run.run, "keep"),
      keep as readonly AsideEntry[],
    );
    try {
      return this.moves(run, event, {
        file: change,
        also: (tx) => {
          // Noted before its first rows are marked, since that is when it is asked.
          runIn(
            tx,
            sql`INSERT INTO ${ASKED} (reading, sha256, number) VALUES (${run.run}, ${file.got?.sha256 ?? ""}, ${JSON.stringify(file.number)}) ON CONFLICT (reading, sha256, number) DO NOTHING`,
          );
          notePiece(tx, run.run, "keep", made);
          const marked = markRows(this.state.given.registers, tx, this.ctx, run.run as ReadingId, compared);
          if (!marked.ok) throw new Stale();
        },
      });
    } catch (thrown) {
      if (thrown instanceof Stale) return this.moves(run, "stale");
      throw thrown;
    }
  }
}
/** The reason a member gave stays with a file that proves the lesser beside one they saw then, and with no other. */
// canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
export function reasonHere(
  file: Pick<RunFile, "part" | "reason">,
  coming: Pick<FileToPlace, "dated" | "standing"> & {
    readonly covers: FileCovers | null;
    readonly servedAt: Instant | null;
  },
): RunFile["reason"] {
  if (file.reason === null) return null;
  const { beside, ...given } = file.reason;
  // Begun anew, it was judged already.
  if (beside === undefined) return given;
  const { covers, servedAt, ...said } = coming;
  return betterOf(beside, { part: file.part, covers, said, servedAt }) === null ? null : given;
}
/** The file as this import read it last, where its source may be asked whether it is that one still, `null` where it may
 *  not: it wasn't read whole or by the same description, or something of the part came in or moved since. */
export function before(
  state: State,
  ctx: CallContext,
  run: Run,
  file: RunFile,
): (RunFile & { readonly unchanged: SourceFileId }) | null {
  const { form } = workOf(state, run.run)?.read ?? {};
  if (run.kind !== "reading" || file.address === null || file.stated !== null || file.reason !== null) return null;
  if (form !== undefined && hasHeadingsApart({ form })) return null;
  const [row] = state.rows(
    sql`SELECT r.run, f.n FROM ${READING} r JOIN ${READING_FILE} f ON f.run = r.run WHERE r.owner = ${run.owner} AND r.state = 'done' AND r.stamp = ${run.stamp} AND f.part = ${file.part} AND f.address = ${file.address} ORDER BY r.began DESC, r.run DESC LIMIT 1`,
  );
  if (row === undefined) return null;
  const read = runOf(state, "reading", String(row.run));
  const last = read?.files.find(({ n }) => n === Number(row.n)) ?? null;
  const place = last === null ? null : toPlace(last);
  if (read === null || last === null || place === null || last.served === null || last.data === null) return null;
  if (last.served.etag === null && last.served.lastModified === null) return null;
  const [a, b] = [file.confirmed?.covers ?? null, last.confirmed?.covers ?? null];
  if (a === null || b === null ? a !== b : !sameCovers(a, b)) return null;
  if (run.because === "member_asked" && !last.data.isConfirmed) return null;
  // What another reading brought in or moved was never set against this file.
  const [other] = state.rows(
    sql`SELECT 1 FROM ${READING} r JOIN ${READING_FILE} f ON f.run = r.run WHERE r.register = ${run.register} AND f.part = ${file.part} AND r.run NOT IN (${run.run}, ${read.run}) AND (r.ended IS NULL OR r.ended > ${read.began}) AND f.added + f.changed + f.behind + f.gone + f.not_found > 0 LIMIT 1`,
  );
  if (other !== undefined) return null;
  // Nor may a member have said something else of it since.
  const now = sourceFileOf(state.given.registers, ctx, run.register as RegisterId, place);
  const isSaidAnew =
    spelled([now.data, now.standing] as never) !== spelled([place.data, place.standing] as never) ||
    (now.dated.dated === "member") !== (place.dated.dated === "member");
  if (isSaidAnew) return null;
  // Nor may another file speak after it now, as one that a member dated later: what that says of its rows is shown, and
  // this one given again would move them.
  if (now.order !== "last") return null;
  return { ...last, unchanged: now.file };
}
/** What was compared is no longer what is held: all that was written with it is undone. */
class Stale extends Error {}

const parted = (entries: readonly AsideEntry[]) => {
  const came = entries.flatMap((one) => (one.came === undefined ? [] : [one.came]));
  const met = new Set(came.map(({ known }) => known));
  return {
    came,
    dropped: entries.flatMap(({ known, came: c, covered }) =>
      c === undefined && covered === undefined && met.has(known) ? [known] : [],
    ),
    covered: entries.flatMap(({ known, covered }) => (covered === undefined ? [] : [{ row: covered, known }])),
  };
};

/** The file in hand as the packages beneath are given it; `null` where nobody says what it covers. */
export const toPlace = (file: RunFile): FileToPlace | null => placedFrom(file, file.got);
/** A file as `slice/registers` is asked of it, whether or not its document was expunged since. */
export const toTell = (file: RunFile): FileToPlace | FileOnceGone | null =>
  toPlace(file) ?? placedFrom(file, file.gone);
function placedFrom<F>(file: RunFile, from: F | null): (Omit<FileToPlace, "from"> & { readonly from: F }) | null {
  const data = dataOf(file);
  const { dated, standing, listed } = file;
  if (data === null || from === null || dated === null || standing === null || listed === null) return null;
  return {
    from,
    data,
    confirmed:
      file.data?.isConfirmed === true && file.confirmed !== null
        ? { by: file.confirmed.by, at: file.confirmed.at }
        : null,
    dated,
    standing,
    reason: file.reason === null ? null : { reason: file.reason.reason, by: file.reason.by, at: file.reason.at },
    speaks: file.number !== null ? "answer" : file.figures.unread > 0 ? "lines_unread" : "whole",
    listed,
  };
}

/** Rows of a stretch as they are set aside, and what is counted of them. */
export async function takeRows(
  state: State,
  run: Pick<Run, "filter">,
  read: RegisterRead,
  file: Pick<RunFile, "number">,
  told: RegisterFileOpened["told"],
  rows: readonly Parameters<typeof arrivingRow>[4][],
  covered: Pick<Aside, "among"> | null,
) {
  const filter = file.number === null ? run.filter : { ...run.filter, identifiers: [file.number] };
  const kept = told.headings.map((heading) => read.columns.some((one) => one.heading === heading && one.keeps));
  const bytesOfRow = new Map<RowArrived, number>();
  const arrived: RowArrived[] = [];
  let undetermined = 0;
  let unread = 0;
  let wasCut = false;
  for (const row of rows) {
    const one = arrivingRow(state.given.registers, read, filter, told, row);
    if (!one.ok) {
      undetermined += 1;
      // A row without its key, or too long to keep, was read by nobody either: the file can't say that it is gone.
      unread += 1;
      wasCut = true;
      continue;
    }
    if (one.value.emptied.length > 0) wasCut = true;
    arrived.push(one.value);
    if ("cells" in row) {
      const cells = row.cells.filter((_, n) => kept[n] === true);
      bytesOfRow.set(
        one.value,
        cells.reduce((all, cell) => all + (cell ?? "").length + 1, 0),
      );
    }
  }
  const unwanted = arrived.filter(({ wanted }) => wanted !== true).sort(inOrder);
  const held =
    covered === null || unwanted.length === 0
      ? new Set<RowKnown>()
      : await covered.among(unwanted.map(({ known }) => known));
  const entries: AsideEntry[] = [];
  const emptied: Record<string, number> = {};
  let wanted = 0;
  let wantedBytes = 0;
  for (const row of arrived.sort(inOrder)) {
    if (row.wanted !== true && !held.has(row.known)) {
      if (row.wanted === "undetermined") undetermined += 1;
      entries.push({ known: row.known });
      wasCut = true;
      continue;
    }
    if (row.wanted === true) {
      wanted += 1;
      wantedBytes += bytesOfRow.get(row) ?? 0;
    }
    for (const heading of row.emptied) emptied[heading] = (emptied[heading] ?? 0) + 1;
    entries.push({ known: row.known, came: row });
  }
  return { entries, emptied, wasCut, figures: { rows: rows.length, wanted, wantedBytes, undetermined, unread } };
}

/** Where a file came from, as a reading knows it as it is given; its size and its fingerprint are known at its end. */
export function cameFrom(
  state: State,
  run: Pick<Run, "from">,
  read: RegisterRead,
  file: Pick<RunFile, "address" | "number">,
  told: RegisterFileOpened["told"],
  bytes: Pick<FileBytes, "given">,
): FileReadFrom {
  const shared = {
    cut: false,
    inside: told.inside,
    bytes: 0,
    sha256: NO_BYTES,
    of:
      file.number !== null
        ? ("answer" as const)
        : told.inside !== null
          ? ("file_in_archive" as const)
          : ("file" as const),
  };
  if (run.from.at === "document") {
    const arrivals = arrivalsOf(state.given.capturing, run.from.document as InformationId);
    const fetched = arrivals.filter(({ came }) => came === "fetched" || came === "own_browser");
    const told = fetched.at(-1) ?? arrivals[0];
    return {
      ...shared,
      document: run.from.document as InformationId,
      arrival: told?.arrival ?? null,
      address: null,
      came: fetched.length > 0 ? "served" : "given",
      at: told?.at ?? state.instant(),
      changed: null,
    };
  }
  const { given } = bytes;
  return {
    ...shared,
    document: null,
    arrival: null,
    address: given?.servedFrom ?? file.address,
    came: "served",
    at: (given?.at ?? state.instant()) as Instant,
    changed: given?.lastModified ?? null,
  };
}
const NO_BYTES = sha256(new Uint8Array(0)) as Sha256Hex;
export const saidOf = (
  state: State,
  ctx: CallContext,
  run: Pick<Run, "from">,
  read: RegisterRead,
  file: Pick<RunFile, "part" | "address">,
  told: RegisterFileOpened["told"] | null,
  from: Pick<FileReadFrom, "address" | "changed" | "at"> | null,
) => {
  const isSource = run.from.at === "source";
  const document = run.from.at === "document" ? (run.from.document as InformationId) : null;
  const [facts] = document === null ? [null] : documentFacts(state.given.capturing, [document]);
  return fileSaid(state.given.list, ctx, read, file.part, {
    told,
    name: isSource ? (read.files.find(({ part }) => part === file.part)?.name ?? null) : (facts?.name ?? null),
    address: isSource ? (from?.address ?? file.address) : (facts?.address ?? null),
    document,
    changed: from?.changed ?? null,
    served: isSource ? (from?.at ?? state.instant()) : null,
  });
};
/** Whether a register has its headings at an address of their own. */
export const hasHeadingsApart = ({ form }: Pick<RegisterRead, "form">): boolean =>
  form.as === "delimited" && form.headings.stand === "at_address";
/** The headings of a register that has them at an address of their own, and every address they came by. */
export async function headingsOf(state: State, ctx: CallContext, run: Pick<Run, "owner"> | null, read: RegisterRead) {
  const { form } = read;
  if (form.as !== "delimited" || form.headings.stand !== "at_address")
    return { names: null, address: null, addresses: [] };
  const directedBy =
    run === null
      ? ({ directed: "none" } as const)
      : ({ directed: "act", kind: "register", act: run.owner as never } as const);
  const bytes = new SourceBytes(state, ctx, form.headings.address, directedBy, null);
  try {
    await bytes.open(0);
    const got = await readStretch(
      { bytes, form: { ...form, headings: { stand: "first_row" } }, inside: null, headings: null },
      null,
      STRETCH_BYTES,
    );
    if (!got.ok)
      throw new Stopped(
        "file_refused",
        { why: "source", code: got.code as ForeignCode },
        { owner: FILES, wasAsked: true, reached: bytes.reached, told: { facts: limitsOf(got) } },
      );
    return {
      names: got.value.told.headings,
      address: form.headings.address,
      addresses: bytes.given?.addresses ?? [],
    };
  } catch (thrown) {
    if (thrown instanceof Stopped) thrown.headings = form.headings.address;
    throw thrown;
  } finally {
    await bytes.end();
  }
}
/** Why a document can't be read for a register, `null` where it can: it isn't held, is limited to projects, or is out of
 *  use. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export function documentRefused(
  state: State,
  ctx: CallContext,
  document: string,
): "document_unknown" | "document_limited" | "document_not_in_use" | null {
  const [facts] = documentFacts(state.given.capturing, [document as InformationId]);
  if (facts === null || facts === undefined) return "document_unknown";
  if (facts.limitedTo !== null) return "document_limited";
  const use = useOf(state.given.safety, ctx, document as InformationId, null);
  return use.ok && use.value.use === "released" ? null : "document_not_in_use";
}
/** Which the next piece of a run is: one let go counts until its file is gone, so that no other is ever filed as it. */
const pieces = (state: State, run: string, what: string): number =>
  Number(
    (state.rows(sql`SELECT COALESCE(MAX(n) + 1, 0) AS n FROM ${PIECE} WHERE run = ${run} AND what = ${what}`)[0] as Row)
      .n,
  );
const codeOf = (cut: Stopped["cut"]): ForeignCode =>
  cut.why === "source" ? cut.code : (cut.why as unknown as ForeignCode);

/** The look at a file that a run leaves before its end: in part, where some of it had `come` (`hasCome`, asked before the
 *  run is moved). With no call to record it
 *  under, as when a document is removed, it is owed, and `register-imports` writes it. */
// canon:sygewt — Every look is recorded, including one that found nothing
export function lookAtLeaving(state: State, tx: Transaction, ctx: CallContext | null, run: Run, came: boolean): void {
  if (!came) return;
  const { address } = fileInHand(run);
  if (address === null) return;
  if (ctx !== null) lookedIn(state, tx, ctx, run, address, { got: "part" });
  else runIn(tx, sql`INSERT INTO ${LOOK_OWED} (owner, address) VALUES (${run.owner}, ${address})`);
}
export function owedLooks(state: State, ctx: CallContext): void {
  for (const row of state.rows(sql`SELECT n, owner, address FROM ${LOOK_OWED} ORDER BY n LIMIT 50`)) {
    state.transact(ctx, (tx) => {
      runIn(tx, sql`DELETE FROM ${LOOK_OWED} WHERE n = ${Number(row.n)}`);
      lookedIn(state, tx, ctx, { owner: String(row.owner) } as Run, String(row.address), { got: "part" });
      return { ok: true as const, value: true };
    });
  }
}
