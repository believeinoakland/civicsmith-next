// What restore puts before members: to every administrator, each letting in of one by whoever holds the hosting account.
import {
  declareItemKind,
  type Item,
  type ItemKind,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { FirstInNamedCode, LetInNotice } from "../contract.ts";
import { FIRST, namingsBefore } from "./let-in.ts";
import { accept, must, refuse } from "./outcome.ts";
import type { RestoreState } from "./state.ts";
import { PACKAGE_NAME } from "./tables.ts";

const NAME = "first_in_named";

// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
export const FIRST_IN_NAMED: ItemKind<FirstInNamedCode> = must(
  declareItemKind<FirstInNamedCode>({
    owner: PACKAGE_NAME,
    name: NAME,
    id: "restore-1",
    class: "noticed",
    setAside: false,
    aboutBody: false,
    machineWork: false,
    says: ["named", "entered", "reason_given"],
  }),
  `the kind of item ${NAME}`,
);
export const RESTORE_ITEMS = Object.freeze([FIRST_IN_NAMED] as const);

function namedItem(n: number, { export: id, member, at, by, reason, entered }: LetInNotice): Item {
  const on: ItemRef = id === null ? { kind: "letting_in", id: String(n) } : { kind: "restoration", id };
  const values = { member, by, at, reason, entered };
  return {
    kind: FIRST_IN_NAMED,
    key: `${id ?? "at_work"}:${n}`,
    subject: { ...on, title: null },
    instances: [],
    // canon:zxe8k8 — An item about the team's own installation sits under "Your team's Civicsmith", never under "no case"
    case: "installation",
    summary: { code: entered === null ? "named" : "entered", values },
    detail: { code: "reason_given", values },
    basis: { rests: [on], derivation: null },
    door: null,
    options: [],
    raised: { at },
    deadline: null,
    addressed: [{ to: "administrators" }],
  };
}

// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
export const producerOf = (state: RestoreState): ItemProducerSpec => ({
  name: NAME,
  raises: [FIRST_IN_NAMED],
  read: async (ctx, after, limit) => {
    // A position is the place of the last naming answered.
    if (after !== null && !/^[1-9]\d{0,14}$/.test(after)) return refuse("position_unknown" as string as ForeignCode);
    if (ctx.class !== "interface" || ctx.session === null || !ctx.sight.administers)
      return accept({ items: [], next: null });
    const found = namingsBefore(state, after === null ? FIRST : Number(after), limit + 1);
    const page = found.slice(0, limit);
    return accept({
      items: page.map(({ n, notice }) => namedItem(n, notice)),
      next: found.length > limit ? String(page.at(-1)?.place) : null,
    });
  },
});
