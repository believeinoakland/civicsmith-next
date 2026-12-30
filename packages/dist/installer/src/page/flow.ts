// What an install is from the founder's side: which page comes after which, what each asks of the installer, and what is
// known by now. It draws nothing.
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
  StepName,
  StepTold,
} from "../../contract.ts";
import { INSTALLER_PATHS } from "../paths.ts";
import type { Asks, Came, Fault } from "./asks.ts";
import { goingOnWith, type Kept, NOTHING_KEPT, offeredOf, type Page, planOf, readKept, writeKept } from "./kept.ts";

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
};

/** Why the page of the permission is before the founder: they are sent there for the first time (`null`); they didn't
 *  allow it, or it didn't arrive; it ended as the work went on (`ended`) or before any (`over`); or it is asked again,
 *  for what is missing or a new password. */
export type AskedFor = PermissionMissed | "ended" | "over" | "again" | null;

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
  /** Whether the installer isn't answering just now, and is asked again. */
  readonly isSlow: boolean;
  /** Why this tab may not do the work: another does, or this browser can't tell. */
  readonly barred: "elsewhere" | "old_browser" | null;
  readonly finished: Finished | null;
  /** Whether Cloudflare took the permission back, once the founder stopped here. */
  readonly left: Ended | null;
};

export const BEGINNING: State = Object.freeze({
  ...{ kept: NOTHING_KEPT, offered: null, askedFor: null, looked: null, checked: null, fault: null },
  ...{ steps: [], next: "check", isResumed: false, isSlow: false, barred: null, finished: null, left: null },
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
    this.#set({ kept: readKept(this.#reach.store) });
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
      const isWork = this.#state.kept.isBegun;
      return this.#keep({ at: "allow", isAsked: false }, { askedFor: isWork ? "ended" : "over", fault: null });
    }
    this.#set({ fault: came ?? "unreached" });
  }

  // ---- before Cloudflare ----

  goes(at: Page, step = 1): void {
    this.#keep({ at, step }, { fault: null, askedFor: null, left: null });
  }
  /** Takes what was chosen, and shows the short name once more. */
  chooses(chosen: Pick<Kept, "name" | "profiles" | "aiPrograms" | "forCopy">): void {
    const near = this.#state.offered?.offers.near ?? null;
    this.#keep({ ...chosen, near, at: "sure", isBegun: false }, { checked: null, fault: null });
  }
  /** Sends the browser to Cloudflare's page, where the permission is asked. */
  async asksPermission(): Promise<void> {
    this.#set({ fault: null });
    const came = await this.#reach.asks<string>("begin", { for: "install" });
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
    this.#keep({ at: "accounts", isAsked: false }, { fault: null, looked: null });
    const came = await this.#reach.asks<Looked>("look");
    if (came?.ok !== true) return this.#failed(came);
    this.#set({ looked: came.value });
    const { accounts } = came.value;
    const [only] = accounts;
    const before = accounts.find(({ account }) => account.id === kept.account?.id);
    const chosen = before ?? (accounts.length === 1 ? only : undefined);
    if (chosen !== undefined && chosen.copies !== null) this.uses(chosen.account);
  }
  /** Reads the account anew after a stop, whatever was begun. */
  looksAnew(): Promise<void> {
    this.#keep({ isBegun: false });
    return this.look();
  }
  /** The copies in the account that was chosen. */
  get copies(): readonly Copy[] {
    const { looked, kept } = this.#state;
    return looked?.accounts.find(({ account }) => account.id === kept.account?.id)?.copies ?? [];
  }
  uses(account: Account): void {
    // Whatever was begun, nothing is by this choice: "Install now" is pressed for each account and each name.
    this.#keep({ account, isBegun: false }, { checked: null, fault: null });
    this.#keep({ at: this.copies.length > 0 ? "held" : "check" });
  }
  alongside(): void {
    this.#keep({ at: "check" }, { checked: null, fault: null });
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
    this.#isFresh = !this.#state.kept.isBegun;
    this.#keep({ at: "work", isBegun: true, address: null }, { steps: [], next: "check", finished: null });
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
        const kept = readKept(this.#reach.store);
        if (kept !== NOTHING_KEPT) this.#set({ kept });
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
    this.#keep({ at: "choices", isAsked: false, account: null }, { left: came.value, looked: null, checked: null });
  }
  /** Forgets what was chosen, and opens the page anew, since what was typed stands in it. */
  startsOver(): void {
    const { offered } = this.#state;
    this.#set({ ...BEGINNING, offered });
    this.#reach.leaves(INSTALLER_PATHS.install);
  }
}
