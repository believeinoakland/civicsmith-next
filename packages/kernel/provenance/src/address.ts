// Whether one address is another cut back: of the same host, its path where the other's begins, and nothing after it;
// and whether a text is an address and nothing more, however it is spelled.

type ParsedAddress = {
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

/** Whether a text is the address given and nothing more: spaces around it, its scheme or the want of one, the letter
 *  case of its host, the order of its query and what follows a `#` are set aside, as none of them hides what was
 *  searched for. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function isSameAddress(text: string, address: string): boolean {
  if (text.trim() === address.trim()) return true;
  const [one, other] = [parsed(text), parsed(address)];
  if (one === null || other === null) return false;
  const query = ({ search }: ParsedAddress): string => search.slice(1).split("&").sort().join("&");
  return one.host === other.host && one.pathname === other.pathname && query(one) === query(other);
}
