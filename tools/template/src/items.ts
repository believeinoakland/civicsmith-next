// What members are told: that a note is open. An item is derived at each reading, under the caller's own sight.
import { declareItemKind, type ItemProducerSpec, type ItemRef } from "@civicsmith/kernel-notice";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, settleNote } from "./declare.ts";
import { orderAfter, positionAt, type State, seen } from "./state.ts";
import { NOTE, WORDS } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

const OPEN = must(
  declareItemKind<C.NoteCode>({
    owner: PACKAGE_NAME,
    name: "open_note",
    // Never given to another kind: what members did with items is kept under it.
    id: "template-1",
    aboutBody: false,
    machineWork: false,
    says: ["note_open"],
    class: "to_do",
    resolves: [settleNote],
  }),
  "the kind of item for an open note",
);
export const NOTES_ITEMS: typeof C.NOTES_ITEMS = Object.freeze([OPEN] as const);

const LIST = "items";
export const producer = (state: State): ItemProducerSpec => ({
  name: "notes",
  raises: NOTES_ITEMS,
  async read(ctx, after, limit) {
    const from = orderAfter(state, LIST, after, 0);
    if (!from.ok) return refuse(from.code as string as ForeignCode);
    const found = state
      .rows(
        sql`SELECT a.*, w.words FROM ${NOTE} a LEFT JOIN ${WORDS} w ON w.note = a.note WHERE a.state = 'open' AND a.n > ${from.value} ORDER BY a.n`,
      )
      .flatMap((row) => seen(state, ctx, row) ?? []);
    const page = found.slice(0, limit);
    const last = page.at(-1);
    return accept({
      items: page.map((one) => {
        const subject: ItemRef = { kind: "note", id: one.note };
        const code = { code: "note_open", values: { words: one.words } } as const;
        return {
          kind: OPEN,
          key: one.note,
          subject: { ...subject, title: null },
          instances: [],
          case: one.project === null ? null : { kind: "project" as const, id: one.project as never },
          summary: code,
          detail: code,
          basis: { rests: [{ kind: "document", id: one.document }], derivation: null },
          door: null,
          options: [],
          raised: { at: one.at },
          deadline: null,
          addressed: "nobody_yet" as const,
        };
      }),
      next: found.length > limit && last !== undefined ? positionAt(state, LIST, last.n) : null,
    });
  },
});
