// The words of a chart, which a program draws from records of the chart's own (MS-XLS 2.1.7.20.1) and that stand in no
// cell as such: its titles and labels, the names of its series, and the categories and figures it keeps of them.

import { type Column, chartWords, type Series } from "../office/graphics.ts";
import type { Gathered } from "../office/parts.ts";
import { Taken } from "../rows/held.ts";
import { isVisible } from "../units.ts";
import { errorText, numeral } from "./formula.ts";
import { f64, ID, KEPT, type Records, u16 } from "./records.ts";
import { roughly, type Texts, type Told } from "./strings.ts";

// What the figures that follow a mark are of their series: its values, its categories, or its bubbles' sizes.
const VALUES = 1;
const CATEGORIES = 2;
const SIZES = 3;
// The link of a series that its name follows.
const NAME = 0;

/** Gathers one chart's words from its records. */
export class Chart {
  /** Records of its words or figures that could not be read. */
  broken = 0;
  /** Words that hold a character that could not be read. */
  rough = 0;
  private readonly texts: Texts;
  private readonly gathered = new Taken();
  private readonly titles: string[] = [];
  private readonly names: string[] = [];
  private readonly columns = new Map<number, Map<number, Column>>();
  // Whether a series' own records are about to begin, how deep the walk is in them, and the link met last there.
  private begins = false;
  private depth = 0;
  private link = NAME;
  private what = 0;

  constructor(texts: Texts) {
    this.texts = texts;
  }

  record({ id, data }: Records): void {
    switch (id) {
      case ID.series:
        this.gathered.object();
        this.names.push("");
        this.begins = true;
        return;
      case ID.begin:
        if (this.begins || this.depth > 0) this.depth++;
        this.begins = false;
        return;
      case ID.end:
        if (this.depth > 0) this.depth--;
        return;
      case ID.brai:
        this.link = data[0] ?? NAME;
        return;
      case ID.seriesText: {
        const told = this.texts.short(data, 2);
        if (told === null) {
          this.broken++;
          return;
        }
        const text = this.read(told);
        if (this.depth === 0) this.says(text);
        else if (this.link === NAME && this.names.at(-1) === "") {
          this.gathered.text(text.length);
          this.names[this.names.length - 1] = text;
        }
        return;
      }
      case ID.siIndex:
        this.what = u16(data, 0);
        return;
      case ID.number:
        if (Number.isFinite(f64(data, 6))) this.keeps(data, numeral(f64(data, 6)));
        else this.broken++;
        return;
      case ID.boolErr:
        if (data.length < 8) this.broken++;
        else this.keeps(data, data[7] !== 0 ? (errorText(data[6] ?? 0) ?? "") : data[6] === 0 ? "FALSE" : "TRUE");
        return;
      case ID.label: {
        const told = this.texts.long(data, 6);
        if (told === null) this.broken++;
        else this.keeps(data, this.read(told));
        return;
      }
    }
  }

  private read(told: Told): string {
    if (told.text === null) this.rough++;
    return roughly(told).trim();
  }

  /** Takes a title, a label or a shape's words. */
  says(text: string): void {
    this.gathered.text(text.length);
    if (isVisible(text) && this.gathered.refusal === null) this.titles.push(text);
  }

  private keeps(data: Uint8Array, value: string): void {
    this.gathered.object();
    this.gathered.text(value.length);
    if (!isVisible(value) || this.gathered.refusal !== null) return;
    const [point, series] = [u16(data, 0), u16(data, 2)];
    const of = this.columns.get(this.what) ?? new Map<number, Column>();
    let column = of.get(series);
    if (column === undefined) {
      column = new Map<number, string>();
      this.gathered.hold(KEPT);
    }
    this.columns.set(this.what, of.set(series, column.set(point, value)));
  }

  /** The words, a line each, empty for a chart that shows none; null where they are more than may be kept, or than
   * `together`, which counts those of every chart of a sheet, has left: a few figures may stand for a table of any size. */
  words(together: Gathered): string | null {
    const columnsOf = (series: number, ...whats: readonly number[]): Column[] =>
      whats.flatMap((what) => this.columns.get(what)?.get(series) ?? []);
    const series = this.names.map(
      (name, i): Series => ({ name, by: columnsOf(i, CATEGORIES), of: columnsOf(i, VALUES, SIZES) }),
    );
    const text = chartWords(this.titles, series, together);
    return this.gathered.refusal === null && together.refusal === null ? text : null;
  }
}
