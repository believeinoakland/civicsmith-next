// What the page of a litigation hold says where its locked copies are taken out for a lawyer. What an act does, why one is
// refused and what members are told stand in `locked-copies.ts`. None says how much there is, or that anything stayed out:
// that is told inside the locked file alone. Nor does one promise a name kept out or a person left out: each says "may".
//
// canon:tb0cph — Every sentence a screen draws is read by key from the word list, and a screen's count of unkeyed sentences may only fall
// canon:gy6n52 — A sentence that carries a screen's data is keyed when the screen is built, as screen.<id>.<part>, with placeholders
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it

import { FINGERPRINT_ON_MAC, FINGERPRINT_ON_WINDOWS } from "./fingerprint-steps.ts";
import type { ScreenWord } from "./outside/screens.ts";

// canon:9xztmx — A screen's sentence is protected when it warns before an outward, signed or irreversible act, is the court notice, or says who can see something
export const TAKING_SCREEN_WORDS = {
  "screen.hold.take": { en: "Locked copies for a lawyer" },
  "screen.hold.take-a-download": { en: "A download" },
  "screen.hold.take-a-file": { en: "A locked file for a lawyer" },
  "screen.hold.take-a-request": { en: "The request for locked copies" },
  "screen.hold.take-agree": { en: "Agree to this, as an administrator" },
  "screen.hold.take-agreed": { en: "Agreed to" },
  "screen.hold.take-asked": { en: "Asked for" },
  "screen.hold.take-by": { en: "An administrator has to agree by" },
  "screen.hold.take-close": { en: "Close the locked copies" },
  "screen.hold.take-close-means": { en: "Closes this. Nothing is changed." },
  "screen.hold.take-download": { en: "Download part {part}" },
  "screen.hold.take-download-says": {
    en: "Nobody can open the file without the passphrase, which whoever agreed has. If it has more than one part, each is a file of its own, and the next is offered here once the one before it is down. If there is no next part, you are told so when you ask for it. Each download is told to every administrator and to whoever placed the hold.",
    protected: true,
  },
  "screen.hold.take-downloads": { en: "Downloads" },
  "screen.hold.take-from": { en: "It can be downloaded from" },
  "screen.hold.take-giver": {
    en: "A document that a person gave your team goes in where nobody had recorded that.",
    protected: true,
  },
  "screen.hold.take-gone": {
    en: "Nothing that is under way, and that you have a part in, stands here. If it was stopped or is over, the page of its hold shows who did what, if you can see that hold. Nor is there a file for a lawyer here that you were told of.",
  },
  "screen.hold.take-hand": {
    en: "Hand the file to the lawyer yourself, in person or on a USB drive. That is the safest way: then nobody can change it on its way. Have its fingerprint compared all the same, since it can have been changed on the device it was downloaded to.",
    protected: true,
  },
  "screen.hold.take-hidden": {
    en: "It is for a legal dispute. You can't see which hold it is for, or what that is on.",
  },
  "screen.hold.take-how": {
    en: "Tell them the steps too, since the file's own page could have been changed. On Windows and on a Mac they are:",
  },
  "screen.hold.take-letters": {
    en: "Some letters sound alike over the telephone. Say b as in Boston, c as in Chicago, d as in Denver, e as in Erie.",
  },
  "screen.hold.take-mac": { en: FINGERPRINT_ON_MAC },
  "screen.hold.take-may-leave": {
    en: "The file may leave out a source's own records, and things that a person gave your team. A thing goes in only if whoever removed it said that it doesn't tell who a source is. They may have been wrong, so a source may still be named in the file. What nobody answered for stays out, as what Civicsmith cleared by itself, and so does what may have been made from something that stayed out. The file says how many things stayed out. Some of those nobody can look at any more, and no member can hand them over. A member who may see something that stayed out can be told that a file was made for a legal dispute, and not which dispute unless they can see the hold. Nobody chooses among them for this file, and nobody here is shown it.",
    protected: true,
  },
  "screen.hold.take-none": { en: "Nobody has asked for the locked copies of this hold." },
  "screen.hold.take-open": { en: "Locked copies for a lawyer" },
  "screen.hold.take-open-means": {
    en: "Shows who asked for the locked copies of this hold and who agreed, and how to ask.",
  },
  "screen.hold.take-other": { en: "You asked for this, so somebody else has to agree, who is an administrator." },
  "screen.hold.take-own": { en: "Your own file for a lawyer" },
  "screen.hold.take-own-alone": { en: "You alone see this here." },
  "screen.hold.take-own-download": {
    en: "Nobody can open the file without its passphrase. If it has more than one part, each is a file of its own, and the next is offered here once the one before it is down. If there is no next part, you are told so when you ask for it. Nobody else is told that you downloaded it.",
    protected: true,
  },
  "screen.hold.take-own-hand": {
    en: "Hand the file to the lawyer yourself, in person or on a USB drive, and tell them the passphrase then. That is the safest way. If you can't, send the file one way and tell the passphrase another. Have its fingerprint compared either way, since the file can have been changed on the device it was downloaded to.",
    protected: true,
  },
  "screen.hold.take-own-keep": {
    en: "Write this down now, and keep it until you have told it to the lawyer. Once you have made the file or left this page, it isn't shown again. If it is lost, nobody can open the file. Never put it in the message with the file.",
    protected: true,
  },
  "screen.hold.take-own-made": { en: "You made it" },
  "screen.hold.take-own-phone": {
    en: "Read the fingerprint to the lawyer, by telephone if you aren't with them. Never put it in the message with the file, and call them at a number you already had.",
    protected: true,
  },
  "screen.hold.take-own-over": {
    en: "A file was made for a lawyer, and something that you may see stayed out of it, because it may tell who gave your team something. You could hand that to the lawyer in a locked file of your own. That can't be done any more.",
    protected: true,
  },
  "screen.hold.take-own-says": {
    en: "A file was made for a lawyer, and something that you may see stayed out of it, because it may tell who gave your team something. You can hand that to the lawyer yourself, in a locked file of your own. Whether you do is up to you. A lawyer who opens it may learn who that was.",
    protected: true,
  },
  "screen.hold.take-own-suspended": {
    en: "This goes on only while whoever asked for the team's file and whoever agreed to it can both take part. Until they can again, you can neither make your file nor download it. If they can before its time is up, it goes on.",
  },
  "screen.hold.take-own-told": { en: "You were told of this" },
  "screen.hold.take-own-until": { en: "You can make it until" },
  "screen.hold.take-part": { en: "Part {part}" },
  "screen.hold.take-pass": { en: "The passphrase that opens the file" },
  "screen.hold.take-pass-draw": { en: "Make the passphrase" },
  "screen.hold.take-pass-draw-means": {
    en: "Your browser makes a passphrase and shows it to you. Nothing is sent or done yet.",
  },
  "screen.hold.take-pass-first": {
    en: "First your browser makes the passphrase that opens the file. It is shown to you alone, and only here: Civicsmith never gets it. Write it down.",
  },
  "screen.hold.take-pass-keep": {
    en: "Write this down now, and keep it until you have told it to the lawyer. Once you have agreed or left this page, it isn't shown again. If it is lost, nobody can open the file, and the copies have to be asked for again. Don't give it to whoever downloads the file.",
    protected: true,
  },
  "screen.hold.take-pass-last": { en: "The last five characters of the passphrase" },
  "screen.hold.take-pass-last-help": { en: "Type them from what you wrote down, to be sure that you have it." },
  "screen.hold.take-pass-last-needed": {
    en: "Type the last five characters of the passphrase as it stands here first.",
  },
  "screen.hold.take-pass-seconds": { en: "Making the lock can take some seconds." },
  "screen.hold.take-phone": {
    en: "Read the fingerprint to the lawyer by telephone. Never put it in the message with the file, and call them at a number you already had. It is best read by the administrator who agreed, and not by whoever gave the lawyer the file.",
    protected: true,
  },
  "screen.hold.take-reason-gone": { en: "Why it was asked for was removed." },
  "screen.hold.take-reason-remove": { en: "Remove why it was asked for" },
  "screen.hold.take-reason-remove-means": { en: "Opens a form that asks on which ground. Nothing is removed yet." },
  "screen.hold.take-reason-stays": { en: "Keep the reason" },
  "screen.hold.take-release": {
    en: "Nothing can be taken out for a lawyer for this hold afterwards, and what is under way for it ends.",
    protected: true,
  },
  "screen.hold.take-says": {
    en: "While a hold stands, Civicsmith keeps locked copies of things that are removed, though not of all. Two members together can take them out for a lawyer, in one locked file: one asks, and an administrator agrees. Nobody is told here whether there are any.",
  },
  "screen.hold.take-stopped": { en: "Stopped" },
  "screen.hold.take-suspended": {
    en: "Nobody can download it while this is so. If both can take part again before its time is up, it goes on. It can still be stopped.",
  },
  "screen.hold.take-tell-passphrase": {
    en: "Tell the lawyer the passphrase only once every character is the same. They then open the very file that they compared, and type it there. If one character differs, don't tell them the passphrase, and download the file again.",
    protected: true,
  },
  "screen.hold.take-team": { en: "Files for a lawyer that every member is told of" },
  "screen.hold.take-team-once": {
    en: "You have stopped this one time already, and it was asked for again. Each member can stop it one time. If it still isn't right, talk about it in your team.",
  },
  "screen.hold.take-team-says": {
    en: "A locked file for a lawyer was asked for, for a legal dispute, and an administrator agreed. Every member is told, so that somebody notices if it isn't right. It isn't said here who asked, why or for which dispute. If you didn't expect this, talk about it in your team.",
    protected: true,
  },
  "screen.hold.take-told": {
    en: "Whoever asked, whoever placed the hold and every administrator are told at each step, and each of them can stop it. Once it is agreed to, every member is told too, unless at least two people had been administrators for 30 days when it was asked for and have been since, one of them neither whoever asked nor whoever agreed. Members are told that an administrator agreed to a file for a lawyer and when it can be downloaded, but not who asked or agreed, why, or for which dispute, and each of them can stop it one time. If your team has only one administrator, they can tell who agreed.",
    protected: true,
  },
  "screen.hold.take-unfinished": {
    en: "This download isn't finished, or it broke off. If it isn't still running, download the part again.",
  },
  "screen.hold.take-until": { en: "It can be downloaded until" },
  "screen.hold.take-wait": {
    en: "Once an administrator has agreed, the file can be downloaded 24 hours later, so that there is time to stop it. It can then be downloaded for 7 days.",
  },
  "screen.hold.take-who-asks": {
    en: "Whoever placed the hold asks. If they can't, a member who was told what the dispute is about does. If none of these can, another member who may see the hold does.",
  },
  "screen.hold.take-windows": { en: FINGERPRINT_ON_WINDOWS },
  "screen.hold.take-wanted": { en: "Locked copies under way for a lawyer" },
  "screen.hold.take-wanted-means": {
    en: "Each that you have a part in: as an administrator, as whoever asked, or as whoever placed the hold.",
  },
  "screen.hold.take-fingerprint": { en: "Fingerprint of this download:" },
  "screen.hold.take-go-hold": { en: "See the hold" },
  "screen.hold.take-all": { en: "See every hold you can see" },
  "screen.hold.take-goes-in": {
    en: "The file has the copies made from the day the hold was placed until an administrator agrees; or, if this Civicsmith was put back from a copy since, from that day on. Some may have nothing to do with the dispute.",
  },
} as const satisfies Readonly<Record<string, ScreenWord>>;
