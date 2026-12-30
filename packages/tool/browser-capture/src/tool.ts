// The tool, for one press of it: it looks at the page, shows what giving it means, and once the member gives it, has the
// copy made in the page and passes it to the team's page piece by piece. The copy stays in the source's page until it
// is asked for, so this page never holds more than one piece.
import { instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type {
  BeforeGiving,
  CannotTake,
  ClosedToTools,
  CopyNotWritten,
  CopyTooLarge,
  FileNotRead,
  GivingStopped,
  LookMark,
  NoCopy,
  Offered,
  PageChanged,
  PageGone,
  PageSays,
  PageSeen,
  PageTaken,
  TeamKept,
  TeamOrigin,
  TeamWindow,
  Tool,
  ToolHost,
  ToolSays,
  ToolView,
} from "../contract.ts";
import { foundIn, readKept } from "./kept.ts";
import { accept, refuse } from "./outcome.ts";
import { lookAtPage } from "./page/look.ts";
import { pieceOfPage } from "./page/piece.ts";
import { takePage } from "./page/take.ts";
import { pieceLength, readLeft, readPageSays, TOOL_PROTOCOLS } from "./says.ts";
import {
  cleanStated,
  fileNameOf,
  GIVE_PATH,
  isOfWeb,
  isUnprotected,
  largestOf,
  mediaTypeOf,
  parseTeamOrigin,
  STATED_LIMITS,
  WAIT_LIMITS,
} from "./stated.ts";
import { ALWAYS_TAKEN, GIVING_COSTS, NEVER_TAKEN } from "./told.ts";

/** How often the team's window is asked whether it is closed. */
const WATCH = 1_000;

/** A page as it was seen, each thing within its limit. */
type Seen = PageSeen & { readonly title: string; readonly mediaType: string };

/** One giving, from the press until the team's page has the copy. */
type Giving = {
  readonly team: TeamOrigin;
  readonly window: TeamWindow;
  /** Which `here` this exchange follows: what was begun for an earlier one says nothing to a later. */
  round: number;
  /** What was said in this round, as far as it matters to what may come next. */
  stage: "opened" | "greeted" | "sign_in" | "ready" | "offered";
  protocol: number;
  /** The pieces passed in this round. */
  readonly passed: Set<number>;
  readonly waits: Map<"answer" | "copy" | "sign_in" | "watch", () => void>;
};

const passedOf = ({ passed }: Giving, { bytes }: Offered): number =>
  [...passed].reduce((sum, index) => sum + pieceLength(bytes, index), 0);

// What a function answered in the page is read again here, since a browser answers nothing where one was cut short.
function readSeen(value: unknown): Seen | null {
  const { address, title, mediaType, file, teamName } = (value ?? {}) as Partial<PageSeen>;
  if (typeof address !== "string" || typeof title !== "string" || typeof mediaType !== "string") return null;
  return {
    address,
    title: cleanStated(title, STATED_LIMITS.title),
    mediaType: mediaTypeOf(mediaType),
    file: file === true,
    teamName: typeof teamName === "string" ? teamName : null,
  };
}
function readTaken(value: unknown): PageTaken | PageChanged | CopyTooLarge | FileNotRead | PageGone {
  const { ok, code, value: taken } = (value ?? {}) as { readonly [key: string]: unknown };
  if (ok === false && (code === "page_changed" || code === "copy_too_large" || code === "file_not_read")) return code;
  const { copy, bytes, left } = (taken ?? {}) as Partial<PageTaken>;
  const without = readLeft(left);
  if ((copy !== "as_sent" && copy !== "as_shown") || !Number.isSafeInteger(bytes) || without === null)
    return "page_gone";
  return { copy, bytes: bytes as number, left: without };
}
function readPiece(value: unknown, length: number): Uint8Array | null {
  if (typeof value !== "string") return null;
  try {
    const text = atob(value);
    return text.length === length ? Uint8Array.from(text, (one) => one.charCodeAt(0)) : null;
  } catch {
    return null;
  }
}

class Pressed implements Tool {
  readonly #host: ToolHost;
  #seen: Seen | null = null;
  #teams: readonly TeamKept[] = [];
  #view: ToolView = { at: "looking" };
  #looked = false;
  #spent = false;
  #mark: LookMark | null = null;
  #giving: Giving | null = null;
  /** The copy that waits in the page, and what lets it be told as gone once nobody has used it for so long. */
  #copy: { readonly offered: Offered; unused: () => void } | null = null;
  #writing: Promise<unknown> = Promise.resolve();
  #saving: Promise<Outcome<true, NoCopy | CopyNotWritten>> | null = null;

  constructor(host: ToolHost) {
    this.#host = host;
    host.onClosing(() => this.stop());
  }

  // ---- looking ----

  readonly look = async (): Promise<void> => {
    if (this.#looked) return;
    this.#looked = true;
    const host = this.#host;
    host.show(this.#view);
    if (host.privateWindow) return this.#show({ at: "cannot", why: "private_window", found: null });
    this.#teams = await this.#readKept();
    const mark = this.#draw();
    this.#mark = mark;
    const got = await this.#inPage(lookAtPage, [mark, STATED_LIMITS]);
    if (!got.ok && got.code === "closed_to_tools")
      return this.#show({ at: "cannot", why: "closed_to_tools", found: null });
    this.#seen = got.ok ? readSeen(got.value) : null;
    if (this.#seen === null) return this.#show({ at: "stopped", why: "page_gone", savable: false });
    this.#showPage(this.#seen);
  };

  /** Shows what the page is, and what giving it means; or why it can't be given. */
  // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
  #showPage(seen: Seen): void {
    const found = foundIn(seen.address, seen.teamName, this.#teams);
    const why = this.#refusalOf(seen);
    if (why !== null) return this.#show({ at: "cannot", why, found });
    const copy = seen.file ? "as_sent" : "as_shown";
    const here = parseTeamOrigin(seen.address);
    const only = this.#teams.length === 1 ? this.#teams[0] : undefined;
    const unprotected = isUnprotected(seen.address) ? (["connection_unprotected"] as const) : [];
    const before: BeforeGiving = {
      address: seen.address,
      title: seen.title,
      mediaType: seen.mediaType,
      copy,
      takes: ALWAYS_TAKEN[copy],
      leaves: NEVER_TAKEN[copy],
      costs: [...GIVING_COSTS[copy], ...unprotected],
      largest: largestOf(seen.mediaType),
      teams: this.#teams.filter(({ origin }) => !here.ok || origin !== here.value),
      chosen: only?.origin ?? null,
    };
    this.#show({ at: "before", before, found });
  }

  #refusalOf({ address }: Seen): CannotTake | null {
    if (!isOfWeb(address)) return "no_web_address";
    if (address.length > STATED_LIMITS.address) return "address_too_long";
    // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
    const read = this.#host.readAddress(address);
    if (!read.ok) return read.code;
    const here = parseTeamOrigin(address);
    return here.ok && this.#teams.length === 1 && this.#teams[0]?.origin === here.value ? "teams_own_page" : null;
  }

  // ---- the teams kept ----

  async #readKept(): Promise<readonly TeamKept[]> {
    try {
      return readKept(await this.#host.kept());
    } catch {
      return [];
    }
  }

  /** Changes the list as it now stands in the storage, which another page of the tool may have written meanwhile. */
  #change(to: (teams: readonly TeamKept[]) => readonly TeamKept[]): Promise<boolean> {
    const changed = this.#writing.then(async () => {
      let next: readonly TeamKept[];
      try {
        // A list that can't be read is never written over: the teams in it would be lost.
        const teams = readKept(await this.#host.kept());
        next = to(teams);
        if (next !== teams && !(await this.#host.keep(next))) return false;
      } catch {
        return false;
      }
      this.#teams = next;
      const { at } = this.#view;
      if (this.#seen !== null && !this.#spent && (at === "before" || at === "cannot")) this.#showPage(this.#seen);
      return true;
    });
    this.#writing = changed;
    return changed;
  }

  readonly keepTeam: Tool["keepTeam"] = async () => {
    const found = "found" in this.#view ? this.#view.found : null;
    if (found === null || found.kept) return refuse("no_team_to_keep");
    const team = { origin: found.origin, name: found.name, kept: this.#now() };
    const kept = await this.#change((teams) =>
      teams.some(({ origin }) => origin === team.origin) ? teams : [...teams, team],
    );
    return kept ? accept(true) : refuse("teams_not_written");
  };

  readonly forgetTeam: Tool["forgetTeam"] = async (team) => {
    const forgotten = await this.#change((teams) => {
      const others = teams.filter(({ origin }) => origin !== team);
      return others.length < teams.length ? others : teams;
    });
    return forgotten ? accept(true) : refuse("teams_not_written");
  };

  // ---- giving ----

  // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
  readonly give = (team: TeamOrigin): void => {
    const [view, seen] = [this.#view, this.#seen];
    if (this.#spent || view.at !== "before" || seen === null) return;
    if (!view.before.teams.some(({ origin }) => origin === team)) return;
    this.#spent = true;
    this.#host.onSaid((said, origin) => this.#hear(said, origin));
    // The browser opens a window only within the press itself, so nothing is waited for before this.
    const window = this.#host.open(`${team}${GIVE_PATH}`);
    if (window === null) return this.#show({ at: "stopped", why: "window_blocked", savable: false });
    const giving: Giving = {
      team,
      window,
      round: 0,
      stage: "opened",
      protocol: 0,
      passed: new Set(),
      waits: new Map(),
    };
    this.#giving = giving;
    this.#show({ at: "waiting", team, for: "team_page" });
    this.#wait(giving, "answer", WAIT_LIMITS.answer, () => this.#end("team_silent"));
    this.#wait(giving, "copy", WAIT_LIMITS.copy, () => this.#end("copy_too_slow"));
    this.#watch(giving);
    void this.#take(giving, seen);
  };

  #watch(giving: Giving): void {
    this.#wait(giving, "watch", WATCH, () => {
      let closed = true;
      try {
        closed = giving.window.closed();
      } catch {}
      if (closed) this.#end("window_gone", false);
      else this.#watch(giving);
    });
  }

  async #take(giving: Giving, seen: Seen): Promise<void> {
    const [takenAt, mark] = [this.#now(), this.#mark];
    if (mark === null) return;
    const { address, mediaType } = seen;
    const { version, browser } = this.#host;
    const largest = largestOf(mediaType);
    const got = await this.#inPage(
      takePage,
      [{ mark, address, largest, takenAt, tool: version, keepFor: WAIT_LIMITS.unused }],
      WAIT_LIMITS.copy,
    );
    if (this.#giving !== giving) {
      // It ended meanwhile, and the copy may have been made after it was let go.
      this.#letGo();
      return;
    }
    if (!got.ok) return this.#end("page_gone");
    const taken = readTaken(got.value);
    if (typeof taken === "string") return this.#end(taken);
    this.#unwait(giving, "copy");
    const type = taken.copy === "as_shown" ? "text/html" : mediaType;
    const offered: Offered = {
      address,
      title: seen.title === "" ? null : seen.title,
      name: fileNameOf(address, seen.title, type, taken.copy === "as_sent"),
      mediaType: type,
      ...taken,
      takenAt,
      browser,
      tool: version,
    };
    this.#copy = { offered, unused: () => {} };
    this.#used();
    if (giving.stage === "ready") this.#offer(giving, offered);
  }

  #offer(giving: Giving, offered: Offered): void {
    giving.stage = "offered";
    this.#say(giving, { civicsmith: "offer", protocol: giving.protocol, offered });
    this.#wait(giving, "answer", WAIT_LIMITS.answer, () => this.#end("team_silent"));
    this.#show({ at: "giving", team: giving.team, passed: 0, bytes: offered.bytes });
  }

  #hear(said: unknown, origin: string): void {
    const giving = this.#giving;
    if (giving === null || origin !== giving.team) return;
    const read = readPageSays(said);
    if (read.ok) this.#answer(giving, read.value);
  }

  #answer(giving: Giving, says: PageSays): void {
    const { team, stage } = giving;
    const silence = (): void => this.#wait(giving, "answer", WAIT_LIMITS.answer, () => this.#end("team_silent"));
    if (says.civicsmith === "here") {
      giving.round += 1;
      giving.stage = "greeted";
      giving.passed.clear();
      this.#say(giving, { civicsmith: "hello", protocols: TOOL_PROTOCOLS, tool: this.#host.version });
      silence();
      return this.#show({ at: "waiting", team, for: "team_page" });
    }
    if (says.civicsmith === "stopped") return this.#end("team_stopped", false);
    // Before it was greeted, the page can owe nothing but that it is here.
    if (stage === "opened") return;
    if (says.civicsmith === "refused") return this.#end(says.why, false);
    if (says.civicsmith === "sign_in") {
      if (stage !== "greeted") return;
      giving.stage = "sign_in";
      this.#unwait(giving, "answer");
      if (!giving.waits.has("sign_in"))
        this.#wait(giving, "sign_in", WAIT_LIMITS.sign_in, () => this.#end("not_signed_in"));
      return this.#show({ at: "waiting", team, for: "sign_in" });
    }
    if (says.civicsmith === "ready") {
      if (stage !== "greeted" && stage !== "sign_in") return;
      if (!TOOL_PROTOCOLS.includes(says.protocol)) return this.#end("no_shared_protocol");
      giving.stage = "ready";
      giving.protocol = says.protocol;
      this.#unwait(giving, "answer");
      this.#unwait(giving, "sign_in");
      if (this.#copy !== null) return this.#offer(giving, this.#copy.offered);
      return this.#show({ at: "giving", team, passed: 0, bytes: null });
    }
    const copy = this.#copy;
    if (stage !== "offered" || copy === null) return;
    if (says.civicsmith === "next") {
      if (pieceLength(copy.offered.bytes, says.index) > 0) void this.#pass(giving, copy.offered, says.index);
      return;
    }
    // It can have the whole only once every piece was passed.
    if (passedOf(giving, copy.offered) < copy.offered.bytes) return;
    this.#close(giving);
    this.#letGo();
    this.#show({ at: "given", team, left: copy.offered.left });
  }

  async #pass(giving: Giving, offered: Offered, index: number): Promise<void> {
    const { round } = giving;
    this.#unwait(giving, "answer");
    const bytes = await this.#piece(offered, index);
    if (this.#giving !== giving || giving.round !== round) return;
    if (typeof bytes === "string") {
      this.#letGo();
      return this.#end(bytes);
    }
    this.#say(giving, { civicsmith: "piece", index, bytes });
    this.#wait(giving, "answer", WAIT_LIMITS.answer, () => this.#end("team_silent"));
    giving.passed.add(index);
    this.#show({ at: "giving", team: giving.team, passed: passedOf(giving, offered), bytes: offered.bytes });
  }

  async #piece(offered: Offered, index: number): Promise<Uint8Array | "page_changed" | PageGone> {
    const got = this.#mark === null ? refuse("page_gone") : await this.#inPage(pieceOfPage, [this.#mark, index]);
    if (!got.ok) return "page_gone";
    this.#used();
    // A document that came in the place of the first holds no copy.
    return readPiece(got.value, pieceLength(offered.bytes, index)) ?? "page_changed";
  }

  // ---- ending ----

  /** Ends the giving. `tell`: whether the team's page is told, which it is not where it ended it or is gone. */
  #end(why: GivingStopped, tell = true): void {
    const giving = this.#giving;
    if (giving === null) return;
    this.#close(giving);
    if (tell) this.#say(giving, { civicsmith: "stopped" });
    if (this.#copy === null) this.#letGo();
    this.#show({ at: "stopped", why, savable: this.#copy !== null });
  }

  #close(giving: Giving): void {
    for (const stop of giving.waits.values()) stop();
    giving.waits.clear();
    this.#giving = null;
  }

  readonly stop = (): void => {
    if (this.#giving !== null) {
      this.#copy?.unused();
      this.#copy = null;
      this.#end("you_stopped");
    } else if (this.#view.at === "stopped" && this.#view.savable) this.#unsavable();
  };

  #unsavable(): void {
    this.#letGo();
    if (this.#view.at === "stopped") this.#show({ ...this.#view, savable: false });
  }

  /** Lets the copy go, one still being made too. */
  #letGo(): void {
    this.#copy?.unused();
    this.#copy = null;
    if (this.#mark !== null) void this.#inPage(pieceOfPage, [this.#mark, -1]);
  }

  /** The page lets go by itself of a copy nobody used for so long, counting from each use; so it is counted here. */
  #used(): void {
    const copy = this.#copy;
    if (copy === null) return;
    copy.unused();
    copy.unused = this.#host.after(WAIT_LIMITS.unused, () => {
      if (this.#copy !== copy) return;
      if (this.#giving === null) return this.#unsavable();
      // The team's page was made ready and loaded again for an hour, and nobody stayed signed in to take it.
      this.#copy = null;
      this.#end("not_signed_in");
    });
  }

  readonly saveCopy: Tool["saveCopy"] = () => {
    this.#saving ??= this.#save().finally(() => {
      this.#saving = null;
    });
    return this.#saving;
  };

  async #save(): Promise<Outcome<true, NoCopy | CopyNotWritten>> {
    const copy = this.#copy;
    if (copy === null || this.#view.at !== "stopped") return refuse("no_copy");
    const { offered } = copy;
    const pieces: Uint8Array[] = [];
    for (let index = 0; pieceLength(offered.bytes, index) > 0; index++) {
      const piece = await this.#piece(offered, index);
      if (this.#copy !== copy) return refuse("no_copy");
      if (typeof piece === "string") {
        this.#unsavable();
        return refuse("no_copy");
      }
      pieces.push(piece);
    }
    const written = await this.#host.save(offered.name, offered.mediaType, pieces).catch(() => false);
    if (!written) return refuse("copy_not_written");
    if (this.#copy === copy) this.#unsavable();
    return accept(true);
  }

  // ---- the host ----

  #show(view: ToolView): void {
    this.#view = view;
    this.#host.show(view);
  }

  #say(giving: Giving, says: ToolSays): void {
    // A window that is gone may refuse to be spoken to; that it is gone is seen when it is next asked.
    try {
      giving.window.say(says, giving.team);
    } catch {}
  }

  #wait(giving: Giving, what: "answer" | "copy" | "sign_in" | "watch", most: number, then: () => void): void {
    this.#unwait(giving, what);
    giving.waits.set(
      what,
      this.#host.after(most, () => {
        if (this.#giving === giving) then();
      }),
    );
  }
  #unwait(giving: Giving, what: "answer" | "copy" | "sign_in" | "watch"): void {
    giving.waits.get(what)?.();
    giving.waits.delete(what);
  }

  /** Runs a function in the page. A page that stands still, as one does that asks something of its reader, answers
   *  nothing, so it is waited for as long as anything else, but for a copy, which has a limit of its own. */
  async #inPage<A extends readonly unknown[], T>(
    run: (...given: A) => T | Promise<T>,
    given: A,
    most: number = WAIT_LIMITS.answer,
  ): Promise<Outcome<T, ClosedToTools | PageGone>> {
    let unwait = (): void => {};
    const late = new Promise<Outcome<never, PageGone>>((resolve) => {
      unwait = this.#host.after(most, () => resolve(refuse("page_gone")));
    });
    try {
      return await Promise.race([this.#host.inPage(run, given), late]);
    } catch {
      return refuse("page_gone");
    } finally {
      unwait();
    }
  }

  #now() {
    return instantAt(this.#host.clock.now(), "millisecond");
  }
  #draw(): LookMark {
    const bytes = new Uint8Array(16);
    this.#host.randomness.fill(bytes);
    return [...bytes].map((one) => one.toString(16).padStart(2, "0")).join("") as LookMark;
  }
}

export const startTool = (host: ToolHost): Tool => new Pressed(host);
