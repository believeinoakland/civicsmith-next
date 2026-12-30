// What a browser is told that a file is, by its ending: of the files beside a copy's main program, and of the
// installer's own.

const KINDS: Readonly<Record<string, string>> = {
  ...{ html: "text/html", js: "text/javascript", mjs: "text/javascript", css: "text/css", json: "application/json" },
  ...{ svg: "image/svg+xml", png: "image/png", ico: "image/x-icon", webp: "image/webp", woff2: "font/woff2" },
  ...{ txt: "text/plain", wasm: "application/wasm", webmanifest: "application/manifest+json", map: "application/json" },
};

export const endingOf = (path: string): string => /\.([a-z0-9]+)$/.exec(path)?.[1] ?? "";
export const kindOf = (path: string): string => {
  const ending = endingOf(path);
  return (Object.hasOwn(KINDS, ending) ? KINDS[ending] : undefined) ?? "application/octet-stream";
};
