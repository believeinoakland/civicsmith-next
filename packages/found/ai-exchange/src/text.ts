// Texts as an AI is shown them.

export const inLine = (text: string): string => text.replace(/[\s\p{Cc}\p{Cf}]+/gu, " ").trim();

const isInWord = (sign: string): boolean => /[\p{L}\p{N}]/u.test(sign);
export function standsIn(sentence: string, words: string): boolean {
  const [text, sought] = [inLine(sentence), inLine(words)];
  if (sought === "") return false;
  for (let at = text.indexOf(sought); at >= 0; at = text.indexOf(sought, at + 1))
    if (!isInWord(text[at - 1] ?? " ") && !isInWord(text[at + sought.length] ?? " ")) return true;
  return false;
}
