// What `slice/filing-templates` is told of a text that a template is made from: its latest approved version, and who had a
// hand in it, each by the sight of the call.
import type { Id } from "@civicsmith/kernel-grammar";
import type { TextsReader } from "@civicsmith/slice-filing-templates";
import { textSeen } from "./eyes.ts";
import { approvalsHeld, said, versionsHeld } from "./held.ts";
import { isApprovalGood } from "./standing.ts";
import type { State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export const textsReader = (state: State): TextsReader => ({
  // What was expunged is made into nothing again, and is approved no more.
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  approved: (ctx, id) => {
    state.moved();
    const seen = textSeen(state, ctx, id);
    if (seen === null) return refuse("text_unknown", { items: [id as Id<string>] });
    const { text, purpose } = seen.text;
    const approvals = approvalsHeld(state, text);
    const versions = versionsHeld(state, text);
    const approved = versions.findLast(
      (of) =>
        approvals.some((one) => isApprovalGood(state, one, of)) &&
        (said(state, of.act, "words")?.words ?? null) !== null,
    );
    if (approved === undefined) return refuse("not_approved", { items: [text] });
    const { version } = approved;
    const starterBorn = versions.some((one) => one.version <= version && one.starterBorn);
    return accept({ text, version, purpose: purpose.for, starterBorn });
  },
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  wrote: (ctx, id, version) => {
    state.moved();
    const seen = textSeen(state, ctx, id);
    if (seen === null || seen.eyes.tells(seen.text.text)) return null;
    return versionsHeld(state, id)
      .filter((one) => one.version <= version)
      .map(({ by, template }) => ({ by, template }));
  },
});
