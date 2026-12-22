// What the package gives out and keeps is one object for every request an isolate serves, so nobody may write to it.

/** Freezes a value and all within it, and gives it back. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function frozen<const T>(value: T): T {
  if (typeof value === "object" && value !== null) {
    for (const within of Object.values(value)) frozen(within);
    Object.freeze(value);
  }
  return value;
}
