// How a wizard of the team's begins: recorded by a member, or taken in from another team as a file.

import { act, field, form, layout, type Phrase, press, said, section, type View } from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { pageOf } from "./parts.ts";
import type { WizardsView } from "./seen.ts";
import { type Recording, walker } from "./walker.ts";

/** Begins a recording, at a screen or at the next that is opened. */
// canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
export const records = (screen: string | null, onto: Recording["onto"], label: Phrase): View =>
  press({
    key: "record",
    label,
    means: onto === null ? "screen.wizards.record-means" : "screen.wizards.record-again-means",
    icon: "wizard",
    does: () => walker.record(screen, onto),
  });

const FILE = "wizard-file";
/** More bytes than a file of another team's can have: `SCRIPT_LIMITS` has it at a million characters. */
const MOST = 4_000_001;
/** Takes another team's wizard in. Nobody is offered it until a member of this team has approved it. */
// canon:qb6wyp — A shared script is approved by the importing team before use
export const takingIn = ({ go }: WizardsView): View =>
  section(
    "screen.wizards.take-in",
    form(
      layout("note", said("screen.wizards.take-in-says")),
      field({ name: FILE, label: "screen.wizards.take-in-file", takes: { file: ".json,application/json" } }),
      layout(
        "acts",
        act(OPS.takeInScript, {
          args: ({ file }) => (file(FILE) === null ? { missing: "screen.wizards.take-in-needed" } : { file: "" }),
          first: async (_, { file }) => ({ file: (await file(FILE)?.slice(0, MOST).text()) ?? "" }),
          then: ({ written: { script } }) => go(pageOf(script)),
        }),
      ),
    ),
  );
