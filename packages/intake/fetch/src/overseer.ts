// What the browser is let ask, one request at a time, as each is about to leave: where a document may be led and at what
// pace, which parts a page may load, and what each host answered. The browser itself refuses what leads to a private
// address, and http where a member is signed in.
import type { Leaving, NotVisited, Oversight, Ruling } from "@civicsmith/fleet-browser";
import { readPublicAddress } from "@civicsmith/intake-addresses";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { AddressCode, AddressNotCovered, FetchRefusal, OwnHost, PublicAddress } from "../contract.ts";
import { heldOwn, hostOf, isOfSite, isUnprotected, overHttp, overHttps, shownAddress, siteOf } from "./address.ts";
import { ARCHIVE, type Copy, copyAt, rawCopy, stampInstant } from "./memento.ts";
import { refuse } from "./outcome.ts";
import { admit, cooling, type Held, heard, heldRefusal } from "./pace.ts";
import type { Sends, Sent } from "./sends.ts";
import type { FetchState } from "./state.ts";

/** The most redirects one fetch follows. */
export const REDIRECTS_MOST = 10;

/** Where a fetch may be led: asked of each address a redirect gives that is public and none of the team's own. */
export type Leads = (address: PublicAddress) => boolean;

export type LedAstray = Extract<FetchRefusal, { readonly code: "redirect_refused" }>;
export type Astray = AddressCode | OwnHost | AddressNotCovered | "too_many";

/** Judges where a page or a redirect leads: the address, or why it is not followed. */
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
// canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
export function ledTo(state: FetchState, target: string, leads: Leads): PublicAddress | Astray {
  const read = readPublicAddress(target);
  if (!read.ok) return read.code;
  if (heldOwn(state, hostOf(read.value))) return "own_host";
  return leads(read.value) ? read.value : "address_not_covered";
}

/** Whether where something leads was judged fit to follow. */
export const isAddress = (value: PublicAddress | Astray): value is PublicAddress => /^https?:\/\//.test(value);

/** What an overseer rules by. */
export type Rules = {
  /** What the visit is of: a document, with what it loads; or one part a page loads. */
  readonly of: "document" | "part";
  /** Whether the visit is of a place, whose addresses are told without their query and which goes by https alone. */
  readonly signedIn: boolean;
  /** Whether each address a document is led to books an admission of its own, or rides the page's. Its first request
   *  goes on what was booked before the visit. */
  readonly led: "admits" | "rides";
  readonly leads: Leads;
  /** How what a site may offer no https for goes, in no one's browser and of no archived page; else `null`. */
  readonly http: {
    /** Whether the page came over a protected connection, so that what it names and where it moves itself goes over one,
     *  as a browser asks for it. */
    readonly secures: boolean;
    /** The addresses found already to be served over http alone. */
    readonly open: readonly PublicAddress[];
    /** Whether the site of an address offers https, found by asking it. */
    readonly offers: (address: PublicAddress) => Promise<boolean>;
  } | null;
  /** For a page an archive served: what copy it answers each request with, `null` for one it has none of, and whether
   *  it may lead the page to the copy of that address. */
  readonly archive: {
    readonly answers: (address: string) => Copy | null;
    readonly leads: (original: string) => boolean;
  } | null;
  /** The address asked for. */
  readonly asked: string;
};

const STOP: Ruling = { go: false };

/** One part of an archived page asked for and not handed over yet: when the archive took the copy it last led it to, and
 *  whether all it was led to is known to be its own. */
type Loading = { readonly address: string; at: Instant | "not_told"; sure: boolean };

/** What the browser refuses a visit with only once a host answered. That no answer began in time is not among them: of
 *  a visit the browser doesn't say, as it does of a plain request, that the host was connected to. */
const ANSWERED: ReadonlySet<NotVisited["code"]> = new Set<NotVisited["code"]>([
  "sign-in-asked",
  "too-large",
  "not-https",
]);

export class Overseer implements Oversight {
  readonly #state: FetchState;
  readonly #sends: Sends;
  readonly #rules: Rules;
  readonly #until = new Map<string, Instant | null>();
  readonly #open = new Set<string>();
  /** Where the document's own requests went, by the address each was for, where that was another. */
  readonly #over = new Map<string, string>();
  /** Whether each site asked about offers https. */
  readonly #offered = new Map<string, Promise<boolean>>();
  readonly #loading: Loading[] = [];
  #moves = 0;
  /** The last request let go of what the visit is of, the document or the one part. What a document loads is not noted:
   *  it is asked for only once the document came, which is then known to have been asked for. */
  #sent: Sent | null = null;
  /** The address the document was last let go to. */
  landed: string;
  /** The archive's address the document was last asked at, for a page an archive served. */
  copy: PublicAddress | null = null;
  /** Why the document was not let where it was led, or its host is held. */
  astray: LedAstray | null = null;
  held: Held | null = null;

  constructor(state: FetchState, sends: Sends, rules: Rules) {
    this.#state = state;
    this.#sends = sends;
    this.#rules = rules;
    this.landed = rules.asked;
  }

  // canon:y0zxhv — How a fetch is admitted
  // canon:9xhdps — Every outbound fetch to another party's server is paced per host
  readonly rule = async (leaving: Leaving): Promise<Ruling> =>
    leaving.for === "document" ? this.#document(leaving) : this.#part(leaving);

  // canon:9y77tq — During a cool-off the instance sends that host nothing, whatever appetite is configured
  readonly answered = (host: string, status: number, retryAfter: string | null): void => {
    const name = hostOf(`https://${host}/`);
    if (this.#sent?.host === name) this.#sent.arrived();
    // An archive answers its copy of a refusal with that refusal's own status, and nothing more is told here to know one
    // from the other. Too many requests is what it says for itself.
    if (name === ARCHIVE.name && status >= 400 && status !== 429) return;
    this.#until.set(name, heard(this.#state, name, status, retryAfter));
  };

  /** Until when a host is left alone after what it answered, `null` where it refused nothing. */
  untilOf(host: string): Instant | null {
    return this.#until.get(host) ?? null;
  }

  /** Whether the document was led anywhere. */
  get moved(): boolean {
    return this.#moves > 1;
  }

  /** Whether an address was let go over a connection that is not protected. */
  wentOpen(address: string): boolean {
    return this.#open.has(address);
  }

  /** Where the document's request for an address went: in the other scheme, for some. */
  wentTo(address: string): string {
    return this.#over.get(address) ?? address;
  }

  /** Told of a part of an archived page as it is handed over, and answers when the archive took it, as far as the
   *  archive said so of that part. */
  // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
  handedOver(address: string): Instant | "not_told" {
    const same = this.#loading.filter((one) => one.address === address);
    // Which of two asked for alike this is can't be known.
    if (same.length > 1) for (const one of same) one.sure = false;
    const [first] = same;
    if (first === undefined) return "not_told";
    this.#loading.splice(this.#loading.indexOf(first), 1);
    return first.sure ? first.at : "not_told";
  }

  /** Notes where the archive leads a part. The browser doesn't say which part a redirect is of, and an archive repeats
   *  old redirects from one address to another, so it is known only while a single part is being loaded. */
  #loads(address: string, by: Leaving["by"]): void {
    if (by !== "redirect") {
      this.#loading.push({ address, at: "not_told", sure: true });
      return;
    }
    const at = stampInstant(copyAt(address)?.stamp ?? "") ?? "not_told";
    const isOne = this.#loading.length === 1;
    for (const one of this.#loading) {
      one.at = at;
      one.sure &&= isOne;
    }
  }

  /** The refusal that stands behind a request of the document's stopped here. */
  refusal(): FetchRefusal | null {
    return this.astray ?? (this.held === null ? null : heldRefusal(this.held));
  }

  /** Told what the visit came to, once it is over. */
  ends(got: { readonly ok: true } | NotVisited): void {
    if (got.ok || ANSWERED.has(got.code)) this.#sent?.arrived();
    else if (got.code === "private-address") this.#sent?.neverLeft();
  }

  #notes(address: string): void {
    this.#sent = this.#sends.goes(address);
  }

  #goes(address: string, to: string | null): Ruling {
    if (isUnprotected(to ?? address)) this.#open.add(address);
    return { go: true, to };
  }

  async #document({ address, by }: Leaving): Promise<Ruling> {
    const { archive, led } = this.#rules;
    const begins = this.#moves++ === 0;
    // Only an answer leads it on.
    this.#sent?.arrived();
    if (!begins) {
      const why = this.#moves > REDIRECTS_MOST + 1 ? "too_many" : this.#astrayAt(address);
      if (why !== null) {
        this.astray ??= refuse("redirect_refused", {
          target: shownAddress(copyAt(address)?.original ?? address, this.#rules.signedIn),
          why,
        });
        return STOP;
      }
      this.landed = copyAt(address)?.original ?? address;
    }
    if (archive !== null) return this.#fromArchive(address, true);
    // The first request goes as the fetch found that address served.
    const to = begins ? null : await this.#schemed(address, by === "page" ? "moved" : "led");
    const host = hostOf(address);
    const held = !begins && led === "admits" ? await admit(this.#state, host) : cooling(this.#state, host);
    if (held !== null) {
      this.held = held;
      return STOP;
    }
    if (to !== null) this.#over.set(address, to);
    this.#notes(to ?? address);
    return this.#goes(address, to);
  }

  /** The address one is asked at in its place, or `null` for one that goes as it is: over http where its site was found
   *  to offer no https, and the page is not one that came over it and names the address itself, and over https else.
   *  An address is one a source or the caller `led` to, one the page `moved` itself to, or one it `named` as a part. A
   *  part named over https is asked for so, as a browser asks, its host asked nothing first. What was served over http
   *  says nothing of another port, nor of an address its site names over https: whether that is offered is asked. */
  // canon:f79d4s — Fetches are of public hosts, over https wherever the site offers it
  async #schemed(given: string, how: "led" | "moved" | "named"): Promise<string | null> {
    const { http } = this.#rules;
    if (http === null) return null;
    const address = given as PublicAddress;
    const isPlain = isUnprotected(given);
    const isOpen = isOfSite(address, http.open);
    let goesOpen = false;
    if (how === "led" || !http.secures) {
      const isAsked = isOpen || (!http.secures && (isPlain || how === "moved"));
      const isKnown = isOpen && (isPlain || http.open.includes(overHttp(address)));
      goesOpen = isKnown || (isAsked && !(await this.#offers(address)));
    }
    const to = goesOpen ? overHttp(address) : overHttps(address);
    return to === given ? null : to;
  }

  /** Whether a site offers https, asked once for each however many requests wait to know. */
  #offers(address: PublicAddress): Promise<boolean> {
    const site = siteOf(address);
    const asked = this.#offered.get(site) ?? this.#rules.http?.offers(address) ?? Promise.resolve(true);
    this.#offered.set(site, asked);
    return asked;
  }

  #astrayAt(address: string): Astray | null {
    const { archive, leads } = this.#rules;
    if (archive !== null) return archive.leads(copyAt(address)?.original ?? address) ? null : "address_not_covered";
    const led = ledTo(this.#state, address, leads);
    return isAddress(led) ? null : led;
  }

  async #part({ address, by }: Leaving): Promise<Ruling> {
    if (this.#rules.archive !== null) {
      this.#loads(address, by);
      return this.#fromArchive(address, false);
    }
    const led = ledTo(this.#state, address, () => true);
    // The one part a visit is of is told of as a document is.
    const own = this.#rules.of === "part" && (by === "asked" || by === "redirect");
    if (own) {
      this.#moves++;
      this.#sent?.arrived();
    }
    if (!isAddress(led)) {
      if (own)
        this.astray ??= refuse("redirect_refused", { target: shownAddress(address, this.#rules.signedIn), why: led });
      return STOP;
    }
    const to = await this.#schemed(address, "named");
    const held = cooling(this.#state, hostOf(led));
    if (held !== null) {
      if (own) this.held ??= held;
      return STOP;
    }
    if (own) {
      this.landed = address;
      this.#notes(to ?? address);
    }
    return this.#goes(address, to);
  }

  /** Has a request of an archived page answered by that archive's copy nearest the page's own instant. */
  // canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
  #fromArchive(address: string, document: boolean): Ruling {
    const held = cooling(this.#state, ARCHIVE.name);
    if (held !== null) {
      if (document) this.held = held;
      return STOP;
    }
    const copy = this.#rules.archive?.answers(address) ?? null;
    if (copy === null) return STOP;
    const url = rawCopy(copy);
    if (document) {
      this.copy = url;
      this.#notes(url);
    }
    return { go: true, to: url === address ? null : url };
  }
}
