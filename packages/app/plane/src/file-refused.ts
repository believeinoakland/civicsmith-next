// What a member reads where a file for a lawyer isn't given. They followed a link to it, so that the browser shows the
// answer in the screen's place: a page with what is so, what to do, and the way back.
import type { FileAskedOf, FileRefusedWords } from "../contract.ts";
import { PATHS } from "./paths.ts";

const FOLLOWED: readonly string[] = (["lawyers_file", "my_lawyers_file"] satisfies (keyof FileAskedOf)[]).map(
  (kind) => `${PATHS.files}/${kind}`,
);
/** The screen of every hold, where a member's own files stand too, as `ui/action` has it. */
const BACK = "/app/litigation-hold";
/** Nothing runs or loads on it, and no other page holds it. */
const POLICY =
  "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const STYLE = "body{max-width:36rem;margin:3rem auto;padding:0 1rem;font:1.125rem/1.5 system-ui,sans-serif}";

const escaped = (text: string): string =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");

/** Answers a refusal of such a file as a page, where a browser asks for one; and anything else as it is. Of a code that
 *  has no words it says that something failed. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export async function inWords(words: FileRefusedWords | null, request: Request, said: Response): Promise<Response> {
  const isFollowed =
    FOLLOWED.includes(new URL(request.url).pathname) && (request.headers.get("accept") ?? "").includes("text/html");
  if (words === null || !isFollowed || said.headers.get("content-type")?.startsWith("application/json") !== true)
    return said;
  const { code } = (await said.json()) as { readonly code?: unknown };
  const { codes } = words;
  const [says, next] =
    codes[typeof code === "string" && Object.hasOwn(codes, code) ? (code as keyof typeof codes) : "failed"];
  const page = [
    "<!DOCTYPE html>",
    '<html lang="en">',
    `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><title>${escaped(words.title)}</title><style>${STYLE}</style></head>`,
    `<body><main><h1>${escaped(words.title)}</h1><p>${escaped(says)}</p><p>${escaped(next)}</p><p><a href="${BACK}">${escaped(words.back)}</a></p></main></body>`,
    "</html>",
  ].join("\n");
  // The refusal's own headers stay, since one may clear the cookie of a session that is over.
  const headers = new Headers(said.headers);
  headers.delete("content-length");
  headers.set("content-type", "text/html; charset=utf-8");
  headers.set("content-security-policy", POLICY);
  return new Response(page, { status: said.status, headers });
}
