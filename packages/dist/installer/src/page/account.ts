// The pages between Cloudflare and the install: which account, what it holds already, and whether it is ready.
import {
  called,
  field,
  form,
  heading,
  identifier,
  layout,
  linkBeside,
  list,
  loading,
  row,
  section,
  strong,
  tag,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import type {
  Checked,
  CheckLine,
  CheckName,
  Copy,
  Cost,
  Finished,
  LimitName,
  PermissionReason,
} from "../../contract.ts";
import { shortNameFault } from "../cloudflare/names.ts";
import { PERMISSIONS } from "../permission.ts";
import type { Flow, State } from "./flow.ts";
import { back, button, faultSaid, line, lines, type Own, own, says } from "./parts.ts";

const leaves = (flow: Flow): View => button("leave", "leave-means", () => flow.leaves(), { tone: "quiet" });

// ---- which account ----

export function accounts(flow: Flow, { looked, fault }: State): ViewPart {
  const again = button("accounts.again", "accounts.again-means", () => flow.looksAnew(), { tone: "primary" });
  const isOneOfSeveral = looked !== null && looked.accounts.length > 1;
  const saysOf = looked === null ? says("accounts.looking") : isOneOfSeveral ? says("accounts.says") : null;
  const head = heading(own("purpose"), own("accounts.heading"), saysOf);
  if (fault !== null) return [head, faultSaid(fault), layout("acts", again, leaves(flow))];
  if (looked === null) return [head, loading];
  if (looked.accounts.length === 0) return [head, line("accounts.none"), layout("acts", again, back(flow, "allow"))];
  return [
    head,
    layout(
      "sheet",
      ...looked.accounts.map(({ account, copies }) =>
        row({
          key: account.id,
          words: strong(called(account.name)),
          // The button stands beneath: an account's name is often long, as an email address is, and is in it again.
          says:
            copies === null
              ? says("accounts.hidden")
              : layout(
                  "acts",
                  button("accounts.use", "accounts.use-means", () => flow.uses(account), {
                    ...{ tone: "primary", key: account.id, values: { name: account.name } },
                  }),
                ),
        }),
      ),
    ),
    layout("acts", again, leaves(flow)),
  ];
}

/** The way to another account, where the sign-in reaches several, or for an update where several hold such a copy. */
const others = (flow: Flow, { looked, kept }: State): ViewPart =>
  looked !== null && (kept.does === "update" ? flow.updatable : looked.accounts).length > 1
    ? button("accounts.other", "accounts.other-means", () => flow.goes("accounts"), { tone: "quiet" })
    : null;

// ---- what it holds already ----

const teamOf = ({ team }: Copy): View =>
  !team.known ? says("held.team-unknown") : team.value === null ? says("held.no-team") : called(team.value);

function copySaid(flow: Flow, copy: Copy): View {
  const { name, address, version, finished, begun } = copy;
  const isUpdating = begun?.known === true && begun.value.do === "update";
  const canGoOn = begun?.known === true && begun.value.do === "install";
  return layout(
    "stack",
    layout(
      "sheet",
      row({
        words: strong(identifier(name)),
        end: tag(own(finished ? "held.finished" : "held.unfinished"), { as: finished ? "good" : "attention" }),
        beneath: [
          teamOf(copy),
          version.known ? says("held.release", { version: version.value }) : says("held.release-unknown"),
          address === null ? says("held.no-address") : identifier(address),
        ],
      }),
    ),
    isUpdating ? layout("note", says("held.updating")) : null,
    begun?.known === false ? layout("note", says(`held.begun-${begun.why === "silent" ? "silent" : "unread"}`)) : null,
    layout(
      "acts",
      canGoOn
        ? button("held.go-on", "held.go-on-means", () => flow.goesOnWith(copy), {
            ...{ tone: "primary", key: `go ${name}`, values: { name } },
          })
        : null,
      finished || isUpdating
        ? button("held.update", "held.update-means", () => flow.opensUpdate(name), {
            ...{ key: `update ${name}`, values: { name } },
          })
        : null,
      button("held.remove", "held.remove-means", () => flow.seesRemoval(name), {
        ...{ key: `remove ${name}`, values: { name } },
      }),
    ),
  );
}

// canon:j1cn7z — An account that already holds a Civicsmith is a supported install situation
// canon:3xrp5p — What the founder is told and offered when the account already holds a copy
export const held = (flow: Flow, state: State): ViewPart => [
  flow.copies.length === 0
    ? heading(own("purpose"), own("held.none"), says("held.none-says"))
    : heading(own("purpose"), own("held.heading"), says("held.says")),
  faultSaid(state.fault),
  layout("stack", ...flow.copies.map((copy) => copySaid(flow, copy))),
  flow.copies.length === 0 ? null : layout("note", says("held.ask-first")),
  section(own(flow.copies.length === 0 ? "removed.install" : "held.alongside"), [
    flow.copies.length === 0 ? null : line("held.alongside-says"),
    layout(
      "acts",
      flow.copies.length === 0
        ? button("removed.install", "removed.install-means", () => flow.alongside(), { tone: "primary" })
        : button("held.alongside", "held.alongside-means", () => flow.alongside()),
      others(flow, state),
      leaves(flow),
    ),
  ]),
];

// ---- whether it is ready ----

const ROOM: Readonly<Record<LimitName, Own>> = {
  workers: "check.room-workers",
  classes: "check.room-classes",
  schedules: "check.room-schedules",
  gateways: "check.room-gateways",
};
const isLimit = (what: string | null): what is LimitName => what !== null && Object.hasOwn(ROOM, what);
const reasonOf = (what: string | null): PermissionReason | null =>
  PERMISSIONS.find(({ why }) => why === what)?.why ?? null;

/** What is said of a program that has a name of the installer's own. */
const foreign = (name: string): View => lines(says("check.foreign"), identifier(name));

/** What a line that isn't ready says. */
function notReady({ check, what }: CheckLine, isUpdate: boolean): ViewPart {
  if (check === "name" && isUpdate)
    return what === null ? says("update.name-not") : lines(says("update.name-taken"), identifier(what));
  if (check === "room") return says(isLimit(what) ? ROOM[what] : "check.room-workers");
  if (check === "sign_in") {
    const why = reasonOf(what);
    return lines(says("check.sign_in-not"), why === null ? null : says(`allow.${why}`));
  }
  if (check === "name" && what !== null) return lines(says("check.name-taken"), identifier(what));
  if (check === "alone" && what !== null) return foreign(what);
  return lines(says(`check.${check}-not`), check === "parts" && what !== null ? identifier(what) : null);
}

/** A short name like the one given that is free, as far as the account's copies tell, or `null`. */
export function freeName(name: string, copies: readonly Pick<Copy, "name">[]): string | null {
  for (let more = 2; more < 10; more += 1) {
    const other = `${name}-${more}`;
    if (shortNameFault(other) === null && !copies.some((copy) => copy.name === other)) return other;
  }
  return null;
}

/** What puts a line right from here, `null` where only Cloudflare's page does. */
function mendOf(flow: Flow, state: State, { check }: CheckLine): ViewPart {
  if (check === "sign_in")
    return layout(
      "acts",
      button("check.sign_in-ask", "allow.go-means", () => flow.asksPermission()),
    );
  if (check === "name" && state.kept.does === "update") return null;
  if (check === "name") {
    const free = freeName(state.kept.name, flow.copies);
    return layout(
      "acts",
      free === null
        ? null
        : button("check.name-use", "check.name-use-means", () => flow.renames(free), { values: { name: free } }),
      button("check.name-change", "back-means", () => flow.goes("choices"), { tone: "quiet" }),
    );
  }
  if (check !== "address") return null;
  const isRefused = state.fault !== null && state.fault !== "unreached" && state.fault.code === "address_name_refused";
  return form(
    field({
      name: "address",
      label: own("check.address-label"),
      help: own("check.address-help"),
      takes: "line",
      starts: state.kept.name,
    }),
    isRefused ? line("check.address-refused") : null,
    layout("note", says("check.address-warns")),
    layout(
      "acts",
      button("check.address-use", "check.address-use-means", (given) =>
        flow.namesAddress(given.typed("address").trim()),
      ),
    ),
  );
}

const TITLES: Readonly<Record<CheckName, Own>> = {
  ...{ sign_in: "check.sign_in", plan: "check.plan", payment: "check.payment", containers: "check.containers" },
  ...{ room: "check.room", name: "check.name", address: "check.address", parts: "check.parts" },
  ...{ held: "check.held", alone: "check.alone" },
};
const IS = {
  ready: { word: "check.ready", as: "good" },
  not_ready: { word: "check.not-ready", as: "attention" },
  undetermined: { word: "check.unknown", as: "plain" },
} as const satisfies Record<CheckLine["is"], unknown>;

// canon:r67dz0 — The installer handles every unready condition in its own interface
function lineSaid(flow: Flow, state: State, one: CheckLine): View {
  const { check, is, what, at } = one;
  const { word, as } = IS[is];
  const isNot = is === "not_ready";
  const isUpdate = state.kept.does === "update";
  return row({
    key: `${check} ${what ?? ""}`,
    words: strong(says(TITLES[check])),
    end: tag(own(word), { as }),
    says: layout(
      "stack",
      isNot
        ? notReady(one, isUpdate)
        : check === "plan" && what !== null
          ? foreign(what)
          : is !== "ready"
            ? says("check.unknown-says")
            : says(check === "name" && isUpdate ? "update.name-ready" : `check.${check}-ready`),
      isNot && at !== null ? layout("acts", linkBeside(at, says("check.open"), { as: "button" })) : null,
      isNot ? mendOf(flow, state, one) : null,
    ),
  });
}

const costSaid = ({ of, dollars, gigabytes, at }: Cost): View =>
  lines(
    says(`check.cost-${of}`, {
      ...(dollars === null ? {} : { dollars }),
      ...(gigabytes === null ? {} : { gigabytes }),
    }),
    linkBeside(at, says("check.cost-price")),
  );

/** What a copy is without, each with what the team then can't do. */
// canon:th776m — An absent member is stated, per member, at install and at update, never silently, with a named consequence
export const missingSaid = ({ without, unbound }: Pick<Finished, "without" | "unbound">): readonly View[] => [
  ...without.flatMap(({ member, why }) =>
    member in LACKS
      ? [
          row({
            key: member,
            words: strong(says(`part.${member}`)),
            says: lines(says(`lacks.${member}`), says(`why.${why}`)),
          }),
        ]
      : [],
  ),
  // What was declined is one thing, whichever programs lack it.
  ...[...new Set(unbound.map(({ why }) => why))].map((why) => row({ key: why, words: says(`unbound.${why}`) })),
];
const LACKS: Readonly<Record<Finished["without"][number]["member"], true>> = {
  ...{ agent: true, "ai-tester": true, "archive-worker": true, browser: true, "file-scanner": true },
  ...{ keyholder: true, "ocr-worker": true, "pdf-worker": true, "sheet-worker": true },
};

function found(flow: Flow, state: State, checked: Checked): ViewPart {
  const { lines, ready, costs, left, strange } = checked;
  const missing = missingSaid(checked);
  return [
    layout("sheet", ...lines.map((one) => lineSaid(flow, state, one))),
    layout("note", says(ready ? "check.all-ready" : state.kept.does === "update" ? "update.not-all" : "check.not-all")),
    ...left.map((name) => layout("note", says("check.left", { name }))),
    strange.length === 0 ? null : layout("note", says("check.strange"), list(strange.map((name) => identifier(name)))),
    section(own("check.costs"), [list(costs.map(costSaid)), layout("note", says("check.cost-included"))]),
    missing.length === 0 ? null : section(own("check.without"), layout("sheet", ...missing)),
  ];
}

// canon:qzd3j9 — Check my account: every check the install will make, run at once, creating nothing that stays
// canon:z726fp — "Install now" is offered only when every line is ready; the install's own stops are the second line of defense
export function check(flow: Flow, state: State): ViewPart {
  const { kept, checked, fault } = state;
  const isAddress = fault !== null && fault !== "unreached" && fault.code === "address_name_refused";
  const checks = (word: "check.press" | "check.again", tone?: "primary"): View =>
    button(word, "check.press-means", () => flow.check(), tone === undefined ? {} : { tone });
  const isUpdate = kept.does === "update";
  const runs = flow.copies.find(({ name }) => name === kept.name)?.version;
  return [
    heading(own(isUpdate ? "update.purpose" : "purpose"), own("check.heading"), says("check.says")),
    layout("note", says("check.in-account", { account: kept.account?.name ?? "", name: kept.name })),
    isUpdate
      ? layout(
          "note",
          runs?.known === true
            ? says("update.from", { before: runs.value, version: kept.version ?? "" })
            : says("update.from-unknown", { version: kept.version ?? "" }),
        )
      : null,
    isAddress ? null : faultSaid(fault),
    checked === null ? null : found(flow, state, checked),
    layout(
      "acts",
      checked?.ready === true
        ? isUpdate
          ? button("update.install", "update.install-means", () => flow.install(), { tone: "primary" })
          : button("check.install", "check.install-means", () => flow.install(), { tone: "primary" })
        : null,
      checked === null
        ? checks("check.press", "primary")
        : checks("check.again", checked.ready ? undefined : "primary"),
      isUpdate && (fault !== null || checked?.ready === false)
        ? button("update.open", "update.open-means", () => flow.opensInstaller(), { tone: "quiet" })
        : null,
      back(flow, isUpdate ? "update" : "choices"),
      others(flow, state),
      leaves(flow),
    ),
  ];
}
