// The words of the interface and the languages the team reads them in: which languages those are, what a member of each
// sees, and every word there is, found by its English.

import { type Word, words } from "@civicsmith/edge-words";
import {
  called,
  empty,
  heading,
  layout,
  link,
  look,
  type Phrase,
  press,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  searchBox,
  section,
  state,
  strong,
  tag,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type Answer, OPS } from "./ops.ts";
import { AT } from "./parts.ts";

type Reads = { readonly languages: Answer<"teamLanguages"> };
/** The words last looked for: `null` before any look, and empty after a press with nothing typed. */
type Memory = { readonly words: string | null };
type Translations = ScreenView<Reads, Memory>;

const isEnglish = (tagged: string): boolean => tagged === "en" || tagged.startsWith("en-");
const languageNamed = (tagged: string, language: string): string =>
  new Intl.DisplayNames([language], { type: "language" }).of(tagged) ?? tagged;

/** The languages the team stated, and what a member who reads each of them sees. */
// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
const read = ({ liking, me }: Translations, { languages }: Answer<"teamLanguages">): View => {
  const others = languages.filter((one) => !isEnglish(one));
  return together(
    others.length === 0
      ? empty("screen.translations.english-only")
      : layout(
          "sheet",
          ...others.map((one) =>
            row({
              key: one,
              mark: withIcon("group"),
              words: strong(called(languageNamed(one, liking.language))),
              beneath: said("screen.translations.in-english"),
              end: tag("screen.translations.untranslated"),
            }),
          ),
        ),
    layout("note", said("screen.translations.not-yet")),
    me?.administrator === true
      ? layout("links", link(screenAddress(AT.team), withIcon("group", said("screen.translations.to-team"))))
      : null,
  );
};

/** The most words shown at once. */
const SHOWN = 50;
const wordRow = ({ key, en, note, protected: kept }: Word): View =>
  row({
    key,
    words: called(en),
    ...(note !== null && { beneath: called(note) }),
    end: kept ? tag("screen.translations.protected", { means: "screen.translations.protected-means" }) : null,
  });

/** Every word there is, by words of its English. */
// canon:hhvaht — The interface's words live in one place, each with a stable key
const every = ({ memory, remember }: Translations): View => {
  const sought = memory.words?.toLocaleLowerCase("en") ?? "";
  const found = sought === "" ? [] : words().filter(({ en }) => en.toLocaleLowerCase("en").includes(sought));
  const count: Phrase = {
    key: found.length > SHOWN ? "screen.translations.found-first" : "screen.translations.found",
    values: { count: found.length, shown: SHOWN },
  };
  return together(
    searchBox(
      { name: "words", label: "screen.translations.look-for" },
      press({
        label: "screen.translations.look",
        means: "screen.translations.look-means",
        icon: "search",
        tone: "primary",
        does: ({ typed }) => remember({ words: typed("words").trim() }),
      }),
    ),
    memory.words === null
      ? null
      : memory.words === ""
        ? layout("note", said("screen.find.look-words-needed"))
        : found.length === 0
          ? empty("screen.translations.none-found")
          : together(layout("small", said(count)), layout("sheet", ...found.slice(0, SHOWN).map(wordRow))),
  );
};

// canon:r7njab — Translations
export const translations: Screen<Reads, Memory> = {
  id: "translations",
  at: AT.translations,
  frame: "working",
  title: "screen.translations.title",
  place: "settings",
  memory: { words: null },
  asks: () => ({ languages: look(OPS.teamLanguages, {}) }),
  draw: (view) =>
    together(
      heading("screen.translations.purpose", "screen.translations.title", said("screen.translations.says")),
      section(
        "screen.translations.languages",
        state(view.readings.languages, (languages) => read(view, languages)),
      ),
      section("screen.translations.every", every(view)),
      section("screen.translations.local", layout("note", said("screen.translations.local-says"))),
    ),
};
