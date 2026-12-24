// The contract of `ui/intake`: the screens by which material comes to the team. Each is given to the shell as it is
// (`InterfaceParts.screens` of `ui/shell`), and is met at its address. None keeps anything once its member has left it.
//
// Another package leads to a screen here by `thing` of `ui/shell`, with a kind the screen says it opens, or by its
// address as it stands below; an id in one stands as it is.

import type { AnyScreen } from "@civicsmith/ui-shell";
import { defineScreen } from "@civicsmith/ui-shell";
import { add as addImpl } from "./src/add.ts";
import { archive as archiveImpl } from "./src/archive.ts";
import { file as fileImpl } from "./src/file.ts";
import { held as heldImpl } from "./src/held.ts";

/** Adding to the record, at `/app/add`, where the rail's entry leads: a document from its address, a file or a photo, or
 *  what the member saw or heard; what they asked to have captured later and where each stands; uploads broken off; and
 *  the sign-ins kept for them at sources. Opened from a project (`/app/add/<project>`), or from a question of one
 *  (`/app/add/<project>/<question>`) or of none (`/app/add/<question>`), what is added is filed as brought in for it,
 *  and what a member received in confidence, or saw, may be kept to that project. */
// canon:y550ez — Add
export const add: AnyScreen = defineScreen(addImpl);

/** The captures nobody has vouched for yet, the longest held first, at `/app/held`: the member's own or everyone's, or a
 *  project's or a question's (`/app/held/<project or question>`), with what was set aside among them. They are reviewed,
 *  released, set aside with a reason, or taken up again here; and for a question, what the assistant suggested for it. */
// canon:sng8c3 — Held captures
export const held: AnyScreen = defineScreen(heldImpl);

/** A captured archive with every file in it and how each stands, at `/app/archive/<document>`: opens the kind
 *  `archive`, whose id is the archive's document. */
// canon:2r9zeb — Archive
export const archive: AnyScreen = defineScreen(archiveImpl);

/** Before a file opens, at `/app/file/<document>`, or `/app/file/<document>/<digest>` for another file held with the
 *  document: how risky it is and why, its safe view, its checks, the ways to its original, and a hold on it with what
 *  releases it. At `/app/file` alone, the files that are held back. Opens the kind `file`, whose id is the document. */
// canon:6ee1tw — Opening a file
export const file: AnyScreen = defineScreen(fileImpl);

/** What was handed in through the doorbell, or is otherwise waiting to be pulled, at `/app/inbox`, and one item of it at
 *  `/app/inbox/<item>`: opens the kind `inbox_item`. */
// canon:zs2kg2 — Inbox
export declare const inbox: AnyScreen;

/** What is known of somebody who gave material, who may read it and what they agreed to, at `/app/source/<source>`:
 *  opens the kind `source`. */
// canon:6yvt2d — A source
export declare const source: AnyScreen;

/** What members were told and may look into, at `/app/leads`, and one lead at `/app/leads/<lead>`: opens the kind
 *  `lead`. */
// canon:q8r5es — Leads
export declare const leads: AnyScreen;

/** The addresses the team watches, what is due, the sweeps and the named requests, at `/app/watched`, and one of them at
 *  `/app/watched/<act>`: opens the kind `standing_act`. */
// canon:tk9pk1 — Watched addresses
export declare const watched: AnyScreen;
