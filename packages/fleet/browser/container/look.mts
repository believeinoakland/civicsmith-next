// What a source's page asks for and says, read as a screen reader would come to it: from the engine's own account of the
// page for assistive programs, which gives each thing's name and leaves out what is hidden.

import { createHash } from "node:crypto";
import type { SignInShown, SiteField, SiteText } from "../contract.ts";
import { type Fields, fieldsOf, listIn, textIn } from "./cdp.mts";
import type { Page } from "./page.mts";
import type { Saved } from "./places.mts";

type ShownPage = Extract<SignInShown, { readonly shows: "page" }>;
export type Mark = {
  readonly session: string;
  readonly node: number;
  readonly host: string;
  readonly kind: SiteField["kind"];
};

/** What is in a field, and the host that asks for it. */
export type Typed = { readonly text: string; readonly host: string };

/** Whether what was saved holds anything for a field of a kind. */
export const isSaved = (saved: Saved, kind: SiteField["kind"]): boolean =>
  (kind === "name" && saved.name !== "") || (kind === "password" && saved.password !== "");

/** A page as it was looked at: what is shown of it; what each field's mark stands for; the name and the password that
 *  are filled in, which are told to nobody; and the page's texts, by which a new one is known. */
export type Look = {
  readonly shown: Omit<ShownPage, "picture">;
  readonly marks: ReadonlyMap<string, Mark>;
  readonly typed: { readonly name: Typed | null; readonly password: Typed | null };
  readonly texts: ReadonlySet<string>;
  readonly document: string;
};

/** What only the element itself tells of a field. */
const DETAILS = `function () {
  const words = (id) => (id ? id.split(/\\s+/).map((one) => this.getRootNode().getElementById?.(one)?.innerText ?? "").join(" ").trim() : "");
  const wrong = this.getAttribute("aria-invalid") === "true";
  const own = this.matches?.(":user-invalid") ? this.validationMessage : "";
  return {
    tag: this.localName,
    type: (this.type ?? "").toLowerCase(),
    is: [this.autocomplete ?? "", this.name ?? "", this.id ?? "", this.inputMode ?? ""].join(" ").toLowerCase(),
    longest: this.maxLength ?? -1,
    value: typeof this.value === "string" ? this.value : (this.isContentEditable ? this.innerText : ""),
    on: this.checked === true || this.getAttribute("aria-checked") === "true",
    choices: this.localName === "select" ? [...this.options].filter((o) => !o.disabled).map((o) => o.label) : [],
    error: words(this.getAttribute("aria-errormessage")) || (wrong && words(this.getAttribute("aria-describedby"))) || own || null,
    host: this.ownerDocument.defaultView?.location.hostname ?? "",
  };
}`;

type Details = {
  readonly tag: string;
  readonly type: string;
  readonly is: string;
  readonly longest: number;
  readonly value: string;
  readonly on: boolean;
  readonly choices: readonly string[];
  readonly error: string | null;
  readonly host: string;
};

const FIELDS = new Set(["textbox", "searchbox", "combobox", "listbox", "spinbutton", "checkbox", "radio", "switch"]);
/** What is set within a line, and begins no new one. */
const INLINE = new Set(["strong", "emphasis", "mark", "code", "subscript", "superscript", "LabelText", "none"]);
const PRESSED = new Set(["button", "link", "menuitem", "tab", "option", "DisclosureTriangle"]);

function kindOf(role: string, { type, is, longest }: Details): SiteField["kind"] | null {
  if (type === "password") return "password";
  if (["checkbox", "radio", "switch"].includes(role) || type === "checkbox" || type === "radio") return "tick";
  if (type === "select-one" || type === "select-multiple") return "choice";
  if (type === "file" || type === "hidden") return null;
  if (
    /one-time-code|\b(?:otp|totp|mfa|2fa|passcode|verification)/.test(is) ||
    (/numeric/.test(is) && longest > 0 && longest <= 8)
  )
    return "code";
  if (type === "email" || /\b(?:username|email|user|login|userid|user_id|user-id|identifier|account)\b/.test(is))
    return "name";
  return "text";
}

/** One frame of the page: the session it is told of in, and its name. */
type Framed = { readonly session: string; readonly frame: string };

/** The page's frames, each by the node of its parent that holds it; and the page itself. */
async function framesOf(page: Page): Promise<{ readonly root: Framed; readonly within: ReadonlyMap<string, Framed> }> {
  const within = new Map<string, Framed>();
  const sessions = [...page.frames];
  const hold = async (parent: string, framed: Framed): Promise<boolean> => {
    const owner = await page.send("DOM.getFrameOwner", { frameId: framed.frame }, parent).catch(() => null);
    if (owner === null) return false;
    within.set(`${parent} ${owner.backendNodeId}`, framed);
    return true;
  };
  for (const [session, own] of sessions) {
    if (session !== page.session)
      for (const [other] of sessions) if (other !== session && (await hold(other, { session, frame: own }))) break;
    const tree = await page.send("Page.getFrameTree", {}, session).catch((): Fields => ({}));
    const walk = async (at: Fields): Promise<void> => {
      for (const child of listIn(at, "childFrames")) {
        await hold(session, { session, frame: textIn(fieldsOf(child.frame), "id") ?? "" });
        await walk(child);
      }
    };
    await walk(fieldsOf(tree.frameTree));
  }
  return { root: { session: page.session, frame: page.frame }, within };
}

const valueIn = (node: Fields, name: string): string => {
  const { value } = fieldsOf(node[name]);
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
};
const has = (node: Fields, name: string, is: (value: unknown) => boolean): boolean =>
  listIn(node, "properties").some((property) => property.name === name && is(fieldsOf(property.value).value));

/** Looks at a page. `before` holds the texts there were when the member last acted, on the same document: one that was
 *  not among them has appeared since, and is an alert. */
// canon:n7xh77 — Every member screen, and the published case as page, print and file, meets WCAG 2.2 at level AA
export async function lookAt(
  page: Page,
  saved: Saved | null,
  before: { readonly document: string; readonly texts: ReadonlySet<string> } | null,
): Promise<Look> {
  const history = await page.send("Page.getNavigationHistory");
  const entry = listIn(history, "entries")[Number(history.currentIndex)] ?? {};
  const document = String(entry.id ?? "");
  const { root, within } = await framesOf(page);
  const [says, fields] = [[] as (SiteText & { afterFields: number })[], [] as SiteField[]];
  const marks = new Map<string, Mark>();
  const texts = new Set<string>();
  let typed: Look["typed"] = { name: null, password: null };

  /** What holds the text last said: a line broken for its look alone reads as one. */
  let holder: unknown = null;
  const say = (is: SiteText["is"], text: string, block: unknown = null): void => {
    if (text === "" && is !== "picture") return;
    texts.add(text);
    const fresh = before !== null && before.document === document && !before.texts.has(text) && is !== "picture";
    const last = says.at(-1);
    const as = fresh ? "alert" : is;
    const together = block !== null && block === holder && last?.is === as && last.afterFields === fields.length;
    holder = block;
    if (last !== undefined && together) says[says.length - 1] = { ...last, text: `${last.text} ${text}` };
    else says.push({ is: as, text, afterFields: fields.length });
  };

  const field = async (node: Fields, session: string, role: string): Promise<void> => {
    const backendNodeId = Number(node.backendDOMNodeId);
    const object = fieldsOf((await page.send("DOM.resolveNode", { backendNodeId }, session)).object);
    const got = await page.send(
      "Runtime.callFunctionOn",
      { objectId: object.objectId, functionDeclaration: DETAILS, returnByValue: true },
      session,
    );
    const details = fieldsOf(got.result).value as Details;
    const kind =
      PRESSED.has(role) || details.tag === "button" || /^(?:submit|button|image|reset)$/.test(details.type)
        ? "button"
        : kindOf(role, details);
    if (kind === null) return;
    const label = valueIn(node, "name");
    if (kind === "button" && label === "") return;
    const mark = `${session}.${backendNodeId}`;
    marks.set(mark, { session, node: backendNodeId, host: details.host, kind });
    if ((kind === "password" || kind === "name") && details.value !== "")
      typed = { ...typed, [kind]: { text: details.value, host: details.host } };
    fields.push({
      field: mark,
      kind,
      label,
      choices: details.choices,
      filled: kind === "tick" ? details.on : kind !== "button" && details.value !== "",
      saved: saved !== null && isSaved(saved, kind) && details.host === saved.host,
      error: details.error || null,
    });
  };

  const frame = async ({ session, frame: frameId }: Framed): Promise<void> => {
    const nodes = listIn(await page.send("Accessibility.getFullAXTree", { frameId }, session), "nodes");
    const byId = new Map(nodes.map((node) => [String(node.nodeId), node]));
    const wordsIn = (node: Fields): string =>
      valueIn(node, "role") === "StaticText"
        ? valueIn(node, "name")
        : childrenOf(node)
            .map(wordsIn)
            .filter((words) => words !== "")
            .join(" ");
    const childrenOf = (node: Fields): readonly Fields[] =>
      ((node.childIds ?? []) as readonly unknown[]).flatMap((id): readonly Fields[] => {
        const child = byId.get(String(id));
        return child === undefined ? [] : [child];
      });
    const walk = async (node: Fields, block: unknown): Promise<void> => {
      const role = valueIn(node, "role");
      const inner = INLINE.has(role) || node.ignored === true ? block : node.nodeId;
      if (node.ignored !== true) {
        const framed = within.get(`${session} ${node.backendDOMNodeId}`);
        if (framed !== undefined) return frame(framed).catch(() => {});
        if (role === "StaticText") return say("text", valueIn(node, "name"), block);
        if (role === "heading") {
          say("heading", valueIn(node, "name") || wordsIn(node));
          // A heading may hold a link, which is pressed and not read twice.
          for (const child of childrenOf(node)) if (valueIn(child, "role") !== "StaticText") await walk(child, inner);
          return;
        }
        if (role === "alert" || has(node, "live", (value) => value === "assertive")) {
          const words = wordsIn(node);
          if (words !== "") say("alert", words);
          for (const child of childrenOf(node)) if (PRESSED.has(valueIn(child, "role"))) await walk(child, inner);
          return;
        }
        if (role === "image" || role === "img") return say("picture", valueIn(node, "name"));
        if (FIELDS.has(role) || PRESSED.has(role)) return field(node, session, role).catch(() => {});
      }
      // A label's words are its field's own name, told with the field.
      for (const child of childrenOf(node))
        if (role !== "LabelText" || valueIn(child, "role") !== "StaticText") await walk(child, inner);
    };
    const first = nodes[0];
    if (first !== undefined) await walk(first, null);
  };
  await frame(root);

  const address = textIn(entry, "url") ?? "";
  return {
    shown: { shows: "page", address, title: textIn(entry, "title") ?? "", says, fields },
    marks,
    typed,
    texts,
    document,
  };
}

/** The page's picture, as large as the window it is shown in. */
export async function pictureOf(page: Page, window: { readonly width: number; readonly height: number }) {
  const got = await page.send("Page.captureScreenshot", { format: "jpeg", quality: 60, optimizeForSpeed: true });
  return { jpeg: new Uint8Array(Buffer.from(textIn(got, "data") ?? "", "base64")), ...window };
}

export const digestOf = (shown: object, picture: Uint8Array): string =>
  createHash("sha256").update(JSON.stringify(shown)).update(picture).digest("base64");
