// Fixed vocabularies. The link kinds are Bob's (harvest map §6 item 97). The entry kinds are a
// starting list, set with the organization (docs/canon-index/ORGANIZATION.md) and changed here
// only by a reviewed pull request. Property names are not listed here: they are entries of kind
// "property" in the canon itself (Foundation › How this canon is organized), so the canon defines
// its own vocabulary. `guarded` is built in, because the Worker enforces it.

export const RELS = ["because", "serves", "meets", "part_of", "applies_to", "implements", "see"];
export const REASON_RELS = ["because", "serves", "meets"];

export const KINDS = [
  "group",
  "mission", "value", "principle", "standard", "objective", "priority",
  "requirement", "rule", "design",
  "experience", "audience", "use-case", "journey", "step", "screen", "wizard",
  "convention", "platform", "package", "property",
];

export const STANDINGS = ["settled", "provisional", "open"];
export const BUILTIN_PROPERTIES = ["guarded"];
export const ROLES = ["architect", "builder", "bob"];
export const QUESTION_KINDS = ["question", "challenge", "lapse"];

// Six characters from a 32-letter alphabet without i, l, o, u: about a billion keys.
export const KEY_ALPHABET = "0123456789abcdefghjkmnpqrstvwxyz";
export const KEY_RE = /^[0-9a-hjkmnp-tv-z]{6}$/;

export function newKey() {
  const b = new Uint8Array(6);
  crypto.getRandomValues(b);
  let s = "";
  for (const x of b) s += KEY_ALPHABET[x & 31];
  return s;
}

export function newId(prefix) {
  const b = new Uint8Array(8);
  crypto.getRandomValues(b);
  return prefix + Array.from(b, (x) => KEY_ALPHABET[x & 31]).join("");
}
