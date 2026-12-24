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

/** The languages this device is set to read, the first first, without the country each is read in. */
export const deviceLanguages = (): readonly string[] => [
  ...new Set(
    (globalThis.navigator?.languages ?? []).map((tag) => {
      const { language, script } = new Intl.Locale(tag);
      return script === undefined ? language : `${language}-${script}`;
    }),
  ),
];

/** Languages to be offered as somebody types: those a browser has words for, by their tags. */
const OFFERED = [
  ..."am ar bn bs de el en es fa fil fr gu hi hmn hr ht hy id it ja km ko lo ml mn my ne pa pl ps pt ro ru so sr sw ta te".split(
    " ",
  ),
  ..."th ti tl tr uk ur vi yo zh-Hans zh-Hant".split(" "),
];
export const offeredLanguages = (): readonly { readonly value: string; readonly words: View }[] =>
  OFFERED.map((value) => ({ value, words: languageName(value) }));
