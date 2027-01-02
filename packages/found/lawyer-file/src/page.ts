// The page at work in the lawyer's browser. Every piece is made an element or a text here, and nowhere is text read as
// markup.
import type { LawyersPageWords } from "../contract.ts";
import { OPEN_ID, SEALED_TYPE } from "./form.ts";
import { openerOf } from "./opening.ts";
import { namedIn, openedFile, type SealedPages } from "./reading.ts";
import {
  asking,
  MAIN_ID,
  notWhole,
  opening,
  PASSPHRASE_ID,
  type Piece,
  SHOW_ID,
  shownFile,
  TITLE_ID,
} from "./shown.ts";

function placed(piece: Piece): Node {
  if (typeof piece === "string") return document.createTextNode(piece);
  const made = document.createElement(piece.tag);
  for (const [attribute, value] of Object.entries(piece.set)) made.setAttribute(attribute, value);
  for (const one of piece.within) made.appendChild(placed(one));
  if (piece.act !== undefined) made.addEventListener("click", piece.act);
  return made;
}

/** Saves bytes as a file that no browser opens by itself. A name loses what a system reads as a path, and what isn't seen
 *  and could hide how it ends. */
function save(name: string, pieces: readonly Uint8Array[]): void {
  const address = URL.createObjectURL(
    new Blob(pieces as Uint8Array<ArrayBuffer>[], { type: "application/octet-stream" }),
  );
  const link = document.createElement("a");
  link.href = address;
  link.download = name.replace(/[\p{C}\p{Z}]+/gu, " ").replace(/[/\\:*?"<>|]/g, "_");
  link.click();
  // The browser has taken hold of it long before.
  setTimeout(() => URL.revokeObjectURL(address), 60_000);
}

/** Lets the browser draw, and answer whoever presses something. */
const rest = (milliseconds = 0): Promise<void> => new Promise((done) => setTimeout(done, milliseconds));

function begin(words: LawyersPageWords): void {
  const main = document.getElementById(MAIN_ID);
  if (main === null) throw new Error("the page has no place for the file");
  const show = (pieces: readonly Piece[], at: string): void => {
    const made = document.createDocumentFragment();
    for (const piece of pieces) made.appendChild(placed(piece));
    main.replaceChildren(made);
    document.getElementById(at)?.focus();
  };

  const open = document.getElementById(OPEN_ID)?.textContent;
  const named = namedIn(open ?? "");
  const held = document.querySelectorAll(`script[type="${SEALED_TYPE}"]`);
  if (named === null || held.length === 0) return show(notWhole(words), TITLE_ID);
  const sealed: SealedPages = { count: held.length, page: (n) => held[n - 1]?.textContent ?? "" };

  const opens = async (typed: string): Promise<void> => {
    show(opening(words), TITLE_ID);
    // Making the opener holds the browser for some moments, so that what was shown has to be drawn first.
    await rest(50);
    try {
      const file = await openedFile(named, sealed, openerOf(typed.trim(), named.taking), rest);
      if (file === "passphrase") ask(file);
      else show(file === "not_whole" ? notWhole(words) : shownFile(words, file, save), TITLE_ID);
    } catch (failure) {
      // Nothing of a file is shown in part, whatever stopped it, such as a device with too little memory.
      show(notWhole(words), TITLE_ID);
      throw failure;
    }
  };
  const ask = (failed: "passphrase" | null): void => {
    show(asking(words, failed), failed === null ? TITLE_ID : PASSPHRASE_ID);
    const typed = document.getElementById(PASSPHRASE_ID);
    const shows = document.getElementById(SHOW_ID);
    if (!(typed instanceof HTMLInputElement) || !(shows instanceof HTMLInputElement)) return;
    shows.addEventListener("change", () => void (typed.type = shows.checked ? "text" : "password"));
    typed.form?.addEventListener("submit", (event) => {
      event.preventDefault();
      void opens(typed.value);
    });
  };
  ask(null);
}

// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
export function startLawyersPage(words: LawyersPageWords): void {
  // The script stands before the sealed pages, and can't count them until all are there.
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => begin(words));
  else begin(words);
}
