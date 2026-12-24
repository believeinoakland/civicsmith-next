// The contract of `ui/assets`: the interface's frozen design data. The files every page of Civicsmith is drawn with (two
// stylesheets, the icons and the three typefaces), what each is served as, and the colors with the pairs they are used
// in. It holds data alone: nothing here draws, reads a file or reaches the network.
//
// The look is the design Bob approved. A change to it is a change of these files, never a rule a screen adds.

import {
  ASSETS as ASSETSImpl,
  addressOf as addressOfImpl,
  assetFile as assetFileImpl,
  ICONS as ICONSImpl,
} from "./src/files.ts";
import { COLORS as COLORSImpl, PAIRS as PAIRSImpl } from "./src/palette.ts";

/** A file of the look, by the name it has in this package. `look.css` holds the tokens (colors, type, space) in both
 *  themes and the parts every screen is made of; `screens.css`, linked after it, the arrangements of whole screens;
 *  `faces.css` the typefaces, by which part of which alphabet each file holds; `icons.svg` one symbol for each icon;
 *  `mark.svg` the mark of Civicsmith alone, for the browser's tab. */
// canon:zhzqjs — One look for every screen and the published case
// canon:rjceq5 — The mark: the wordmark with a plumb bob
export type AssetName =
  | "look.css"
  | "screens.css"
  | "faces.css"
  | "icons.svg"
  | "mark.svg"
  | `fonts/${string}.woff2`
  | `fonts/OFL-${string}.txt`;

/** A file as it is served: its name; its address on the team's own Civicsmith, from the first slash; and its media type.
 *  The licenses of the typefaces are among them, since each asks to travel with its face. */
// canon:0c8e49 — Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers
export type Asset = {
  readonly name: AssetName;
  readonly address: string;
  readonly type: "text/css" | "image/svg+xml" | "font/woff2" | "text/plain";
};

/** Every file, the stylesheets in the order a page links them. Each names the others only by their own addresses here,
 *  and no file names anything outside the team's Civicsmith. */
// canon:0c8e49 — Everything the interface needs ships inside the team's own installation: no outside fonts, analytics or trackers
// canon:8r8kdv — The shipped faces cover Latin, extended Latin and Vietnamese; other scripts use the device's own faces
export const ASSETS: readonly Asset[] = ASSETSImpl;

/** Takes a file's name and returns the address it is served at. */
export const addressOf: (name: AssetName) => string = addressOfImpl;

/** Takes a file's name and returns where its bytes are in this package, as a `file:` address, for the program that
 *  bundles the interface. Of no use in a browser. */
export const assetFile: (name: AssetName) => URL = assetFileImpl;

/** An icon's name. Each has one meaning wherever it stands: the mark of Civicsmith; the four evidence scales; the five
 *  gaps in what the record can tell; who made something; the queue's classes, the hint and the hunch; the wizard's
 *  walked path; what a heavy act does; change, time and tension; and the things and places members meet. `icons.svg`
 *  holds each as the symbol `i-<name>`. */
// canon:p3tjv1 — One icon set, drawn for Civicsmith, each icon with one meaning and always beside its word
// canon:j5qd9c — Each evidence scale has its own icon, and every grade badge has the same shape
// canon:126044 — The wizard mark is a walked path, never a gear
export type IconName = (typeof ICONSImpl)[number];

/** Every icon. */
export const ICONS: readonly IconName[] = ICONSImpl;

/** A color's name: the token `--c-<name>` of `look.css`. */
// canon:nwyr3e — The color roles
export type ColorName = keyof (typeof COLORSImpl)["light"];

/** Each color in each theme, as `#RRGGBB`. The stylesheet holds the same values. */
// canon:yy0dj5 — The dark theme is drawn, not inverted
export const COLORS: Readonly<Record<"light" | "dark", Readonly<Record<ColorName, string>>>> = COLORSImpl;

/** The pairs of colors used together, the first drawn on the second: `text`, each at 4.5 to 1 or more, and `graphic`
 *  (lines and marks), at 3 to 1 or more, in both themes. A pair used and not listed here is a defect. */
// canon:j9rt82 — Every color pairing reaches 4.5 to 1 for text and 3 to 1 for lines and marks, in light and dark, checked whenever the colors change
export const PAIRS: Readonly<Record<"text" | "graphic", readonly (readonly [ColorName, ColorName])[]>> = PAIRSImpl;
