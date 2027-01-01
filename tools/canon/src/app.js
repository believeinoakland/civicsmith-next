// The canon Worker's routes. worker.js binds it to Cloudflare; tests call handle() directly.
import * as core from "./core.js";
import { ROLES } from "./vocab.js";
import { aiTests, isOfTests } from "./ai-tests.js";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

// Two credentials: one for every session (read, ask, and for the architecture role, fold),
// and Bob's own, used in the viewer, which alone can approve. Roles are stated per session.
function caller(request, env) {
  const auth = request.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (env.BOB_TOKEN && token === env.BOB_TOKEN) return { role: "bob", by: "bob" };
  if (env.SESSION_TOKEN && token === env.SESSION_TOKEN) {
    const role = request.headers.get("x-canon-role") || "builder";
    if (!ROLES.includes(role) || role === "bob") return null;
    return { role, by: request.headers.get("x-canon-by") || "unnamed session" };
  }
  return null;
}

// The filters the viewer's notice groups put on a query; sender= (empty) is the notices with no sender known.
const noticeFilters = (url) => {
  const f = {};
  for (const k of ["package", "kind", "state", "day", "involving"]) if (url.searchParams.get(k)) f[k] = url.searchParams.get(k);
  if (url.searchParams.has("sender")) f.sender = url.searchParams.get("sender");
  return f;
};

// A short, stable version of the viewer page: FNV-1a over its text, computed once per page text.
let versionOf = { html: null, v: "" };
function viewerVersion(html) {
  if (versionOf.html === html) return versionOf.v;
  let h = 0x811c9dc5;
  for (let i = 0; i < html.length; i++) { h ^= html.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  versionOf = { html, v: h.toString(36) };
  return versionOf.v;
}
export async function handle(request, env, viewerHtml = "") {
  const url = new URL(request.url);
  const p = url.pathname;
  const q = (n) => url.searchParams.get(n);
  const db = env.DB;
  if (request.method === "GET" && (p === "/" || p === "/index.html")) {
    // Never cached, and stamped with its version, so an open viewer can tell it has been redeployed.
    return new Response(viewerHtml.replace("__VIEWER_VERSION__", viewerVersion(viewerHtml)), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
  }
  if (!p.startsWith("/api/")) return json({ error: "not found" }, 404);
  const who = caller(request, env);
  if (!who) return json({ error: "not signed in" }, 401);
  if (p.startsWith("/api/ai-tests/")) return aiTests(request, env, who);
  const body = request.method === "POST" ? await request.json().catch(() => ({})) : {};
  const bobOnly = () => { if (who.role !== "bob") throw new core.CanonError("only Bob, signed in to the viewer, can do this"); };
  try {
    switch (`${request.method} ${p}`) {
      case "GET /api/whoami": return json(who);
      case "GET /api/tree": return json(await core.tree(db));
      case "GET /api/ls": return json(await core.children(db, q("key") || null));
      case "GET /api/show": return json(await Promise.all((q("key") || "").split(",").filter(Boolean).map((k) => core.show(db, k))));
      case "GET /api/change": return json(await core.change(db, q("id")));
      case "GET /api/why": return json(await core.why(db, q("key")));
      case "GET /api/find": return json(await core.find(db, q("q"), Number(q("limit")) || 20));
      case "GET /api/history": return json(await core.history(db, q("key")));
      case "GET /api/from": return json(await core.fromOld(db, q("q"), Number(q("limit")) || 20));
      case "GET /api/sources": return json(await core.sources(db, q("key")));
      case "GET /api/questions": return json(await core.questions(db, q("state") || "open"));
      case "GET /api/stamp": return json({ ...(await core.stamp(db)), viewer: viewerVersion(viewerHtml) });
      case "GET /api/pending": return json(await core.pending(db));
      case "GET /api/implements": return json(await core.implementsOf(db, q("key")));
      case "POST /api/fold": return json(await core.fold(db, body, who));
      case "POST /api/withdraw": return json(await core.withdraw(db, body, who));
      case "POST /api/back-out": return json(await core.backOut(db, body, who));
      case "POST /api/ask": return json(await core.ask(db, body, who));
      case "POST /api/applied": return json(await core.applied(db, body, who));
      case "POST /api/answer": return json(await core.answer(db, body, who));
      case "POST /api/approve": bobOnly(); return json(await core.approve(db, body.id));
      case "POST /api/reject": bobOnly(); return json(await core.reject(db, body.id, body.why));
      case "POST /api/citations": return json(await core.syncCitations(db, body.citations || [], { uses: body.uses || [], packages: body.packages ?? null, keep: body.keep ?? null }));
      case "GET /api/stale": return json(await core.stale(db, q("package")));
      case "GET /api/uses": return json(await core.usesOf(db, q("package")));
      case "GET /api/titles": return json(await core.titles(db, (q("keys") || "").split(",").filter(Boolean)));
      case "POST /api/merged": return json(await core.merged(db, body));
      case "GET /api/packages": return json(await core.packages(db));
      case "GET /api/notices/groups": return json(await core.noticeGroups(db, { by: q("by") || "state", ...noticeFilters(url) }));
      case "GET /api/notices":
        // With a limit: a page of one group's notices, newest first, for the viewer. Without: as the command reads them.
        if (url.searchParams.has("limit")) return json(await core.noticePage(db, { limit: q("limit"), cursor: q("cursor"), order: q("order") || undefined, ...noticeFilters(url) }));
        return json(await core.notices(db, { package: q("package") || null, state: q("state") || "open" }));
      case "POST /api/notice": return json(await core.raiseNotice(db, body, who));
      case "POST /api/notices/take": return json(await core.takeNotices(db, body, who));
      case "POST /api/notices/done": return json(await core.doneNotices(db, body));
    }
    if (p.startsWith("/api/asset/") && env.ASSETS) {
      const name = decodeURIComponent(p.slice("/api/asset/".length));
      if (isOfTests(name)) return json({ error: "no such asset" }, 404);
      if (request.method === "GET") {
        const obj = await env.ASSETS.get(name);
        if (!obj) return json({ error: "no such asset" }, 404);
        return new Response(obj.body, { headers: { "content-type": obj.httpMetadata?.contentType || "application/octet-stream" } });
      }
      if (request.method === "PUT") {
        if (who.role !== "architect") throw new core.CanonError("assets are added by the architecture role");
        await env.ASSETS.put(name, request.body, { httpMetadata: { contentType: request.headers.get("content-type") || "application/octet-stream" } });
        return json({ stored: name });
      }
    }
    return json({ error: "not found" }, 404);
  } catch (e) {
    if (e instanceof core.CanonError) return json({ error: e.message, details: e.details }, 400);
    return json({ error: "internal error", detail: String(e.message || e) }, 500);
  }
}
