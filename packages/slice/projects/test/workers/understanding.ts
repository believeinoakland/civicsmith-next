// Stands in for `slice/understanding` until it has its code.
import type { World } from "./world.ts";

export const understandingOf = (here: {
  readonly notes: Record<string, { by: string; text: string }>;
  readonly causes: Map<string, readonly unknown[]>;
  readonly moved: { position: number; did: string; question: string }[];
}) => ({
  causesOn: async (_ctx: unknown, question: string) => ({
    ok: true,
    value: { question, causes: here.causes.get(question) ?? [], unread: [] },
  }),
  noteToShare: (ctx: { caller: string }, note: string) => {
    const held = here.notes[note];
    return held?.by === ctx.caller ? { ok: true, value: { text: held.text } } : { ok: false, code: "note_unknown" };
  },
  workServes: () => null,
  understandingChangedAfter: (after: number | null, limit: number) => {
    const changes = here.moved.filter(({ position }) => position > (after ?? 0)).slice(0, limit);
    return { changes, next: changes.at(-1)?.position ?? after };
  },
});
export type { World };
