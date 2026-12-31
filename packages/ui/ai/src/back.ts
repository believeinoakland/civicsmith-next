// Where the browser comes back to from the keyholder, with what came of a key or a sign-in given there: whoever began it
// finishes it here. The address was written by anybody, so nothing in it is taken for true: each act says what holds.

import { type CodeIn, codeWord } from "@civicsmith/edge-words";
import type { GiveCode, KeyGiveCode, LastingGiveCode } from "@civicsmith/fleet-keyholder";
import type { AiAccount, SignInBrought } from "@civicsmith/slice-ai-accounts";
import {
  type Ask,
  act,
  called,
  each,
  heading,
  layout,
  link,
  look,
  moment,
  type Reading,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  state,
  strong,
  subsection,
  taken,
  together,
  turnedAway,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { type AnyAccount, isWhole } from "./accounts.ts";
import type { KeyStore } from "./lasting.ts";
import { type Answer, OPS } from "./ops.ts";
import { AT, connectAt, done, space, told, whoseOf } from "./parts.ts";

/** What the keyholder says came, by what it is of. */
type Brought =
  | { readonly of: "nothing" }
  | { readonly of: "refused"; readonly code: string; readonly place: string | null; readonly test: string | null }
  | { readonly of: "lasting"; readonly code: string | null }
  | { readonly of: "place" | "test" | "signIn"; readonly id: string }
  | { readonly of: "receipt"; readonly connection: string; readonly receipt: string };
function broughtIn(secret: string | null): Brought {
  if (secret === null) return { of: "nothing" };
  const query = new URLSearchParams(secret);
  const [code, connection, receipt, place, test, signIn, lasting] = [
    query.get("refused"),
    query.get("connection"),
    query.get("receipt"),
    query.get("place"),
    query.get("test"),
    query.get("signIn"),
    query.get("lasting"),
  ];
  if (lasting !== null) return { of: "lasting", code };
  if (code !== null) return { of: "refused", code, place, test };
  if (connection !== null && receipt !== null) return { of: "receipt", connection, receipt };
  // Only a connection has a receipt.
  if (receipt !== null) return { of: "nothing" };
  if (place !== null) return { of: "place", id: place };
  if (test !== null) return { of: "test", id: test };
  return signIn === null ? { of: "nothing" } : { of: "signIn", id: signIn };
}

/** The accounts that may wait for a key of the reader's: their own, and those of the team and of each project they own. */
type Mine = {
  readonly own: readonly AnyAccount[];
  readonly team: readonly AnyAccount[];
  readonly projects: readonly Reading<readonly AnyAccount[]>[];
};
type Reads = {
  readonly own: Mine["own"];
  readonly team: Mine["team"];
  readonly projects: Mine["projects"];
  readonly tests: Answer<"aiTests">;
  readonly keyStore: KeyStore;
};
/** What was finished here: an account connected, with what became of what it presented before; or a search engine's key. */
type Finished =
  | { readonly is: "account"; readonly account: AiAccount; readonly before: Answer<"finishSignIn">["before"] | null }
  | { readonly is: "search" };
type Memory = { readonly finished: Finished | null };
type Back = ScreenView<Reads, Memory>;

// ---- what came to nothing ----

// The keyholder's codes, by which one of its own is told from what anybody wrote in the address.

const SIGN_IN = {
  "ticket-unknown": true,
  "ticket-lapsed": true,
  declined: true,
  "address-unreadable": true,
  "token-malformed": true,
  "sign-in-refused": true,
  "permission-not-given": true,
  "identity-not-proven": true,
  "other-account": true,
  "registration-refused": true,
  "provider-unavailable": true,
} as const satisfies Record<GiveCode, true>;
const KEY = {
  "ticket-unknown": true,
  "ticket-lapsed": true,
  "token-malformed": true,
  "place-taken": true,
  "lasting-key-absent": true,
  "store-unavailable": true,
  "store-refused": true,
} as const satisfies Record<KeyGiveCode, true>;
const LASTING = {
  "ticket-unknown": true,
  "ticket-lapsed": true,
  "token-malformed": true,
  "key-not-accepted": true,
  "no-right-to-store": true,
  "no-right-to-gateway": true,
  "store-unavailable": true,
  "store-refused": true,
} as const satisfies Record<LastingGiveCode, true>;
const isOne = <T extends object>(codes: T, code: string): code is Extract<keyof T, string> =>
  Object.hasOwn(codes, code);
/** Why nothing came of it, or nothing where the code is none of the keyholder's. */
function whyNot(code: string, isKey: boolean): View | null {
  if (isKey) return isOne(KEY, code) ? said(codeWord("keyholder.key-returned.refused", code)) : null;
  return isOne(SIGN_IN, code) ? said(codeWord("keyholder", code satisfies CodeIn<"keyholder">)) : null;
}

/** The ways to begin again, where what was begun can't be told. */
const elsewhere = (view: Back): View =>
  layout(
    "links",
    view.me?.administrator === true
      ? link(screenAddress(AT.providers), withIcon("machine", said("screen.ai-providers.title")))
      : null,
    link(screenAddress(AT.yours), withIcon("machine", said("screen.your-ai.title"))),
  );
const beginAgain = (account: AnyAccount): View =>
  layout(
    "acts",
    link(connectAt(account.account, whoseOf(account.owner)), said("screen.connect-ai.begin-again"), { as: "primary" }),
  );

/** The account whose key was to be put at a place, among those the reader sets. Until all could be asked, that none is
 *  found says nothing. */
function waitingAt(view: Back, place: string, draw: (account: AiAccount | null) => ViewPart): View {
  const { own, team, projects } = view.readings;
  return state(own, (mine) =>
    state(team, (teams) =>
      state(projects, (theirs) => {
        const read = theirs.flatMap((one) => (one.is === "read" ? one.value : []));
        const found = [...mine, ...teams, ...read].filter(isWhole).find(({ keyDue }) => keyDue === place);
        const unread = theirs.find((one) => one.is !== "read");
        return found === undefined && unread !== undefined ? state(unread, () => null) : draw(found ?? null);
      }),
    ),
  );
}

function refused(view: Back, { code, place, test }: Extract<Brought, { readonly of: "refused" }>): View {
  const isKey = place !== null || test !== null;
  return together(
    turnedAway(strong(said("screen.ai-connected.nothing-done")), called(" "), whyNot(code, isKey)),
    place !== null
      ? waitingAt(view, place, (account) => (account === null ? elsewhere(view) : beginAgain(account)))
      : test !== null
        ? testAt(view, test)
        : elsewhere(view),
  );
}

// ---- what is to be finished ----

/** Finishing a sign-in, or the giving of a key that the keyholder or a provider's own program holds. */
const finishing = (view: Back, brought: SignInBrought): View =>
  layout(
    "acts",
    act(OPS.finishSignIn, {
      reason: "none",
      tone: "primary",
      label: "screen.ai-connected.finish",
      args: () => brought,
      then: ({ written: { account, before } }) => view.remember({ finished: { is: "account", account, before } }),
    }),
  );

/** A receipt says neither whether it is of an account nor of a search engine's key, so an administrator, who alone gives
 *  the second, is asked which they began. The one they didn't begin is refused, and nothing comes of it. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
function byReceipt(view: Back, given: Extract<Brought, { readonly of: "receipt" }>): View {
  const brought = { connection: given.connection, receipt: given.receipt } as Extract<
    SignInBrought,
    { readonly receipt: unknown }
  >;
  const finish = finishing(view, brought);
  if (view.me?.administrator !== true) return finish;
  return together(
    subsection("screen.ai-connected.was-account", finish),
    subsection(
      "screen.ai-connected.was-search",
      layout(
        "acts",
        act(OPS.finishSearchKey, {
          reason: "none",
          args: () => brought,
          then: () => view.remember({ finished: { is: "search" } }),
        }),
      ),
    ),
  );
}

/** A key that was put in the gateway's store: the account that waits for it is found by its place. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
const byPlace = (view: Back, place: string): View =>
  waitingAt(view, place, (account) =>
    account === null
      ? together(layout("note", said("screen.ai-connected.none-waits")), elsewhere(view))
      : layout(
          "stack",
          layout("sheet", row({ mark: withIcon("connection"), words: strong(called(account.name)) })),
          layout(
            "acts",
            act(OPS.confirmKeyEntered, {
              reason: "none",
              tone: "primary",
              label: "screen.ai-connected.finish",
              args: () => ({ account: account.account }),
              then: ({ written: connected }) =>
                view.remember({ finished: { is: "account", account: connected, before: null } }),
            }),
          ),
        ),
  );

/** The way to the test a key was given for, by its AI where that can be told. */
const testAt = ({ readings: { tests } }: Back, id: string): View => {
  const test = tests?.is === "read" ? tests.value.find((one) => String(one.test) === id) : undefined;
  return layout(
    "acts",
    link(screenAddress(AT.test, test === undefined ? {} : { subject: test.ai }), said("screen.ai.see-test"), {
      as: "primary",
    }),
  );
};

/** What is said once a key was to be given for a test, which goes on by itself: that it does, where there is such a
 *  test. Whether its key came, the address can't prove, so it isn't said. */
function testOf(view: Back, id: string): View {
  const none = together(layout("note", said("screen.ai-connected.no-test")), elsewhere(view));
  // Another member is refused the tests.
  if (view.me?.administrator !== true) return none;
  return state(view.readings.tests, (tests) => {
    const test = tests.find((one) => String(one.test) === id);
    if (test === undefined) return none;
    return together(
      test.state === "running" ? told("clock", said("screen.ai-connected.test-goes-on")) : null,
      testAt(view, id),
    );
  });
}

/** What came of the team's own key to its Cloudflare account. The address proves nothing, so only how the key stands says
 *  that one is kept. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
function lastingCame(view: Back, code: string | null): View {
  const toProviders = (words: "screen.ai-connected.lasting-go-on" | "screen.ai-providers.title"): View =>
    layout("acts", link(screenAddress(AT.providers), said(words), { as: "primary" }));
  const isRefused = code !== null;
  const refusal = isRefused
    ? turnedAway(
        strong(said("screen.ai-connected.nothing-done")),
        called(" "),
        isOne(LASTING, code) ? said(codeWord("keyholder.lasting-give-code", code)) : null,
      )
    : null;
  const stands = state(view.readings.keyStore, ({ standing }) => {
    if (standing.state !== "held") return isRefused ? null : layout("note", said("screen.ai-connected.lasting-not"));
    return isRefused
      ? layout("note", said("screen.ai-connected.lasting-before"))
      : together(
          done(
            "screen.ai-connected.lasting-done",
            together(said("screen.ai.lasting-since"), space, moment(standing.since), called(".")),
          ),
          standing.gateways === "every"
            ? null
            : layout("small", said(codeWord("ai-accounts.key-store-standing.gateways", standing.gateways))),
        );
  });
  return together(
    refusal,
    stands,
    toProviders(isRefused ? "screen.ai-providers.title" : "screen.ai-connected.lasting-go-on"),
  );
}

const finishedShown = (finished: Finished): View =>
  finished.is === "search"
    ? together(
        done("screen.ai-connected.search-done"),
        layout("acts", link(screenAddress(AT.providers), said("screen.ai-providers.title"), { as: "button" })),
      )
    : together(
        done(
          { key: "screen.ai-connected.connected", values: { name: finished.account.name } },
          ...(finished.before === null || finished.before === "nothing"
            ? []
            : [said("screen.connect-ai.before"), said(codeWord("ai-accounts", finished.before))]),
        ),
        layout(
          "acts",
          link(
            connectAt(finished.account.account, whoseOf(finished.account.owner)),
            said("screen.ai-connected.go-on"),
            { as: "primary" },
          ),
        ),
      );

function came(view: Back): View {
  const { finished } = view.memory;
  if (finished !== null) return finishedShown(finished);
  const brought = broughtIn(view.address.secret);
  switch (brought.of) {
    case "nothing":
      return together(layout("note", said("screen.ai-connected.nothing-came")), elsewhere(view));
    case "refused":
      return refused(view, brought);
    case "receipt":
      return together(layout("note", said("screen.ai-connected.finish-says")), byReceipt(view, brought));
    case "signIn":
      return together(
        layout("note", said("screen.ai-connected.finish-says")),
        finishing(view, { inProgram: brought.id } as Extract<SignInBrought, { readonly inProgram: unknown }>),
      );
    case "lasting":
      return lastingCame(view, brought.code);
    case "place":
      return byPlace(view, brought.id);
    case "test":
      return testOf(view, brought.id);
  }
}

// canon:7gsw18 — Connect an AI
export const back: Screen<Reads, Memory> = {
  id: "ai-connected",
  at: AT.back,
  frame: "working",
  title: "screen.ai-connected.title",
  place: "settings",
  takesBrought: true,
  memory: { finished: null },
  asks: ({ secret }, _memory, me) => {
    const brought = broughtIn(secret);
    const place = brought.of === "place" || (brought.of === "refused" && brought.place !== null);
    const test = brought.of === "test" || (brought.of === "refused" && brought.test !== null);
    return {
      ...(place && {
        own: taken(look(OPS.myAi, { project: null }), ({ accounts }) => accounts),
        team: taken(look(OPS.ownersAi, { of: { kind: "team" } }), ({ accounts }) => accounts),
        projects: taken(
          each(look(OPS.ownProjects, {}), (all) =>
            all
              .filter(({ position }) => position === "owner")
              .map(({ project }) =>
                taken(look(OPS.ownersAi, { of: { kind: "project", project } }), ({ accounts }) => accounts),
              ),
          ),
          (asked) => asked.each,
        ),
      }),
      ...(brought.of === "lasting" && { keyStore: look(OPS.teamsKeyStore, {}) }),
      ...(test && me?.administrator === true && { tests: look(OPS.aiTests, {}) }),
    } as { readonly [K in keyof Reads]: Ask<Reads[K]> };
  },
  draw: (view) =>
    together(
      heading("screen.ai-connected.purpose", "screen.ai-connected.title", said("screen.ai-connected.says")),
      came(view),
    ),
};
