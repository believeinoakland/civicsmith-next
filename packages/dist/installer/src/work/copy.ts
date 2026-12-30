// Asking the copy itself, by the credential of the work's own: which release each of its parts serves, and whether it was
// claimed. The copy takes that credential for these two and for nothing else.
import type { Paths } from "@civicsmith/app-plane";
import type { Known } from "../../contract.ts";
import { bindingsIn } from "../account.ts";
import { handedBy } from "../check/there.ts";
import { at } from "../cloudflare/call.ts";
import { nameOf } from "../cloudflare/names.ts";
import { askOutside } from "../outside.ts";
import { addressesOf } from "../put/values.ts";
import { digestOf, isFields, jsonIn, listIn, textIn } from "../read.ts";
import { type Ended, FINISHED, stop } from "./ends.ts";
import type { Work } from "./work.ts";

const ASK: Paths["ask"] = "/api/ask";
/** The looks that the copy answers, by their names there: `instanceReport` of `kernel/instance`, and whether it was
 *  claimed, as `true` or `false`. */
const [PARTS, CLAIMED] = ["instance_report", "copy_claimed"] as const;

/** How long the copy may take until all of it answers as it should, in seconds: a program that was put up a moment ago
 *  isn't everywhere at once. And how long one answer may take, in milliseconds, since it asks every part. */
const ANSWER_MOST = 300;
const ANSWER_WAITED = 25_000;

/** Has the copy take the credential of this work, where it doesn't have it yet; answers how the step ends where that
 *  can't be. */
async function presented(work: Work): Promise<Ended | null> {
  const { permission, reach, plan, credential, release } = work;
  const name = handedBy(release)?.work;
  if (name === undefined) return stop("release_refused");
  const said = await work.settingsNow("main");
  if (!said.ok) return said;
  const digest = await digestOf(`the credential of a copy's work: ${credential}`);
  const isBound = bindingsIn(said.value).some((one) => one["name"] === name && one["type"] === "secret_text");
  if (isBound && work.state.work === digest) return null;
  const put = await permission.ask(
    reach,
    at`/accounts/${plan.account}/workers/scripts/${nameOf(plan.name, "main")}/secrets`,
    { method: "PUT", body: { type: "secret_text", name, text: credential }, secrets: [credential] },
  );
  if (!put.ok) return put;
  work.changed();
  const noted = await work.note({ work: digest });
  return noted.ok ? null : noted;
}

/** What the copy answers to one of the two, or `undefined` where it doesn't. */
// canon:c08514 — No credential travels in a URL
async function answerOf(work: Work, address: string, op: string): Promise<unknown> {
  const answer = await askOutside(work.reach, `${address}${ASK}`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${work.credential}` },
    body: JSON.stringify({ op, args: {} }),
    waits: ANSWER_WAITED,
  });
  const said = answer?.status === 200 ? jsonIn(answer.text) : undefined;
  return isFields(said) && said["ok"] === true ? said["value"] : undefined;
}

async function waiting(work: Work, what: string): Promise<Ended | "over"> {
  const waited = await work.waitedFor(what);
  if (!waited.ok) return waited;
  if (waited.value < ANSWER_MOST)
    return { is: "working", progress: { waits_for: "answer", seconds: waited.value, most: ANSWER_MOST } };
  // Whoever asks again waits anew.
  const noted = await work.note({ waits: null });
  return noted.ok ? "over" : noted;
}

/** What each part says that it serves, by its name here, `null` where it says nothing, or where two that are one here say
 *  different things. */
function servedIn(report: unknown): ReadonlyMap<string, string | null> {
  const served = new Map<string, string | null>();
  for (const { part, name, build } of listIn(report).filter(isFields)) {
    // The front page is of the interface's files.
    const of = textIn(part === "fleet_member" ? name : part === "front_page" ? "interface" : part);
    const says = textIn(build);
    if (of !== null) served.set(of, served.has(of) && served.get(of) !== says ? null : says);
  }
  return served;
}

/** Asks the copy which release each part serves, until all that this work put up say this one. */
// canon:5msw7y — The installer says "done" only when it has read back that each part is serving the release
// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
export async function confirmParts(work: Work): Promise<Ended> {
  const addresses = await addressesOf(work);
  if (!("main" in addresses)) return addresses;
  const missed = await presented(work);
  if (missed !== null) return missed;
  const { version, programs } = work.release;
  const members = [...work.members()].filter((program) => work.isOfThisRelease(program));
  const wanted = ["main", "store", ...(programs.main.settings.interface === null ? [] : ["interface"]), ...members];
  const served = servedIn(await answerOf(work, addresses.main, PARTS));
  const lagging = wanted.filter((part) => served.get(part) !== version);
  if (lagging.length > 0) {
    const still = await waiting(work, "parts");
    return still === "over" ? stop("parts_lag", lagging.join(", ")) : still;
  }
  const isPart = (part: string): boolean => part === "store" || part === "interface" || Object.hasOwn(programs, part);
  const parts = [...served].flatMap(([part, says]) => (says !== null && isPart(part) ? [[part, says] as const] : []));
  const noted = await work.note({ parts: Object.fromEntries(parts) });
  return noted.ok ? FINISHED : noted;
}

/** Asks the copy whether it was claimed. Where it doesn't say so in time, that is not known. */
export async function claimedOf(work: Work, address: string): Promise<Known<boolean> | Ended> {
  const missed = await presented(work);
  if (missed !== null) return missed;
  const claimed = await answerOf(work, address, CLAIMED);
  if (typeof claimed === "boolean") return { known: true, value: claimed };
  const still = await waiting(work, "claimed");
  return still === "over" ? { known: false, why: "silent" } : still;
}
