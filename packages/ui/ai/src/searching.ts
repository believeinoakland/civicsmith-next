// The search engine that serves the team where an AI has no search of its own: which there are, what each keeps of a
// search, which is chosen, and the key of one that takes a key. And two switches of the team's: testing AIs again, and
// the counts shared with Civicsmith.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  day,
  fold,
  layout,
  link,
  list,
  row,
  said,
  strong,
  subsection,
  tag,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { done, KEYHOLDER_LIMITS, keyGiven, limitsTold, line, sentences, space } from "./parts.ts";

type Settings = Answer<"searchSettings">;
type Engine = Settings["engines"][number];

/** What the page keeps of an engine's key: the form it is given by, and what became of one taken away. */
export type KeyMemory = {
  readonly giving: { readonly engine: string; readonly answer: Answer<"beginSearchKey"> } | null;
  readonly taken: { readonly name: string; readonly withdrawn: Answer<"removeSearchKey">["withdrawn"] } | null;
};
export const NO_KEY: KeyMemory = { giving: null, taken: null };

/** What an engine keeps of a search and does with it, and its own words for that. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export const engineTerms = ({ engine, terms }: Engine): View =>
  layout(
    "stack",
    layout(
      "small",
      sentences(
        said(terms.trainsOnSearches ? "screen.web-search.trains" : "screen.web-search.trains-not"),
        terms.licenseForGood ? said("screen.web-search.license") : null,
        terms.keepsDays === null
          ? said("screen.web-search.keeps-unlimited")
          : said({ key: "screen.web-search.keeps-days", values: { days: terms.keepsDays } }),
        terms.asksNothingPersonal ? said("screen.web-search.nothing-personal") : null,
      ),
    ),
    terms.said.length === 0
      ? null
      : fold(
          `engine-${engine}`,
          "screen.ai.engine-words",
          list(
            terms.said.map(({ words, page, read }) =>
              together(
                written(words),
                space,
                line(link(page, said("screen.ai.page")), together(said("screen.ai.read-on"), space, day(read))),
              ),
            ),
          ),
        ),
  );

/** How an engine stands. */
export const engineStands = ({ standing }: Engine): View =>
  tag(codeWord("web-search", standing), standing === "ready" ? { as: "good" } : { as: "attention" });

/** Giving an engine's key, what is told first, and taking away the one it has. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
function keyOf(one: Engine, memory: KeyMemory, remember: (some: Partial<KeyMemory>) => void): ViewPart {
  const { engine, name, reached, standing } = one;
  if (reached !== "service_key" || standing === "not_set_up") return null;
  const { giving } = memory;
  if (giving?.engine === engine)
    return keyGiven({ form: giving.answer.give, lapses: giving.answer.lapses }, "screen.ai.engine-key");
  const held = standing !== "key_needed";
  return fold(
    `key-${engine}`,
    "screen.ai.engine-key-part",
    layout(
      "stack",
      layout("small", said("screen.ai.key-told")),
      limitsTold(KEYHOLDER_LIMITS),
      layout(
        "acts",
        act(OPS.beginSearchKey, {
          key: engine,
          reason: "none",
          args: () => ({ engine, limitsTold: KEYHOLDER_LIMITS }),
          then: ({ written: answer }) => remember({ giving: { engine, answer }, taken: null }),
        }),
        held
          ? act(OPS.removeSearchKey, {
              key: engine,
              reason: "none",
              args: () => ({ engine }),
              then: ({ written: { withdrawn } }) => remember({ taken: { name, withdrawn }, giving: null }),
            })
          : null,
      ),
    ),
  );
}

/** Which engine searches the web for the team, and every other there is. An administrator chooses it, and gives or takes
 *  away its key. */
// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
export function searchPart(
  { engines, team }: Settings,
  administers: boolean,
  memory: KeyMemory,
  remember: (some: Partial<KeyMemory>) => void,
): View {
  const { taken } = memory;
  return layout(
    "stack",
    layout("note", said("screen.ai.search-says"), space, said("screen.assistant.searches-confidential")),
    taken === null
      ? null
      : done(
          { key: "screen.ai.engine-key-gone", values: { name: taken.name } },
          said(codeWord("keyholder", taken.withdrawn)),
        ),
    layout(
      "sheet",
      ...engines.map((one) =>
        row({
          key: one.engine,
          mark: withIcon("search"),
          words: strong(called(one.name)),
          end: together(
            team === one.engine ? [tag("screen.ai.engine-chosen", { as: "good" }), space] : null,
            engineStands(one),
          ),
          beneath: said(codeWord("web-search", one.reached)),
          says: layout(
            "stack",
            engineTerms(one),
            administers && team !== one.engine
              ? layout(
                  "acts",
                  act(OPS.setTeamSearch, {
                    label: "screen.ai.engine-choose",
                    reason: "none",
                    args: () => ({ engine: one.engine }),
                  }),
                )
              : null,
            administers ? keyOf(one, memory, remember) : null,
          ),
        }),
      ),
    ),
    team === null
      ? layout("small", said("screen.ai.engine-usual"))
      : administers
        ? layout(
            "acts",
            act(OPS.setTeamSearch, {
              label: "screen.ai.engine-back",
              reason: "none",
              args: () => ({ engine: null }),
            }),
          )
        : null,
  );
}

/** Whether AIs are tested again from time to time, and whether counts of use are sent to Civicsmith. */
// canon:7fj7wj — Regular re-tests cover only the AIs teams use, within a monthly cap, and an administrator may switch them off
// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
export const switchesPart = (retests: boolean | null, counts: boolean | null, administers: boolean): View =>
  layout(
    "stack",
    retests === null
      ? null
      : subsection(
          "screen.ai.retests",
          layout("small", said(retests ? "screen.ai.retests-are-on" : "screen.ai.retests-are-off")),
          administers
            ? layout(
                "acts",
                act(OPS.switchRetests, {
                  key: "part",
                  label: retests ? "screen.ai.retests-off" : "screen.ai.retests-on",
                  reason: "none",
                  args: () => ({ on: !retests }),
                }),
              )
            : null,
        ),
    counts === null
      ? null
      : subsection(
          "screen.ai.counts",
          layout("small", said(counts ? "screen.ai.counts-are-on" : "screen.ai.counts-are-off")),
          administers
            ? layout(
                "acts",
                act(OPS.shareCounts, {
                  ...(counts ? { label: "screen.ai.counts-stop" as const } : {}),
                  reason: "none",
                  args: () => ({ on: !counts }),
                }),
              )
            : null,
        ),
  );
