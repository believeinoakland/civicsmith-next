// The one way each thing is kept: its rows, with the act that wrote it and the words it gave, and then its bundle. An act
// judges first, in the same transaction, and gives here what it judged; nothing is judged here again.
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { Wording } from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import { followBundle, makeBundle } from "./bundle.ts";
import { type TemplateHeld, type TemplateVersionHeld, templateVersionsHeld, Writing } from "./held.ts";
import { add, runIn, type State } from "./state.ts";
import { REVIEW, TEMPLATE, TEMPLATE_VERSION } from "./tables.ts";

/** A version of a template as it is kept, its words spelled already. */
export type TemplateVersionKept = Pick<TemplateVersionHeld, "from" | "starterBorn" | "inUse"> & {
  readonly words: Wording;
  readonly notes: Wording | null;
};
/** Keeps a new template of the team's with its first version, or the next version of one held, and answers which. */
// canon:xcm3zz — A template version is never edited, carries its notes, attribution and reviews, and needs no other person's approval
export function keepTemplateVersion(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of:
    | { readonly template: C.TemplateId }
    | (Pick<TemplateHeld, "kind" | "use" | "purpose" | "profiles"> & { readonly title: string }),
  kept: TemplateVersionKept,
): { readonly template: C.TemplateId; readonly version: number } {
  const template = "template" in of ? of.template : makeBundle(state, tx, ctx);
  const version = templateVersionsHeld(state, template).length + 1;
  const act = new Writing(state, tx, ctx, "template_written", template);
  if ("title" in of) {
    const profiles = of.profiles === null ? null : JSON.stringify(of.profiles);
    runIn(
      tx,
      sql`INSERT INTO ${TEMPLATE} (template, kind, use, purpose, profiles, act) VALUES (${template}, ${of.kind}, ${of.use}, ${of.purpose}, ${profiles}, ${act.act})`,
    );
    act.gives("title", of.title);
  }
  act.gives("words", kept.words.words, kept.words.drafted);
  if (kept.notes !== null) act.gives("notes", kept.notes.words, kept.notes.drafted);
  const from = kept.from === null ? null : JSON.stringify(kept.from);
  runIn(
    tx,
    sql`INSERT INTO ${TEMPLATE_VERSION} (template, version, act, made_from, starter_born, in_use) VALUES (${template}, ${version}, ${act.act}, ${from}, ${kept.starterBorn ? 1 : 0}, ${kept.inUse ? 1 : 0})`,
  );
  followBundle(state, tx, ctx, template);
  return { template, version };
}
/** Puts a version in use or takes it out, by a member's act, which gives no words. */
export function keepInUse(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of: { readonly template: C.TemplateId; readonly version: number; readonly inUse: boolean },
): void {
  new Writing(state, tx, ctx, "template_used", of.template);
  runIn(
    tx,
    sql`UPDATE ${TEMPLATE_VERSION} SET in_use = ${of.inUse ? 1 : 0} WHERE template = ${of.template} AND version = ${of.version}`,
  );
}
/** Retires a template, for good, with why. */
export function keepRetired(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of: { readonly template: C.TemplateId; readonly why: Wording },
): void {
  const act = new Writing(state, tx, ctx, "template_retired", of.template);
  act.gives("why", of.why.words, of.why.drafted);
  runIn(tx, sql`UPDATE ${TEMPLATE} SET retired = ${act.act} WHERE template = ${of.template}`);
  followBundle(state, tx, ctx, of.template);
}
/** Keeps a review beside its version; `professional` is `null` for the member's own. */
export function keepReview(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  of: C.TemplateNamed & {
    readonly professional: {
      readonly named: string;
      readonly of: string | null;
      readonly credential: string | null;
    } | null;
    readonly asLawyer: boolean;
    readonly found: C.TemplateReview["found"];
    readonly looked: Wording;
    readonly whole: boolean;
    readonly says: Wording | null;
  },
): C.TemplateActId {
  // A starter one is its profile's, and no bundle of the team's: its digest tells it from a team's own.
  const bundle = of.digest === null ? of.template : null;
  const act = new Writing(state, tx, ctx, "reviewed", bundle);
  for (const [slot, words] of Object.entries(of.professional ?? {})) if (words !== null) act.gives(slot, words);
  act.gives("looked", of.looked.words, of.looked.drafted);
  if (of.says !== null) act.gives("says", of.says.words, of.says.drafted);
  add(tx, REVIEW, {
    act: act.act,
    bundle,
    template: of.template,
    version: of.version,
    digest: of.digest,
    own: of.professional === null ? 1 : 0,
    as_lawyer: of.asLawyer ? 1 : 0,
    found: of.found,
    whole: of.whole ? 1 : 0,
  });
  return act.act;
}
