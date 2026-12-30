// What an install, an update and a removal are from the founder's side: which page comes after which, what each asks of
// the installer, and what is known by now. It draws nothing.
import type {
  Account,
  AddressNamed,
  CarriedOn,
  Checked,
  Copy,
  Ended,
  Finished,
  Looked,
  Offered,
  PermissionMissed,
  Removal,
  Removed,
  StepName,
  StepTold,
} from "../../contract.ts";
import { INSTALLER_PATHS } from "../paths.ts";
import type { Asks, Came, Fault } from "./asks.ts";
import {
  goingOnWith,
  type Kept,
  NO_UPDATE_KEPT,
  NOTHING_KEPT,
  offeredOf,
  type Page,
  planOf,
  readKept,
  type UpdateNamed,
  updateNamed,
  writeKept,
} from "./kept.ts";

/** What the flow uses of the browser. */
export type FlowReach = {
  readonly asks: Asks;
  readonly store: Pick<Storage, "getItem" | "setItem">;
  /** The locks that all tabs of a browser share, or `null` in a browser that has none. */
  readonly locks: Pick<LockManager, "request"> | null;
  readonly wait: (ms: number) => Promise<void>;
  /** Leaves the page for an address. */
  readonly leaves: (address: string) => void;
  /** Brings the reader to the head of a page that has just come. */
  readonly toHead: () => void;
  /** Which of the two pages this is, and what an update's address named. */
  readonly does?: Kept["does"];
  readonly named?: UpdateNamed | null;
};

/** Why the page of the permission is before the founder: they are sent there for the first time (`null`); they didn't
 *  allow it, or it didn't arrive; it ended as the work went on (`ended`) or before any (`over`); or it is asked again,
 *  for what is missing or a new password. */
export type AskedFor = PermissionMissed | "ended" | "over" | "again" | null;

/** How far a removal is, by what the installer told: what went; what is still there, `null` while no answer came; and what
 *  of the copy's stays, since leave for it was declined. */
export type Going = {
  readonly gone: readonly string[];
  readonly left: readonly string[] | null;
  readonly stays: readonly string[];
  /** Whether some of the copy may have gone in a removal before this one. */
  readonly isLater: boolean;
};

export type State = {
  readonly kept: Kept;
  readonly offered: Offered | null;
  readonly askedFor: AskedFor;
  readonly looked: Looked | null;
  readonly checked: Checked | null;
  /** What last came to nothing, until something else is asked. */
  readonly fault: Fault | null;
  /** The steps as they were told, each the last word on what it is about; what comes next; and whether the work goes on
   *  from where it was broken off. */
  readonly steps: readonly StepTold[];
  readonly next: StepName;
  readonly isResumed: boolean;
  /** Whether the work was begun here, and not before this page was opened. */
  readonly isFirst: boolean;
  /** Whether the installer isn't answering just now, and is asked again. */
  readonly isSlow: boolean;
  /** Why this tab may not do the work: another does, or this browser can't tell. */
  readonly barred: "elsewhere" | "old_browser" | null;
  readonly finished: Finished | null;
  /** Whether Cloudflare took the permission back, once the founder stopped here. */
  readonly left: Ended | null;
  /** What removing the copy would delete, as it was last read, and how far a removal that was begun here is. */
  readonly removal: Removal | null;
  readonly going: Going | null;
  /** How often that was read: its field for the short name is a new one each time, so the name is typed again. */
  readonly timesRead: number;
};

export const BEGINNING: State = Object.freeze({
  ...{ kept: NOTHING_KEPT, offered: null, askedFor: null, looked: null, checked: null, fault: null },
  ...{ steps: [], next: "check", isResumed: false, isSlow: false, barred: null, finished: null, left: null },
  ...{ isFirst: false, removal: null, going: null, timesRead: 0 },
});

/** The name of the lock by which one tab alone of a browser works: all of them bring the same cookie, so the installer
 *  can't tell them apart, and of two that hand a copy over the founder would be shown a password that no longer counts. */
// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
export const ONE_TAB = "civicsmith-install";

/** How long the page waits before it asks again, in milliseconds: for a step that takes longer than one request, and for
 *  an installer that didn't answer; and how often it asks one that doesn't. */
const [STEP_WAITED, SLOW_WAITED, SLOW_MOST] = [5_000, 5_000, 24];

/** Steps told anew are in the place of what was told of the same thing before. */
const withStep = (steps: readonly StepTold[], told: StepTold): readonly StepTold[] => {
  const at = steps.findIndex(({ step, of }) => step === told.step && of === told.of);
  return at === -1 ? [...steps, told] : steps.with(at, told);
};

export class Flow {
  readonly #reach: FlowReach;
  #state: State = BEGINNING;
  #shows: (state: State) => void = () => {};
  /** Whether this tab works now. */
  #isAtWork = false;
  /** Whether "Install now" was pressed here for work that wasn't begun before, and nothing has been made since, as far as
   *  the installer told. */
  #isFresh = false;
  /** Whether the page was opened by Cloudflare's way back, with a permission. */
  #isBack = false;

  constructor(reach: FlowReach) {
    this.#reach = reach;
  }

  get state(): State {
    return this.#state;
  }

  #set(over: Partial<State>): void {
    const before = this.#state.kept;
    this.#state = { ...this.#state, ...over };
    const { kept } = this.#state;
    if (kept !== before) writeKept(this.#reach.store, kept);
    this.#shows(this.#state);
    if (kept.at !== before.at || kept.step !== before.step) this.#reach.toHead();
  }
  #keep(over: Partial<Kept>, more: Partial<State> = {}): void {
    this.#set({ ...more, kept: { ...this.#state.kept, ...over } });
  }

  /** Begins as the page opens: `missed` is what Cloudflare's way back said, `null` for nothing. */
  async begin(shows: (state: State) => void, missed: PermissionMissed | null): Promise<void> {
    this.#shows = shows;
    const { store, does = "install", named = null } = this.#reach;
    const kept = readKept(store, does);
    this.#set({ kept: does === "install" ? (kept ?? NOTHING_KEPT) : updateNamed(kept ?? NO_UPDATE_KEPT, named) });
    const { isAsked } = this.#state.kept;
    this.#isBack = isAsked && missed === null;
    // Another site can send a browser here with those words too: only one that was sent to Cloudflare is moved by them.
    if (missed !== null && !isAsked) this.#set({ askedFor: missed });
    else if (missed !== null) this.#keep({ at: "allow", isAsked: false }, { askedFor: missed });
    await this.enters();
  }

  /** Asks what the installer can install, and goes on from the page the founder was at. */
  async enters(): Promise<void> {
    await this.#readOffers();
    if (this.#state.offered === null) return;
    const { at } = this.#state.kept;
    if (at === "work") return this.work();
    if (at === "allow" && this.#isBack) return this.look();
    await this.#goesOnFrom();
  }
  /** Reads what the page the founder is at needs of the account. */
  async #goesOnFrom(): Promise<void> {
    const { at } = this.#state.kept;
    if (at === "remove") return this.readsRemoval();
    if (at === "accounts" || at === "held" || at === "check") await this.look();
  }
  async #readOffers(): Promise<void> {
    this.#set({ fault: null });
    const came = await this.#reach.asks<Offered>("offers");
    if (came?.ok !== true) return this.#failed(came);
    this.#set({ offered: came.value });
    // Work that was begun goes on by the plan it was begun with, or says so.
    if (!this.#state.kept.isBegun) this.#set({ kept: offeredOf(this.#state.kept, came.value.offers) });
  }

  /** What came to nothing: without a permission the founder is brought to the page where it is asked, and all else is
   *  said where they are. */
  #failed(came: Extract<Came<never>, { readonly ok: false }> | null): void {
    if (came?.code === "permission_needed") {
      const { isBegun, isRemoving } = this.#state.kept;
      const askedFor = isBegun || isRemoving ? "ended" : "over";
      return this.#keep({ at: "allow", isAsked: false }, { askedFor, fault: null, going: null });
    }
    this.#set({ fault: came ?? "unreached" });
  }

  // ---- before Cloudflare ----

  goes(at: Page, step = 1): void {
    // Whoever turns from a removal isn't brought back to it by the next permission.
    this.#keep({ at, step, removing: null, isRemoving: false }, { fault: null, askedFor: null, left: null });
  }
  /** Goes on with an update to the release that this installer holds, by the permission there is, or asks for one. */
  // canon:hz5wpf — An update installs exactly the release an administrator chose in the instance's settings, and no other
  async updates(aiPrograms: readonly string[]): Promise<void> {
    const { kept, offered } = this.#state;
    this.#keep(
      // Where nobody's settings named a release, it is the one that this page has just shown.
      { aiPrograms, version: kept.isChosen ? kept.version : (offered?.release ?? null), isBegun: false },
      { checked: null, fault: null, askedFor: null, left: null },
    );
    const came = await this.#reach.asks<Looked>("look");
    if (came?.ok === true) return this.#takes(came.value);
    if (came?.code === "permission_needed") return this.goes("allow");
    this.#failed(came);
  }
  /** Goes on to what an account holds already, with nothing chosen for a new copy. */
  looksAtThere(): void {
    this.#keep({ name: "", isBegun: false });
    this.goes("allow");
  }
  /** Takes what was chosen, and shows the short name once more. */
  chooses(chosen: Pick<Kept, "name" | "profiles" | "aiPrograms" | "forCopy">): void {
    const near = this.#state.offered?.offers.near ?? null;
    this.#keep({ ...chosen, near, at: "sure", isBegun: false }, { checked: null, fault: null });
  }
  /** Sends the browser to Cloudflare's page, where the permission is asked. */
  async asksPermission(): Promise<void> {
    this.#set({ fault: null });
    const { does, removing } = this.#state.kept;
    const came = await this.#reach.asks<string>("begin", { for: removing === null ? does : "remove" });
    if (came?.ok !== true) return this.#failed(came);
    this.#keep({ isAsked: true });
    this.#reach.leaves(came.value);
  }

  // ---- the account ----

  /** Reads what the permission shows, and goes on with the one account there is, or lets the founder choose. */
  async look(): Promise<void> {
    const { kept } = this.#state;
    if (kept.isBegun && kept.account !== null) {
      this.#keep({ at: "work", isAsked: false });
      return this.work();
    }
    if (kept.removing !== null && kept.account !== null) return this.readsRemoval();
    this.#keep({ at: "accounts", isAsked: false }, { fault: null, looked: null });
    const came = await this.#reach.asks<Looked>("look");
    if (came?.ok !== true) return this.#failed(came);
    this.#takes(came.value);
  }
  #takes(looked: Looked): void {
    this.#set({ looked });
    const { kept } = this.#state;
    if (kept.does === "update") {
      const [first, ...more] = this.updatable;
      // One is taken by itself only where the founder's page was opened for it by its name.
      const isOne = first !== undefined && more.length === 0 && kept.isNamed;
      return isOne ? this.usesCopy(first.account, first.copy) : this.#keep({ at: "accounts" });
    }
    const { accounts } = looked;
    const [only] = accounts;
    const before = accounts.find(({ account }) => account.id === kept.account?.id);
    const chosen = before ?? (accounts.length === 1 ? only : undefined);
    if (chosen !== undefined && chosen.copies !== null) this.uses(chosen.account);
  }
  /** Reads the account anew after a stop, whatever was begun. */
  looksAnew(): Promise<void> {
    this.#keep({ isBegun: false, removing: null, isRemoving: false });
    return this.look();
  }
  /** The copies in the account that was chosen. */
  get copies(): readonly Copy[] {
    const { looked, kept } = this.#state;
    return looked?.accounts.find(({ account }) => account.id === kept.account?.id)?.copies ?? [];
  }
  /** The copies that an update may be of: those of the short name the page was opened for, or all. */
  get updatable(): readonly { readonly account: Account; readonly copy: Copy }[] {
    const { looked, kept } = this.#state;
    return (looked?.accounts ?? []).flatMap(({ account, copies }) =>
      (copies ?? []).filter(({ name }) => !kept.isNamed || name === kept.name).map((copy) => ({ account, copy })),
    );
  }
  usesCopy(account: Account, { name }: Copy): void {
    this.#keep({ account, name, isBegun: false, at: "check" }, { checked: null, fault: null });
  }
  uses(account: Account): void {
    // Whatever was begun, nothing is by this choice: "Install now" is pressed for each account and each name.
    this.#keep({ account, isBegun: false }, { checked: null, fault: null });
    // Whoever came to see what is there has chosen nothing that could be checked.
    this.#keep({ at: this.copies.length > 0 || this.#state.kept.name === "" ? "held" : "check" });
  }
  alongside(): void {
    this.#keep({ at: this.#state.kept.name === "" ? "choices" : "check" }, { checked: null, fault: null });
  }
  /** Opens the page of updates for a copy. No release is named, since nobody chose one in the copy's own settings. */
  opensUpdate(name: string): void {
    this.#reach.leaves(`${INSTALLER_PATHS.update}?${new URLSearchParams({ name })}`);
  }
  /** Opens the first page, from that of updates. */
  opensInstaller(): void {
    this.#reach.leaves(INSTALLER_PATHS.install);
  }
  /** Goes on with a copy that was begun and not finished, by the plan it was begun with. */
  goesOnWith({ begun }: Copy): Promise<void> {
    if (begun?.known !== true || begun.value.do !== "install") return Promise.resolve();
    this.#set({ kept: goingOnWith(this.#state.kept, begun.value), steps: [], finished: null });
    return this.work();
  }

  async check(): Promise<void> {
    this.#set({ fault: null });
    const came = await this.#reach.asks<Checked>("check", planOf(this.#state.kept));
    if (came?.ok !== true) return this.#failed(came);
    this.#set({ checked: came.value });
  }
  /** Takes another short name, and checks again. */
  renames(name: string): Promise<void> {
    this.#keep({ name, isBegun: false });
    return this.check();
  }
  async namesAddress(name: string): Promise<void> {
    this.#set({ fault: null });
    const account = this.#state.kept.account?.id ?? "";
    const came = await this.#reach.asks<AddressNamed>("nameAddress", { account, name });
    if (came?.ok !== true) return this.#failed(came);
    await this.check();
  }

  // ---- the work ----

  install(): Promise<void> {
    const isFirst = !this.#state.kept.isBegun;
    this.#isFresh = isFirst;
    this.#keep({ at: "work", isBegun: true, address: null }, { steps: [], next: "check", finished: null, isFirst });
    return this.work();
  }

  /** Has the work done, a step for each request, in this tab alone. Whoever sends the founder here has written down that
   *  they are at the work: written here, before the lock is had, it would hide that another tab has ended it, and the copy
   *  would be handed over a second time. */
  async work(): Promise<void> {
    if (this.#isAtWork) return;
    this.#set({ fault: null, barred: null, isSlow: false, askedFor: null });
    const { locks } = this.#reach;
    if (locks === null) return this.#set({ barred: "old_browser" });
    this.#isAtWork = true;
    let isElsewhere = false;
    try {
      await locks.request(ONE_TAB, { ifAvailable: true }, async (lock) => {
        if (lock === null) return this.#set({ barred: "elsewhere" });
        // Another tab may have ended the work, or begun other work, since this page read what is kept.
        const kept = readKept(this.#reach.store, this.#state.kept.does);
        if (kept !== null) this.#set({ kept });
        if (this.#state.kept.at !== "work") {
          isElsewhere = true;
          return;
        }
        this.#keep({ isBegun: true });
        await this.#carriesOn();
      });
    } finally {
      this.#isAtWork = false;
    }
    // The page the other tab was at may need what the account holds, which this one hasn't read.
    if (isElsewhere) await this.#goesOnFrom();
  }
  async #carriesOn(): Promise<void> {
    for (let missed = 0; ; ) {
      const came = await this.#reach.asks<CarriedOn>("carryOn", planOf(this.#state.kept));
      if (came === null && missed < SLOW_MOST) {
        missed += 1;
        this.#set({ isSlow: true });
        await this.#reach.wait(SLOW_WAITED);
        continue;
      }
      missed = 0;
      if (came?.ok !== true) return this.#stopped(came);
      if ("finished" in came.value) return this.#ends(came.value.finished);
      const { told, resumed, next } = came.value;
      const { steps, isResumed } = this.#state;
      if (told.step !== "check" || resumed) this.#isFresh = false;
      this.#set({ steps: withStep(steps, told), next, isResumed: isResumed || resumed, isSlow: false });
      if (told.is === "working") await this.#reach.wait(STEP_WAITED);
    }
  }
  #stopped(came: Extract<Came<never>, { readonly ok: false }> | null): void {
    // Work that made nothing isn't begun: whoever comes back chooses and checks as before.
    const isRefused = came !== null && "made" in came && !came.made && came.code !== "cloudflare_away";
    const isNothing = this.#isFresh && isRefused;
    this.#keep({ isBegun: !isNothing }, { isSlow: false });
    this.#failed(came);
  }
  #ends(finished: Finished): void {
    const { address, whole: isWhole } = finished;
    this.#keep({ at: "done", address, isWhole, isAsked: false }, { finished, isSlow: false });
  }

  // ---- removing a copy ----

  /** Shows what removing a copy of the account would delete. */
  // canon:3xrp5p — What the founder is told and offered when the account already holds a copy
  seesRemoval(removing: string): Promise<void> {
    this.#keep({ removing, isRemoving: false, isBegun: false });
    return this.readsRemoval();
  }
  /** Reads it anew. Nothing is ever deleted but by `removes`: whoever comes back, after a stop too, sees what is left and
   *  types the name again. */
  async readsRemoval(): Promise<void> {
    const { account, removing: name } = this.#state.kept;
    if (account === null || name === null) return this.looksAnew();
    this.#keep({ at: "remove", isAsked: false }, { ...{ removal: null, going: null, fault: null }, barred: null });
    const came = await this.#reach.asks<Removal>("removal", { account: account.id, name });
    if (came?.ok !== true) return this.#failed(came);
    this.#set({ removal: came.value, timesRead: this.#state.timesRead + 1 });
  }
  /** Deletes the copy whose removal is shown, a part for each request, once its short name was typed. */
  async removes(typed: string): Promise<void> {
    const { removal, kept } = this.#state;
    const { locks } = this.#reach;
    const name = removal?.copy.name;
    if (this.#isAtWork || kept.account === null || name === undefined || name !== kept.removing) return;
    if (typed !== name)
      return this.#set({
        fault: { ok: false, code: "name_not_typed", step: null, made: false, detail: null },
        barred: null,
      });
    this.#set({ fault: null, barred: null, isSlow: false });
    if (locks === null) return this.#set({ barred: "old_browser" });
    this.#isAtWork = true;
    const agreed = { account: kept.account.id, name, typed };
    try {
      await locks.request(ONE_TAB, { ifAvailable: true }, (lock) =>
        lock === null ? this.#set({ barred: "elsewhere" }) : this.#removes(agreed),
      );
    } finally {
      this.#isAtWork = false;
    }
  }
  async #removes(agreed: { readonly account: string; readonly name: string; readonly typed: string }): Promise<void> {
    // Whether something may be gone: as long as every answer came, and none told of anything done, nothing is.
    let isUntouched = !this.#state.kept.isRemoving;
    const isLater = !isUntouched || this.#state.removal?.copy.finished === false;
    this.#keep({ isRemoving: true }, { going: { gone: [], left: null, stays: [], isLater } });
    for (let missed = 0; ; ) {
      const came = await this.#reach.asks<Removed>("remove", agreed);
      const isMade = came === null || came.ok || !("made" in came) || came.made;
      if (isMade) isUntouched = false;
      const isAway = came === null || (!came.ok && came.code === "cloudflare_away");
      if (isAway && missed < SLOW_MOST) {
        missed += 1;
        this.#set({ isSlow: true });
        await this.#reach.wait(SLOW_WAITED);
        continue;
      }
      missed = 0;
      if (came?.ok !== true) {
        this.#keep({ isRemoving: !isUntouched }, { isSlow: false });
        return this.#failed(came);
      }
      const { gone, left, stays } = came.value;
      const before = this.#state.going;
      const all = (some: readonly string[], more: readonly string[]) => [...new Set([...some, ...more])];
      const going: Going = {
        gone: all(before?.gone ?? [], gone).filter((one) => !left.includes(one)),
        left,
        stays: all(before?.stays ?? [], stays),
        isLater,
      };
      if (left.length === 0) return this.#keep({ at: "removed", isRemoving: false }, { going, isSlow: false });
      this.#set({ going, isSlow: false });
      // As where only files went, or where Cloudflare still lists what it said is gone.
      if (gone.length === 0) await this.#reach.wait(STEP_WAITED);
    }
  }
  /** Goes on from a removal to a new copy, by what was chosen before, if anything was. */
  installsAfter(): Promise<void> | void {
    return this.#state.kept.name === "" ? this.goes("choices") : this.looksAnew();
  }

  // ---- afterwards ----

  /** Has the same plan sent again, once the permission is given anew: for what is missing, or for a new password. */
  again(): void {
    this.#keep({ at: "allow", isBegun: true, isAsked: false }, { askedFor: "again", finished: null, steps: [] });
  }
  /** Goes to the copy. `address` may hold the password after its `#`, which no browser sends. */
  opens(address: string): void {
    this.#reach.leaves(address);
  }
  /** Gives the permission back before anything is installed. */
  async leaves(): Promise<void> {
    const came = await this.#reach.asks<Ended>("end");
    if (came?.ok !== true) return this.#failed(came);
    const at = this.#state.kept.does === "update" ? "update" : "choices";
    const nobody = { isAsked: false, account: null, removing: null, isRemoving: false };
    this.#keep({ at, ...nobody }, { left: came.value, looked: null, checked: null, removal: null, going: null });
  }
  /** Forgets what was chosen, and opens the page anew, since what was typed stands in it. */
  startsOver(): void {
    const { offered } = this.#state;
    this.#set({ ...BEGINNING, offered });
    this.#reach.leaves(INSTALLER_PATHS.install);
  }
}
