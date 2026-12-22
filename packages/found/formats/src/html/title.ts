// A page's own title, by its first window: its title element, else its first heading that shows something.

import { titleOf } from "../office/properties.ts";
import { type TextView, WINDOW, type Window } from "../text/view.ts";
import { readable } from "./entities.ts";
import { headingOf } from "./names.ts";
import { Scan, type Tokens } from "./scan.ts";

// The most characters of an element gathered: a title is shorter, and an element that never closes may be long.
const GATHERED = 4000;

type Element = { readonly from: number; text: string };

class Titles implements Tokens {
  /** The page's first title and first heading, each once it has ended; those begun are in `open`, by name. */
  title: Element | null = null;
  heading: Element | null = null;
  private readonly open = new Map<string, Element>();
  private readonly view: TextView;
  constructor(view: TextView) {
    this.view = view;
  }

  text(window: Window, from: number, to: number): void {
    if (this.open.size === 0) return;
    const text = readable(this.view.text(window, from, to));
    for (const element of this.open.values()) if (element.text.length < GATHERED) element.text += text;
  }
  start(name: string, _attributes: string, closes: boolean, from: number): void {
    const names = name === "title" ? this.title === null : headingOf(name) > 0;
    if (closes && names && !this.open.has(name)) this.open.set(name, { from, text: "" });
  }
  end(name: string): void {
    const element = this.open.get(name);
    if (element === undefined) return;
    this.open.delete(name);
    if (name === "title") this.title ??= element;
    else if (titleOf(element.text) !== null && (this.heading === null || element.from < this.heading.from))
      this.heading = element;
  }
  gap(): void {
    for (const element of this.open.values()) element.text += " ";
  }
}

/** The title of a page, or null for one whose first window states none. */
export async function pageTitle(view: TextView): Promise<string | null> {
  const window = await view.window(view.start, WINDOW - view.start * view.width);
  if (window === null) return null;
  const titles = new Titles(view);
  new Scan(titles, "open").over(window);
  return titleOf(titles.title?.text ?? null) ?? titleOf(titles.heading?.text ?? null);
}
