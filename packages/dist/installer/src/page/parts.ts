// What the installer's pages are drawn with beyond the kit: its buttons, and what is said of a refusal.
import type { ScreenWordKey } from "@civicsmith/edge-words";
import {
  type Given,
  identifier,
  layout,
  type Phrase,
  paragraph,
  press,
  said,
  turnedAway,
  type View,
  type ViewPart,
  written,
} from "@civicsmith/ui-shell";
import type { RequestCode, StopCode } from "../../contract.ts";
import type { Fault } from "./asks.ts";
import type { Flow } from "./flow.ts";

/** A sentence of the installer's own, by what stands after `screen.install.`. */
export type Own = ScreenWordKey extends infer K ? (K extends `screen.install.${infer Rest}` ? Rest : never) : never;
type Values = Readonly<Record<string, string | number | Extract<Phrase, object>>>;
export const wordOf = (word: Own): ScreenWordKey => `screen.install.${word}` as ScreenWordKey;
export const own = (word: Own, values?: Values): Phrase =>
  values === undefined ? wordOf(word) : { key: wordOf(word), values };
export const says = (word: Own, values?: Values): View => said(own(word, values));
export const line = (word: Own, values?: Values): View => paragraph(says(word, values));

/** Several sentences or names, a line for each. */
export const lines = (...given: readonly ViewPart[]): View =>
  layout("stack", ...given.map((one) => (one === null ? null : paragraph(one))));

type Button = { readonly tone?: "primary" | "quiet"; readonly values?: Values; readonly key?: string };
/** A button: its word, the word that explains it, and what it does. */
export const button = (
  word: Own,
  means: Own,
  does: (given: Given) => void | Promise<void>,
  { tone, values, key }: Button = {},
): View =>
  press({
    label: own(word, values),
    means: own(means),
    does,
    ...(tone === undefined ? {} : { tone }),
    ...(key === undefined ? {} : { key }),
  });

export const back = (flow: Flow, at: Parameters<Flow["goes"]>[0], step?: number): View =>
  button("back", "back-means", () => flow.goes(at, step), { tone: "quiet" });

const REQUEST: Readonly<Record<RequestCode, Own>> = {
  request_malformed: "malformed",
  origin_refused: "origin",
  release_refused: "stop.release_refused",
  // Never said here: it brings the founder to the page where the permission is asked.
  permission_needed: "allow.ended",
};
/** What stands beside a stop: what Cloudflare said, as it said it, or the name of what it is about. */
const TELLS: Partial<Readonly<Record<StopCode, "said" | "name">>> = {
  ...{ cloudflare_away: "said", cloudflare_refused: "said" },
  ...{ name_taken: "name", read_back_differs: "name", parts_lag: "name", still_there: "name" },
};

/** Says what came to nothing, and whether anything was made: by what was asked, or before it (`isBegun`). */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export function faultSaid(
  fault: Fault | null,
  isBegun = false,
  notes: { readonly made: Own; readonly nothing: Own } = { made: "stop.made", nothing: "nothing-made" },
): ViewPart {
  if (fault === null) return null;
  if (fault === "unreached" || !("step" in fault)) {
    const said = turnedAway(says(fault === "unreached" ? "unreached" : REQUEST[fault.code]));
    // Of a removal whatever may be gone is always said.
    return notes.made === "remove.stop-made" && isBegun
      ? layout("stack", said, layout("note", says(notes.made)))
      : said;
  }
  const { code, detail, made } = fault;
  const seconds = code === "other_install_runs" ? Number(detail) : Number.NaN;
  const sentence =
    code === "other_install_runs"
      ? says("stop.other_install_runs", {
          minutes: Number.isFinite(seconds) ? Math.max(1, Math.ceil(seconds / 60)) : 10,
        })
      : says(`stop.${code}`);
  const tells = detail === null ? undefined : TELLS[code];
  return layout(
    "stack",
    turnedAway(sentence),
    tells === "name" && detail !== null ? paragraph(identifier(detail)) : null,
    // What Cloudflare said is another's, and shown as text alone.
    tells === "said" && detail !== null ? layout("note", lines(says("cloudflare-said"), written(detail))) : null,
    layout("note", says(made || isBegun ? notes.made : notes.nothing)),
  );
}
