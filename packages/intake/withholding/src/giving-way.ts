// A document that gives way to a redacted copy of itself, in one act.
import { armCapture, fileDocument, readyFile } from "@civicsmith/intake-capture";
import { keptFiles } from "@civicsmith/intake-captured-files";
import { askHoldOf } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { COPY_FILING, evidenceOf, notMismatched, seenOf } from "./redacting.ts";
import { areWords, holdRefused, isIncomplete, remove } from "./removing.ts";
import { isSession, State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:tnxf4b — The removal of cited material is never silent
export const giveWayToCopy: typeof C.giveWayToCopy = async (withholding, ctx, given, file, also) => {
  const state = State.of(withholding);
  const { captureHold, fileHold, store, capturing, demandKnown } = state.given;
  const { document, ground, reason, removed } = given;
  if (!isSession(ctx)) throw new TypeError("withholding: a document gives way in a member's own call alone");
  const judge = () => {
    const seen = seenOf(state, ctx, document);
    if (seen === null) return refuse("document_unknown");
    if (isIncomplete(ground)) return refuse("ground_incomplete");
    if (ground.ground === "lawful_demand" && !demandKnown(ground.demandKind))
      throw new TypeError("withholding: no active profile lists the demand that a document gives way to");
    if (!areWords(ground, reason) || !areWords(ground, removed.reason))
      throw new TypeError("withholding: the words of a document that gives way can't be kept");
    if (seen.capture === null) throw new TypeError("withholding: a document that gives way holds no file");
    return accept({ seen, capture: seen.capture });
  };
  const first = judge();
  if (!first.ok) return first;
  const kept = await keptFiles(fileHold).keep(file, null);
  if (!kept.ok) return refuse(notMismatched(kept.code));
  if (kept.value.capture === first.value.capture)
    throw new TypeError("withholding: the copy that a document gives way to is the document's own file");
  const ready = await readyFile(captureHold, kept.value, null);
  if (!ready.ok) return refuse(ready.code);

  const over = { form: "bundle", bundle: document } as const;
  const done = await askHoldOf(store, { over, ground: ground.ground }, (hold) =>
    state.transact(ctx, (tx) => {
      const judged = judge();
      if (!judged.ok) return judged;
      const stopped = holdRefused(ground, hold);
      if (stopped !== null) return refuse(stopped);
      const { seen, capture } = judged.value;
      const filed = fileDocument(captureHold, tx, ctx, ready.value, {
        ...COPY_FILING,
        // The document's name goes with it.
        name: null,
        mediaType: seen.mediaType,
        observed: {
          route: "redacted",
          original: capture,
          originalDocument: document,
          made: "here",
          madeBy: ctx.caller,
          madeAt: state.instant(),
          removed: [removed],
        },
        evidence: evidenceOf(state, ctx, document, capture),
        weighing: seen.weighing,
        limitedTo: "as_source",
        // Bytes that the team holds openly already need no second home, and their readers aren't told of this one.
        heldOpenly: "answer",
        copy: { withheld: [removed], made: "here", leftOut: [] },
      });
      // Every arrival of the document is kept from the caller, so its copy can't state what it was made from.
      if (!filed.ok && filed.code === "document_unknown") return refuse(filed.code);
      const copy = must(filed, "the filing of the copy that a document gives way to").document;
      also(tx, copy);
      const { underHold } = remove(state, tx, ctx, { document, ground, reason }, hold);
      return accept({ copy, underHold });
    }),
  );
  if (done.ok) await armCapture(capturing);
  return done;
};
