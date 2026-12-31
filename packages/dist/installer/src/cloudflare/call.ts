// Asking Cloudflare. This is the one place where the permission is held as it is: it is had here, read from its cookie
// here, put in a request's header here and given back here, and nothing that leaves this file by another way holds it.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { InstallerReach, PermissionAsked, PermissionReason } from "../../contract.ts";
import { type Fields, isFields, jsonIn, listIn, textIn } from "../read.ts";

const API = "https://api.cloudflare.com/client/v4";
export const SIGN_IN = "https://dash.cloudflare.com/oauth2";

/** Why Cloudflare did not do what was asked. `permission`: the permission has ended or was taken back. `away`: it gave
 *  no answer, or said that it couldn't or that too much was asked, for as long as it was asked again. `refused`: it said
 *  no. `status` is the answer's, `code` and `said` Cloudflare's own, each `null` where there was none. */
export type Failed = {
  readonly ok: false;
  readonly why: "permission" | "away" | "refused";
  readonly status: number | null;
  readonly code: number | null;
  readonly said: string | null;
};
export type Said<T> = { readonly ok: true; readonly value: T } | Failed;

/** An answer of success that isn't of the form it should have: nothing is known by it. */
export const UNREAD: Failed = Object.freeze({ ok: false, why: "refused", status: null, code: null, said: null });

export type Asking = {
  readonly method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  readonly body?: JsonValue | FormData;
  /** That doing it twice is as doing it once, which is known of every method but `POST` and `PATCH`. */
  readonly again?: boolean;
  /** Every secret that the body has, none of which what Cloudflare answers may tell. */
  readonly secrets?: readonly string[];
  /** The token of an upload's own, which Cloudflare gave for this one upload and asks for in the permission's place. */
  readonly session?: string;
};

/** An address beneath the API, each value in it as one step of the path, whatever characters it has. */
export function at(fixed: TemplateStringsArray, ...steps: readonly string[]): string {
  const written = steps.map((step) => {
    // These a browser and a server read as no step or as one upward, encoded or not.
    if (/^\.{0,2}$/.test(step)) throw new TypeError("a step of an address is empty or leads upward");
    return encodeURIComponent(step);
  });
  return String.raw({ raw: fixed }, ...written);
}

// ---- asking again ----

/** How long one question is asked again for, in milliseconds of waiting; how long the first wait is, and the longest. */
const PATIENCE = 30_000;
const [WAIT_FIRST, WAIT_MOST] = [1_000, 8_000];

type Answered = { readonly response: Response; readonly body: unknown };
/** How the body of an answer is read. */
type Reading = (response: Response) => Promise<unknown>;

const asJson: Reading = async (response) => jsonIn(await response.text());

/** The modules of a Worker, each by its name, which come as the parts of a form; anything else is read as JSON. */
const asModules: Reading = async (response) => {
  if (!response.ok || response.headers.get("content-type")?.startsWith("multipart/form-data") !== true)
    return asJson(response);
  const modules = new Map<string, Uint8Array>();
  for (const [name, part] of await response.formData())
    modules.set(
      name,
      typeof part === "string" ? new TextEncoder().encode(part) : new Uint8Array(await part.arrayBuffer()),
    );
  return modules;
};

async function answerTo(reach: InstallerReach, request: Request, read: Reading): Promise<Answered | null> {
  try {
    const response = await reach.fetch(request);
    return { response, body: await read(response) };
  } catch {
    return null;
  }
}

/** Asks until Cloudflare answers, waiting longer each time and never less than it says to. Where doing it twice isn't
 *  as doing it once, it is asked again only after an answer that says that nothing was done. */
// canon:bs3rhx — An install resumes after a lost connection, completes or rolls back a partial state, and runs one at a time
async function patiently(
  reach: InstallerReach,
  request: () => Request,
  isRepeatable: boolean,
  { patience = PATIENCE, read = asJson }: { readonly patience?: number; readonly read?: Reading } = {},
): Promise<Answered | null> {
  for (let waited = 0, wait = WAIT_FIRST; ; wait = Math.min(wait * 2, WAIT_MOST)) {
    const answered = await answerTo(reach, request(), read);
    const status = answered?.response.status ?? 0;
    const isAway = status === 0 || status === 429 || status >= 500;
    if (!isAway || !(isRepeatable || status === 429)) return answered;
    const asked = Number(answered?.response.headers.get("retry-after") ?? 0) * 1_000;
    const next = Math.max(wait, Number.isFinite(asked) ? asked : 0);
    if (waited + next > patience) return answered;
    await reach.wait(next);
    waited += next;
  }
}

// ---- the permission ----

/** The most characters of what Cloudflare said that are handed on. */
const SAID_MOST = 300;
/** So many characters of a secret in a row are taken for a part of it. */
const PART = 8;
const hasPartOf = (said: string, secret: string): boolean => {
  for (let at = 0; at + PART <= secret.length; at += 1) if (said.includes(secret.slice(at, at + PART))) return true;
  return false;
};
/** What a permission is written in: letters, digits and marks that a header takes, with no space. */
const isToken = (value: unknown): value is string => typeof value === "string" && /^[\x21-\x7e]+$/.test(value);

const REASONS: Readonly<Record<PermissionReason, true>> = {
  account: true,
  programs: true,
  files: true,
  containers: true,
  gateways: true,
  logs: true,
};
const isReason = (value: string): value is PermissionReason => Object.hasOwn(REASONS, value);

// canon:dcq61x — The installer works under a scoped, short-lived permission the founder grants on the provider's own page, and keeps nothing
export class Permission {
  readonly #token: string;
  /** What it was given for. */
  readonly granted: readonly PermissionReason[];

  private constructor(token: string, granted: readonly PermissionReason[]) {
    this.#token = token;
    this.granted = granted;
  }

  /** Takes the code that Cloudflare sent the browser back with and what proves that this browser asked, and has the
   *  permission, or answers `null`. An answer that doesn't say what it is for is for all that was asked. */
  static async had(
    reach: InstallerReach,
    given: { readonly client: string; readonly code: string; readonly proof: string; readonly callback: string },
    asked: readonly PermissionAsked[],
  ): Promise<Permission | null> {
    const form = {
      grant_type: "authorization_code",
      client_id: given.client,
      code: given.code,
      code_verifier: given.proof,
      redirect_uri: given.callback,
    };
    const answered = await patiently(reach, () => posted("token", form), true);
    if (answered === null || !answered.response.ok || !isFields(answered.body)) return null;
    const { access_token: token, scope } = answered.body;
    if (!isToken(token)) return null;
    const scopes = textIn(scope)?.split(" ") ?? null;
    return new Permission(
      token,
      asked.filter(({ permission }) => scopes === null || scopes.includes(permission)).map(({ why }) => why),
    );
  }

  /** The permission in the form its cookie has, and back. */
  toCookie(): string {
    return `${this.granted.join(".")}~${encodeURIComponent(this.#token)}`;
  }
  static ofCookie(value: string): Permission | null {
    const parts = /^([a-z.]*)~(.+)$/.exec(value);
    const token = decoded(parts?.[2] ?? "");
    if (parts === null || !isToken(token)) return null;
    return new Permission(token, (parts[1] ?? "").split(".").filter(isReason));
  }

  /** Asks for one thing and answers its result. */
  async ask(reach: InstallerReach, path: string, asking: Asking = {}): Promise<Said<unknown>> {
    const said = await this.#send(reach, path, asking);
    return said.ok ? { ok: true, value: said.value["result"] } : said;
  }

  /** Asks for the modules of a Worker as Cloudflare has them, and answers each by its name. */
  async modules(reach: InstallerReach, path: string): Promise<Said<ReadonlyMap<string, Uint8Array>>> {
    const answered = await this.#answerTo(reach, path, {}, asModules);
    if (answered?.response.ok !== true) return this.#refused(answered, {});
    return answered.body instanceof Map ? { ok: true, value: answered.body } : UNREAD;
  }

  /** Asks for a list that comes in pages, and answers all of it. */
  async list(reach: InstallerReach, path: string): Promise<Said<readonly unknown[]>> {
    const all: unknown[] = [];
    for (let page = 1; ; page += 1) {
      const said = await this.#send(reach, `${path}?page=${page}&per_page=${PAGE}`, {});
      if (!said.ok) return said;
      const found = said.value["result"];
      // No list is no empty one.
      if (!Array.isArray(found)) return UNREAD;
      all.push(...found);
      const { total_pages: pages, total_count: count } = isFields(said.value["result_info"])
        ? said.value["result_info"]
        : {};
      // Cloudflare may give fewer for a page than it was asked for, so a short page is the last only where nothing says
      // how many there are.
      const isLast =
        typeof pages === "number"
          ? page >= pages
          : typeof count === "number"
            ? all.length >= count
            : found.length < PAGE;
      if (isLast) return { ok: true, value: all };
      // Cloudflare said that there is more, and gave nothing: the list isn't whole.
      if (found.length === 0) return UNREAD;
    }
  }

  /** Asks for one page of a list that names the next, `after` being the name of this one, `null` for the first. */
  async page(
    reach: InstallerReach,
    path: string,
    after: string | null,
  ): Promise<Said<{ readonly all: readonly unknown[]; readonly next: string | null }>> {
    const from = after === null ? "" : `&cursor=${encodeURIComponent(after)}`;
    const said = await this.#send(reach, `${path}?per_page=${PAGE_MOST}${from}`, {});
    if (!said.ok) return said;
    // No list is no empty one.
    if (!Array.isArray(said.value["result"])) return UNREAD;
    const { cursor, is_truncated: isCut } = isFields(said.value["result_info"]) ? said.value["result_info"] : {};
    const next = isCut === false || isCut === "false" ? null : textIn(cursor) || null;
    return { ok: true, value: { all: said.value["result"], next } };
  }

  /** Gives it back to Cloudflare, and answers whether Cloudflare took it. `isAskedOnce` where nobody is to wait. */
  async giveBack(reach: InstallerReach, client: string, isAskedOnce = false): Promise<boolean> {
    const form = { client_id: client, token_type_hint: "access_token", token: this.#token };
    const answered = await patiently(reach, () => posted("revoke", form), true, isAskedOnce ? { patience: 0 } : {});
    return answered?.response.ok === true;
  }

  async #send(reach: InstallerReach, path: string, asking: Asking): Promise<Said<Fields>> {
    const answered = await this.#answerTo(reach, path, asking, asJson);
    if (answered?.response.status === 204) return { ok: true, value: {} };
    const told = answered?.body;
    if (answered?.response.ok === true && isFields(told) && told["success"] !== false) return { ok: true, value: told };
    return this.#refused(answered, asking);
  }

  #answerTo(
    reach: InstallerReach,
    path: string,
    { method = "GET", body, again, session }: Asking,
    read: Reading,
  ): Promise<Answered | null> {
    const headers = new Headers({ authorization: `Bearer ${session ?? this.#token}`, accept: "*/*" });
    if (body !== undefined && !(body instanceof FormData)) headers.set("content-type", "application/json");
    const request = () =>
      new Request(`${API}${path}`, {
        method,
        headers,
        // An answer that names another address is a refusal: the permission is sent to this one alone.
        redirect: "manual",
        ...(body === undefined ? {} : { body: body instanceof FormData ? body : JSON.stringify(body) }),
      });
    return patiently(reach, request, again ?? (method !== "POST" && method !== "PATCH"), { read });
  }

  #refused(answered: Answered | null, { secrets = [], session }: Asking): Failed {
    if (answered === null) return { ok: false, why: "away", status: null, code: null, said: null };
    const { response, body: told } = answered;
    const [first] = listIn(isFields(told) ? told["errors"] : null);
    const { code, message } = isFields(first) ? first : {};
    const why = whyOf(response.status, told);
    return {
      ok: false,
      // An upload's own token is refused by itself, and says nothing of the permission.
      why: why === "permission" && session !== undefined ? "refused" : why,
      status: response.status,
      code: typeof code === "number" ? code : null,
      said: this.#without(textIn(message), session === undefined ? secrets : [...secrets, session]),
    };
  }

  /** What Cloudflare said, without the permission and without any secret that was sent, should it have repeated one.
   *  Where it repeated a part of either, nothing of what it said is handed on. */
  // canon:r39y0h — The final panel shows the address, the one-time password and the probe credential, once, and no credential appears anywhere else
  #without(said: string | null, secrets: readonly string[]): string | null {
    if (said === null) return null;
    // Each as it is and as JSON writes it, since a quote in it is told otherwise where Cloudflare repeats the JSON sent.
    const all = [this.#token, ...secrets]
      .flatMap((secret) => [secret, JSON.stringify(secret).slice(1, -1)])
      .sort((one, other) => other.length - one.length);
    const without = (text: string, some: readonly string[]): string =>
      some.reduce((rest, secret) => rest.replaceAll(secret, "…"), text);
    // The longest first, and those too short to have a part once no part of a longer one stands: a short one taken out of
    // the midst of another would leave pieces of it that nothing knows again.
    const isLong = (secret: string): boolean => secret.length >= PART;
    const rest = without(said, all.filter(isLong));
    if (all.some((secret) => hasPartOf(rest, secret))) return null;
    return without(
      rest,
      all.filter((secret) => !isLong(secret)),
    ).slice(0, SAID_MOST);
  }
}

/** How many of a list are asked for at once, and the most where the next page has a name. */
const [PAGE, PAGE_MOST] = [50, 1_000];

/** An answer of success that can't be read tells no more than none. */
function whyOf(status: number, told: unknown): Failed["why"] {
  if (status === 401) return "permission";
  if (status === 429 || status >= 500 || (status < 300 && told === undefined)) return "away";
  return "refused";
}

const posted = (to: "token" | "revoke", form: Readonly<Record<string, string>>): Request =>
  new Request(`${SIGN_IN}/${to}`, { method: "POST", redirect: "manual", body: new URLSearchParams(form) });

function decoded(text: string): string | null {
  try {
    return decodeURIComponent(text);
  } catch {
    return null;
  }
}
