// The words of the page by which a lawyer opens a locked file. The contract of `found/lawyer-file` lists its keys and says
// what fills a placeholder; a key without words does not compile. Whoever reads them may never have met Civicsmith.

import type { LawyersPageWords } from "@civicsmith/found-lawyer-file";

export const LAWYERS_PAGE = {
  title: "A locked file for a lawyer",
  reading: "Reading the file.",
  no_script: "This page needs its own script to open the file. Allow scripts for it, or open it in another browser.",
  what: "A team that works with Civicsmith made this file. It opens here, on this device, with the passphrase that somebody of the team gives you in another way.",
  nothing_sent: "This page works without the internet, and sends nothing anywhere.",
  cannot: "What this page can't protect against",
  "cannot.changed":
    "Somebody who changed this file on its way to you could have changed this page too. It would look the same, and could take your passphrase and all that is in here. This page can't show you that. It is safest to be handed the file by somebody of the team whom you know, rather than to take it from a message. It is safer, too, to disconnect this device from the internet before you type the passphrase, and to close the page before you connect it again.",
  "cannot.device":
    "Whoever sees your screen can read what is open here. So can a program on this device, a browser add-on, or an assistant in your browser that reads along, and it can take the passphrase as you type it.",
  "cannot.maker": "That the file opens doesn't prove who made it, or that what is in it is true.",
  "cannot.unlocked":
    "What you save, print or copy from here isn't locked any more. Nor is this page, if you save it from your browser while it is open.",
  "cannot.lost":
    "Whoever has both the file and the passphrase can open it, and nobody can take that back. Keep the two apart, and if your browser offers to keep the passphrase, refuse. If the passphrase is lost, nobody can open this file.",
  passphrase: "Passphrase",
  "passphrase.show": "Show what I type",
  open: "Open the file",
  opening: "Opening the file. A large one can take some minutes.",
  "fails.passphrase":
    "The file doesn't open with this passphrase. Type it exactly as you were given it, with its capitals, its digits and whatever stands between them. If it is the right one, the file was damaged or changed: ask the team for it again.",
  "fails.not_whole":
    "This file isn't whole, so nothing in it is shown. It may have been cut short as it was saved or sent, or somebody changed it, or this device has too little memory for it. Ask the team for it again, or open it on another device.",
  "part.of": "This is part {part} of {parts}. Each part is a file of its own.",
  about: "What this file is",
  "about.team": "Team",
  "about.dispute": "What the dispute is about",
  "hold.placed": "Since when things are kept for it",
  "hold.reason": "Why they are kept",
  "hold.asked": "Who asked for this file",
  "hold.agreed": "Who agreed to it",
  "hold.by": "{by}, on {day}",
  "hold.copies":
    "While a team has to keep things for a legal dispute, Civicsmith keeps locked copies of things that are removed, though not of all. The copies here were made from {from} to {until}.",
  "hold.unchosen":
    "All the locked copies of that time that Civicsmith still had are here, or in the other parts if there are any, but for what stayed out, as said below. Nobody read them or chose among them for this file, and some may have nothing to do with the dispute.",
  "own.what":
    "{by} made this file on {day}. It has what they themselves may see of the things that stayed out of the team's file for a lawyer.",
  days: "The days in here are by the clock of {zone}.",
  "counts.stayed_out":
    "Things that stayed out because they came from a person, or may tell who a source of the team is, or how something came to the team: {count}. Ask the team's members about them.",
  "counts.giver_unknown":
    "Documents in here of which nobody had recorded who gave them to the team: {count}. A person may have given such a document.",
  "counts.unread": "Some things that were removed could not be read as they are kept, and aren't in here.",
  remover: "This file doesn't tell who removed a thing.",
  unsafe:
    "Civicsmith doesn't say that a file in here is safe to open. Take the care you would with one from a stranger.",
  open_now: "While this page is open, nothing in it is locked. Close it when you are done.",
  copies: "The copies, by the day each was removed",
  "copies.names": "Each stands under the names by which Civicsmith itself keeps it.",
  "copies.none": "This part has no copies.",
  "value.none": "Nothing recorded",
  "file.save": "Save {name}",
  "file.gone": "{name}: Civicsmith no longer has this file.",
  "file.too_large": "{name}: this file, of {size} bytes, is too large to be in here. Ask the team for it.",
  "file.part": "{name}: this file is in part {part}.",
  "file.fingerprint": "Fingerprint of the file (SHA-256): {digest}",
} satisfies LawyersPageWords;
