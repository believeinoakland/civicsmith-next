// What is held, read from the tables as this package's own values: the one place that knows the columns. It applies no
// sight, since every member sees a template, and judges nothing: an act judges, then keeps (`write.ts`).
import type { Id, Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type { ActionKind } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import type { TemplateState } from "./stands.ts";
import { add, runIn, type State } from "./state.ts";
import { ACT, REVIEW, SAID, TEMPLATE, TEMPLATE_VERSION, WORDS } from "./tables.ts";
import { jsonOrNull, textOf } from "./values.ts";

// ---- acts and their words ----

/** What an act did, with the slots in which it may give words: `title`, `words` and `notes` of a version; `why` of a
 *  retiring; `named`, `of`, `credential`, `looked` and `says` of a review. */
export type Did = "template_written" | "template_used" | "template_retired" | "reviewed";
export type ActHeld = {
  readonly act: C.TemplateActId;
  /** The team's template it was on, `null` for a review of a starter one. */
  readonly bundle: C.TemplateId | null;
  readonly did: Did;
  readonly by: Actor;
  readonly at: Instant;
};
export function actHeld(state: State, act: string): ActHeld | null {
  const [row] = state.rows(sql`SELECT * FROM ${ACT} WHERE act = ${act}`);
  if (row === undefined) return null;
  const { bundle, did, by_actor, at } = row;
  return { act, bundle: textOf(bundle), did, by: by_actor, at } as unknown as ActHeld;
}
/** What an act gave in a slot: `null` where it gave nothing there; else its words, `null` once they are expunged. */
export function said(
  state: State,
  act: string,
  slot: string,
): { readonly words: string | null; readonly drafted: DraftMark | null } | null {
  const [row] = state.rows(
    sql`SELECT s.drafted, w.words FROM ${SAID} s LEFT JOIN ${WORDS} w ON w.act = s.act AND w.slot = s.slot WHERE s.act = ${act} AND s.slot = ${slot}`,
  );
  return row === undefined ? null : { words: textOf(row.words), drafted: jsonOrNull<DraftMark>(row.drafted) };
}

/** The same as anybody is shown it. */
export function written(state: State, act: C.TemplateActId, slot: string): C.TemplateWritten | null {
  const held = said(state, act, slot);
  return held === null
    ? null
    : { act, words: held.words, gone: held.words === null ? "expunged" : null, drafted: held.drafted };
}

/** What one act writes, in the open transaction: the act itself, then each slot of words it gives. */
export class Writing {
  readonly act: C.TemplateActId;
  readonly at: Instant;
  private readonly tx: Transaction;
  private readonly bundle: string | null;
  constructor(state: State, tx: Transaction, ctx: CallContext, did: Did, bundle: string | null) {
    this.act = state.drawn() as C.TemplateActId;
    this.at = state.instant();
    this.tx = tx;
    this.bundle = bundle;
    add(tx, ACT, { act: this.act, bundle, did, by_actor: ctx.caller, at: this.at });
  }
  gives(slot: string, words: string, drafted: DraftMark | null = null): void {
    const { act, bundle, tx } = this;
    const mark = drafted === null ? null : JSON.stringify(drafted);
    add(tx, SAID, { act, slot, bundle, drafted: mark });
    runIn(tx, sql`INSERT INTO ${WORDS} (act, slot, bundle, words) VALUES (${act}, ${slot}, ${bundle}, ${words})`);
  }
}

// ---- templates ----

export type TemplateHeld = {
  readonly template: C.TemplateId;
  readonly kind: ActionKind;
  readonly use: C.TemplateUse;
  readonly purpose: C.TextPurpose["for"] | null;
  readonly profiles: readonly string[] | null;
  /** The act that first wrote it and gave its title. */
  readonly act: C.TemplateActId;
  readonly retired: C.TemplateActId | null;
  readonly state: TemplateState;
};
const templateRead = (row: Row): TemplateHeld =>
  ({
    ...{ template: row.template, kind: row.kind, use: row.use, purpose: textOf(row.purpose) },
    ...{ profiles: jsonOrNull(row.profiles), act: row.act, retired: textOf(row.retired) },
    state: row.retired === null ? "in_use" : "retired",
  }) as unknown as TemplateHeld;
export function templateHeld(state: State, template: string): TemplateHeld | null {
  const [row] = state.rows(sql`SELECT * FROM ${TEMPLATE} WHERE template = ${template}`);
  return row === undefined ? null : templateRead(row);
}
export const templatesHeld = (state: State): readonly TemplateHeld[] =>
  state.rows(sql`SELECT * FROM ${TEMPLATE} ORDER BY template`).map(templateRead);

export type TemplateVersionHeld = {
  readonly template: C.TemplateId;
  readonly version: number;
  readonly act: C.TemplateActId;
  readonly by: Actor;
  readonly at: Instant;
  /** What it was made from, whoever may see that. */
  readonly from: C.TemplateNamed | { readonly text: Id<string>; readonly version: number } | null;
  readonly starterBorn: boolean;
  /** Whether a member has it in use; whether it is offered `versionState` says. */
  readonly inUse: boolean;
};
export const templateVersionsHeld = (state: State, template: string): readonly TemplateVersionHeld[] =>
  state
    .rows(
      sql`SELECT v.*, a.by_actor, a.at FROM ${TEMPLATE_VERSION} v JOIN ${ACT} a ON a.act = v.act WHERE v.template = ${template} ORDER BY v.version`,
    )
    .map(
      (row) =>
        ({
          ...{ template: row.template, version: Number(row.version), act: row.act, by: row.by_actor, at: row.at },
          ...{ from: jsonOrNull(row.made_from), starterBorn: row.starter_born === 1, inUse: row.in_use === 1 },
        }) as unknown as TemplateVersionHeld,
    );

export type ReviewHeld = {
  readonly act: C.TemplateActId;
  readonly version: number;
  readonly digest: Sha256Hex | null;
  /** The recording member's own; else a professional's, whose name and what they state are slots of the act. */
  readonly own: boolean;
  readonly asLawyer: boolean;
  readonly found: C.TemplateReview["found"];
  readonly whole: boolean;
  readonly by: Actor;
  readonly at: Instant;
};
/** The reviews a member recorded of a template, a starter one too by its profile's name, the first first. */
export const reviewsHeld = (state: State, template: string): readonly ReviewHeld[] =>
  state
    .rows(
      sql`SELECT r.*, a.by_actor, a.at FROM ${REVIEW} r JOIN ${ACT} a ON a.act = r.act WHERE r.template = ${template} ORDER BY r.write_order`,
    )
    .map(
      (row) =>
        ({
          ...{ act: row.act, version: Number(row.version), digest: textOf(row.digest), own: row.own === 1 },
          ...{ asLawyer: row.as_lawyer === 1, found: row.found, whole: row.whole === 1 },
          ...{ by: row.by_actor, at: row.at },
        }) as unknown as ReviewHeld,
    );
