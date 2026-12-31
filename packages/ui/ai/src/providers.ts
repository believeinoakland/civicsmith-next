// AI providers, as a whole: how the team's AI stands, what waits for the reader, the accounts in the order they are used,
// every AI there is, and what binds them all.

import {
  type Ask,
  fold,
  heading,
  layout,
  link,
  look,
  type Phrase,
  part,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { lacksShown } from "./able.ts";
import { accountList, inOrder, isTroubled, isWhole, nameIn, onOff, type Removal } from "./accounts.ts";
import { allowedPart, keepingAway, keptShown } from "./allowed.ts";
import { askWaits, attentionShown, isTeams, standingsOf, type Waits } from "./attention.ts";
import { askChanges, type Changes, changesPart, type Turned } from "./changes.ts";
import { checksPart } from "./checks.ts";
import { type KeyStore, keyStorePart, type LastingBegun } from "./lasting.ts";
import { askUsed, LOOKED, type Looked, limitsPart, type Used } from "./limits.ts";
import { beyondList, catalogShown, listStands } from "./listed.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, type Catalog, fieldsOf, type Known, type Saved, space } from "./parts.ts";
import { type KeyMemory, NO_KEY, searchPart, switchesPart } from "./searching.ts";

type Reads = {
  readonly ai: Answer<"ownersAi">;
  readonly catalog: Catalog;
  readonly waits: Waits;
  /** Asked for an administrator alone, as what was used and the changes are. */
  readonly keyStore: KeyStore;
  readonly search: Answer<"searchSettings">;
  readonly zone: Answer<"teamZone">;
  readonly used: Used;
  readonly changes: Changes;
};
type Memory = Saved & {
  readonly removed: Removal | null;
  readonly looked: Looked;
  readonly key: KeyMemory;
  readonly lasting: LastingBegun | null;
  readonly turned: Turned;
};
type Providers = ScreenView<Reads, Memory>;
type TeamsAi = Reads["ai"];

const TEAM = { kind: "team" } as const;
const administers = ({ me }: Providers): boolean => me?.administrator === true;

/** What the reader is told in place of what couldn't be read of the list: every AI and plan is then named by its id. */
const knownOf = ({ readings: { catalog, waits }, liking }: Providers): Known => ({
  catalog: catalog.is === "read" ? catalog.value : null,
  language: liking.language,
  projects: waits.is === "read" ? standingsOf(waits.value) : [],
});

// ---- how things stand ----

/** Which accounts are on, in order, and which of them something keeps from working as it should. */
function stands(ai: TeamsAi, known: Known): View {
  const accounts = inOrder(ai);
  const on = accounts.filter((one) => one.on);
  const troubled = on.filter((one) => isWhole(one) && isTroubled(one, known));
  const allTold = on.length > 0 && on.every(isWhole);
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
    allTold && troubled.length === 0
      ? row({ mark: withIcon("accepted"), words: said("screen.ai-providers.all-answer") })
      : null,
  );
}

/** What waits for an administrator of the team's AI. The rest, and all that waits for another member, is met on Your
 *  AI. */
function waiting(view: Providers, ai: TeamsAi): View {
  return state(view.readings.waits, (waits) => {
    const accounts = [...ai.accounts, ...(ai.removed ?? [])];
    const here = administers(view) ? waits.given.filter((one) => isTeams(one, ai)) : [];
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

const accounts = (view: Providers, ai: TeamsAi): View =>
  section(
    "screen.ai-providers.in-order",
    accountList(ai, knownOf(view), {
      fields: fieldsOf(view),
      sets: administers(view),
      administers: administers(view),
      moves: true,
      removed: view.memory.removed,
      remember: (removed) => view.remember({ removed }),
      none: "screen.ai-providers.no-accounts",
    }),
  );

/** The work that none of the team's AIs in use can do, and which AIs can. Nothing is said of it while the team's material
 *  is kept from every AI. */
// canon:bw5c8w — A team whose AI isn't capable of a job is told which job and which AIs are, and nothing pushes it off its provider
function lacks(view: Providers, ai: TeamsAi): View | null {
  const { catalog } = view.readings;
  const accounts = inOrder(ai).filter(({ on }) => on);
  if (accounts.length === 0 || ai.keptAway.on) return null;
  const whose = administers(view) ? "team" : null;
  const shown =
    catalog.is === "read"
      ? lacksShown({ whose, accounts, checks: ai.checks }, knownOf(view))
      : state(catalog, () => null);
  return shown === null ? null : section("screen.ai-providers.lacks", shown);
}

// ---- every AI there is ----

const adding = (view: Providers): View =>
  fold(
    "add",
    administers(view) ? "screen.ai-providers.add" : "screen.ai-providers.every",
    layout(
      "stack",
      layout("note", said("screen.ai.none-recommended"), space, said("screen.ai-providers.add-says")),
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

// ---- what binds it ----

/** The numbered parts: what an administrator sets for the whole team; and of them, what every member may read. */
// canon:ex0thw — Long tasks are drawn in numbered parts that open and close
function binding(view: Providers, ai: TeamsAi): View {
  const sets = administers(view);
  const { readings, memory, remember, now } = view;
  const known = knownOf(view);
  const fields = fieldsOf(view);
  const every: readonly (readonly [title: Phrase, why: Phrase, body: ViewPart] | null)[] = [
    sets
      ? [
          "screen.ai.limits-part",
          "screen.ai.limits-why",
          limitsPart(
            inOrder(ai).filter(isWhole),
            ai.removed ?? [],
            {
              used: readings.used,
              zone: readings.zone,
              looked: memory.looked,
              look: (some) => remember({ looked: { ...memory.looked, ...some } }),
              now,
            },
            known,
          ),
        ]
      : null,
    [
      "screen.ai.checks-part",
      "screen.ai.checks-why",
      layout(
        "stack",
        checksPart(
          { checks: ai.checks, owner: TEAM, level: "team", sets, writes: sets, fields, list: readings.catalog },
          known,
        ),
        layout("note", said("screen.ai.checks-says")),
      ),
    ],
    [
      "screen.ai.allowed-part",
      sets ? "screen.ai.allowed-why" : "screen.ai.allowed-why-member",
      state(readings.catalog, () => allowedPart(ai.allowed, TEAM, sets, fields, known)),
    ],
    sets ? ["screen.ai.keep-part", "screen.ai.keep-why", keepingAway(ai.keptAway, TEAM)] : null,
    sets
      ? [
          "screen.ai.lasting-part",
          "screen.ai.lasting-part-why",
          state(readings.keyStore, (store) =>
            keyStorePart(store, {
              begun: memory.lasting,
              begin: (lasting) => remember({ lasting }),
              administers: sets,
            }),
          ),
        ]
      : null,
    [
      "screen.ai.search-part",
      "screen.ai.search-why",
      state(readings.search, (settings) =>
        searchPart(settings, sets, memory.key, (some) => remember({ key: { ...memory.key, ...some } })),
      ),
    ],
    sets
      ? ["screen.ai.switches-part", "screen.ai.switches-why", switchesPart(ai.retests, ai.sharesCounts, sets)]
      : null,
    sets
      ? [
          "screen.ai.changes-part",
          "screen.ai.changes-why",
          state(readings.changes, (changes) =>
            changesPart(changes, TEAM, memory.turned, (turned) => remember({ turned }), nameIn(ai)),
          ),
        ]
      : null,
  ];
  const drawn = every.filter((one) => one !== null);
  // A numbered part is something to do, so whoever only reads has sections in their place.
  return sets
    ? layout("parts", ...drawn.map(([title, why, body], at) => part(at + 1, title, why, "optional", body)))
    : together(...drawn.map(([title, why, body]) => section(title, layout("stack", layout("note", said(why)), body))));
}

// ---- the screen ----

// canon:a77h97 — AI providers
export const providers: Screen<Reads, Memory> = {
  id: "ai-providers",
  at: AT.providers,
  frame: "working",
  title: "screen.ai-providers.title",
  place: "settings",
  memory: { removed: null, looked: LOOKED, key: NO_KEY, lasting: null, turned: [] },
  asks: (_address, memory, me, _beside, now) =>
    ({
      ai: look(OPS.ownersAi, { of: TEAM }),
      catalog: look(OPS.aiCatalog, { project: null }),
      waits: askWaits(),
      search: look(OPS.searchSettings, {}),
      zone: look(OPS.teamZone, {}),
      // Another member is refused these.
      ...(me?.administrator === true && {
        keyStore: look(OPS.teamsKeyStore, {}),
        used: askUsed(TEAM, memory.looked, now),
        changes: askChanges(TEAM, memory.turned),
      }),
    }) as { readonly [K in keyof Reads]: Ask<Reads[K]> },
  draw: (view) =>
    together(
      heading("screen.ai-providers.purpose", "screen.ai-providers.title", said("screen.ai-providers.says")),
      state(view.readings.ai, (ai) =>
        together(
          keptShown(ai.keptAway, "team"),
          stands(ai, knownOf(view)),
          waiting(view, ai),
          accounts(view, ai),
          lacks(view, ai),
        ),
      ),
      adding(view),
      state(view.readings.ai, (ai) => binding(view, ai)),
    ),
};
