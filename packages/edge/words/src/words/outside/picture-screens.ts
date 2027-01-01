// What a graph's legend says of the point at the end of a line.

import type { ScreenWord } from "./screens.ts";

export const PICTURE_WORDS = {
  "screen.shell.graph-point": { en: "Which way it goes" },
  "screen.shell.graph-point-means": {
    en: "The point stands at the second of the two, as the line's explanation names them.",
  },
} as const satisfies Readonly<Record<`screen.${string}`, ScreenWord>>;
