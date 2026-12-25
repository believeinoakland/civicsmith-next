// Whether one address is another cut back: of the same host, its path where the other's begins, and nothing after it;
// and whether a text is an address and nothing more, however it is spelled.

type ParsedAddress = {
  readonly protocol: string;
  readonly host: string;
  readonly username: string;
  readonly password: string;
  readonly pathname: string;
  readonly search: string;
  readonly hash: string;
};

// The platform's URL parser, which Workers and Node both provide as a global, typed for what is read of it here.
type Platform = { readonly URL: new (address: string) => ParsedAddress };

// An address with no scheme is read as a web address, as a browser reads one typed into it.
function parsed(address: string): ParsedAddress | null {
  const { URL } = globalThis as unknown as Platform;
  const given = address.trim();
  try {
    return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(given) ? given : `https://${given}`);
  } catch {
    return null;
  }
}

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function isCutBack(address: string, kept: string): boolean {
  if (kept === address) return true;
  const [from, to] = [parsed(address), parsed(kept)];
  if (from === null || to === null) return kept !== "" && !/[?#]/.test(kept) && address.startsWith(kept);
  return (
    to.host === from.host &&
    to.username === "" &&
    to.password === "" &&
    to.search === "" &&
    to.hash === "" &&
    from.pathname.startsWith(to.pathname)
  );
}

const isSpaced = (text: string): boolean => /\S\s+\S/.test(text);
const unspaced = (text: string): string => text.replace(/\s+/g, "");

/** Whether a text is a web address and nothing more, with its scheme or without. One with a space between two words is
 *  one still where the space stands in its query, or in a `#` part that names a page, as between words searched for:
 *  those can't be told from words that follow the address, unless they close as a sentence does. A space before the
 *  query itself is a slip of the typing. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function isAddressAlone(given: string): boolean {
  const text = given.replace(/\s+(?=\?[^\s?=]+=|#[/!])/, "");
  if (isSpaced(text) && (!/^\s*\S*(?:\?|#[/!])\S/.test(text) || /[.!?]["')\]]*\s*$/.test(text))) return false;
  const one = parsed(unspaced(text));
  return one !== null && (/^\s*[a-z][a-z0-9+.-]*:\/\//i.test(text) || /\.[^.:]{2,}\.?(?::\d+)?$/.test(one.host));
}

// The words an address holds, however its characters are encoded: `+` and `%20` are both a space. A `%` that is itself
// encoded stays so, and a byte beyond ASCII is left as the parser writes one.
const worded = (part: string): string =>
  part.replaceAll("+", " ").replace(/%(?!25)[0-9a-f]{2}/gi, (one) => {
    const code = Number.parseInt(one.slice(1), 16);
    return code < 0x80 ? String.fromCharCode(code) : one.toUpperCase();
  });
const unslashed = (part: string): string => part.replace(/\/+$/, "");
const queryOf = ({ search }: ParsedAddress, plain: (part: string) => string): string =>
  JSON.stringify(
    search
      .slice(1)
      .split("&")
      .map((part) => unslashed(plain(part)))
      .filter((part) => part !== "")
      .sort(),
  );

/** Whether a text is the address given and nothing more. Set aside are what neither adds words nor hides those
 *  searched for: spaces in it or around it, `http`, `https` or no scheme, the letter case of its host, how its characters are
 *  encoded, the order of its query and the query's empty parts, and a slash that closes its path or a part of its query.
 *  A login or a `#` part of the address may be wanting. A login of the text's own is more than the address, and so is a
 *  `#` part of its own that holds a space, or that differs where the address names its page by that part. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function isSameAddress(text: string, address: string): boolean {
  if (text.trim() === address.trim()) return true;
  // A space typed where the address has another, or none, is set aside by taking out every one of both.
  const plain = (part: string): string => (isSpaced(text) ? unspaced(worded(part)) : worded(part));
  const [one, other] = [parsed(unspaced(text)), parsed(address)];
  if (one === null || other === null) return false;
  const isWeb = ({ protocol }: ParsedAddress): boolean => /^https?:$/.test(protocol);
  const login = ({ username, password }: ParsedAddress): string => `${username}:${password}`;
  // Read from the text itself, since the parser encodes a space.
  const isAnchor = !/#.*\s/s.test(text.trim()) && !/^#[/!]/.test(other.hash);
  return (
    (one.protocol === other.protocol || (isWeb(one) && isWeb(other))) &&
    one.host === other.host &&
    (login(one) === ":" || login(one) === login(other)) &&
    unslashed(plain(one.pathname)) === unslashed(plain(other.pathname)) &&
    queryOf(one, plain) === queryOf(other, plain) &&
    (one.hash === "" || plain(one.hash) === plain(other.hash) || isAnchor)
  );
}
