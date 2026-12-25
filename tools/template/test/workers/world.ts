// The world of this package's tests: what it rests on, started by the shared starters, and itself over it. A slice's own
// is as short as this one.
import { registerRestingReader } from "@civicsmith/intake-withholding";
import { bindQuestionOpener } from "@civicsmith/slice-citing";
import type { CasesEnv } from "@civicsmith/workers-test/cases";
import { world as begin, starter, value } from "@civicsmith/world";
import { withholdingOf } from "@civicsmith/world/intake-capture";
import { inquiriesOf } from "@civicsmith/world/slice-inquiry";
import { NOTES_ITEMS, NOTES_PACKAGE, restingReader, startNotes } from "../../contract.ts";

export const notesOf = starter("template", (w) => {
  const own = w.holds(NOTES_PACKAGE);
  const notes = value(
    startNotes({
      store: own.store,
      ops: own.ops,
      record: own.record(),
      scheduler: own.scheduler,
      items: own.items(NOTES_ITEMS),
      withholding: withholdingOf(w),
      opener: value(bindQuestionOpener(inquiriesOf(w), NOTES_PACKAGE.name)),
      contribute: w.authority.contribute,
      position: w.authority.position,
      clock: w.clock,
      randomness: w.randomness,
    }),
  );
  value(registerRestingReader(withholdingOf(w), NOTES_PACKAGE.name, restingReader(notes)));
  return notes;
});

export function world(state: DurableObjectState, env: CasesEnv) {
  const w = begin(state, env, { resting: [NOTES_PACKAGE.name] });
  notesOf(w);
  return w;
}
