// What stands in a copy's `installing` Worker while the work goes on: the plan, and how far the work is.
import type { Known, Plan, Without } from "../../contract.ts";
import { readPlan } from "../form.ts";
import { type Fields, isFields, jsonIn, listIn, textIn } from "../read.ts";

/** Its settings, each JSON. The images are apart, since a setting holds 5 kB. */
export const [PLAN, STATE, IMAGES] = ["PLAN", "STATE", "IMAGES"] as const;

/** How one thing to be done ended. */
export type Done = "done" | "already" | `without:${Without["why"]}`;
const ENDS: readonly Done[] = [
  "done",
  "already",
  "without:not_called_yet",
  "without:declined",
  "without:image",
  "without:refused",
];

export type State = {
  /** The digest of the statement of the release that the work is of. What was done for another isn't done for this. */
  readonly release: string;
  /** The AI providers' programs that the copy is to have: those of the plan, and those it had. */
  readonly programs: readonly string[];
  /** The names of file stores and gateways that this work set out to make, each written down before it was made and only
   *  once nothing had that name. By this alone one that no program is bound to yet is known to be the copy's own. */
  readonly made: readonly string[];
  /** The containers that are told of a new image, and that must still be told to go over to it. */
  readonly owes: readonly string[];
  /** Where each image that was made in the account stands, by its name. */
  readonly images: Readonly<Record<string, string>>;
  /** What was done, by its step, and what the step is about where that is one of several (`keyOf`). */
  readonly done: Readonly<Record<string, Done>>;
  /** Cloudflare's own id of the version of each Worker whose bytes were read back. */
  readonly versions: Readonly<Record<string, string>>;
  /** What is waited for over several requests, and since when. */
  readonly waits: { readonly for: string; readonly since: number } | null;
};

export const NOTHING_DONE: State = Object.freeze({
  ...{ release: "", programs: [], made: [], owes: [], images: {}, done: {}, versions: {}, waits: null },
});

const texts = (value: unknown): readonly string[] => listIn(value).filter((one) => typeof one === "string");
const textsBy = (value: unknown): Readonly<Record<string, string>> =>
  Object.fromEntries(
    Object.entries(isFields(value) ? value : {}).flatMap(([name, text]) =>
      typeof text === "string" ? [[name, text]] : [],
    ),
  );
const doneIn = (value: unknown): Readonly<Record<string, Done>> =>
  Object.fromEntries(
    Object.entries(isFields(value) ? value : {}).flatMap(([name, said]) => {
      const end = ENDS.find((one) => one === said);
      return end === undefined ? [] : [[name, end]];
    }),
  );
function waitsIn(value: unknown): State["waits"] {
  const { for: what, since } = isFields(value) ? value : {};
  return typeof what === "string" && typeof since === "number" ? { for: what, since } : null;
}

/** Reads how far the work is. What can't be read was not done, and is looked at again. */
export function readState(told: ReadonlyMap<string, string>): State {
  const said = jsonIn(told.get(STATE) ?? "");
  const state: Fields = isFields(said) ? said : {};
  return {
    release: textIn(state["release"]) ?? "",
    programs: texts(state["programs"]),
    made: texts(state["made"]),
    owes: texts(state["owes"]),
    images: textsBy(jsonIn(told.get(IMAGES) ?? "")),
    done: doneIn(state["done"]),
    versions: textsBy(state["versions"]),
    waits: waitsIn(state["waits"]),
  };
}

/** The plan as it stands there for a copy of an account. */
export function planIn(told: ReadonlyMap<string, string>, account: string, copy: string): Known<Plan> {
  const plan = readPlan(jsonIn(told.get(PLAN) ?? ""));
  return plan?.account === account && plan.name === copy
    ? { known: true, value: plan }
    : { known: false, why: "older" };
}

/** What the Worker is told, for a plan and how far its work is. */
export function toldOf(plan: Plan, { images, ...state }: State): Readonly<Record<string, string>> {
  return { [PLAN]: JSON.stringify(plan), [STATE]: JSON.stringify(state), [IMAGES]: JSON.stringify(images) };
}
