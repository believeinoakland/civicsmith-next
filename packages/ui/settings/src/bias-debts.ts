// Work made under an earlier lens: what waits for somebody's word on whether the change bears on it, settling it with a
// reason, and what was settled. It is disclosed to readers either way, and blocks nothing.

import { codeWord } from "@civicsmith/edge-words";
import type { BiasDebt, LensStamp } from "@civicsmith/slice-bias";
import {
  act,
  called,
  empty,
  fold,
  identifier,
  layout,
  moment,
  type Reading,
  row,
  said,
  section,
  state,
  strong,
  thing,
  together,
  undetermined,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { BiasView, Debts } from "./bias-seen.ts";
import { OPS } from "./ops.ts";
import { asked, line, memberNamed, space, turning } from "./parts.ts";

/** The kinds of work that are made under a lens, as a member would call them. */
const WORK = { ai_run: "screen.bias.work-run", finding: "screen.bias.work-finding" } as const;
const isWork = (kind: string): kind is keyof typeof WORK => kind in WORK;
const workNamed = ({ kind, id }: { readonly kind: string; readonly id: string }): View =>
  together(isWork(kind) ? said(WORK[kind]) : identifier(kind), space, identifier(id));

const lensSaid = ({ lens }: LensStamp): View =>
  lens.inForce === true
    ? identifier(lens.fingerprint)
    : lens.inForce === false
      ? said("screen.bias.no-lens")
      : undetermined(said("screen.bias.words-gone"));

/** How the two lenses differ, by how many statements came, went and changed. */
const difference = ({ difference: between }: BiasDebt): View =>
  between === null
    ? undetermined(said("screen.bias.words-gone"))
    : said({
        key: "screen.bias.difference",
        values: { added: between.added.length, removed: between.removed.length, changed: between.changed.length },
      });

const projectOf = ({ given, each }: Debts, project: string): View => {
  const at = [...new Set(given.items.flatMap((one) => (one.project === null ? [] : [one.project as string])))];
  const standing = each[at.indexOf(project)];
  const name = standing?.is === "read" ? called(standing.value.name) : said("screen.held.a-project");
  return thing({ kind: "project", id: project, name, card: [name] });
};

/** Who settled it, or what did, each time. */
// canon:tqsw90 — Three recorded acts settle a bias debt, and none clears it silently
const settlements = ({ settlements: all }: BiasDebt): View =>
  layout(
    "sheet",
    ...all.map((one) =>
      row({
        key: one.at,
        mark: withIcon("accepted"),
        words: strong(said(codeWord("bias", one.settled))),
        beneath: line(
          one.settled === "resolved" ? memberNamed(one.by) : null,
          moment(one.at),
          one.settled === "rerun" && one.by !== null ? workNamed(one.by) : null,
        ),
        says: one.settled === "resolved" ? written(one.reason) : null,
      }),
    ),
  );

/** Whether it is the member's to settle: one it goes to, an administrator, or anybody where it goes to nobody. */
// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
const isTheirs = ({ me }: BiasView, { to }: BiasDebt): boolean =>
  me !== null && (me.administrator || to.length === 0 || to.includes(me.member));

const debtRow = (view: BiasView, all: Debts, debt: BiasDebt): View => {
  const { product, project, now, to, open } = debt;
  const { lens } = now;
  return row({
    key: `${product.kind}-${product.id}`,
    mark: withIcon(open ? "flagged" : "accepted"),
    words: [strong(workNamed(product)), project === null ? null : [called(" · "), projectOf(all, project)]],
    beneath: line(
      together(said("screen.bias.made-under"), space, lensSaid(debt.then), called(", "), moment(debt.raisedAt)),
      together(said("screen.bias.now"), space, lensSaid(now)),
    ),
    says: together(
      layout("small", said("screen.bias.the-change"), space, difference(debt)),
      open && to.length > 0
        ? layout(
            "small",
            said("screen.bias.goes-to"),
            space,
            ...to.map((one, index) => [index === 0 ? null : called(", "), memberNamed(one)]),
          )
        : null,
      debt.settlements.length === 0 ? null : fold("record", "screen.bias.show-record", settlements(debt)),
      open && lens.inForce !== null && isTheirs(view, debt)
        ? act(OPS.resolveBiasDebt, {
            label: "screen.bias.settle",
            args: ({ reason }) => ({
              kind: product.kind,
              id: product.id,
              now: lens.inForce ? lens.fingerprint : null,
              reason,
            }),
          })
        : null,
    ),
  });
};

const listed = (view: BiasView, reading: Reading<Debts>, open: boolean): View => {
  const { memory, remember } = view;
  return state(reading, (all) =>
    together(
      all.given.items.length === 0
        ? empty(open ? "screen.bias.debts-none" : "screen.bias.settled-none")
        : layout("sheet", ...all.given.items.map((debt) => debtRow(view, all, debt))),
      open
        ? turning("debts", memory.debtsTurned, all.given.next, (debtsTurned) => remember({ debtsTurned }))
        : turning("settled", memory.settledTurned, all.given.next, (settledTurned) => remember({ settledTurned })),
    ),
  );
};

// canon:gsevcv — When a lens changes, existing work carries bias debt
export const earlier = (view: BiasView): View =>
  together(
    layout("note", said("screen.bias.earlier-says")),
    section(
      "screen.bias.debts",
      together(listed(view, asked(view.readings.debts), true), layout("small", said("screen.bias.settle-says"))),
    ),
    section("screen.bias.settled", listed(view, asked(view.readings.settled), false)),
  );
