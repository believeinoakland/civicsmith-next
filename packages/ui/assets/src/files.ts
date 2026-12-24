// The files of the look: what each is called, where it is served and what it is served as.

import type { Asset, AssetName } from "../contract.ts";

export const ICONS = [
  "mark",
  "capture",
  "connection",
  "testimony",
  "subject",
  "undetermined",
  "withheld",
  "unrated",
  "nobody",
  "refused",
  "machine",
  "elsewhere",
  "accepted",
  "unevaluated",
  "flagged",
  "todo",
  "noticed",
  "status",
  "hint",
  "hunch",
  "wizard",
  "outward",
  "signed",
  "hold",
  "changed",
  "clock",
  "tension",
  "question",
  "finding",
  "case",
  "plan",
  "standard",
  "timeline",
  "money",
  "queue",
  "home",
  "project",
  "search",
  "add",
  "settings",
  "group",
  "close",
  "next",
  "back",
  "camera",
  "expand",
  "dock",
  "document",
  "due",
  "sever",
] as const;

const FACES = [
  "source-code-pro-latin-ext-wght-normal",
  "source-code-pro-latin-wght-normal",
  "source-code-pro-vietnamese-wght-normal",
  "source-sans-3-latin-ext-wght-italic",
  "source-sans-3-latin-ext-wght-normal",
  "source-sans-3-latin-wght-italic",
  "source-sans-3-latin-wght-normal",
  "source-sans-3-vietnamese-wght-italic",
  "source-sans-3-vietnamese-wght-normal",
  "source-serif-4-latin-ext-opsz-italic",
  "source-serif-4-latin-ext-opsz-normal",
  "source-serif-4-latin-opsz-italic",
  "source-serif-4-latin-opsz-normal",
  "source-serif-4-vietnamese-opsz-italic",
  "source-serif-4-vietnamese-opsz-normal",
] as const;
const LICENSED = ["source-serif-4", "source-sans-3", "source-code-pro"] as const;

export const addressOf = (name: AssetName): string => `/assets/${name}`;

const asset = (name: AssetName, type: Asset["type"]): Asset => ({ name, address: addressOf(name), type });

export const ASSETS: readonly Asset[] = [
  asset("faces.css", "text/css"),
  asset("look.css", "text/css"),
  asset("screens.css", "text/css"),
  asset("icons.svg", "image/svg+xml"),
  asset("mark.svg", "image/svg+xml"),
  ...FACES.map((face) => asset(`fonts/${face}.woff2`, "font/woff2")),
  ...LICENSED.map((face) => asset(`fonts/OFL-${face}.txt`, "text/plain")),
];

export const assetFile = (name: AssetName): URL => new URL(`./files/${name}`, import.meta.url);
