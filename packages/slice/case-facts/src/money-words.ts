// An amount of money as a reader writes it. The signs are those that the checks of a case's sentences read, each of one
// currency alone, and are fixed here: what a platform holds of a currency changes, and a case's text may not.
const SIGNS: Readonly<Record<string, string>> = { USD: "$", EUR: "€", GBP: "£", JPY: "¥" };

/** Digits with a comma between each three before the point, and otherwise as they are. */
export function grouped(digits: string): string {
  const [whole = "", part] = digits.split(".");
  const apart = whole.replace(/\B(?=(\d{3})+$)/g, ",");
  return part === undefined ? apart : `${apart}.${part}`;
}

export function moneyWords(amount: string, currency: string): string {
  const isLess = amount.startsWith("-");
  const digits = isLess ? amount.slice(1) : amount;
  const sign = Object.hasOwn(SIGNS, currency) ? SIGNS[currency] : `${currency} `;
  const written = /^\d+(?:\.\d+)?$/.test(digits) ? grouped(digits) : digits;
  return `${isLess ? "-" : ""}${sign}${written}`;
}
