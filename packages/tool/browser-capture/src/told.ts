// What a member is told before they act, for each kind of copy. Each list is made from a record of every code, so that
// one more code, here or in fetch's costs, does not compile until it is placed.
import type { AlwaysTaken, CopyKind, GivingCost, NeverTaken } from "../contract.ts";

const KINDS: readonly CopyKind[] = ["as_sent", "as_shown"];

/** For every code, the kinds of copy it is told for. */
type Told<C extends string> = Readonly<Record<C, readonly CopyKind[]>>;
const listed = <C extends string>(told: Told<C>): Readonly<Record<CopyKind, readonly C[]>> => {
  const of = (kind: CopyKind): readonly C[] =>
    Object.freeze((Object.keys(told) as C[]).filter((code) => told[code].includes(kind)));
  return Object.freeze({ as_sent: of("as_sent"), as_shown: of("as_shown") });
};

const PAGE: readonly CopyKind[] = ["as_shown"];
const FILE: readonly CopyKind[] = ["as_sent"];

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export const ALWAYS_TAKEN = listed<AlwaysTaken>({
  address: KINDS,
  words_shown: PAGE,
  pictures_and_styles: PAGE,
  link_addresses: PAGE,
  whole_file: FILE,
});

// canon:r3y9ev — The browser tool reads one page at a press, asks for no site, holds no credential, and leaves out hidden text and what stands in fields
export const NEVER_TAKEN = listed<NeverTaken>({
  field_entries: PAGE,
  hidden: PAGE,
  scripts: PAGE,
  other_origins_frames: PAGE,
  media: PAGE,
  parts_unread: PAGE,
  cookies_and_passwords: KINDS,
  other_tabs: KINDS,
  history: KINDS,
});

// canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
export const GIVING_COSTS = listed<GivingCost>({
  source_sees_your_address: KINDS,
  source_sees_your_sign_in: KINDS,
  record_names_you: KINDS,
  source_may_be_asked_again: KINDS,
  file_may_differ: FILE,
  connection_unprotected: [],
});
