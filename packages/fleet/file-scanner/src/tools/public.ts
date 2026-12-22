// Whether an address is on the public network, told by its form alone: a name that resolves to a private address cannot
// be told here.

/** Names kept for networks of one's own, or that no public server answers under. */
const OWN_NAMES = /(^|\.)(localhost|local|internal|arpa|lan|corp|home|mail|intranet|private|test|invalid|onion)$/;

/** The IPv4 ranges that are not public, each its first address and the bits it is told by. */
const NOT_PUBLIC: readonly (readonly [first: string, bits: number])[] = [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.0.2.0", 24],
  ["192.88.99.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["198.51.100.0", 24],
  ["203.0.113.0", 24],
  ["224.0.0.0", 3],
];

const numberOf = (v4: string): number => v4.split(".").reduce((n, part) => n * 256 + Number(part), 0);
const publicV4 = (at: number): boolean =>
  !NOT_PUBLIC.some(([first, bits]) => {
    const size = 2 ** (32 - bits);
    return Math.floor(at / size) === numberOf(first) / size;
  });

/** Only 2000::/3 is given out for public use; within it, not the ranges kept for protocols and documentation, nor a 6to4
 *  address of an IPv4 one that is not public. */
function publicV6(host: string): boolean {
  const [before = "", after = ""] = host.split("::");
  const groups = before.split(":").filter((g) => g !== "");
  const last = after.split(":").filter((g) => g !== "");
  while (groups.length + last.length < 8) groups.push("0");
  const [a = 0, b = 0, c = 0] = [...groups, ...last].map((g) => Number.parseInt(g, 16));
  if (a < 0x2000 || a > 0x3fff || (a === 0x3fff && b < 0x1000)) return false;
  if (a === 0x2001 && (b < 0x200 || b === 0xdb8)) return false;
  return a !== 0x2002 || publicV4(b * 65_536 + c);
}

/** Whether a host, in the spelling `URL` gives it, is a public one. */
export function isPublicHost(hostname: string): boolean {
  const host = hostname.replace(/\.$/, "");
  if (host.startsWith("[")) return publicV6(host.slice(1, -1));
  if (/^\d+(\.\d+){3}$/.test(host)) return publicV4(numberOf(host));
  return host.includes(".") && !OWN_NAMES.test(host);
}
