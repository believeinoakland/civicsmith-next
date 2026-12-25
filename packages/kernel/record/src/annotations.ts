// Annotations, held inside their target: added pending without promoting it, and addressed beside, never edited.
import {
  type AnnotationId,
  composeAnnotationId,
  type Id,
  instantAt,
  type Outcome,
  parseReadSlug,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type {
  Annotation,
  AnnotationAddressed,
  AnnotationEmpty,
  AnnotationHeld,
  AnnotationUnknown,
  BundleUnknown,
  RecordHold,
  ResponseMissing,
  TypeNotOwned,
} from "../contract.ts";
import { flagDependents } from "./cascade.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { annotationRows } from "./reads.ts";
import { ADDRESSINGS, ANNOTATIONS } from "./tables.ts";
import { isReason } from "./words.ts";
import { AUTHORED, add, feed, liveOf, writeReach } from "./write.ts";

// canon:td726h — An annotation's states
// canon:frq7dw — Writing an annotation does not promote its target
// canon:04ms2j — An annotation is identified by its instant and its author
export function annotate(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  target: Id<string>,
  text: string,
): Outcome<Annotation, BundleUnknown | TypeNotOwned | AnnotationEmpty | AnnotationHeld> {
  const hold = Hold.of(given);
  const reach = writeReach(hold, tx, ctx);
  const live = liveOf(hold, reach, ctx, target);
  if (live === null) return refuse("bundle_unknown");
  if (hold.typeOf(live.row.type) === null) return refuse("type_not_owned");
  if (!isReason(text)) return refuse("annotation_empty");
  const author = parseReadSlug(ctx.caller);
  if (!author.ok) throw new TypeError("record: an annotation's author is named as a slug is");
  const now = hold.kernel.clock.now();
  const at = instantAt(now, "millisecond");
  const id = composeAnnotationId({ target, at: instantAt(now, "second"), author: author.value });
  if (annotationRows(reach, { id }).length > 0) return refuse("annotation_held");
  add(reach, ANNOTATIONS, { id, bundle: target, project: reach.project, by_actor: ctx.caller, at, text });
  feed(
    reach,
    ctx,
    { bundle: target, type: live.row.type, change: "annotated", entry: id, writer: AUTHORED },
    live.row.version,
    at,
  );
  return accept(Object.freeze({ id, target, by: ctx.caller, at, text, state: "pending", response: null }));
}

// canon:jzbc4v — Addressing an annotation records the response, when and by whom
// canon:ddrzt8 — An annotation is never edited or deleted
// canon:aef3q8 — What sets off a cascade
export function addressAnnotation(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  annotation: AnnotationId,
  response: string,
  substantive: boolean,
): Outcome<
  { readonly annotation: Annotation; readonly flagged: readonly Id<string>[] },
  AnnotationUnknown | TypeNotOwned | AnnotationAddressed | ResponseMissing
> {
  const hold = Hold.of(given);
  const reach = writeReach(hold, tx, ctx);
  const [held] = annotationRows(reach, { id: annotation });
  const live = held === undefined ? null : liveOf(hold, reach, ctx, held.target);
  if (held === undefined || live === null) return refuse("annotation_unknown");
  if (hold.typeOf(live.row.type) === null) return refuse("type_not_owned");
  if (held.state === "addressed") return refuse("annotation_addressed");
  if (!isReason(response)) return refuse("response_missing");
  const at = instantAt(hold.kernel.clock.now(), "millisecond");
  add(reach, ADDRESSINGS, {
    annotation,
    bundle: held.target,
    project: reach.project,
    response,
    substantive: substantive ? 1 : 0,
    at,
    by_actor: ctx.caller,
  });
  feed(
    reach,
    ctx,
    { bundle: held.target, type: live.row.type, change: "annotation_addressed", entry: annotation, writer: AUTHORED },
    live.row.version,
    at,
  );
  const flagged = substantive
    ? flagDependents(hold.kernel, reach, ctx, { cause: "substantive_annotation", source: held.target }, at).flagged
    : [];
  return accept({
    annotation: Object.freeze({
      ...held,
      state: "addressed",
      response: Object.freeze({ response, substantive, at, by: ctx.caller }),
    }),
    flagged,
  });
}
