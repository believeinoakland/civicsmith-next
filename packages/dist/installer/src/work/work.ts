// The work on one copy, as one request has it: by whose leave, for what plan, and what the account said of it.
import type { ProgramName, ProgramSettings, ReleasedImage } from "@civicsmith/dist-bundler";
import type { InstallerReach, Plan } from "../../contract.ts";
import { bindingsIn, namesBound, settingsOf, type Worker } from "../account.ts";
import { putUp, type Release } from "../check/there.ts";
import type { Failed, Permission, Said } from "../cloudflare/call.ts";
import { type Marks, nameOf, tagsOf } from "../cloudflare/names.ts";
import { putSmall } from "../cloudflare/small.ts";
import type { Fields } from "../read.ts";
import { type State, toldOf } from "./state.ts";

export type MadeImage = Extract<ReleasedImage, { readonly from: "made_in_account" }>;

/** Has an image stand in the account's own registry, and answers where: made by this work, or found to be there. An
 *  image takes several requests, and is asked for again until it is there or can't be made. `waited` is for how many
 *  seconds this work has asked for it, 0 the first time, and `credential` is the work's own. */
// canon:ef9gr8 — Each member reaches a team as one bundled, hashed, signed artifact, and the installer never skips its verification
export type ImageMaker = (asked: {
  readonly permission: Permission;
  readonly reach: InstallerReach;
  readonly release: Release;
  readonly plan: Plan;
  readonly program: ProgramName;
  readonly image: MadeImage;
  readonly waited: number;
  readonly credential: string;
}) => Promise<
  | { readonly is: "done" | "already"; readonly address: string }
  | { readonly is: "working"; readonly most: number }
  | { readonly is: "failed" }
  | Failed
>;

export class Work {
  readonly permission: Permission;
  readonly reach: InstallerReach;
  readonly release: Release;
  readonly plan: Plan;
  readonly makeImage: ImageMaker;
  /** The credential of the work's own, which this browser holds (`serving` of `StepName`). */
  readonly credential: string;
  /** The programs that are put up, the main program first. */
  readonly programs: readonly ProgramSettings[];
  readonly #workers: readonly Worker[];
  readonly #settings = new Map<ProgramName, Said<Fields>>();
  #state: State;
  #hasChanged = false;
  readonly #put = new Set<ProgramName>();
  /** The names that this very request wrote down. */
  #fresh: ReadonlySet<string> = new Set();

  constructor(
    given: Pick<Work, "permission" | "reach" | "release" | "plan" | "makeImage" | "credential">,
    workers: readonly Worker[],
    state: State,
  ) {
    this.permission = given.permission;
    this.reach = given.reach;
    this.release = given.release;
    this.plan = given.plan;
    this.makeImage = given.makeImage;
    this.credential = given.credential;
    this.programs = putUp(given.release);
    this.#workers = workers;
    this.#state = state;
  }

  get state(): State {
    return this.#state;
  }

  // ---- what is there ----

  /** What the account's Worker of a part of the copy says of itself; `none` where there is no such Worker, and `other`
   *  where the one of that name isn't this copy's. */
  // canon:hcz2z9 — No install overwrites another instance's fleet
  marksOf(part: Marks["part"]): Marks | "none" | "other" {
    const { name: copy } = this.plan;
    const name = nameOf(copy, part);
    const worker = this.#workers.find((one) => one.name === name);
    if (worker === undefined) return "none";
    return worker.marks?.copy === copy && worker.marks.part === part ? worker.marks : "other";
  }

  /** Whether the copy has a program, as this request began. */
  has(program: ProgramName): boolean {
    return typeof this.marksOf(program) === "object";
  }

  /** How a program of the copy's is set, `null` where it isn't there. */
  async settingsOf(program: ProgramName): Promise<Said<Fields | null>> {
    if (!this.has(program)) return { ok: true, value: null };
    const known = this.#settings.get(program);
    if (known !== undefined) return known;
    const said = await this.settingsNow(program);
    this.#settings.set(program, said);
    return said;
  }

  /** The same, read anew. */
  settingsNow(program: ProgramName): Promise<Said<Fields>> {
    const { account, name } = this.plan;
    return settingsOf(this.permission, this.reach, account, nameOf(name, program));
  }

  /** The names of all that the copy's programs are bound to. */
  async boundNames(): Promise<Said<ReadonlySet<string>>> {
    const all = await Promise.all(this.programs.map(({ program }) => this.settingsOf(program)));
    const names = new Set<string>();
    for (const said of all) {
      if (!said.ok) return said;
      for (const name of said.value === null ? [] : namesBound(bindingsIn(said.value))) names.add(name);
    }
    return { ok: true, value: names };
  }

  /** The members that are there and that nothing went wrong with. One left out by this work is among them where the copy
   *  has it still from an earlier release. */
  // canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
  members(): ReadonlySet<ProgramName> {
    const isWhole = (member: ProgramName): boolean => this.has(member) && !this.#state.left.includes(member);
    return new Set(this.programs.flatMap(({ program }) => (program !== "main" && isWhole(program) ? [program] : [])));
  }

  /** Says that a program was put up by this request. */
  didPut(program: ProgramName): void {
    this.#put.add(program);
    this.#hasChanged = true;
  }
  /** Whether the Worker of a program is of this release, put up now or before. */
  isOfThisRelease(program: ProgramName): boolean {
    const marks = this.marksOf(program);
    return this.#put.has(program) || (typeof marks === "object" && marks.release === this.release.version);
  }

  // ---- how far the work is ----

  /** Writes down how far the work is. What couldn't be written isn't so. */
  async note(over: Partial<State>): Promise<Said<unknown>> {
    const state = { ...this.#state, ...over };
    const { plan, release } = this;
    const tags = tagsOf({ copy: plan.name, part: "installing", release: release.version, finished: null });
    const small = { name: nameOf(plan.name, "installing"), told: toldOf(plan, state), tags };
    const put = await putSmall(this.permission, this.reach, plan.account, small);
    if (put.ok) this.#state = state;
    return put;
  }

  /** Writes down the names of what is about to be made, nothing having them yet. */
  async willMake(names: readonly string[]): Promise<Said<unknown>> {
    const fresh = names.filter((name) => !this.#state.made.includes(name));
    if (fresh.length === 0) return { ok: true, value: null };
    const noted = await this.note({ made: [...this.#state.made, ...fresh] });
    if (noted.ok) this.#fresh = new Set(fresh);
    return noted;
  }
  /** Cloudflare refused to make what has the name given: whatever answered in its place, if anything has the name by
   *  now, isn't known to be this copy's, and the name is struck out. But where an earlier request wrote it down, that
   *  one may have made it with its answer lost, and the name stays. */
  async didNotMake(name: string): Promise<void> {
    if (this.#fresh.has(name)) await this.note({ made: this.#state.made.filter((one) => one !== name) });
  }

  /** For how many seconds something has been waited for over several requests, this one among them. */
  async waitedFor(what: string): Promise<Said<number>> {
    const { waits } = this.#state;
    const now = this.reach.now();
    if (waits?.for === what) return { ok: true, value: Math.max(0, Math.floor((now - waits.since) / 1_000)) };
    const noted = await this.note({ waits: { for: what, since: now } });
    return noted.ok ? { ok: true, value: 0 } : noted;
  }

  /** Says that something of the copy's was made or changed. */
  changed(): void {
    this.#hasChanged = true;
  }

  /** Whether anything of the copy's was made or changed by this work, in this request or an earlier one. An earlier one
   *  whose answer was lost shows in the names it wrote down, and in the main program: a new copy has one, and one being
   *  updated has lost its mark "finished". */
  get hasMade(): boolean {
    const main = this.marksOf("main");
    const shows = typeof main === "object" && (this.plan.do === "install" || main.finished === null);
    const { made, done } = this.#state;
    return this.#hasChanged || shows || made.length > 0 || Object.values(done).includes("done");
  }
}

export const keyOf = (step: string, of: string | null): string => (of === null ? step : `${step}:${of}`);
