R='/home/user/p16-copy-kinds/packages/'
def ed(f,*prs):
    p=R+f; s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(p,'w').write(s)
K='// canon:5871np — A team\'s copy is complete with an administrator\'s signature, and a reduced one without\n'
ed('slice/restore/src/begin.ts',("""// Lays out what the copy is to give: each table whose rows it carries, in the order it states them, then the scopes'
// markers. One whose rows leave only locked is a fault of the copy, and is not laid
// out.
""","""// Lays out what the copy is to give: each table whose rows it carries, in the order it states them, then the scopes'
// markers. Rows stated of a table that leaves only locked are a fault of the copy, and are not laid out.
"""))
ed('tool/team-copy/contract.ts',
('  TableExpected,\n  UncheckedCode,','  TableExpected,\n  TeamCopyKind,\n  UncheckedCode,'),
('''`left_out` says
 *  what the copy leaves out of what members wrote,''','''`kind`
 *  says which kind the copy is, and \`lacks\` what a reduced one leaves out by its kind; \`left_out\`,
 *  what the copy leaves out of what members wrote,'''.replace('\\`','`')),
('  | `left_out.${LeftOutCode | "unstated"}`\n','  | `kind.${TeamCopyKind}`\n  | `lacks.${Exclude<TeamCopyKind, "complete">}`\n  | `left_out.${LeftOutCode | "unstated"}`\n'),
('''Each of the three commands
 *  says what the copy leaves out of what members wrote, by its own word.''','''Each of the three commands
 *  says which kind the copy is, and what it leaves out: by its kind, and of what members wrote. \`take\` says the first
 *  as soon as the export has begun, before anything is taken. Every copy it takes is a reduced one.'''.replace('\\`','`')),
('// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones\n','// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones\n'+K),
('says which tables will come back empty, and gives it','says which kind it is and which tables will come back empty, and gives it'),
)
ed('tool/team-copy/src/session.ts',
('  type ExportVerdict,\n  readManifest,','  type ExportVerdict,\n  kindOf,\n  readManifest,'),
('list: "misfit" | "empty" | "left_out"','list: "misfit" | "empty" | "kind" | "left_out"'),
('''  /** Says what a copy leaves out of what members wrote, as its manifest states it; nothing where none can be read,
   *  which the check says. One made before exports said it says that it does not. */
''','''  /** Says which kind a copy is, by the code of it, and what that kind leaves out. */
  '''+K+'''  kind(kind: string): void {
    this.tell("kind", kind);
    if (kind === "reduced") this.say("lacks.reduced");
  }

  /** Says which kind a copy is and what it leaves out, by its kind and of what members wrote, as its manifest states
   *  it; nothing where none can be read, which the check says. One made before exports said what they leave out of what
   *  members wrote says that it does not. */
'''),
('    const { leftOut = [{ what: "unstated" }] } = read.value.manifest;\n','    this.kind(kindOf(read.value.manifest));\n    const { leftOut = [{ what: "unstated" }] } = read.value.manifest;\n'),
)
ed('tool/team-copy/src/take.ts',
('{ export: "text", ends: "text" });','{ export: "text", kind: "text", ends: "text" });'),
('const { export: id, ends } = begun.value;','const { export: id, kind, ends } = begun.value;'),
('  session.say("program.begun", { what: id, ends });\n','  session.say("program.begun", { what: id, ends });\n  session.kind(kind);\n'),
)
ed('tool/team-copy/src/put-back.ts',
('  type ExportVerdict,\n  readManifest,','  type ExportVerdict,\n  kindOf,\n  readManifest,'),
('async function goOn(session: Session, giver: Giver, { export: id, parts }: ExportManifest): Promise<ProgramStatus> {\n','async function goOn(session: Session, giver: Giver, manifest: ExportManifest): Promise<ProgramStatus> {\n  const { export: id, parts } = manifest;\n'),
('  session.say("program.put_back", { what: id });\n','  session.say("program.put_back", { what: id });\n  session.tell("kind", kindOf(manifest));\n'),
)
for f in ('tool/team-copy/src/session.ts','tool/team-copy/src/take.ts','tool/team-copy/src/put-back.ts','tool/team-copy/src/program.ts'):
    s=open(R+f).read()
    s=s.replace('leftOut(copy: ExportCopy)','describe(copy: ExportCopy)').replace('session.leftOut(','session.describe(')
    open(R+f,'w').write(s)
W='edge/words/src/words/'
LACKS="who your team's sources are, what is held of them, and the words that say why a document is genuine, since those may name somebody."
ed(W+'programs.ts',
('  "found.manifest_altered":','  "found.kind_unread":\n    "The copy says that it is a complete one, with your team\'s sources locked in it. This program can\'t check that kind.",\n  "found.manifest_altered":'),
('  "empty.never_leaves": "This will be empty, because it isn\'t copied out: {what}",\n','  "empty.never_leaves": "This will be empty, because it is never copied out: {what}",\n  "empty.only_locked":\n    "This will be empty, because it is about your team\'s sources, which leave only locked, in a complete copy: {what}",\n'),
('  "left_out.private_leads":','  "kind.complete": "It is a complete copy.",\n  "kind.reduced": "It is a reduced copy.",\n  "lacks.reduced":\n    "A reduced copy leaves out '+LACKS+'",\n  "left_out.private_leads":'),
)
ed(W+'codes/slice-export.ts',
('  | Export.LeftOutCode\n','  | Export.TeamCopyKind\n  | Export.LeftOutCode\n'),
('  private_leads:','  complete: "Complete copy",\n  reduced: "Reduced copy",\n  private_leads:'))
ed(W+'codes/slice-restore.ts',
('  never_leaves: "This isn\'t copied out, so it has to be set up again.",\n','  never_leaves: "This is never copied out, so it has to be set up again.",\n  only_locked:\n    "This is about your team\'s sources, which leave only locked, in a complete copy, so it has to be recorded again.",\n'))
ed(W+'refusals.ts',
('  form_unknown: [\n    "This copy was made by a release','  kind_unread: [\n    "This is a complete copy, with a team\'s sources locked in it, and yours can\'t read that kind.",\n    "Install the newest Civicsmith and try again.",\n  ],\n  form_unknown: [\n    "This copy was made by a release'))
ed(W+'acts.ts',
('"Everything your team holds leaves its Civicsmith with whoever takes the copy. Every administrator is told."','"Your team\'s record leaves its Civicsmith with whoever takes the copy, without who your sources are and what is held of them. Every administrator is told."'))
ed(W+'screens.ts',
('Administrators can read it only in a copy of the whole record.','Administrators can read it only in a copy of your team\'s record.'),
('can take a copy of everything your team keeps, with a program on their own computer. It can\'t be done from here. Each copy is listed for good, with the reason given,','can take a copy of your team\'s record, with a program on their own computer. It can\'t be done from here. Each copy is listed for good, with its kind and the reason given,'),
('  "screen.team.copy-unfinished"','  "screen.team.copy-lacks": {\n    en: "Every copy taken now is a reduced one. It leaves out '+LACKS+'",\n  },\n  "screen.team.copy-unfinished"'))
ed('edge/words/test/read.ts',('      "FormUnknown",\n      "ManifestAltered",\n      "ManifestMalformed",\n      "PageAltered",','      "FormUnknown",\n      "KindUnread",\n      "ManifestAltered",\n      "ManifestMalformed",\n      "PageAltered",'))
ed('ui/settings/src/team.ts',
('          ...entries.map(({ export: id, began,','          ...entries.map(({ export: id, kind, began,'),
('''                  : tag("screen.team.copy-finished", { as: "good" }),
''','''                  : tag("screen.team.copy-finished", { as: "good" }),
                space,
                tag(codeWord("export", kind)),
'''),
('        layout("note", said("screen.team.copies-says")),\n','        layout("note", said("screen.team.copies-says")),\n        layout("note", said("screen.team.copy-lacks")),\n'),
('''/** The copies that were taken, or begun, as every administrator may read them. */
''','''/** The copies that were taken, or begun, each with its kind, as every administrator may read them. */
'''+K),
)
