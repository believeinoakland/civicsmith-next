// AI providers, as a whole: how the team's AI stands, what waits for the reader, the accounts in the order they are used,
// and every AI there is.

import {
  type Ask,
  called,
  fold,
  heading,
  layout,
  link,
  look,
  moment,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type AnyAccount, accountRow, isWhole, onOff, removedShown } from "./accounts.ts";
import { accountOf, askWaits, attentionShown, standingsOf, type Waits } from "./attention.ts";
import { beyondList, catalogShown, listStands } from "./listed.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, type Catalog, type Known, line, planNamed } from "./parts.ts";

type Reads = {
  readonly ai: Answer<"ownersAi">;
  readonly catalog: Catalog;
  readonly waits: Waits;
};
type Memory = {
  /** What became of the account removed last. */
  readonly removed: { readonly name: string; readonly answer: Answer<"removeAccount"> } | null;
};
type Providers = ScreenView<Reads, Memory>;
type TeamsAi = Reads["ai"];

const administers = ({ me }: Providers): boolean => me?.administrator === true;

/** What the reader is told in place of what couldn't be read of the list: every AI and plan is then named by its id. */
const knownOf = ({ readings: { catalog, waits }, liking }: Providers): Known => ({
  catalog: catalog.is === "read" ? catalog.value : null,
  language: liking.language,
  projects: waits.is === "read" ? standingsOf(waits.value) : [],
});

/** The team's accounts, in the order they are used. */
const inOrder = ({ accounts, order }: TeamsAi): readonly AnyAccount[] =>
  order.accounts.flatMap((id) => accounts.filter(({ account }) => account === id));

// ---- how things stand ----

/** Which accounts are on, in order, and which of their providers doesn't answer as it should. */
function stands(ai: TeamsAi): View {
  const accounts = inOrder(ai);
  const on = accounts.filter((one) => one.on);
  const troubled = on.filter((one) => isWhole(one) && one.health.state !== "answering");
  const known = on.length > 0 && on.every(isWhole);
  return layout(
    "sheet",
    on.length === 0
      ? row({ mark: withIcon("undetermined"), words: said("screen.ai-providers.none-on"), end: onOff(false) })
      : row({
          mark: withIcon("accepted"),
          words: said({
            key: "screen.ai-providers.on",
            values: { order: on.map(({ name }) => name).join(", ") },
          }),
          end: onOff(true),
        }),
    ...troubled.map(({ account, name }) =>
      row({
        key: account,
        mark: withIcon("clock"),
        words: said({ key: "screen.ai-providers.troubled", values: { name } }),
      }),
    ),
    known && troubled.length === 0
      ? row({ mark: withIcon("accepted"), words: said("screen.ai-providers.all-answer") })
      : null,
  );
}

/** What waits for the reader of the team's AI. What is of an account that isn't the team's is met on Your AI. */
function waiting(view: Providers, ai: TeamsAi): View {
  return state(view.readings.waits, (waits) => {
    const accounts = [...ai.accounts, ...(ai.removed ?? [])];
    const isHere = (id: string | null): boolean => id === null || accounts.some(({ account }) => account === id);
    // canon:21djkr — A call charged to Cloudflare's own credits instead of the team's key stops the account until an administrator clears it
    const here = waits.given.filter((one) => isHere(accountOf(one)) || (one.about === "stopped" && administers(view)));
    const elsewhere = waits.given.length > here.length;
    if (here.length === 0 && !elsewhere) return null;
    return section(
      "screen.ai.waits",
      layout(
        "stack",
        here.length === 0 ? null : attentionShown(here, waits, accounts, administers(view), knownOf(view)),
        elsewhere
          ? layout(
              "links",
              link(screenAddress(AT.yours), withIcon("noticed", said("screen.ai-providers.waits-elsewhere"))),
            )
          : null,
      ),
    );
  });
}

// ---- the accounts ----

function accounts(view: Providers, ai: TeamsAi): View {
  const known = knownOf(view);
  const all = inOrder(ai);
  const { removed } = view.memory;
  return section(
    "screen.ai-providers.in-order",
    layout(
      "stack",
      removed === null ? null : removedShown(removed.answer, removed.name),
      all.length === 0
        ? layout("note", said("screen.ai-providers.no-accounts"))
        : layout(
            "sheet",
            ...all.map((account) =>
              accountRow(account, known, {
                place: {
                  at: ai.order.accounts.indexOf(account.account),
                  order: ai.order.accounts,
                  owner: ai.order.owner,
                },
                sets: administers(view),
                administers: administers(view),
                removed: (answer, name) => view.remember({ removed: { answer, name } }),
              }),
            ),
          ),
      // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
      layout("note", said("screen.ai-providers.in-order-says")),
      ai.removed === null || ai.removed.length === 0
        ? null
        : fold(
            "removed",
            "screen.ai.removed-accounts",
            layout(
              "sheet",
              ...ai.removed.map(({ account, name, plan, removed: at }) =>
                row({
                  key: account,
                  words: called(name),
                  beneath: line(called(planNamed(known, plan))),
                  end: moment(at),
                }),
              ),
            ),
          ),
    ),
  );
}

// ---- every AI there is ----

const adding = (view: Providers): View =>
  fold(
    "add",
    administers(view) ? "screen.ai-providers.add" : "screen.ai-providers.every",
    layout(
      "stack",
      layout("note", said("screen.ai-providers.add-says")),
      state(view.readings.catalog, (catalog) =>
        layout(
          "stack",
          listStands(catalog, view.liking.language),
          catalogShown(catalog, administers(view) ? "team" : null, knownOf(view)),
        ),
      ),
      beyondList(administers(view)),
    ),
  );

// ---- the screen ----

// canon:a77h97 — AI providers
export const providers: Screen<Reads, Memory> = {
  id: "ai-providers",
  at: AT.providers,
  frame: "working",
  title: "screen.ai-providers.title",
  place: "settings",
  memory: { removed: null },
  asks: (): { readonly [K in keyof Reads]: Ask<Reads[K]> } => ({
    ai: look(OPS.ownersAi, { of: { kind: "team" } }),
    catalog: look(OPS.aiCatalog, { project: null }),
    waits: askWaits(),
  }),
  draw: (view) =>
    together(
      heading("screen.ai-providers.purpose", "screen.ai-providers.title", said("screen.ai-providers.says")),
      state(view.readings.ai, (ai) => together(stands(ai), waiting(view, ai), accounts(view, ai))),
      adding(view),
    ),
};
