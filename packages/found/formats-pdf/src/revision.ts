// A document's latest revision for a rewrite: its objects one by one, by a view of the document whose reading is
// bounded, which answers null and says so where the reader's own throws.

import type { PdfReached, PdfRef, PdfRevision, PdfStream, PdfValue } from "../contract.ts";
import type { PdfDoc } from "./document.ts";
import { WORK_SPENT } from "./object-table.ts";
import { isStream, type Obj } from "./values.ts";

/** Numbers past this are no program's, and one more than such a one may be the same number. */
const NUMBER_MOST = 2 ** 40;

export class Revision implements PdfRevision {
  readonly trailer: PdfRevision["trailer"];
  private readonly doc: PdfDoc;
  private isPast = false;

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
      let lost: PdfRef | null = null;
      const name = (num: number): void => {
        if (num < NUMBER_MOST) highest = Math.max(highest, num);
      };
      const miss = (n: number, g: number): void => {
        name(n);
        if (lost === null || n < lost.n) lost = { t: "ref", n, g };
      };
      const take = (num: number, value: Obj): void => {
        name(num);
        numbers.push(num);
        if (isStream(value) && this.doc.streamRawBytes(value) === null) isWhole = false;
      };
      this.doc.reachedFrom(from, take, miss);
      return { numbers: numbers.sort((a, b) => a - b), highest, isWhole, lost };
    });
  }

  object(num: number): PdfValue | PdfStream {
    return this.unlessSpent(() => this.doc.resolve({ t: "ref", n: num, g: 0 }));
  }

  streamRawBytes(stream: PdfStream): Uint8Array | null {
    return this.unlessSpent(() => this.doc.streamRawBytes(stream));
  }

  async streamDecoded(stream: PdfStream): Promise<Uint8Array | null> {
    const got = await this.doc.decode(stream);
    this.isPast = got.data === null && got.over !== undefined;
    return got.data;
  }

  isOver(): boolean {
    return this.isPast;
  }

  isSpent(): boolean {
    return this.doc.objs.isSpent;
  }

  release(): void {
    this.doc.release();
  }
}
