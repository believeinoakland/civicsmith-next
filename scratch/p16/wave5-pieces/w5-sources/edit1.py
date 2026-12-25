import re
def sub(f,*prs):
    s=open(f).read()
    for a,b in prs:
        if a not in s: raise SystemExit(f'{f}: missing {a[:100]!r}')
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('arriving.ts',
 ('import { type FilesUnavailable, type WordsMalformed } from "@civicsmith/intake-capture";','import type { WordsMalformed } from "@civicsmith/intake-capture";\nimport type { FilesUnavailable } from "@civicsmith/intake-captured-files";'),
 ("  Handed,\n  InboxHold,","  Handed,\n  Inbox,\n  InboxHold,"),
 ("  SecretWeak,\n  Sources,\n","  SecretWeak,\n"),
 ('import { makeSource } from "./givers.ts";\n',''),
 ('from "./secret.ts";\n','from "./secret.ts";\nimport { newSender, ofDigest } from "./senders.ts";\n'),
 ("import { idOf, runIn, InboxState }","import { runIn, InboxState }"),
 ("ITEM, PUTTING, SOURCE }","ITEM, PUTTING }"),
 ("""    const [known] = digest === null ? [] : runIn(tx, sql`SELECT source FROM ${SOURCE} WHERE digest = ${digest}`);
    const source =
      known === undefined
        ? makeSource(state, tx, digest === null || pseudonym === null ? null : { digest, pseudonym })
        : idOf<"SRC">(known.source);
""","""    const [known] = digest === null ? [] : ofDigest(state, digest);
    const source =
      known ?? newSender(state, tx, digest === null || pseudonym === null ? null : { digest, pseudonym });
"""),
 ("export function bindInboxKind(\n  sources: Sources,","export function bindInboxKind(\n  inbox: Inbox,"),
 ("InboxState.of(sources)","InboxState.of(inbox)"),
)
s=open('arriving.ts').read()
s=s.replace("const state = InboxState.of(inbox);\n  const { perSender","const state = InboxState.of(inbox);\n  const { perSender")
open('arriving.ts','w').write(s)
sub('inbox.ts',
 ("  ItemUnknown,\n  Pseudonym,","  ItemUnknown,\n  Pseudonym,"),
 ("  GatekeeperReason,\n  InboxHold,","  GatekeeperReason,\n  Inbox,\n  InboxHold,"),
 ("  SourceId,\n  Sources,\n","  SourceId,\n"),
 ('import { tell } from "./telling.ts";\n',''),
 ('import { accept, refuse } from "./outcome.ts";','import { sayChanged } from "./feed.ts";\nimport { accept, refuse } from "./outcome.ts";'),
 ('import { pageFrom } from "./pages.ts";','import { pageFrom } from "./pages.ts";\nimport { sourceRow } from "./senders.ts";'),
 ('import { contentOf, itemRow, ownSession, sourceRow, View } from "./view.ts";','import { answersSeen, contentOf, itemRow, ownSession, View } from "./view.ts";'),
 ("import { type Instant, instantAt, type Outcome, type Sha256Hex }","import { type Id, type Instant, instantAt, type Outcome, type Sha256Hex }"),
 ("    file: fileOf(content),\n","    file: fileOf(content),\n    fileStayed: isSet(content?.stayed) && row.document === null,\n"),
 ("  const from = after === null ? null : readPosition(after, order, descending);","  answersSeen(state);\n  const from = after === null ? null : readPosition(after, order, descending);"),
 ("item: string): Outcome<InboxItem, ItemUnknown> {\n  const view","item: string): Outcome<InboxItem, ItemUnknown> {\n  answersSeen(state);\n  const view"),
 ("  tell(tx, [document], false);\n","  sayChanged(tx, item);\n"),
 ("""    state.write(ctx.caller, (tx) =>
      handle(state, tx, item, { act: "discarded", state: "discarded", by: ctx.caller, reason }),
    );
""","""    state.write(ctx.caller, (tx) => {
      handle(state, tx, item, { act: "discarded", state: "discarded", by: ctx.caller, reason });
      if (row.kind === "answer") sayChanged(tx, item);
    });
"""),
 ("""    handle(state, tx, item, { act: "returned", state: "new", by: ctx.caller, reason });
    runIn(tx, sql`UPDATE ${ITEM} SET spared = 1 WHERE item = ${item}`);
  });
  return inboxItem(state, ctx, item);
""","""    handle(state, tx, item, { act: "returned", state: "new", by: ctx.caller, reason });
    if (row.kind === "answer") sayChanged(tx, item);
  });
  return accept(itemTold(new View(state, ctx), itemRow(state, item) as Row));
"""),
 ("AND state = 'new' AND spared = 0`","AND state = 'new' AND act IS NULL`"),
 ("content === undefined || isSet(row.spared) || isSet(row.secret)","content === undefined || row.act !== null || isSet(row.secret)"),
 ("AND i.seq < ${Number(row.seq)} AND","AND (i.received_ms < ${Number(row.received_ms)} OR (i.received_ms = ${Number(row.received_ms)} AND i.seq < ${Number(row.seq)})) AND"),
 ("  stated: Pick<FileStated, \"evidence\" | \"letter\" | \"weighing\" | \"purpose\" | \"limitedTo\">,","  stated: PullStated,"),
 ('import { admitPulled, type FileStated }','import { admitPulled }'),
 ("// canon:m3nb22 — A count is a disclosure\nfunction spamOf","// canon:m3nb22 — A count is a disclosure\nfunction spamOf"),
)
s=open('inbox.ts').read()
s=s.replace("  // One pulled may be hidden from some who see this one","  // One pulled may be hidden from some who see this one")
s=re.sub(r"export function waitingFile\(\n  sources: Sources,","export function waitingFile(\n  inbox: Inbox,",s)
s=s.replace("InboxState.of(sources)","InboxState.of(inbox)")
s=s.replace("/** Why a new knock is obvious spam, or `null`; never one from a sender who gave a secret or a contact. */","/** Why a new knock is obvious spam, or `null`; never one from a sender who gave a secret or a contact, nor one that was\n *  handled before, which is new again because a member returned it. */")
open('inbox.ts','w').write(s)
sub('notices.ts',
 ("// What sources puts before members","// What the inbox puts before members"),
 ("declareItemKind<FileHeldCode>({","declareItemKind<FileHeldCode>({"),
)
