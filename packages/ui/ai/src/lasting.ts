// The team's one key to its own Cloudflare account, by which Civicsmith keeps the keys of AIs: what it can do, making it at
// Cloudflare step by step and sending it, how it stands, and taking it away. It is asked for where a team first gives an
// AI's key (`connect.ts`, `testing.ts`), and set under AI providers.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  fold,
  layout,
  linkBeside,
  list,
  moment,
  type Reading,
  said,
  strong,
  subsection,
  together,
  toKeep,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { done, KEYHOLDER_LIMITS, keyGiven, limitsTold, listing, memberNamed, sentences, space, told } from "./parts.ts";

export type KeyStore = Answer<"teamsKeyStore">;
type Standing = KeyStore["standing"];
/** The giving of the key as it was begun: the pages it is made on, and the form that sends it. */
export type LastingBegun = Answer<"beginKeyStore">;

/** Whether an AI's key can't be kept for want of the team's own. Where that can't be told it isn't said: the act that
 *  needs it says then what holds. */
const LACKS = {
  none: true,
  ended: true,
  no_gateway: true,
  not_installed: true,
  held: false,
  not_told: false,
} as const satisfies Record<Standing["state"], boolean>;
export const lacksKey = (store: Reading<KeyStore>): store is Extract<Reading<KeyStore>, { readonly is: "read" }> =>
  store.is === "read" && LACKS[store.value.standing.state];
/** Whether an administrator can make it now, which takes a gateway. */
const canMake = ({ state }: Standing): boolean => state === "none" || state === "ended";

/** Where the account's own keys are listed at Cloudflare.
 *  https://developers.cloudflare.com/fundamentals/api/get-started/account-owned-tokens/ */
const ITS_KEYS = "https://dash.cloudflare.com/?to=/:account/settings/api-tokens";

const opening = (page: string): View =>
  together(
    said("screen.ai.lasting-open"),
    layout("acts", linkBeside(page, said("screen.ai.lasting-open-page"), { as: "button" })),
  );

/** What the key can do, whom that puts at risk, and who has it: said before it is made. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
const whatItCan = (): View =>
  layout(
    "stack",
    said("screen.ai.lasting-why"),
    strong(said("screen.ai.lasting-can")),
    list([
      said("screen.ai.lasting-can-store"),
      said("screen.ai.lasting-can-gateways"),
      said("screen.ai.lasting-risk"),
      said("screen.ai.lasting-who"),
    ]),
    limitsTold(KEYHOLDER_LIMITS),
  );

/** Making the key at Cloudflare, or the smaller one, and sending it from here. Cloudflare's page may open with no right
 *  chosen, so each step names what has to stand there. */
// canon:7gsw18 — Connect an AI
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
const makingIt = ({ pages, gateway, name, give }: LastingBegun): View => {
  const named = together(said("screen.ai.lasting-name"), toKeep({ text: name }));
  return layout(
    "stack",
    list(
      [
        opening(pages.every),
        named,
        said("screen.ai.lasting-rights"),
        said("screen.ai.lasting-create"),
        said("screen.ai.lasting-copy"),
        said("screen.ai.lasting-paste"),
      ],
      { numbered: true },
    ),
    fold(
      "lasting-smaller",
      "screen.ai.lasting-smaller",
      layout(
        "stack",
        said("screen.ai.lasting-smaller-says"),
        list(
          [
            opening(pages.one),
            named,
            said("screen.ai.lasting-one-store"),
            together(said("screen.ai.lasting-one-policy"), toKeep({ text: gateway })),
            said("screen.ai.lasting-one-right"),
            said("screen.ai.lasting-create"),
            said("screen.ai.lasting-copy"),
          ],
          { numbered: true },
        ),
        layout("small", said("screen.ai.lasting-smaller-send")),
      ),
    ),
    keyGiven(give, "screen.ai.lasting-key"),
    layout("small", said("screen.ai.lasting-who-may")),
  );
};

/** What the page keeps of it, and whether its reader may set it. */
export type Lasting = {
  readonly begun: LastingBegun | null;
  readonly begin: (begun: LastingBegun | null) => void;
  readonly administers: boolean;
};
/** Setting the key up, or replacing it: what it can do, and then the steps once an administrator asked for them. */
const settingUp = ({ begun, begin }: Lasting, replaces: boolean): View =>
  layout(
    "stack",
    whatItCan(),
    begun === null
      ? layout(
          "acts",
          act(OPS.beginKeyStore, {
            reason: "none",
            ...(replaces ? { label: "screen.ai.lasting-replace" as const } : { tone: "primary" as const }),
            args: () => ({}),
            then: ({ written }) => begin(written),
          }),
        )
      : makingIt(begun),
    replaces ? layout("small", said("screen.ai.lasting-old")) : null,
  );

const why = (standing: Extract<Standing, { readonly state: "ended" }>): View =>
  sentences(said(codeWord("keyholder.lasting-key-end", standing.why)), said("screen.ai.lasting-ended-means"));
const stateSaid = ({ state }: Standing): View => said(codeWord("ai-accounts.key-store-standing.state", state));

/** What stands in place of an act that needs the key while the team has none that works: the steps, to an administrator;
 *  and to anybody else who can take them. */
// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
export function keyFirst({ standing, decide }: KeyStore, lasting: Lasting): View {
  if (!canMake(standing)) return told("flagged", stateSaid(standing));
  if (!lasting.administers)
    return layout(
      "note",
      said("screen.connect-ai.lasting-ask"),
      space,
      listing(...decide.map(memberNamed)),
      called(". "),
      said("screen.connect-ai.lasting-else"),
    );
  return subsection(
    "screen.ai.lasting-first",
    standing.state === "ended" ? told("flagged", strong(stateSaid(standing)), space, why(standing)) : null,
    settingUp(lasting, false),
  );
}

/** Where the team's AI keys are kept, for administrators: how the key stands, giving or replacing it, and taking it
 *  away. */
// canon:a77h97 — AI providers
export function keyStorePart({ standing }: KeyStore, lasting: Lasting): View {
  switch (standing.state) {
    case "not_installed":
    case "no_gateway":
    case "not_told":
      return layout("note", stateSaid(standing));
    case "none":
      return layout("stack", layout("note", stateSaid(standing)), settingUp(lasting, false));
    case "ended":
      return layout(
        "stack",
        told("flagged", strong(stateSaid(standing)), space, why(standing)),
        settingUp(lasting, true),
        takingAway(standing, lasting.begin),
      );
    case "held":
      return layout(
        "stack",
        done(
          codeWord("ai-accounts.key-store-standing.state", "held"),
          together(said("screen.ai.lasting-since"), space, moment(standing.since), called(".")),
        ),
        layout("small", said(codeWord("ai-accounts.key-store-standing.gateways", standing.gateways))),
        standing.endsAt === null
          ? null
          : told(
              "clock",
              said("screen.ai.lasting-ends"),
              space,
              moment(standing.endsAt),
              called(". "),
              said("screen.ai.lasting-ends-do"),
            ),
        lasting.begun === null
          ? fold("lasting-replace", "screen.ai.lasting-replace", settingUp(lasting, true))
          : settingUp(lasting, true),
        takingAway(standing, lasting.begin),
      );
  }
}
/** Taking the key away, with what that leaves and that a person deletes it at Cloudflare. */
// canon:9wkf8f — The member can disconnect at any time
const takingAway = (standing: Extract<Standing, { readonly state: "held" | "ended" }>, begin: Lasting["begin"]): View =>
  layout(
    "stack",
    layout("small", said("screen.ai.lasting-remove-says")),
    layout("small", said({ key: "screen.ai.lasting-remove-there", values: { name: standing.name } })),
    layout("links", linkBeside(ITS_KEYS, said("screen.ai.lasting-list"))),
    layout(
      "acts",
      act(OPS.removeKeyStore, {
        // One given after this one was taken away can be taken away too, and every one has the same name.
        key: standing.state === "held" ? standing.since : standing.state,
        reason: "none",
        args: () => ({}),
        // A form begun for another key went with it.
        then: () => begin(null),
      }),
    ),
  );
