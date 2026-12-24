// The time zones a team may state, by their names in the reader's language.

import { called, type View } from "@civicsmith/ui-shell";

type Zones = readonly { readonly value: string; readonly words: View }[];
/** Each language's are named once, since that takes long and a screen is drawn often. They are the same for everybody. */
const NAMED = new Map<string, Zones>();

/** A zone's name in a language, such as "Pacific Time", or its identifier where the browser has none. */
export function zoneName(zone: string, language: string): string {
  try {
    const parts = new Intl.DateTimeFormat(language, { timeZone: zone, timeZoneName: "longGeneric" }).formatToParts(0);
    return parts.find(({ type }) => type === "timeZoneName")?.value ?? zone;
  } catch {
    return zone;
  }
}

/** Every time zone this browser knows. */
export function zones(language: string): Zones {
  const named =
    NAMED.get(language) ??
    Intl.supportedValuesOf("timeZone").map((zone) => ({ value: zone, words: called(zoneName(zone, language)) }));
  NAMED.set(language, named);
  return named;
}
