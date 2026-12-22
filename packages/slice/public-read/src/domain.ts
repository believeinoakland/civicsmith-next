// The team's own web domain: the claim, the file that proves it, one check of it and what a verdict is worth now, and
// the consumer that asks again.
import { compareInstants, type Instant, instantAt, type Refused } from "@civicsmith/kernel-grammar";
import { arm, type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as Contract from "../contract.ts";
import type { DomainCheck, DomainClaim, DomainUnasked } from "../contract.ts";
import { latestOf, type SetRow } from "./face.ts";
import { add, Kernel, keep, kept, rowsIn, text, textOrNull, whole } from "./kernel.ts";
import { copiedSlug } from "./keys.ts";
import { must } from "./outcome.ts";
import { CHECKS } from "./tables.ts";
import { fromUtf8 } from "./text.ts";

export const DOMAIN_STANDS_DAYS = 3;
export const DOMAIN_FILE_PATHS = ["/.well-known/civicsmith-group.json", "/.well-known/civicos-group.json"] as const;
export const DOMAIN_FILE_MAX = 16384;

/** The most checks members are shown. */
export const CHECKS_SHOWN = 20;

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const ANSWER_WITHIN = 10_000;
/** When a check that could not begin, for no reason of the pace's, is tried again. */
const UNASKED_RETRY = 15 * MINUTE;
/** When a check whose answer was dropped is made again. */
const DROPPED_RETRY = MINUTE;
/** How long a check may be under way: each of two paths waited for, and its file read. */
const CHECK_TAKES = 2 * MINUTE;
/** After the copies a reader waits for, and before the archives of case files. */
const PHASE = 62;

// ---- the claim ----

// A host's name of two parts or more, whose last part begins with a letter, which a number's address does not.
const HOST = /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

/** The host a text names, in lower case and without the dot that may end it, or `null` for a text that is not one. */
export function hostOf(kernel: Kernel, given: string): string | null {
  const host = given.toLowerCase().replace(/\.$/, "");
  return HOST.test(host) && kernel.outside.readPublicAddress(`https://${host}/`).ok ? host : null;
}

export const isHost = (value: string): boolean => HOST.test(value);

/** The domain claimed now, with the place of the claim among the settings. */
export type Claim = { readonly place: number; readonly host: string } & Pick<SetRow, "by" | "at">;

export function claimOf(kernel: Kernel): Claim | null {
  const latest = latestOf(kernel, "domain");
  return latest === null || latest.to === null
    ? null
    : { place: latest.place, host: latest.to, by: latest.by, at: latest.at };
}

export const claimedHost: typeof Contract.claimedHost = (publicRead) => claimOf(Kernel.of(publicRead))?.host ?? null;

// canon:5ckr3n — If your team has a website of its own, choose “Yes” and verify its address
export const domainFile: typeof Contract.domainFile = (origin, team) =>
  `${JSON.stringify({ instance: origin, group: team }, null, 2)}\n`;

// ---- the checks ----

/** A check as it is held: which of all checks begun it was, and what the file was held against. */
type Checked = {
  readonly begun: number;
  readonly address: string | null;
  readonly slug: string | null;
  readonly check: DomainCheck;
};

const checkedOf = (row: Row): Checked => {
  const why = textOrNull(row, "why");
  return {
    begun: whole(row, "begun"),
    address: textOrNull(row, "address"),
    slug: textOrNull(row, "slug"),
    check: {
      at: text(row, "at") as Instant,
      verdict: text(row, "verdict"),
      ...(why === null ? {} : { why }),
    } as DomainCheck,
  };
};

/** The checks of a claim, the one begun last first. */
export const checksOf = (kernel: Kernel, claim: number, most: number): readonly Checked[] =>
  kernel.rows(sql`SELECT * FROM ${CHECKS} WHERE claim = ${claim} ORDER BY begun DESC LIMIT ${most}`).map(checkedOf);

const later = (at: Instant, milliseconds: number): Instant => instantAt(Date.parse(at) + milliseconds, "millisecond");

/** When a check, or a claim never checked, is worth nothing more unless another check is made. */
export const lapseOf = (at: Instant): Instant => later(at, DOMAIN_STANDS_DAYS * DAY);

/** What the latest check is worth now, held against an address and a slug: the check; that none was made for too long,
 *  from when that was so; or `null` where none was made of these yet. */
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
// canon:8ghvb1 — Undetermined is a first-class answer
export function standingCheck(
  kernel: Kernel,
  claim: Claim,
  address: string | null,
  slug: string | null,
): DomainCheck | null {
  const [latest] = checksOf(kernel, claim.place, 1);
  const lapses = lapseOf(latest?.check.at ?? claim.at);
  if (compareInstants(kernel.now(), lapses) >= 0) return { at: lapses, verdict: "undetermined", why: "not_checked" };
  return latest !== undefined && latest.address === address && latest.slug === slug ? latest.check : null;
}

/** The domain as the public sees it. */
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
export function shownDomain(kernel: Kernel): Contract.TeamIdentity["domain"] {
  const claim = claimOf(kernel);
  const slug = copiedSlug(kernel)?.slug ?? null;
  if (claim === null || slug === null) return null;
  const check = standingCheck(kernel, claim, kernel.start.origin(), slug);
  return check?.verdict === "verified" ? { host: claim.host, verifiedAt: check.at } : null;
}

/** The claim as members see it. */
export function claimShown(kernel: Kernel): DomainClaim | null {
  const claim = claimOf(kernel);
  if (claim === null) return null;
  const { host, by, at } = claim;
  const origin = kernel.start.origin();
  const team = kernel.team();
  return {
    host,
    by,
    at,
    file: origin === null || team === null ? null : { path: DOMAIN_FILE_PATHS[0], text: domainFile(origin, team) },
    latest: standingCheck(kernel, claim, origin, team),
  };
}

// ---- asking the domain ----

type Verdict = DomainCheck extends infer C ? (C extends unknown ? Omit<C, "at"> : never) : never;
type Unasked = { readonly unasked: DomainUnasked };
type Held = Refused<"host_held", { readonly until: Instant }>;

const REDIRECTS: readonly number[] = [301, 302, 303, 307, 308];

/** What a status alone says, or `null` where what came with it is to be read. */
function byStatus(status: number): Verdict | null {
  if (status === 404 || status === 410) return { verdict: "absent", why: "no_file" };
  if (REDIRECTS.includes(status)) return { verdict: "absent", why: "redirected" };
  return status >= 200 && status < 300 ? null : { verdict: "undetermined", why: "other_answer" };
}

/** What a file says, held against the copy's address and the team's slug. */
function byFile(file: string | null, address: string, slug: string): Verdict {
  let said: unknown = null;
  try {
    said = file === null ? null : JSON.parse(file);
  } catch {
    // What is no JSON is not the file.
  }
  const { instance, group } = (typeof said === "object" && said !== null ? said : {}) as Record<string, unknown>;
  if (typeof instance !== "string" || typeof group !== "string") return { verdict: "mismatched", why: "not_the_file" };
  // The same address is often written with a slash at its end.
  if (instance.replace(/\/+$/, "") !== address) return { verdict: "mismatched", why: "other_address" };
  return group === slug ? { verdict: "verified" } : { verdict: "mismatched", why: "other_team" };
}

function joined(pieces: readonly Uint8Array[]): Uint8Array {
  const all = new Uint8Array(pieces.reduce((sum, { length }) => sum + length, 0));
  let filled = 0;
  for (const piece of pieces) {
    all.set(piece, filled);
    filled += piece.length;
  }
  return all;
}

/** Asks the domain for one of the paths a team's file may be at. */
// canon:9xhdps — Every outbound fetch to another party's server is paced per host
async function askPath(
  { start: { fetching }, outside }: Kernel,
  service: Parameters<Kernel["outside"]["callService"]>[1],
  host: string,
  path: string,
  address: string,
  slug: string,
): Promise<Verdict | Unasked> {
  const at = must(outside.readPublicAddress(`https://${host}${path}`), "the address of a claimed domain's file");
  const answer = await outside.callService(
    fetching,
    service,
    { address: at, method: "GET", headers: [{ name: "accept", value: "application/json" }], body: null },
    { mostBytes: DOMAIN_FILE_MAX, answerWithinMs: ANSWER_WITHIN },
  );
  if (!answer.ok) {
    switch (answer.code) {
      case "host_held":
        return { unasked: { why: "host_held", until: (answer as Held).until } };
      case "requests_spent":
        return { unasked: { why: "requests_spent" } };
      // The size alone was told, and not what the domain answered.
      case "body_too_large":
        return { verdict: "undetermined", why: "other_answer" };
      case "source_failed": {
        const { status } = answer as { readonly status: number | null };
        if (status === null) return { verdict: "undetermined", why: "no_answer" };
        return byStatus(status) ?? { verdict: "mismatched", why: "not_the_file" };
      }
      default:
        throw new Error(`public-read: a request to a claimed domain was refused (${answer.code})`);
    }
  }
  const { status, body } = answer.value;
  const told = byStatus(status);
  if (told !== null) {
    await body.stop();
    return told;
  }
  const pieces: Uint8Array[] = [];
  for (;;) {
    const piece = await body.next();
    if (!piece.ok)
      return piece.code === "body_too_large"
        ? { verdict: "mismatched", why: "not_the_file" }
        : { verdict: "undetermined", why: "no_answer" };
    if (piece.value === null) break;
    pieces.push(piece.value);
  }
  return byFile(fromUtf8(joined(pieces)), address, slug);
}

/** Asks the domain, by the path of the team's file and then, where nothing is there, by the one it had before. */
async function askDomain(kernel: Kernel, host: string, address: string, slug: string): Promise<Verdict | Unasked> {
  const { start, outside } = kernel;
  const service = outside.declareService(start.fetching, host, null, "own");
  // The host just claimed is among the team's own wherever those can be read.
  if (!service.ok) return { unasked: { why: "own_hosts_unread" } };
  let absent: Verdict | null = null;
  for (const path of DOMAIN_FILE_PATHS) {
    const found = await askPath(kernel, service.value, host, path, address, slug);
    if ("unasked" in found || found.verdict !== "absent") return found;
    // That the domain sends elsewhere is what can be put right, so it is told before that nothing is there.
    if (absent === null || found.why === "redirected") absent = found;
  }
  return absent as Verdict;
}

/** What the consumer keeps of asking: how many checks were begun, and when one may be made again, `null` for when the
 *  latest verdict says. */
type Asking = { readonly begun: number; readonly claim: number; readonly retry: Instant | null };
const ASKING = "domain_asking";

const askingOf = (kernel: Kernel): Asking | null => kept<Asking>(kernel, ASKING);

/** Makes one check of the domain claimed, and answers why nothing was asked, or `null` where it was. While it waits for
 *  the domain, the consumer makes none, for as long as a check can take. */
// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
export async function check(kernel: Kernel, claim: Claim): Promise<DomainUnasked | null> {
  const at = kernel.now();
  const address = kernel.start.origin();
  const slug = kernel.team();
  const begun = kernel.write((tx) => {
    const [row] = rowsIn(tx, sql`SELECT max(begun) AS most FROM ${CHECKS}`);
    const number = Math.max(Number(row?.["most"] ?? 0), askingOf(kernel)?.begun ?? 0) + 1;
    keep(tx, ASKING, { begun: number, claim: claim.place, retry: later(at, CHECK_TAKES) });
    return number;
  });
  await arm(kernel.start.scheduler);
  const unasked = await conclude(kernel, claim, { begun, at, address, slug });
  await arm(kernel.start.scheduler);
  return unasked;
}

/** Asks the domain in a check begun, and records what came of it. */
async function conclude(
  kernel: Kernel,
  claim: Claim,
  { begun, at, address, slug }: Omit<Checked, "check"> & { readonly at: Instant },
): Promise<DomainUnasked | null> {
  const found =
    slug === null
      ? ({ verdict: "undetermined", why: "no_team" } as const)
      : address === null
        ? ({ verdict: "undetermined", why: "no_origin" } as const)
        : await askDomain(kernel, claim.host, address, slug);
  // Waiting let anything happen: another claim, another address, or a later check that has already ended.
  const stands =
    claimOf(kernel)?.place === claim.place &&
    kernel.start.origin() === address &&
    kernel.team() === slug &&
    (checksOf(kernel, claim.place, 1)[0]?.begun ?? 0) < begun;
  const retryAt = (instant: Instant): void => {
    // A check begun since has its own say in when the next is made.
    const asking = askingOf(kernel);
    if (asking?.begun === begun) kernel.write((tx) => keep(tx, ASKING, { ...asking, retry: instant }));
  };
  if ("unasked" in found) {
    const { unasked } = found;
    retryAt(unasked.why === "host_held" ? unasked.until : later(kernel.now(), UNASKED_RETRY));
    return unasked;
  }
  if (stands)
    kernel.write((tx) => {
      add(tx, CHECKS, {
        claim: claim.place,
        begun,
        at,
        address,
        slug,
        verdict: found.verdict,
        why: "why" in found ? found.why : null,
      });
      const asking = askingOf(kernel);
      if (asking?.begun === begun) keep(tx, ASKING, { ...asking, retry: null });
    });
  else retryAt(later(kernel.now(), DROPPED_RETRY));
  return null;
}

// ---- asking again ----

/** How long after the latest check the next is due: a day after an answer; after none, an hour, doubled for each in a
 *  row, and at most a day. */
function waitAfter(checks: readonly Checked[]): number {
  const answered = checks.findIndex(({ check }) => check.verdict !== "undetermined" || check.why !== "no_answer");
  const silent = answered === -1 ? checks.length : answered;
  return silent === 0 ? DAY : Math.min(DAY, HOUR * 2 ** (silent - 1));
}

function wake(kernel: Kernel): Instant | null {
  const claim = claimOf(kernel);
  if (claim === null) return null;
  const checks = checksOf(kernel, claim.place, 6);
  const [latest] = checks;
  const moved = latest === undefined || latest.address !== kernel.start.origin() || latest.slug !== kernel.team();
  const due = moved ? (latest?.check.at ?? claim.at) : later(latest.check.at, waitAfter(checks));
  const asking = askingOf(kernel);
  const retry = asking?.claim === claim.place ? asking.retry : null;
  return retry !== null && compareInstants(retry, due) > 0 ? retry : due;
}

// canon:j9bded — A web domain is shown publicly only while its latest verdict is verified
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:18xbfb — An idle instance holds no alarm and spends nothing
export const publicDomain = (kernel: Kernel): ConsumerSpec => ({
  name: "public-domain",
  phase: must(parsePhase(PHASE), "the consumer's phase"),
  wake: () => wake(kernel),
  due: () => wake(kernel),
  run: async () => {
    const claim = claimOf(kernel);
    if (claim !== null) await check(kernel, claim);
    return { endedRows: false };
  },
  holdsItself: false,
});
