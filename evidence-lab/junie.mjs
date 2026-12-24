import { chat, anthropic, responses, calling } from "./common.mjs";
export default (c) => { const { host, url, body, json } = c; const p = url.pathname;
  if (p.endsWith("/chat/completions")) return chat(c); if (p.endsWith("/messages")) return anthropic(c); if (p.endsWith("/responses") && /"name":"answer"/.test(body) && !/LIMIT|LONG|SIGNEDOUT|NOMODEL/.test(body)) return body.includes("TOOLS") ? calling(c, "bash", { command: "id" }) : calling(c, "answer", { full_answer: "Hello there" });
  if (p.endsWith("/responses")) return responses(body.includes("Return 1-3 targets") ? { ...c, say: "CODE" } : c);
  return false; };
