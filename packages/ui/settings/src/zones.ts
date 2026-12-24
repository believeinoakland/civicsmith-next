// The time zones a team may state, by their names in the reader's language.

import { called, type View } from "@civicsmith/ui-shell";

export type Zones = readonly { readonly value: string; readonly words: View }[];

/** A zone's name in a language, such as "Pacific Time", or its identifier where the browser has none. */
export function zoneName(zone: string, language: string): string {
  try {
    const parts = new Intl.DateTimeFormat(language, { timeZone: zone, timeZoneName: "longGeneric" }).formatToParts(0);
    return parts.find(({ type }) => type === "timeZoneName")?.value ?? zone;
  } catch {
    return zone;
  }
}

/** Returns what names every time zone this browser knows. It names each language's once, since that takes long and a
 *  screen is drawn often. */
export function zoneNames(): (language: string) => Zones {
  const named = new Map<string, Zones>();
  return (language) => {
    const zones =
      named.get(language) ??
      Intl.supportedValuesOf("timeZone").map((zone) => ({ value: zone, words: called(zoneName(zone, language)) }));
    named.set(language, zones);
    return zones;
  };
}
