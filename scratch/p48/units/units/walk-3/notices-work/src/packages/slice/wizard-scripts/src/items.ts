// What members are told: that a script in use is broken. An item is worked out at each reading and kept nowhere, so it
// ends by itself once the script is whole again.
import { declareItemKind, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, retireScript, reviseScript, SCRIPT_TARGET, useScript } from "./declare.ts";
import { firstBreak, known } from "./judge.ts";
import { bodyOf, type State, standing, standingOf } from "./state.ts";
import { STANDING } from "./tables.ts";
import { accept, must } from "./values.ts";

const BROKEN = must(
  declareItemKind<C.ScriptItemCode>({
    owner: PACKAGE_NAME,
    name: "wizard_broken",
    // Never given to another kind: what members did with items is kept under it.
    id: "wizard-scripts-1",
    aboutBody: false,
    machineWork: false,
    says: ["wizard_broken", "broken_since_unknown"],
    class: "to_do",
    resolves: [reviseScript, useScript, retireScript],
  }),
  "the kind of item for a broken wizard",
);
export const SCRIPT_ITEMS: typeof C.SCRIPT_ITEMS = Object.freeze([BROKEN] as const);

// canon:33gkza — A required wizard that fails blocks the release; a broken optional one is withdrawn until fixed
export const producer = (state: State): ItemProducerSpec => ({
  name: "wizard_scripts",
  raises: SCRIPT_ITEMS,
  async read(ctx, after, limit) {
    // Nobody else is offered the acts that a script is judged by, so every script would read as broken.
    if (ctx.class !== "interface" || ctx.session === null || ctx.away) return accept({ items: [], next: null });
    const there = known(state, ctx);
    const from = after === null ? -1 : (standingOf(state, after)?.begun ?? -1);
    const rows = state.rows(
      sql`SELECT * FROM ${STANDING} WHERE in_use IS NOT NULL AND begun > ${from} ORDER BY begun LIMIT ${limit + 1}`,
    );
    const page = rows.slice(0, limit);
    const items = page.flatMap((row) => {
      const { script, inUse } = standing(row);
      const body = inUse === null ? null : bodyOf(state, script, inUse);
      const step = body === null ? null : firstBreak(there, body);
      if (body === null || step === null) return [];
      const subject = { kind: SCRIPT_TARGET, id: script };
      const words = { code: "wizard_broken", values: { name: body.name, step } } as const;
      const by = String(row.used_by) as typeof ctx.caller;
      return [
        {
          kind: BROKEN,
          key: `${script}:${inUse}`,
          subject: { ...subject, title: body.name },
          instances: [],
          case: null,
          summary: words,
          detail: words,
          basis: { rests: [subject], derivation: null },
          door: null,
          options: [],
          raised: { at: null, why: "broken_since_unknown" as const },
          deadline: null,
          addressed: state.given.activeMember(by) ? ([{ to: "member", member: by }] as const) : ("nobody_yet" as const),
        },
      ];
    });
    const last = page.at(-1);
    return accept({ items, next: rows.length > limit && last !== undefined ? String(last.script) : null });
  },
});
