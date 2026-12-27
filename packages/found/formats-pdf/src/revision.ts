// A document's latest revision for a rewrite: its objects one by one, by a view of the document whose reading is
// bounded, which answers null and says so where the reader's own throws.

import type { PdfDocument, PdfReached, PdfRevision, PdfStream, PdfValue } from "../contract.ts";
import { own, type PdfDoc } from "./document.ts";
import { WORK_SPENT } from "./object-table.ts";
import { isStream, type Obj } from "./values.ts";

/** Numbers past this are no program's, and one more than such a one may be the same number. */
const NUMBER_MOST = 2 ** 40;

class Revision implements PdfRevision {
  readonly trailer: PdfRevision["trailer"];
  private readonly doc: PdfDoc;

  constructor(doc: PdfDoc, trailer: PdfRevision["trailer"]) {
    this.doc = doc;
    this.trailer = trailer;
  }

  private unlessSpent<T>(read: () => T): T | null {
    try {
      return read();
    } catch (e) {
      if (e === WORK_SPENT) return null;
      throw e;
    }
  }

  reached(from: PdfValue): PdfReached | null {
    return this.unlessSpent(() => {
      const numbers: number[] = [];
      let highest = 0;
      let isWhole = true;
      const name = (num: number): void => {
        if (num < NUMBER_MOST) highest = Math.max(highest, num);
      };
      const take = (num: number, value: Obj): void => {
        name(num);
        numbers.push(num);
        if (isStream(value) && this.doc.streamRawBytes(value) === null) isWhole = false;
      };
      this.doc.reachedFrom(from, take, name);
      return { numbers: numbers.sort((a, b) => a - b), highest, isWhole };
    });
  }

  object(num: number): PdfValue | PdfStream {
    return this.unlessSpent(() => this.doc.resolve({ t: "ref", n: num, g: 0 }));
  }

  streamRawBytes(stream: PdfStream): Uint8Array | null {
    return this.unlessSpent(() => this.doc.streamRawBytes(stream));
  }

  streamDecoded(stream: PdfStream): Promise<Uint8Array | null> {
    return this.doc.streamDecoded(stream);
  }

  isSpent(): boolean {
    return this.doc.objs.isSpent;
  }

  release(): void {
    this.doc.release();
  }
}

/** The latest revision of an opened document; null for one with no trailer, or that this package did not open. */
export function pdfRevision(doc: PdfDocument): PdfRevision | null {
  const it = own(doc);
  const trailer = it?.trailers().at(-1);
  return it && trailer ? new Revision(it.within(), trailer) : null;
}
