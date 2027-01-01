// Languages by their names, each as its own readers write it.

import { called, type View } from "@civicsmith/ui-shell";

/** A language's name in itself, or its tag where the browser knows no name for it. */
export function languageName(tag: string): View {
  try {
    return called(new Intl.DisplayNames([tag], { type: "language" }).of(tag) ?? tag);
  } catch {
    return called(tag);
  }
}

/** Languages to be offered as somebody types: those a browser has words for, by their tags, one tag for each (Filipino's
 *  is `fil`, and browsers name `tl` the same). */
const OFFERED = [
  ..."am ar bn bs de el en es fa fil fr gu hi hmn hr ht hy id it ja km ko lo ml mn my ne pa pl ps pt ro ru so sr sw ta te".split(
    " ",
  ),
  ..."th ti tr uk ur vi yo zh-Hans zh-Hant".split(" "),
];

/** The languages this device is set to read, the first first, without the country each is read in. A script is said where
 *  the language is offered by its script, or where it isn't the one the language is mostly written in: a tag that names
 *  only a country, such as `zh-TW`, tells it too. */
// canon:m3fwrt — The invitee opens the invitation and first chooses their language
export const deviceLanguages = (): readonly string[] => [
  ...new Set(
    (globalThis.navigator?.languages ?? []).map((tag) => {
      const { language, script } = new Intl.Locale(tag).maximize();
      const whole = `${language}-${script}`;
      return OFFERED.includes(whole) || script !== new Intl.Locale(language).maximize().script ? whole : language;
    }),
  ),
];

export const offeredLanguages = (): readonly { readonly value: string; readonly words: View }[] =>
  OFFERED.map((value) => ({ value, words: languageName(value) }));
