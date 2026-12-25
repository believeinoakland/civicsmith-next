// Whether a call asked the source, noted as each request goes and never read from what the call came to. Fetch keeps
// nothing of it: whoever calls learns it from the answer.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { Order, SaysAsked, SourceAsked } from "../contract.ts";
import { hostOf } from "./address.ts";
import { ARCHIVE } from "./memento.ts";
import type { FetchState } from "./state.ts";

/** What a call that let no request go says. */
export const NOT_ASKED: SourceAsked = { asked: "no", archive: false };

/** An answer, with whether its source was asked. */
export const says = <A extends object>(answer: A, source: SourceAsked): A & SaysAsked => ({ ...answer, source });

/** One request that was let go. Until more is known it may have reached its host or not. */
export type Sent = {
  readonly host: string;
  /** The host answered it, or took it and gave no answer. */
  arrived(): void;
  /** It never left, by the browser's own word. What is known to have arrived stays so. */
  neverLeft(): void;
};

type Noted = { readonly host: string; readonly at: Instant; stands: "yes" | "perhaps" | "no" };

/** The requests one call let go: made anew for each call, given to whatever sends one, and read as the call answers. */
export class Sends {
  readonly #state: FetchState;
  readonly #inPlace: boolean;
  readonly #noted: Noted[] = [];

  /** `inPlace`: a web archive that is asked is so in the source's place, and is not the source. */
  constructor(state: FetchState, inPlace: boolean) {
    this.#state = state;
    this.#inPlace = inPlace;
  }

  /** Notes a request before it is given to the browser, or let go by its overseer. */
  goes(address: string): Sent {
    const noted: Noted = { host: hostOf(address), at: this.#state.instant(), stands: "perhaps" };
    this.#noted.push(noted);
    return {
      host: noted.host,
      arrived: () => {
        noted.stands = "yes";
      },
      neverLeft: () => {
        if (noted.stands === "perhaps") noted.stands = "no";
      },
    };
  }

  get source(): SourceAsked {
    const isArchive = ({ host }: Noted) => this.#inPlace && host === ARCHIVE.name;
    const went = this.#noted.filter(({ stands }) => stands !== "no");
    const own = went.filter((one) => !isArchive(one));
    const first = own.find(({ stands }) => stands === "yes") ?? own[0];
    if (first === undefined) return { asked: "no", archive: went.length > 0 };
    return { asked: first.stands === "yes" ? "yes" : "perhaps", host: first.host, at: first.at };
  }
}

/** Whether an archive that is asked for an order stands in for its source: not where the order names the archive. */
export const standsIn = ({ address }: Order): boolean => hostOf(address) !== ARCHIVE.name;
