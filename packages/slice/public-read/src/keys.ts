// What a public read needs of the packages that keep the team and its members' keys, copied into the published scope by
// the consumer `public-keys`, so that no reader's question ever reaches them; and the team's public signing keys.
import { keyLine, type SshPublicKey } from "@civicsmith/found-signatures";
import { canonicalJson, type Id, type Instant, type JsonValue, type TeamSlug } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type PublishedPosition } from "@civicsmith/slice-public-docket";
import { movesAfter, signingKeys } from "@civicsmith/slice-publication";
import type * as Contract from "../contract.ts";
import type { TeamKeys } from "../contract.ts";
import { type Kernel, keep, kept } from "./kernel.ts";
import { must } from "./outcome.ts";

/** Before what a reader does not wait for: until it runs, the pages cannot say whose they are. */
const PHASE = 60;
const MOVES_AT_ONCE = 200;

/** The team's slug as it was told, `null` where none is recorded. */
type Slug = { readonly slug: TeamSlug | null };
/** The owners' keys as they were last told and when, and whether they could be told since. */
type Owners = { readonly keys: readonly SshPublicKey[]; readonly copiedAt: Instant; readonly current: boolean };
/** Whether each key was revoked, `null` where that could not be told. */
type Revoked = { readonly [key: string]: boolean | null };
/** The projects that have published, and how far the feed of what moved was read for them. */
type Projects = { readonly projects: readonly Id<string>[]; readonly after: PublishedPosition | null };

const SLUG = "team_slug";
const OWNERS = "owners_keys";
const REVOKED = "revoked_keys";
const PROJECTS = "published_projects";
const COPIED = "keys_copied";

/** The copy of the slug, or `null` where it was never told. */
export const copiedSlug = (kernel: Kernel): Slug | null => kept<Slug>(kernel, SLUG);

// A reader that fails has not told, as one that answers `null` has not: it holds back nothing else.
// canon:8ghvb1 — Undetermined is a first-class answer
const told = <T>(ask: () => T | null): T | null => {
  try {
    return ask();
  } catch {
    return null;
  }
};

// ---- the copy ----

/** The projects that have published, as the feed has them now. */
function publishedProjects(kernel: Kernel): Projects {
  const held = kept<Projects>(kernel, PROJECTS) ?? { projects: [], after: null };
  const projects = new Set(held.projects);
  let { after } = held;
  for (;;) {
    const { items, next } = movesAfter(kernel.start.publication, after, MOVES_AT_ONCE);
    for (const move of items) if (move.happened === "published") projects.add(move.project);
    after = next;
    if (items.length < MOVES_AT_ONCE) return { projects: [...projects].sort(), after };
  }
}

type Copy = {
  readonly slug: Slug | null;
  readonly owners: Owners | null;
  readonly revoked: Revoked;
  readonly projects: Projects;
};

/** The copy as it stands. */
const copyHeld = (kernel: Kernel): Copy => ({
  slug: copiedSlug(kernel),
  owners: kept<Owners>(kernel, OWNERS),
  revoked: kept<Revoked>(kernel, REVOKED) ?? {},
  projects: kept<Projects>(kernel, PROJECTS) ?? { projects: [], after: null },
});

/** The copy as it should be, asked of whoever keeps each part, each part by itself. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:yw3b6b — A hidden project answers as an id that names nothing
function copyNow(kernel: Kernel, held: Copy): Copy {
  const { keys: reader, publication } = kernel.start;
  const projects = publishedProjects(kernel);
  // `null` is the answer that no team is recorded, so only a failure leaves the slug untold.
  const slug = told<Slug>(() => ({ slug: kernel.team() })) ?? held.slug;
  const given = told(() => reader.owners(projects.projects));
  const { owners: before } = held;
  let owners = before;
  if (given !== null) {
    const keys = [...new Set(given)].sort();
    const same = before?.current === true && keys.join() === before.keys.join();
    owners = same ? before : { keys, copiedAt: kernel.now(), current: true };
  } else if (before !== null) owners = { ...before, current: false };
  const revoked = Object.fromEntries(
    [...new Set([...signingKeys(publication), ...(owners?.keys ?? [])])]
      .sort()
      .map((key) => [key, told(() => reader.revoked(key))]),
  );
  return { slug, owners, revoked, projects };
}

const same = (one: JsonValue, other: JsonValue): boolean => canonicalJson(one) === canonicalJson(other);

function owed(kernel: Kernel): { readonly now: Copy; readonly parts: readonly (keyof Copy)[] } {
  const held = copyHeld(kernel);
  const now = copyNow(kernel, held);
  // The instant of a copy not yet made is no part of what differs.
  const plain = (copy: Copy): Readonly<Record<keyof Copy, JsonValue>> => ({
    ...copy,
    owners: copy.owners && { ...copy.owners, copiedAt: null },
  });
  const [before, after] = [plain(held), plain(now)];
  return {
    now,
    parts: (["slug", "owners", "revoked", "projects"] as const).filter((of) => !same(before[of], after[of])),
  };
}

const NAMES = { slug: SLUG, owners: OWNERS, revoked: REVOKED, projects: PROJECTS } as const;

/** Copies the parts that differ from what their keepers say now, and answers whether any did. */
export function copyKeys(kernel: Kernel): boolean {
  const { now, parts } = owed(kernel);
  if (parts.length === 0) return false;
  kernel.write((tx) => {
    for (const part of parts) keep(tx, NAMES[part], now[part]);
    keep(tx, COPIED, { at: kernel.now() });
  });
  return true;
}

// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:18xbfb — An idle instance holds no alarm and spends nothing
export function publicKeys(kernel: Kernel): ConsumerSpec {
  // Owed since the last copy was made, or since before there was any.
  const since = (): Instant | null =>
    owed(kernel).parts.length === 0
      ? null
      : (kept<{ readonly at: Instant }>(kernel, COPIED)?.at ?? ("1970-01-01T00:00:00Z" as Instant));
  return {
    name: "public-keys",
    phase: must(parsePhase(PHASE), "the consumer's phase"),
    wake: since,
    due: since,
    run: async () => ({ endedRows: copyKeys(kernel) }),
    holdsItself: false,
  };
}

// ---- the keys as the page lists them ----

/** The team's public signing keys: those that signed something published, read from the record itself, and those the
 *  owners sign with now, from the copy. */
// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
// canon:8ghvb1 — Undetermined is a first-class answer
export function teamKeys(kernel: Kernel): TeamKeys {
  const signed = new Set(signingKeys(kernel.start.publication));
  const { owners, revoked } = copyHeld(kernel);
  const keys = [...new Set([...signed, ...(owners?.keys ?? [])])].sort().map((key) => ({
    key,
    revoked: revoked[key] ?? null,
  }));
  return {
    keys: keys.filter((one) => one.revoked !== true || signed.has(one.key)),
    owners: owners === null ? null : { copiedAt: owners.copiedAt, current: owners.current },
  };
}

// The checker passes over a line that opens with a number sign, so what a reader is told besides the keys stands in
// such lines, in codes, as every word a person reads is the edge's.
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export const writePublishedKeys: typeof Contract.writePublishedKeys = (team, { keys, owners }) => {
  const told = owners === null ? "untold" : `${owners.current ? "current" : "untold_since"} ${owners.copiedAt}`;
  return [
    `# civicsmith-keys team=${team ?? "untold"} owners=${told}`,
    ...keys.flatMap(({ key, revoked }) => [
      ...(revoked === null ? ["# revocation=untold"] : []),
      `${revoked === true ? "revoked " : ""}${keyLine(key)}`,
    ]),
    "",
  ].join("\n");
};
