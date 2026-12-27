// How a template and a version of it stand and what moves each, each table once, as data (the contract's head). Nothing
// keeps a state beside the rows it follows from. Pure.

/** From each state, what each move comes to; a move that is not named there is refused. */
export type Moves<S extends string, M extends string> = Readonly<Record<S, Readonly<Partial<Record<M, S>>>>>;

/** A team's template: retired for good, by a member. It is its bundle's state too. */
// canon:14xb01 — Every version in use is offered for a filing, the latest by default, and a retired template offers none
export type TemplateState = "in_use" | "retired";
export const TEMPLATE_MOVES: Moves<TemplateState, "retired"> = Object.freeze({
  in_use: { retired: "retired" },
  retired: {},
});
/** A version of a team's template, while the template is in use. Once its words are expunged it is out for good. */
export type VersionState = "in_use" | "out" | "expunged";
export const VERSION_MOVES: Moves<VersionState, "put_in_use" | "taken_out" | "expunged"> = Object.freeze({
  in_use: { taken_out: "out", expunged: "expunged" },
  out: { put_in_use: "in_use", expunged: "expunged" },
  expunged: {},
});
export const versionState = (row: { readonly inUse: boolean; readonly held: boolean }): VersionState =>
  row.held ? (row.inUse ? "in_use" : "out") : "expunged";
