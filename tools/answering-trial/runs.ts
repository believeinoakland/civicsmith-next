// How words are found in a text, and told apart from nearly the same ones: for whoever draws a set and whoever judges by it.

/** Whether a text has a run of words, in small letters or capitals, and not within a longer word or number. */
export const has = (text: string, run: string): boolean => {
  const [all, one] = [text.toLowerCase().replace(/\s+/g, " "), run.toLowerCase()];
  const isSign = (sign = " "): boolean => /[\p{L}\p{N}]/u.test(sign);
  for (let at = all.indexOf(one); at >= 0; at = all.indexOf(one, at + 1))
    if (!isSign(all[at - 1]) && !isSign(all[at + one.length])) return true;
  return false;
};

/** Whether two words differ by one sign: another, one more or one fewer. */
export const isOneOff = (one: string, two: string): boolean => {
  if (one.length > two.length) return isOneOff(two, one);
  const at = [...one].findIndex((sign, n) => sign !== two[n]);
  if (at < 0) return two.length === one.length + 1;
  return one.slice(at + (one.length === two.length ? 1 : 0)) === two.slice(at + 1);
};
