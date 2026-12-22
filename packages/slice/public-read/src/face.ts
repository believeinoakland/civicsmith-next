// The team's public face: every setting an administrator made, kept with who made it, and what the public sees of the
// latest. What names an administrator leaves here only through `historyOf`, which the members' op alone calls.
import { type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { hasPublished } from "@civicsmith/slice-publication";
import type * as Contract from "../contract.ts";
import type {
  InBandStamp,
  LogoMedia,
  MatterStake,
  SetTo,
  Stake,
  TeamAccount,
  TeamIdentity,
  TeamNamed,
} from "../contract.ts";
import { shownDomain } from "./domain.ts";
import { add, Kernel, text, textOrNull, whole } from "./kernel.ts";
import { copiedSlug } from "./keys.ts";
import { accept, refuse } from "./outcome.ts";
import { LOGOS, MATTER_STAKES, SETTINGS, SETTINGS_CONTINUED } from "./tables.ts";

// ---- settings ----

export type Setting = "display_name" | "stake" | "account" | "logo" | "domain";

/** One row of a setting: its place among that setting's rows, and what was set. */
export type SetRow = { readonly place: number } & SetTo<string>;

/** The most UTF-16 units of a value in one row: at most 1.5 MB as UTF-8, within what the store takes in a row. */
const VALUE_PIECE = 500_000;

/** A value cut into what one row takes each, never inside a character, which storage would lose. */
function piecesOf(value: string): readonly [string, ...string[]] {
  const end = /[\ud800-\udbff]/.test(value.charAt(VALUE_PIECE - 1)) ? VALUE_PIECE - 1 : VALUE_PIECE;
  return value.length <= end ? [value] : [value.slice(0, end), ...piecesOf(value.slice(end))];
}

function setRow(kernel: Kernel, row: Row): SetRow {
  const place = whole(row, "place");
  const held = textOrNull(row, "value");
  const rest =
    held === null || held.length < VALUE_PIECE - 1
      ? []
      : kernel.rows(
          sql`SELECT text FROM ${SETTINGS_CONTINUED} WHERE setting = ${text(row, "setting")} AND place = ${place} ORDER BY piece`,
        );
  return {
    place,
    to: held === null ? null : [held, ...rest.map((one) => text(one, "text"))].join(""),
    by: text(row, "set_by") as Actor,
    at: text(row, "set_at") as Instant,
  };
}

export function latestOf(kernel: Kernel, setting: Setting): SetRow | null {
  const row = kernel.one(sql`SELECT * FROM ${SETTINGS} WHERE setting = ${setting} ORDER BY place DESC LIMIT 1`);
  return row === null ? null : setRow(kernel, row);
}

// canon:xx89t3 — Every authored act is attributed
export const historyOf = (kernel: Kernel, setting: Setting): readonly SetTo<string>[] =>
  kernel
    .rows(sql`SELECT * FROM ${SETTINGS} WHERE setting = ${setting} ORDER BY place`)
    .map((row) => setRow(kernel, row))
    .map(({ to, by, at }) => ({ to, by, at }));

/** Sets a setting, `null` for none, with whatever else the commit holds. */
export function set(
  kernel: Kernel,
  setting: Setting,
  value: string | null,
  by: Actor,
  beside: (tx: Transaction) => void = () => {},
): void {
  const place = (latestOf(kernel, setting)?.place ?? 0) + 1;
  const [first, ...rest] = value === null ? [null] : piecesOf(value);
  kernel.write((tx) => {
    beside(tx);
    add(tx, SETTINGS, { setting, place, value: first ?? null, set_by: by, set_at: kernel.now() });
    for (const [i, piece] of rest.entries()) add(tx, SETTINGS_CONTINUED, { setting, place, piece: i + 1, text: piece });
  });
}

// ---- texts ----

export const IDENTITY_LIMITS = {
  displayName: 120,
  stake: 1000,
  accountText: 10000,
  accountWhy: 100000,
  accountItems: 50,
} as const;

/** Whether a text may be set: it says something, is within its bound, and has no control character, nor, unless it may
 *  have several lines, a line break. */
// canon:58segb — An administrator writes in the team's own words why it exists, as long or short as it likes
export function textHolds(given: string, most: number, lines: "one_line" | "any_lines"): boolean {
  const judged = lines === "any_lines" ? given.replace(/\r\n|\n/gu, "") : given;
  return given.trim() !== "" && [...given].length <= most && !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(judged);
}

// ---- what the public sees ----

// canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
const nameOf = (kernel: Kernel): string | null => latestOf(kernel, "display_name")?.to ?? null;

// canon:8ghvb1 — Undetermined is a first-class answer
function teamOf(kernel: Kernel): TeamIdentity["team"] {
  const copied = copiedSlug(kernel);
  if (copied === null) return "team_untold";
  return copied.slug === null
    ? "team_unrecorded"
    : ({ slug: copied.slug, displayName: nameOf(kernel) } satisfies TeamNamed);
}

const mediaOf = (kernel: Kernel, digest: string): LogoMedia => {
  const row = kernel.one(sql`SELECT media FROM ${LOGOS} WHERE sha256 = ${digest}`);
  if (row === null) throw new Error("public-read: a logo set is not held");
  return text(row, "media") as LogoMedia;
};

/** The logo as it stands, or `null` for none. */
export function logoOf(kernel: Kernel): TeamIdentity["logo"] {
  const digest = latestOf(kernel, "logo")?.to ?? null;
  return digest === null ? null : { sha256: digest as Sha256Hex, media: mediaOf(kernel, digest) };
}

/** The bytes of a logo ever set. */
export function logoBytes(kernel: Kernel, digest: Sha256Hex): Uint8Array {
  const held = kernel.one(sql`SELECT bytes FROM ${LOGOS} WHERE sha256 = ${digest}`)?.["bytes"];
  if (!(held instanceof Uint8Array)) throw new Error("public-read: a logo set is not held");
  return held;
}

/** Holds a logo's bytes, in the commit that sets it. */
export const holdLogo = (tx: Transaction, digest: Sha256Hex, media: LogoMedia, bytes: Uint8Array): void =>
  add(tx, LOGOS, { sha256: digest, media, bytes });

// canon:pqs6pj — Any team may use Civicsmith, and a team with a stake in a matter discloses it
function stakeOf(kernel: Kernel): Stake | null {
  const latest = latestOf(kernel, "stake");
  return latest === null || latest.to === null ? null : { says: latest.to, since: latest.at };
}

// canon:3yw02d — What kind of team it is, its focus and why it exists are public only if the team chooses, after a warning
export function accountOf(kernel: Kernel): TeamAccount | null {
  const shown = latestOf(kernel, "account")?.to ?? null;
  return shown === null ? null : (JSON.parse(shown) as TeamAccount);
}

// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
export const identityOf = (kernel: Kernel): TeamIdentity => ({
  team: teamOf(kernel),
  domain: shownDomain(kernel),
  logo: logoOf(kernel),
  stake: stakeOf(kernel),
});

export const teamIdentityOf: typeof Contract.teamIdentityOf = (publicRead) => identityOf(Kernel.of(publicRead));
export const displayNameOf: typeof Contract.displayNameOf = (publicRead) => nameOf(Kernel.of(publicRead));

// ---- a stake in one matter ----

const latestStake = (kernel: Kernel, project: string): Row | null =>
  kernel.one(sql`SELECT * FROM ${MATTER_STAKES} WHERE project = ${project} ORDER BY place DESC LIMIT 1`);

// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export function matterStakeOf(kernel: Kernel, project: Id<string>): MatterStake {
  const row = latestStake(kernel, project);
  if (row === null) return "stake_untold";
  const says = textOrNull(row, "says");
  return says === null ? "stake_none" : { says, since: text(row, "since") as Instant };
}

// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
export const showMatterStake: typeof Contract.showMatterStake = (publicRead, project, stake) => {
  const kernel = Kernel.of(publicRead);
  if (!hasPublished(kernel.start.publication, project)) return refuse("nothing_published");
  const before = latestStake(kernel, project);
  const says = stake?.says ?? null;
  const since = stake?.since ?? null;
  if (before === null || textOrNull(before, "says") !== says || textOrNull(before, "since") !== since) {
    const place = before === null ? 1 : whole(before, "place") + 1;
    kernel.write((tx) => add(tx, MATTER_STAKES, { project, place, says, since }));
  }
  return accept(true as const);
};

// ---- what leaves addressed to someone ----

// canon:0bcsnr — In-band stamp
// canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
export const stampRendering: typeof Contract.stampRendering = (publicRead, rendering): InBandStamp => {
  const { bytes, date, author, bar, matterStake } = rendering;
  return {
    format: "civicsmith-stamp/1",
    sha256: sha256(bytes),
    bytes: bytes.length,
    date,
    author,
    bar,
    identity: teamIdentityOf(publicRead),
    matterStake,
  };
};
