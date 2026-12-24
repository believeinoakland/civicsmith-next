// The page the interface runs in, as it is served.

import { findWord, say, type WordKey } from "@civicsmith/edge-words";
import { ASSETS, addressOf } from "@civicsmith/ui-assets";

/** The id of the element the interface draws in, and of the box its explanations open in. */
export const ROOT = "civicsmith";
export const TIP_BOX = "civicsmith-tip";

const escaped = (text: string): string =>
  text.replace(/[&<>"]/g, (one) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[one] ?? one);
const worded = (key: WordKey): string => escaped(say(findWord(key)?.key ?? key));

export const pageHtml = (script: string): string => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${worded("screen.shell.civicsmith")}</title>
${ASSETS.filter(({ type }) => type === "text/css")
  .map(({ address }) => `<link rel="stylesheet" href="${escaped(address)}">`)
  .join("\n")}
<link rel="icon" type="image/svg+xml" href="${escaped(addressOf("mark.svg"))}">
<script type="module" src="${escaped(script)}"></script>
</head>
<body>
<div id="${ROOT}" class="cs cs-page"><noscript>${worded("screen.shell.needs-scripts")}</noscript></div>
<div id="${TIP_BOX}" class="cs cs-tip" role="tooltip" hidden></div>
</body>
</html>
`;
