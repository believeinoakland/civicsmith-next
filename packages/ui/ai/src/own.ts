// An AI that the team brings itself: stating what it is, where it answers and what it costs; what the team's gateway knows
// of its address, and the step done by hand where Civicsmith can't tell it; and removing it.

import { codeWord } from "@civicsmith/edge-words";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CheckAnswer, Fact, Metered, OwnAi, PriceLine, PrivacyCheck } from "@civicsmith/slice-ai-catalog";
import {
  act,
  called,
  facts,
  field,
  fold,
  form,
  type Given,
  identifier,
  layout,
  linkBeside,
  list,
  type Missing,
  moment,
  type Phrase,
  press,
  said,
  strong,
  subsection,
  together,
  toKeep,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { SUGGESTED } from "./checks.ts";
import { checksShown, pricesShown } from "./listed.ts";
import { type Answer, OPS } from "./ops.ts";
import { dayIn, type Fields, factShown, inLanguage, type Known, receiversOf, space, told } from "./parts.ts";

const missing = (what: Phrase): Missing => ({ missing: what });

/** The forms in which an AI of the team's own can be asked and tested here, each by what it is called. No form is named
 *  here, since each has a provider's name in it. */
// canon:ytmrs2 — The rest of the system never names a provider
const formNamed = (adapter: string, { catalog, language }: Known): View => {
  const form = catalog?.ownForms.find((one) => one.adapter === adapter);
  return form === undefined ? identifier(adapter) : called(inLanguage(form.called, language) || adapter);
};

/** What is chosen on the page of an AI being stated, by which its other fields are drawn. Blank where nothing is. */
export type Stated = {
  readonly adapter: string;
  readonly takesKey: string;
  readonly met: Readonly<Partial<Record<PrivacyCheck, string>>>;
  /** Whether they go on though the team has no key by which the gateway could be told of the AI. */
  readonly goesOn: boolean;
};
export const NOTHING_STATED: Stated = { adapter: "", takesKey: "", met: {}, goesOn: false };

/** Names a part of the form, by what its field begins with. */
type NameOf = (part: string, held?: string) => string;

// ---- its prices ----

/** How many units each price is asked for. */
const UNITS = {
  input: 1_000_000,
  output: 1_000_000,
  cache_read: 1_000_000,
  cache_write: 1_000_000,
  cache_write_long: 1_000_000,
  search: 1_000,
} as const satisfies Record<Metered, number>;
const METERED = Object.keys(UNITS) as readonly Metered[];
/** What a test can't be held to a ceiling without. */
const NEEDED = ["input", "output"] as const satisfies readonly Metered[];
/** The currency that an AI's prices are in, or `null` where what a test needs to know isn't stated. */
export const currencyOf = ({ prices }: OwnAi): string | null =>
  prices.known && NEEDED.every((one) => prices.value.some(({ metered }) => metered === one))
    ? (prices.value[0]?.price.currency ?? null)
    : null;

const AMOUNT = /^\d+(\.\d+)?$/;
const CURRENCY = /^[A-Z]{3}$/;

/** What a price or the prices' currency was stated as. */
const priceHeld = (own: OwnAi | null, metered: Metered): string =>
  (own?.prices.known ? own.prices.value : []).find((one) => one.metered === metered)?.price.amount ?? "";
const currencyHeld = (own: OwnAi | null): string =>
  own?.prices.known ? (own.prices.value[0]?.price.currency ?? "") : "";

function priceFields(own: OwnAi | null, at: NameOf, language: string): View {
  const price = (metered: Metered): View =>
    field({
      name: at(`price-${metered}`, priceHeld(own, metered)),
      label: {
        key: metered === "search" ? "screen.test-ai.price-searches" : "screen.test-ai.price-of",
        values: {
          what: { key: codeWord("ai-catalog", metered) },
          units: UNITS[metered].toLocaleString(language),
        },
      },
      takes: "line",
      most: 20,
      starts: priceHeld(own, metered),
    });
  return subsection(
    "screen.test-ai.prices",
    layout("small", said("screen.test-ai.prices-says")),
    field({
      name: at("currency", currencyHeld(own)),
      label: "screen.test-ai.currency",
      help: "screen.test-ai.currency-help",
      takes: "line",
      most: 3,
      starts: currencyHeld(own),
    }),
    layout("columns", ...NEEDED.map(price)),
    fold(
      at("more-prices"),
      "screen.test-ai.prices-more",
      layout("stack", ...METERED.filter((one) => !NEEDED.some((needed) => needed === one)).map(price)),
    ),
  );
}

/** The prices typed: none known where none is, and what a test needs of them where any is. */
function pricesGiven(own: OwnAi | null, given: Given, at: NameOf, today: string): OwnAi["prices"] | Missing {
  const typed = METERED.map((metered) => ({
    metered,
    amount: given.typed(at(`price-${metered}`, priceHeld(own, metered))).trim(),
  })).filter(({ amount }) => amount !== "");
  if (typed.length === 0) return { known: false };
  if (!typed.every(({ amount }) => AMOUNT.test(amount))) return missing("screen.test-ai.price-malformed");
  if (!NEEDED.every((one) => typed.some(({ metered }) => metered === one))) return missing("screen.test-ai.price-both");
  const currency = given
    .typed(at("currency", currencyHeld(own)))
    .trim()
    .toUpperCase();
  if (!CURRENCY.test(currency)) return missing("screen.test-ai.currency-needed");
  const value = typed.map(
    ({ metered, amount }): PriceLine => ({
      metered,
      units: UNITS[metered],
      price: { amount, currency },
      aboveInput: null,
    }),
  );
  return stated(value, today, null);
}
const stated = <T extends JsonValue>(value: T, read: string, page: string | null) =>
  ({ known: true, value, by: "team", page, read, quote: null }) as unknown as Extract<
    Fact<T>,
    { readonly known: true }
  >;

// ---- how it answers the checks ----

const MET = ["yes", "with_exceptions", "no"] as const satisfies readonly CheckAnswer["met"][];
const UNKNOWN = "unknown";
const metNow = (own: OwnAi | null, { met }: Stated, check: PrivacyCheck): string => {
  const held = own?.checks[check];
  return met[check] ?? (held === undefined ? "" : held.known ? held.value.met : UNKNOWN);
};
/** The exceptions and the page that an answer was stated with, as their fields begin. */
const answerHeld = (own: OwnAi | null, check: PrivacyCheck): { readonly exceptions: string; readonly page: string } => {
  const held = own?.checks[check];
  return held?.known === true
    ? { exceptions: held.value.exceptions.join("\n"), page: held.page ?? "" }
    : { exceptions: "", page: "" };
};
/** What the administrator knows of each suggested check, none of which has to be answered. */
// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
const checkFields = (own: OwnAi | null, chosen: Stated, choose: (some: Partial<Stated>) => void, at: NameOf): View =>
  fold(
    at("checks"),
    "screen.test-ai.checks",
    layout(
      "stack",
      layout("small", said("screen.test-ai.checks-says")),
      ...(Object.keys(SUGGESTED) as PrivacyCheck[]).map((check) => {
        const now = metNow(own, chosen, check);
        const { exceptions, page } = answerHeld(own, check);
        return layout(
          "stack",
          field({
            name: at(`met-${check}`),
            label: codeWord("ai-catalog", check),
            takes: {
              one: [
                ...MET.map((value) => ({ value, words: said(codeWord("ai-catalog.check-answer.met", value)) })),
                { value: UNKNOWN, words: said("screen.test-ai.check-unknown") },
              ],
            },
            choices: "menu",
            atOnce: { stands: now, choose: (value) => choose({ met: { ...chosen.met, [check]: value } }) },
          }),
          now === "with_exceptions"
            ? field({
                name: at(`exceptions-${check}`, exceptions),
                label: "screen.ai.answer-exceptions",
                help: "screen.ai.answer-exceptions-help",
                takes: "lines",
                starts: exceptions,
              })
            : null,
          now === "" || now === UNKNOWN
            ? null
            : field({
                name: at(`page-${check}`, page),
                label: "screen.test-ai.check-page",
                takes: "line",
                starts: page,
              }),
        );
      }),
    ),
  );

/** The answers given; one that says what was stated before keeps the day it was read on. */
function checksGiven(
  own: OwnAi | null,
  chosen: Stated,
  given: Given,
  at: NameOf,
  today: string,
): OwnAi["checks"] | Missing {
  const all: [PrivacyCheck, Fact<CheckAnswer>][] = [];
  for (const check of Object.keys(SUGGESTED) as PrivacyCheck[]) {
    const before = answerHeld(own, check);
    const met = metNow(own, chosen, check);
    if (met === "" || met === UNKNOWN) {
      all.push([check, { known: false }]);
      continue;
    }
    const exceptions =
      met === "with_exceptions"
        ? given
            .typed(at(`exceptions-${check}`, before.exceptions))
            .split("\n")
            .map((one) => one.trim())
            .filter((one) => one !== "")
        : [];
    if (met === "with_exceptions" && exceptions.length === 0) return missing("screen.ai.answer-exceptions-needed");
    const value = { met, exceptions } as CheckAnswer;
    const page = given.typed(at(`page-${check}`, before.page)).trim() || null;
    const held = own?.checks[check];
    const same =
      held?.known === true && held.page === page && JSON.stringify(held.value) === JSON.stringify(value) ? held : null;
    all.push([check, same ?? stated(value, today, page)]);
  }
  return Object.fromEntries(all) as OwnAi["checks"];
}

// ---- stating it ----

type Saves = {
  readonly fields: Fields;
  /** What is chosen so far, and choosing more. */
  readonly chosen: Stated;
  readonly choose: (some: Partial<Stated>) => void;
  /** Goes on once it is saved. */
  readonly saved: (own: OwnAi) => void;
  readonly now: () => number;
  /** Whether the team lacks the key by which Civicsmith tells the gateway of an AI that takes one. */
  readonly lacksKey: boolean;
};
/** Whether a new AI waits for the team's own key before it is saved: it takes a key, the team has none by which the
 *  gateway could be told, and nobody chose to go on without. */
export const waitsForKey = ({ chosen, lacksKey }: Pick<Saves, "chosen" | "lacksKey">): boolean =>
  lacksKey && chosen.takesKey === "yes" && !chosen.goesOn;
const NAME_MOST = 80;
const LINE_MOST = 200;
/** What an AI is stated by: a new one, or one stated before, whose address and use of a key stay as they are. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
export function statingForm(
  own: OwnAi | null,
  { fields, chosen, choose, saved, now, lacksKey }: Saves,
  known: Known,
): View {
  const waits = own === null && waitsForKey({ chosen, lacksKey });
  const of = `own-${own?.ai ?? "new"}`;
  const forms = known.catalog?.ownForms ?? [];
  if (forms.length === 0) return told("undetermined", said("screen.test-ai.form-none"));
  const at: NameOf = (part, held = "") => `${of}-${part}-${fields.mark(of, held)}`;
  const line = (part: string, label: Phrase, help: Phrase | null, starts = "", most = LINE_MOST): View =>
    field({ name: at(part, starts), label, ...(help === null ? {} : { help }), takes: "line", most, starts });
  const adapter = chosen.adapter || (own?.adapter ?? "");
  const args = (given: Given) => {
    const typed = (part: string, held = ""): string => given.typed(at(part, held)).trim();
    const [name, address, model, host, developer] = [
      typed("name", own?.name),
      own?.address ?? typed("address"),
      typed("model", own?.model),
      typed("host", own?.host),
      typed("developer", own?.developer),
    ];
    if (name === "") return missing("screen.test-ai.name-needed");
    if (address === "") return missing("screen.test-ai.address-needed");
    if (own === null && chosen.takesKey === "") return missing("screen.test-ai.takes-key-needed");
    if (model === "") return missing("screen.test-ai.model-needed");
    if (adapter === "") return missing("screen.test-ai.form-needed");
    if (host === "") return missing("screen.test-ai.host-needed");
    if (developer === "") return missing("screen.test-ai.developer-needed");
    const today = dayIn(now(), "UTC");
    const prices = pricesGiven(own, given, at, today);
    if ("missing" in prices) return prices;
    const checks = checksGiven(own, chosen, given, at, today);
    if ("missing" in checks) return checks;
    return {
      ai: own?.ai ?? null,
      own: {
        name,
        address,
        takesKey: own?.takesKey ?? chosen.takesKey === "yes",
        model,
        adapter,
        host,
        developer,
        checks,
        prices:
          own?.prices.known && prices.known && JSON.stringify(own.prices.value) === JSON.stringify(prices.value)
            ? own.prices
            : prices,
        gateway: null,
      },
    };
  };
  return form(
    line("name", "screen.test-ai.name", "screen.test-ai.name-help", own?.name, NAME_MOST),
    own === null
      ? together(
          line("address", "screen.test-ai.address", "screen.test-ai.address-help", "", 2000),
          field({
            name: at("takes-key"),
            label: "screen.test-ai.takes-key",
            help: "screen.test-ai.takes-key-help",
            takes: {
              one: [
                { value: "yes", words: said("screen.test-ai.takes-key-yes") },
                { value: "no", words: said("screen.test-ai.takes-key-no") },
              ],
            },
            choices: "plain",
            atOnce: { stands: chosen.takesKey, choose: (takesKey) => choose({ takesKey }) },
          }),
        )
      : layout("note", said("screen.test-ai.address-fixed")),
    line("model", "screen.test-ai.model", "screen.test-ai.model-help", own?.model),
    field({
      name: at("form"),
      label: "screen.test-ai.form",
      help: "screen.test-ai.form-help",
      takes: {
        one: forms.map(({ adapter: value }) => ({ value, words: formNamed(value, known) })),
      },
      choices: "plain",
      atOnce: { stands: adapter, choose: (value) => choose({ adapter: value }) },
    }),
    line("host", "screen.test-ai.host", "screen.test-ai.host-help", own?.host),
    line("developer", "screen.test-ai.developer", "screen.test-ai.developer-help", own?.developer),
    priceFields(own, at, known.language),
    checkFields(own, chosen, choose, at),
    own === null ? null : layout("small", said("screen.test-ai.change-ends")),
    own === null && lacksKey && chosen.takesKey === "yes" && chosen.goesOn
      ? layout("note", said("screen.test-ai.lasting-without"))
      : null,
    waits ? layout("note", said("screen.test-ai.lasting-needed")) : null,
    layout(
      "acts",
      waits
        ? press({
            label: "screen.test-ai.lasting-go-on",
            means: "screen.test-ai.lasting-go-on-means",
            does: () => choose({ goesOn: true }),
          })
        : act(OPS.saveOwnAi, {
            key: own?.ai ?? "new",
            reason: "none",
            ...(own === null ? { tone: "primary" as const } : { label: "screen.test-ai.save" as const }),
            args,
            then: ({ written }) => {
              fields.saved(of);
              saved(written);
            },
          }),
    ),
  );
}

// ---- what the gateway knows of it ----

/** The steps of making a custom provider at the gateway by hand, for the scheme and host of the address alone. */
const byHand = ({ address }: OwnAi): View =>
  layout(
    "stack",
    list(
      [
        said("screen.connect-ai.dashboard-open"),
        said("screen.test-ai.gateway-menu"),
        said("screen.test-ai.gateway-add"),
        said("screen.test-ai.gateway-slug"),
        together(said("screen.test-ai.gateway-base"), toKeep({ text: originOf(address) })),
        said("screen.test-ai.gateway-save"),
      ],
      { numbered: true },
    ),
    linkBeside("https://dash.cloudflare.com", said("screen.connect-ai.dashboard-link")),
  );
const originOf = (address: string): string => {
  try {
    return new URL(address).origin;
  } catch {
    return address;
  }
};
/** Giving the name that was made there. */
function namingIt(own: OwnAi, label: Phrase): View {
  const name = `gateway-${own.ai}`;
  const { ai, plan: _plan, recipient: _recipient, result: _result, atGateway: _known, ...as } = own;
  return form(
    field({
      name,
      label: "screen.test-ai.gateway-name",
      help: "screen.test-ai.gateway-name-help",
      takes: "line",
      most: 100,
    }),
    layout(
      "acts",
      act(OPS.saveOwnAi, {
        key: `gateway-${ai}`,
        label,
        reason: "none",
        args: ({ typed }) => {
          const given = typed(name).trim();
          return given === ""
            ? missing("screen.test-ai.gateway-name-needed")
            : { ai, own: { ...as, gateway: given as Extract<OwnAi["atGateway"], { gateway: unknown }>["gateway"] } };
        },
      }),
    ),
  );
}
/** What the gateway knows of an AI that takes a pasted key, and what is still to be done there. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
function atGatewayShown(own: OwnAi): View | null {
  const { atGateway: known } = own;
  const state = strong(said(codeWord("ai-catalog.at-gateway.state", known.state)));
  switch (known.state) {
    case "not_needed":
      return null;
    case "to_be_told":
      return told(
        "clock",
        state,
        space,
        said("screen.test-ai.gateway-telling"),
        space,
        said("screen.ai.since-when"),
        space,
        moment(known.since),
        called("."),
      );
    case "to_be_typed":
      return told(
        "flagged",
        layout(
          "stack",
          state,
          layout(
            "small",
            said("screen.test-ai.gateway-why"),
            space,
            said(codeWord("ai-catalog.at-gateway.because", known.because)),
            called("."),
          ),
          byHand(own),
          namingIt(own, "screen.test-ai.gateway-give"),
        ),
      );
    case "told":
      return layout("small", state, called(": "), identifier(known.gateway));
    case "typed":
      return layout(
        "stack",
        layout("small", state, called(": "), identifier(known.gateway)),
        fold(
          `gateway-again-${own.ai}`,
          "screen.test-ai.gateway-wrong",
          layout(
            "stack",
            layout("small", said("screen.test-ai.gateway-wrong-says")),
            namingIt(own, "screen.test-ai.gateway-correct"),
          ),
        ),
      );
  }
}

// ---- an AI that was stated ----

export type RemovedAi = {
  readonly ai: string;
  readonly name: string;
  readonly atGateway: Answer<"removeOwnAi">["atGateway"];
};
/** What was stated of an AI, changing that, and removing it. */
// canon:jg6v82 — Test an AI that isn't listed
export function ownShown(own: OwnAi, saves: Saves, removed: (what: RemovedAi) => void, known: Known): View {
  const rows: readonly (readonly [Phrase, ViewPart])[] = [
    ["screen.test-ai.address-is", identifier(own.address)],
    ["screen.test-ai.model", identifier(own.model)],
    ["screen.test-ai.form-is", formNamed(own.adapter, known)],
    ["screen.ai.made-by", called(own.developer)],
    ["screen.test-ai.takes-key", said(own.takesKey ? "screen.test-ai.takes-key-yes" : "screen.test-ai.takes-key-no")],
    ["screen.ai.prices", factShown(own.prices, (prices) => pricesShown(prices, known.language))],
  ];
  return layout(
    "stack",
    layout("small", receiversOf(known, [own.ai])),
    atGatewayShown(own),
    facts(rows),
    fold(`own-checks-${own.ai}`, "screen.ai.checks", checksShown(own, own.checks, known, own.ai)),
    fold(`own-change-${own.ai}`, "screen.test-ai.change", statingForm(own, saves, known)),
    layout(
      "acts",
      act(OPS.removeOwnAi, {
        key: own.ai,
        reason: "none",
        args: () => ({ ai: own.ai }),
        then: ({ written: { atGateway } }) => removed({ ai: own.ai, name: own.name, atGateway }),
      }),
    ),
  );
}
