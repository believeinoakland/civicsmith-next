// Why a sentence is pointed out: a phrase of the lists held for its language, a name the record holds of somebody who
// acted, or a proposal. Nothing here decides anything: the member resolves each.
import type { PhrasingKind } from "@civicsmith/found-jurisdictions";
import type { Id } from "@civicsmith/kernel-grammar";
import { entityOf } from "@civicsmith/substrate-entities";
import { holderOf } from "@civicsmith/substrate-organisations";
import { eventOf } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { actDay } from "./act-day.ts";
import { primaryOf } from "./evidence.ts";
import { type Eyes, sayingTo } from "./eyes.ts";
import { proposalsHeld, type ReasonHeld } from "./held.ts";
import { PHRASINGS } from "./phrasings.ts";
import type { CiteHeld } from "./rests.ts";
import { actionWhole, determinationRead, determinationsUnder, determinationWhole, isActWithdrawn } from "./rests.ts";
import type { State } from "./state.ts";
import { asJson, sentenceKey } from "./values.ts";

const plain = (words: string): string =>
  words.normalize("NFC").toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/gu, " ");
const LETTER = "[\\p{L}\\p{M}\\p{N}_]";
/** What finds a phrase as whole words, in any case. */
function finderOf(phrase: string): (sentence: string) => boolean {
  const escaped = plain(phrase.trim()).replace(/[\\^$.*+?()[\]{}|/-]/g, "\\$&");
  const finds = new RegExp(`(?<!${LETTER})${escaped}(?!${LETTER})`, "u");
  return (sentence) => finds.test(plain(sentence));
}
type Finds = {
  readonly for: C.PointedOut["for"];
  readonly phrase: string;
  readonly by: "list" | "record";
  readonly in: (sentence: string) => boolean;
};

const READS_AS: Readonly<Record<PhrasingKind, C.PointedOut["for"]>> = {
  assertion: "asserts_breach",
  position: "states_position",
  own_benefit_ask: "asks_own_benefit",
};
/** Whether a list is held for a language. What a profile adds to one that has none is matched, and is no list. */
export const phrasingsHeld = (language: string): boolean => PHRASINGS[primaryOf(language)] !== undefined;
/** The phrases for a language, with those the profiles add. */
// canon:fbybmj — Sentences that read as assertions are pointed out before approval, from a list of phrasings for each language
function phrasesFor(state: State, language: string): readonly Finds[] {
  const primary = primaryOf(language);
  type Added = { readonly locale: string; readonly kind: PhrasingKind; readonly phrase: string };
  const added = ((state.given.profiles().view.phrasings ?? []) as unknown as readonly Added[]).filter(
    ({ locale }) => primaryOf(locale) === primary,
  );
  return (Object.keys(READS_AS) as readonly PhrasingKind[]).flatMap((kind) =>
    [
      ...new Set([
        ...(kind === "assertion" ? [] : (PHRASINGS[primary]?.[kind] ?? [])),
        ...added.filter((one) => one.kind === kind).map((one) => one.phrase),
      ]),
    ].map((phrase): Finds => ({ for: READS_AS[kind], phrase, by: "list", in: finderOf(phrase) })),
  );
}

/** The names of those who acted, as the record holds them, but of the officials responsible: whoever holds the office
 *  spoken to, or held the office judged on the day of the act. */
// canon:mvz62j — A write-up names the office and the official responsible, and staff below only where the evidence turns on their own act
function staffNamed(eyes: Eyes, cited: readonly string[]): readonly Finds[] {
  const { state, ctx } = eyes;
  const { entities, organisations, time, whole } = state.given;
  const action = eyes.action === null ? null : actionWhole(state, eyes.action.action);
  const officials = new Set<string>();
  if (action?.to.is === "office" && action.to.heldBy !== null) officials.add(action.to.heldBy);
  const acted = new Set<string>();
  for (const id of new Set([...(action === null ? [] : determinationsUnder(action)), ...cited])) {
    // Whoever holds the office is so whoever asks; who acted is told only as the call may see it.
    const held = determinationWhole(state, id);
    if (held === null || isActWithdrawn(eyes.sight, id)) continue;
    const { event, office } = held.act;
    const read = event === null ? null : eventOf(time, whole(), event);
    const day = read?.ok === true ? (actDay(state, held, read.value)?.when ?? null) : null;
    const holder = day === null ? null : holderOf(organisations, whole(), office, asJson(day) as never);
    if (holder?.ok === true && holder.value.holder !== null) officials.add(holder.value.holder);
    if (!eyes.sees(id as Id<string>)) continue;
    for (const { entity } of determinationRead(state, ctx, id)?.act.actors ?? []) acted.add(String(entity));
  }
  return [...acted]
    .filter((one) => !officials.has(one))
    .flatMap((one) => {
      const held = entityOf(entities, ctx, one);
      if (!held.ok || held.value.kind !== "person") return [];
      return [...new Set([held.value.label, ...held.value.aliases])].map(
        (phrase): Finds => ({ for: "names_staff", phrase, by: "record", in: finderOf(phrase) }),
      );
    });
}

/** Why each sentence is pointed out now, by its key. `cited` are the determinations that the sentences cite, beside
 *  those the action rests on. At once, so that an approval is judged by it in its own transaction. */
// canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
export function pointedIn(
  eyes: Eyes,
  of: {
    readonly text: C.TextId | null;
    readonly sentences: readonly string[];
    readonly language: string;
    readonly cites: readonly CiteHeld[];
  },
): ReadonlyMap<string, readonly C.PointedOut[]> {
  const cited = of.cites.flatMap((one) => ("determination" in one ? [one.determination] : []));
  const finds = [...phrasesFor(eyes.state, of.language), ...staffNamed(eyes, cited)];
  const proposals = of.text === null ? [] : proposalsHeld(eyes.state, of.text);
  const saying = sayingTo(eyes.state, eyes.ctx);
  const proposed = proposals.flatMap((held) => {
    const { proposal, machine } = held;
    const says = eyes.tells(proposal) ? null : saying(held);
    return (says?.sentences ?? []).map((one) => ({
      ...{ key: one.sentence, for: one.for, phrase: one.why, by: { proposal, machine } },
    }));
  });
  return new Map(
    of.sentences.map((sentence) => {
      const key = sentenceKey(sentence);
      return [
        key,
        [
          ...finds.filter((one) => one.in(sentence)).map(({ for: reads, phrase, by }) => ({ for: reads, phrase, by })),
          ...proposed.flatMap((one) => (one.key === key ? [{ for: one.for, phrase: one.phrase, by: one.by }] : [])),
        ],
      ] as const;
    }),
  );
}

/** What a reason is known by, so that one that came after a sentence was resolved is told from those that stood. One of
 *  a proposal is that proposal's, whatever became of its words. */
export const reasonKey = ({ for: reads, phrase, by }: ReasonHeld): string =>
  JSON.stringify(typeof by === "string" ? [reads, by, phrase] : [reads, by.proposal]);
