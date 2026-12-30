// What the founder's browser keeps of an install, an update or a removal until it is done: what they chose, and which
// page they were at. No permission and no password is among it, nor what was typed to have a copy removed.
import type { LocationHint } from "@civicsmith/kernel-store";
import type { Account, Offers, Plan } from "../../contract.ts";
import { type Fields, isFields, jsonIn, listIn, textIn } from "../read.ts";

/** The pages, in their order (`7n78m9`): what is needed; the four steps for somebody without an account; the choices;
 *  the short name once more; the permission; which account; what that account holds already; the check; the work; and how
 *  it ended. An update begins at `update`, and has no more of the others than it needs. A copy is removed at `remove`,
 *  and `removed` says how that ended. */
export type Page =
  | ("ask" | "guide" | "choices" | "sure" | "allow" | "accounts" | "held" | "check" | "work" | "done")
  | ("update" | "remove" | "removed");
const PAGES: Readonly<Record<Page, true>> = {
  ...{ ask: true, guide: true, choices: true, sure: true, allow: true },
  ...{ accounts: true, held: true, check: true, work: true, done: true, update: true, remove: true, removed: true },
};
const isPage = (value: unknown): value is Page => typeof value === "string" && Object.hasOwn(PAGES, value);

export type Kept = {
  /** Which of the two pages this is of: each has a store of its own. */
  readonly does: "install" | "update";
  readonly at: Page;
  /** Which of the four steps. */
  readonly step: number;
  readonly name: string;
  /** The hint that was shown as the choices were made, `null` where the founder's place couldn't be read. */
  readonly near: LocationHint | null;
  readonly profiles: readonly string[];
  readonly aiPrograms: readonly string[];
  readonly forCopy: boolean;
  readonly account: Account | null;
  /** Whether the browser was sent to Cloudflare for the permission. */
  readonly isAsked: boolean;
  /** Whether "Install now" was pressed, for this name in this account. */
  readonly isBegun: boolean;
  /** Where the copy is reached, once it was handed over. */
  readonly address: string | null;
  /** Whether nothing failed that it should have. */
  readonly isWhole: boolean;
  /** The release to update to, `null` until the founder went on; and whether the team's own settings named it. */
  readonly version: string | null;
  readonly isChosen: boolean;
  /** Whether the page of updates was opened for one copy by its short name, and not for whichever is chosen there. */
  readonly isNamed: boolean;
  /** The copy that may be removed, by its short name, and whether anything of it may be gone already. */
  readonly removing: string | null;
  readonly isRemoving: boolean;
};

export const NOTHING_KEPT: Kept = Object.freeze({
  ...{ does: "install", at: "ask", step: 1, name: "", near: null, profiles: [], aiPrograms: [], forCopy: false },
  ...{ account: null, isAsked: false, isBegun: false, address: null, isWhole: false },
  ...{ version: null, isChosen: false, isNamed: false, removing: null, isRemoving: false },
});
export const NO_UPDATE_KEPT: Kept = Object.freeze({ ...NOTHING_KEPT, does: "update", at: "update" });

const keyOf = (does: Kept["does"]): string => `civicsmith-${does}`;
type Store = Pick<Storage, "getItem" | "setItem">;

const textsIn = (value: unknown): readonly string[] => listIn(value).filter((one) => typeof one === "string");
const accountIn = (value: unknown): Account | null => {
  const { id, name }: Fields = isFields(value) ? value : {};
  return typeof id === "string" && typeof name === "string" ? { id, name } : null;
};
const HINTS: Readonly<Record<LocationHint, true>> = {
  ...{ wnam: true, enam: true, sam: true, weur: true, eeur: true, apac: true, "apac-ne": true, "apac-se": true },
  ...{ oc: true, afr: true, me: true },
};
const isHint = (value: unknown): value is LocationHint => typeof value === "string" && Object.hasOwn(HINTS, value);

/** Reads what is kept, or `null` for nothing. What isn't of its form is as nothing kept: the installer itself judges
 *  every plan. */
export function readKept(store: Store, does: Kept["does"]): Kept | null {
  let text: string | null = null;
  try {
    text = store.getItem(keyOf(does));
  } catch {
    // A browser that keeps nothing: the page then goes on for as long as it is open.
  }
  const kept = jsonIn(text ?? "");
  if (!isFields(kept) || !isPage(kept["at"])) return null;
  const { step, near } = kept;
  return {
    does,
    at: kept["at"],
    step: typeof step === "number" && [1, 2, 3, 4].includes(step) ? step : 1,
    name: textIn(kept["name"]) ?? "",
    near: isHint(near) ? near : null,
    profiles: textsIn(kept["profiles"]),
    aiPrograms: textsIn(kept["aiPrograms"]),
    forCopy: kept["forCopy"] === true,
    account: accountIn(kept["account"]),
    isAsked: kept["isAsked"] === true,
    isBegun: kept["isBegun"] === true,
    address: textIn(kept["address"]),
    isWhole: kept["isWhole"] === true,
    version: textIn(kept["version"]),
    isChosen: kept["isChosen"] === true,
    isNamed: kept["isNamed"] === true,
    removing: textIn(kept["removing"]),
    isRemoving: kept["isRemoving"] === true,
  };
}

export function writeKept(store: Store, kept: Kept): void {
  try {
    // One who starts over has that written too: another tab else takes it for a browser that keeps nothing.
    store.setItem(keyOf(kept.does), JSON.stringify(kept));
  } catch {
    // As above.
  }
}

/** A plan as it is sent, whose texts are the installer's to judge. */
export type PlanSent = Readonly<Record<"account" | "name" | "do", string>> & Fields;

export function planOf(kept: Kept): PlanSent {
  const of = { account: kept.account?.id ?? "", name: kept.name, aiPrograms: kept.aiPrograms };
  if (kept.does === "update") return { ...of, do: "update", version: kept.version };
  return {
    ...{ ...of, do: "install", level: "team", forCopy: kept.forCopy },
    ...{ place: kept.near === null ? null : { near: kept.near }, profiles: kept.forCopy ? [] : kept.profiles },
  };
}

/** What the address of an update names: the release chosen in the team's own settings, and the copy's short name; each
 *  `null` where it isn't named. */
export type UpdateNamed = { readonly version: string | null; readonly name: string | null };

/** Takes what is kept and what the page's address named, `null` where it named nothing, and answers what is kept from then
 *  on. An update named that isn't the one begun, or that is over, begins anew. */
export function updateNamed(kept: Kept, named: UpdateNamed | null): Kept {
  if (named === null) return kept;
  const { name, version } = named;
  const isSame =
    kept.at !== "done" &&
    (kept.isNamed ? kept.name : null) === name &&
    (kept.isChosen ? kept.version : null) === version;
  if (isSame) return kept;
  return { ...NO_UPDATE_KEPT, name: name ?? "", isNamed: name !== null, version, isChosen: version !== null };
}

/** Takes what is kept and the plan by which a copy was begun, perhaps in another browser, and answers what is kept from
 *  then on. */
export const goingOnWith = (kept: Kept, plan: Extract<Plan, { readonly do: "install" }>): Kept => ({
  ...kept,
  ...{ name: plan.name, profiles: plan.profiles, aiPrograms: plan.aiPrograms, forCopy: plan.forCopy },
  ...{
    near: plan.place !== null && "near" in plan.place ? plan.place.near : null,
    isBegun: true,
    at: "work",
    address: null,
  },
});

/** Leaves out what is no longer offered, as after the installer was given a newer release. */
export const offeredOf = (kept: Kept, { profiles, aiPrograms }: Offers): Kept => ({
  ...kept,
  profiles: kept.profiles.filter((id) => profiles.some((one) => one.id === id)),
  aiPrograms: kept.aiPrograms.filter((name) => aiPrograms.includes(name)),
});
