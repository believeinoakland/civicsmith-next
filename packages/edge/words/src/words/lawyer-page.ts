// The words of the page by which a lawyer opens a locked file. The contract of `found/lawyer-file` lists its keys and says
// what fills a placeholder; a key without words does not compile. Whoever reads them may never have met Civicsmith.

import type { LawyersPageWords } from "@civicsmith/found-lawyer-file";
import { FINGERPRINT_ON_MAC, FINGERPRINT_ON_WINDOWS } from "./fingerprint-steps.ts";

export const LAWYERS_PAGE = {
  title: "A locked file for a lawyer",
  reading:
    "Reading the file. A large one can take a while. If nothing else ever comes, the file was damaged or changed, or this browser can't show it: ask the team for it again, or open it in another browser.",
  no_script: "This page needs its own script to open the file. Allow scripts for it, or open it in another browser.",
  what: "A team that works with Civicsmith made this file. It opens here, on this device, with the passphrase that somebody of the team gives you in another way.",
  nothing_sent: "This page works without the internet, and sends nothing anywhere.",
  cannot: "What this page can't protect against",
  "cannot.changed":
    "Anybody who had this file before it reached you could have changed this page too. It would look the same, and could take your passphrase and all that is in here. This page can't show you that, so check the file as said below. It is safer, too, to disconnect this device from the internet before you type the passphrase, and to close the page before you connect it again.",
  "cannot.device":
    "Whoever sees your screen can read what is open here. So can a program on this device, a browser add-on, or an assistant in your browser that reads along, and it can take the passphrase as you type it.",
  "cannot.maker": "That the file opens doesn't prove who made it, or that what is in it is true.",
  "cannot.unlocked":
    "What you save, print or copy from here isn't locked any more. Nor is this page, if you save it from your browser while it is open.",
  "cannot.lost":
    "Whoever has both the file and the passphrase can open it, and nobody can take that back. Keep the two apart, and if your browser offers to keep the passphrase, refuse. If the passphrase is lost, nobody can open this file.",
  check: "Check the file before you type the passphrase",
  "check.handed":
    "It is safest to be handed the file, on a USB drive for example, by somebody of the team whom you know: then nobody can have changed it on its way. It can still have been changed before that, on the device it was downloaded to, and its fingerprint shows you that as well.",
  "check.fingerprint":
    "Compare the file's fingerprint, above all if it came in a message: 64 digits and letters that your computer works out from the file, and that come out quite different if anything in it was changed. Call somebody of the team, at a number that you had before the file came, and ask them to read you the fingerprint from their own screen in Civicsmith. Where you can, ask somebody other than whoever gave you the file. If the file has several parts, each has its own. Work it out from the file as it came to you, and not from one that you saved from this page. A phone or a tablet may have no way to do this.",
  "check.windows": FINGERPRINT_ON_WINDOWS,
  "check.mac": FINGERPRINT_ON_MAC,
  "check.differs":
    "Every digit and letter has to be the same, though spaces and capitals make no difference. If they are, close this page, open the very file that you compared, and type the passphrase there. If one differs, don't type the passphrase, and ask the team for the file again.",
  "check.wrong":
    "If somebody changed this page, these steps may be wrong too. So have the person on the telephone tell you the steps as well, and go by what they say. A fingerprint that a page or a message shows you proves nothing.",
  passphrase: "Passphrase",
  "passphrase.show": "Show what I type",
  open: "Open the file",
  opening: "Opening the file. A large one can take some minutes.",
  "fails.passphrase":
    "The file doesn't open with this passphrase. Type it exactly as you were given it, hyphens and all: a capital isn't the same as its small letter, and a blank isn't the same as a hyphen. If it is the right one, the file was damaged or changed: ask the team for it again.",
  "fails.not_whole":
    "This file isn't whole, so nothing in it is shown. It may have been cut short as it was saved or sent, or somebody changed it, or this device has too little memory for it. Ask the team for it again, or open it on another device.",
  "part.of": "This is part {part} of {parts}. Each part is a file of its own.",
  "part.making":
    "Mark of this making: {making}. Parts belong together only if each of them shows this mark. If one doesn't, something changed at the team between two downloads, and a copy may be in none of the parts you have. Ask the team for all of them again.",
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
  "hold.unsaid":
    "Not in this file. It may never have been written down, or was removed since, or whoever asked for the file can't read it.",
  "hold.copies_later":
    "The team's Civicsmith was put back from a copy on {from}. What was locked before that stayed where the copy was taken, and isn't here.",
  "hold.unchosen":
    "All the locked copies of that time that Civicsmith still had are here, or in the other parts if there are any, but for what stayed out, as said below. Nobody read them or chose among them for this file, and some may have nothing to do with the dispute.",
  "own.what":
    "{by} made this file on {day}. It has what they themselves may see of the things that stayed out of the team's file for a lawyer. What a project itself wrote about a source, in a note or a step for example, is never in such a file, whether or not there is any. A file that a stranger left with the team, and that the team set aside, was never checked for anything harmful: if there is one in here, open it with care.",
  days: "The days in here are by the clock of {zone}.",
  "counts.stayed_out":
    "Things that stayed out because they came from a person, or may tell who a source of the team is, or how something came to the team, or because nobody said that they don't: {count}. Ask the team's members about them: one who may see such a thing may be able to hand it to you in a locked file of their own. But what a project itself wrote about a source, in a note or a step for example, no member can hand over that way. So more may exist than you are given, and a court may have to be told so. A thing also stayed out if whoever removed it said that it may tell who a source is, or didn't know, or if nobody was asked, as with what Civicsmith cleared by itself. So did what may have been made from such a thing, as a letter or what an AI wrote, where nothing in it shows that it wasn't. Nobody of the team can look at such a thing in Civicsmith any more. So a court may have to be told that it exists. A member may also have been wrong: somebody may still name a source in this file. So take care whom you show it to.",
  "counts.giver_unknown":
    "Documents in here of which nobody had recorded who gave them to the team: {count}. A person may have given such a document.",
  "counts.unread":
    "Some records of removed things aren't in here. Either they can't be read as they are kept, or Civicsmith never gives such records out: keys, for example, who was credited for a document, or whose a cover name is. This file doesn't tell which. Ask the team's members about them.",
  remover: "This file doesn't tell who removed a thing.",
  unsafe:
    "Civicsmith doesn't say that a file in here is safe to open. Take the care you would with one from a stranger.",
  open_now: "While this page is open, nothing in it is locked. Close it when you are done.",
  copies: "The copies, by the day each was removed",
  "copies.names": "Each stands under the names by which Civicsmith itself keeps it.",
  "copies.day_unsaid":
    "Removed on a day that isn't told here, because that could show since when things are kept for the dispute",
  "copies.none": "This part has no copies.",
  files_alone: "Files by themselves",
  "files_alone.why":
    "These files stand here apart from the copies. What named them may have stayed out, or be in another part.",
  "value.none": "Nothing recorded",
  "file.save": "Save {name}",
  "file.gone": "{name}: Civicsmith no longer has this file.",
  "file.too_large": "{name}: this file, of {size} bytes, is too large to be in here. Ask the team for it.",
  "file.part": "{name}: this file is in part {part}.",
  "file.fingerprint": "Fingerprint of the file (SHA-256): {digest}",
  "file.damaged":
    "This file was already damaged or changed when it was locked in here. What you save isn't the file that has the fingerprint above. Any other file in here that differs from its fingerprint says so too.",
} satisfies LawyersPageWords;
