// What a litigation hold's locked copies are taken out for a lawyer by: the words of its acts, of what they are refused by,
// and of what members are told. None says how much there is, or that anything stayed out: nobody is told that outside the
// sealed file, but a member who may see a source, of what they may see themselves. An item says that it is for a legal
// dispute, and not which, since an administrator who can't see the hold reads it too.
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it

import type { ActPair, ItemKindWords, RefusalPair } from "../bind.ts";

export const LOCKED_COPIES_ACTS = {
  ask_for_locked_copies: [
    "Ask for the locked copies, for a lawyer",
    "An administrator is asked to agree. Every administrator and whoever placed the hold are told that you asked, and read your reason, even if they can't see what the hold is on. So don't say that in it.",
  ],
  stop_locked_copies: [
    "Stop it",
    "The locked copies can't be downloaded any more. What was downloaded already isn't called back. Every administrator, whoever placed the hold and whoever asked are told that you stopped it. If every member was told of the file, they are told that it was stopped, and not by whom. Another file can be asked for.",
  ],
  stop_told_lawyers_file: [
    "Stop this file",
    "The file can't be downloaded any more. What was downloaded already isn't called back. Every administrator, whoever placed the hold and whoever asked for the file are told that you stopped it, and every other member that it was stopped. If it is asked for again you are told again, and you can't stop it a second time: each member can do this one time.",
  ],
  stop_my_lawyers_file: [
    "Stop my file",
    "Your file can't be downloaded any more. What was downloaded already isn't called back. Nobody else is told. You can make another for as long as the team's file can be downloaded.",
  ],
} as const satisfies Readonly<Record<string, ActPair>>;

export const LOCKED_COPIES_WARNED_ACTS = {
  agree_to_locked_copies: [
    "Agree that they are taken out",
    "Every locked copy made since the day the hold was placed goes into one locked file for a lawyer. Nobody chooses among them, and some may have nothing to do with the dispute. The file may leave out a source's own records. But a source whom somebody only named in their own words, as in a note, isn't found, and may be named in the file. Whoever asked can download it 24 hours from now, for 7 days. Until they have, it can still be stopped. If a member is deactivated within those 24 hours, it ends, and has to be asked for again. Every administrator and whoever placed the hold are told. Every member of your team is told too, unless at least two people who are administrators now had been so for 30 days when it was asked for, and one of them is neither you nor whoever asked. If one of them stops being an administrator before the 7 days are over, this is looked at again. Members are told that a file for a lawyer is being made and when it can be downloaded, but not by whom, why or for which dispute, and each of them can stop it one time. They are told that an administrator agreed: if your team has no other administrator, they can tell that it was you.",
  ],
  make_my_lawyers_file: [
    "Make my own file for the lawyer",
    "It has what you may see of the things that stayed out of the team's file, because they may tell who gave your team something. What a project itself wrote about a source, in a note or a step for example, is never in such a file, whether or not there is any. You alone can download it, 24 hours from now, for 7 days. Nobody else is told. A lawyer can open it only with the passphrase that your browser made, and reads all of it, so give it only to the lawyer in this dispute.",
  ],
  expunge_from_taking: [
    "Remove this reason for good",
    "The reason is removed wherever it shows. That the copies were asked for, by whom and when, stays. This can never be undone.",
  ],
} as const satisfies Readonly<Record<string, ActPair>>;

export const LOCKED_COPIES_REFUSALS = {
  not_yours_to_ask: [
    "Somebody else has to ask for these: whoever placed the hold or, if they can't, a member who was told of the dispute.",
    "Ask them to do it.",
  ],
  takes_two: [
    "This takes two members, and your team has no other administrator who could agree.",
    "If you have another member who can see the hold, let them ask, and then agree to it. If you are alone, nobody can take the copies out through Civicsmith. Whoever holds the hosting account can read its storage, where a locked copy isn't encrypted.",
  ],
  taking_under_way: [
    "The locked copies of this hold have been asked for already.",
    "Look at how that stands. To begin again, stop it first.",
  ],
  taking_unknown: [
    "There is no such request for locked copies that you can see.",
    "Go back to the list of those under way.",
  ],
  taking_over: [
    "This was stopped, or it can't go on: its time ran out, a member was deactivated in the 24 hours before it could be downloaded, or something it needs isn't so now.",
    "If a lawyer still needs the copies, they can be asked for again, and an administrator then has to agree again.",
  ],
  your_own_asking: ["You asked for these yourself, and this takes two members.", "Another administrator has to agree."],
  already_agreed: ["An administrator has agreed to this already.", "There is nothing more to do."],
  not_yours_to_stop: [
    "Only an administrator, whoever placed the hold or whoever asked can stop this.",
    "Tell one of them why it should be stopped. If you were told yourself that a file is made for a lawyer, as every member is at times, you can stop it there.",
  ],
  not_yours_to_download: ["Only whoever asked for this file can download it.", "Ask them."],
  taking_not_open: [
    "This file can't be downloaded yet. It is ready 24 hours after an administrator agreed.",
    "Come back then. Meanwhile it can still be stopped.",
  ],
  not_yours_to_remove: [
    "Only somebody with a part in this, or who can work on what the hold is on, can remove the reason.",
    "Ask whoever asked for the copies, or an administrator.",
  ],
  told_file_unknown: [
    "There is no such file for a lawyer that you were told of.",
    "Go back to Litigation hold, where each that you can stop is shown.",
  ],
  stopped_once: [
    "You have stopped this one time already, and it was asked for again. Each member can stop it one time.",
    "If it still isn't right, talk about it in your team.",
  ],
  own_file_unknown: ["You have no such file.", "Go back to the list of your own files."],
  own_file_over: [
    "Your file can't go on: its time ran out, or the team's file was stopped, or something that one needs isn't so now.",
    "If the team's file is made again, you are told again if there is something for you to hand over.",
  ],
  own_file_made: ["You have made this file already.", "Download it 24 hours after you made it, or stop it first."],
  own_file_not_ready: [
    "You can't download this yet. It is ready 24 hours after you make it.",
    "Make it if you haven't, or come back then.",
  ],
  file_part_unknown: [
    "The file has no such part.",
    "If you have downloaded every part before this one, you have the whole file.",
  ],
} as const satisfies Readonly<Record<string, RefusalPair>>;

export const LOCKED_COPIES_ITEMS = {
  locked_copies_wanted: {
    name: "Locked copies wanted for a lawyer",
    says: {
      copies_wanted:
        "{by} asks an administrator to agree that the locked copies of a litigation hold are taken out for a lawyer. Read why before you agree, and ask {by} if you weren't expecting this.",
    },
  },
  locked_copies_told: {
    name: "About locked copies for a lawyer",
    says: {
      copies_asked:
        "{by} asked for the locked copies of a litigation hold, for a lawyer. If that isn't right, you can stop it.",
      copies_agreed:
        "{by} agreed that the locked copies of a litigation hold are taken out for a lawyer. They can be downloaded 24 hours after that. If it isn't right, stop it before then.",
      copies_downloaded:
        "{by} downloaded locked copies of a litigation hold, for a lawyer. If that isn't right, you can stop any further download, but not call back this one.",
      copies_stopped: "{by} stopped the taking out of a litigation hold's locked copies for a lawyer.",
      copies_ended:
        "The locked file for a lawyer that was to be downloaded from {from} to {until} can't be downloaded. A member was deactivated in the 24 hours before that, and those are there so that everybody who is told can stop it. If a lawyer still needs the file, it has to be asked for again, and an administrator has to agree again.",
      copies_for_team:
        "Somebody asked for a locked file for a lawyer, for a legal dispute, and an administrator agreed. It can't be downloaded before {from} or after {until}, nor once it is stopped. If you didn't expect this, talk about it in your team. Each member can stop it one time.",
      copies_for_team_stopped:
        "The locked file for a lawyer that was to be downloaded from {from} to {until} was stopped. If any of it was downloaded before, that isn't called back.",
    },
  },
  own_lawyers_file: {
    name: "Your own file for a lawyer",
    says: {
      own_file_offered:
        "A file was made for a lawyer, for a legal dispute. Something that you may see stayed out of it, because it may tell who gave your team something. If you want the lawyer to have it, you can make a file of your own. Nobody else is told that you were asked.",
      own_file_made:
        "You made a file of your own for a lawyer. It can be downloaded 24 hours after that. If it wasn't you, stop it before then, and change your password.",
      own_file_downloaded:
        "You downloaded your own file for a lawyer. If it wasn't you, stop any further download, and change your password.",
      own_file_stopped: "You stopped your own file for a lawyer.",
    },
  },
} as const satisfies Readonly<Record<string, ItemKindWords>>;
