// What goes through several states, each table once, as data. The code follows them, and one test walks them.

/** What a leg carries when it is written again: the contract's table, "citing, and changing a leg", a row for each act,
 *  with one for a leg cited now, which carries nothing. `carry` alone reads it.
 *  - `set`, its set of reasons: `kept`; `none`; `unless_cutting`, kept but by one that now cuts against; `asked`.
 *  - `letters`: `kept`; `none`; `given`. A hunch has none, whatever stands here.
 *  - `hunch`: `owed`, one where the question owes one there; `or_owed`, that or as it was; `kept`; `given`; `off`.
 *  - `note`, with its mark: `kept`; `given`; `drafted`, kept, under the mark given.
 *  - `whose`: `member`, whoever acts; `author`, whoever it was, but whoever acts in the machine's place; `proposer`, the
 *    machine or the member who proposed the account.
 *  - `applied`, the statements of bias: `kept`; `none`; `in_force`, those in force now.
 *  - `stood`, how what it names stood: `now`, as judged; `kept`, so that what became of it since is still told. */
// canon:nemf46 — A hunch is declared, never tacit, and carries its author and date
// canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
export const CARRY = Object.freeze({
  cited: {
    set: "none",
    letters: "given",
    hunch: "given",
    note: "given",
    whose: "member",
    applied: "none",
    stood: "now",
  },
  restored: {
    set: "none",
    letters: "kept",
    hunch: "owed",
    note: "kept",
    whose: "member",
    applied: "in_force",
    stood: "now",
  },
  changed: {
    set: "unless_cutting",
    letters: "given",
    hunch: "given",
    note: "given",
    whose: "member",
    applied: "kept",
    stood: "kept",
  },
  evidenced: {
    set: "kept",
    letters: "none",
    hunch: "off",
    note: "kept",
    whose: "member",
    applied: "kept",
    stood: "kept",
  },
  moved: {
    set: "kept",
    letters: "none",
    hunch: "or_owed",
    note: "kept",
    whose: "member",
    applied: "kept",
    stood: "now",
  },
  into_version: {
    set: "asked",
    letters: "kept",
    hunch: "or_owed",
    note: "kept",
    whose: "author",
    applied: "kept",
    stood: "now",
  },
  taken_up: {
    set: "none",
    letters: "none",
    hunch: "owed",
    note: "drafted",
    whose: "proposer",
    applied: "none",
    stood: "now",
  },
  into_part: {
    set: "none",
    letters: "kept",
    hunch: "kept",
    note: "kept",
    whose: "author",
    applied: "kept",
    stood: "now",
  },
} as const);
export type Carried = keyof typeof CARRY;

/** What an account the assistant suggested goes through, by what is done. `suggested` and `set_aside` are rows of
 *  `SUGGESTED`; `taken_up` is a version of the question, and the row stays beside it where it had been set aside, to tell both
 *  acts alone, or where an owner had said whether it speaks against a claim; `gone` is nowhere. One taken up without something that it said cuts against moves nowhere: a version is
 *  made, and the row stands as it stood. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export const SUGGESTION = Object.freeze({
  suggested: { taken: "taken_up", set_aside: "set_aside", expunged: "gone" },
  set_aside: { taken: "taken_up", expunged: "gone" },
  taken_up: {},
  gone: {},
} as const);

/** What a pairing of a leg and a newer copy goes through, the contract's table, "narrowing, and a newer copy": from
 *  each state, by what is found or done, where it stands then. What a row leaves out changes nothing. `found` is a newer
 *  copy held, or the leg's own document read again or its text cleared; `stands`, `moved` and `untellable` are what a
 *  comparison finds; `cleared` is the text of the leg's own document gone once its holder was told of a new reading of
 *  it; `adopted` and `kept` are the two acts that answer.
 *
 *  A holder is told once, as a pairing first comes to `told` or `undetermined`; from either to the other is the same
 *  notice, saying what is known now. Nothing leaves `answered`. A leg withdrawn, or held only by versions that hear of no move,
 *  changes no state: its pairing has no notice meanwhile. Where the passage or the copy is held no longer the row goes,
 *  since there is nothing left to compare or to tell. */
// canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
// canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
export const PAIRING = Object.freeze({
  nowhere: { found: "to_compare", adopted: "answered" },
  to_compare: { stands: "unaffected", moved: "told", untellable: "undetermined", adopted: "answered" },
  unaffected: { found: "to_compare", adopted: "answered" },
  undetermined: { stands: "unaffected", moved: "told", adopted: "answered", kept: "answered" },
  told: { cleared: "undetermined", adopted: "answered", kept: "answered" },
  answered: {},
} as const);
