// The state, which the handle is: what the composition root gave, and the slot filled at startup. It holds nothing read
// from storage, so nothing outlives a request. And what was asked or weighed, which is held for one call.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { Carried } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";

export class State {
  readonly given: C.DocketDocumentsStart;
  soldText: C.SoldTextReader | null = null;
  constructor(given: C.DocketDocumentsStart) {
    this.given = given;
  }
  static of(handle: C.DocketDocuments | State): State {
    if (!(handle instanceof State))
      throw new TypeError("docket-documents: the handle was not made by startDocketDocuments");
    return handle;
  }
}

export const startDocketDocuments: typeof C.startDocketDocuments = (start) => {
  const held: object = new State(start);
  return held as C.DocketDocuments;
};

/** Whether what goes of a document is the copy that a case would carry: a response goes as it was sent, and of a
 *  reaction nothing goes. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const goesAsCarried = (as: C.GoesAs): boolean => as !== "response" && as !== "reaction";

/** How each document would travel, by its id. */
export type Copies = ReadonlyMap<string, Carried | null>;
/** What is known of the texts in documents, by what each is judged as (`textKey` of `sold.ts`). */
export type Texts = ReadonlyMap<string, C.SoldTextKnown>;

/** What was asked of documents before they are judged. */
export class Known {
  readonly copies: Copies;
  readonly texts: Texts;
  constructor(copies: Copies, texts: Texts) {
    this.copies = copies;
    this.texts = texts;
  }
  static of(given: C.DocumentsKnown): Known {
    if (!(given instanceof Known))
      throw new TypeError("docket-documents: documents are judged by what was asked of them");
    return given;
  }
  handle(): C.DocumentsKnown {
    const held: object = this;
    return held as C.DocumentsKnown;
  }
}

/** What was weighed of a document: how it would travel, `null` where no such copy goes; whether a case would state it by
 *  a sealed fingerprint alone, as far as its own contents tell; and the instant before any of it was asked. */
export class Weighed {
  readonly document: string;
  readonly copies: Copies;
  readonly seals: boolean;
  readonly since: Instant;
  constructor(document: string, copies: Copies, seals: boolean, since: Instant) {
    this.document = document;
    this.copies = copies;
    this.seals = seals;
    this.since = since;
  }
  static of(given: C.DocumentWeighed): Weighed {
    if (!(given instanceof Weighed)) throw new TypeError("docket-documents: what may go is judged of what was weighed");
    return given;
  }
  handle(): C.DocumentWeighed {
    const held: object = this;
    return held as C.DocumentWeighed;
  }
}
