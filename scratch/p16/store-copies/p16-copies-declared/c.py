R='/home/user/p16-copies-declared/'
def edit(f,pairs):
    s=open(R+f).read()
    for a,b,new in pairs:
        assert s.count(a)==1,a; i=s.index(a); j=s.index(b,i); s=s[:i]+new+s[j:]
    open(R+f,'w').write(s)
edit('packages/substrate/people/contract.ts',[
(" *  link not even that. None of these"," *  tombstone, which `people",''' *  link not even that, only who could read it, so that their parts of a later copy say that it went (`peopleLocked`).
 *  None of these belongs to one bundle, so the hold asked is any in place: while one is, or it cannot be told, the
 *  confidential ground is refused, and the other three proceed with that recorded on the
'''),
("/** The kinds of record this package holds, each with","// canon:j328nb",'''/** The kinds of record this package holds, each with its export class: identity claims and person facts but contacts
 *  are exported, each with its citation; contacts never; source links, those a later one replaced among them, and that
 *  one was expunged, only locked, as `peopleLocked` answers them; of whom something removed for good is told, to
 *  administrators alone, and of whom a contact removed is told, never. Read by the slice that exports or shares a pack.
 *  Contacts, and what is kept of one removed, are kept in tables apart from every other person fact's, so each table
 *  holds one class. */
'''),
("/** Takes the handle, and returns what this package offers of its tables that leave","// canon:m99y27",'''/** Takes the handle, and returns what this package offers of its tables that leave locked, those of source links, for
 *  the package that makes the source part of a team's copy. A member's part holds each link that `sourceLinksOf` would
 *  answer them in a session of their own, whether or not they are away; of each such pair, the replaced links that
 *  named them too; and of each link expunged that ever named them its opaque id and whom it named, so that no part of
 *  an earlier copy brings it back once theirs is opened. To any other caller, one of the assistant's class among them,
 *  it answers nothing. Nothing in a part says that there were links which its member may not see.
 *
 *  Put back, the latest link of a pair governs, by when it was made, one made here meanwhile among them, and the others
 *  stand as replaced; one that a part says was replaced doesn't govern again. So a link put back is read by nobody whom
 *  a later one held here leaves out. What a part says was expunged goes, with what it had replaced, and stays out,
 *  whichever part is opened first. An expunging reaches the links of its pair that were held: an earlier one that only
 *  a part still closed holds comes back with that part, since nothing kept says whom an expunged link joined.
 *  `expungings` counts the links expunged here or as a part opened here says, and only grows. */
'''),
])
edit('packages/substrate/people/CLAUDE.md',[
("it is expunged by an opaque id of its own, which later links","\n5. Nothing here",'''it is expunged by an opaque id of its pair's, which no part of a copy holds. Each link has another id of its own, by which parts tell it, so that none says that its pair had others. Who could read a link expunged is kept (`source_link_removed`) and told to them alone, in their parts.'''),
])
p='docs/engineering/slices/port/owed/p16-copies-declared.md'
edit(p,[
("- `intake/source-parts`, its paper,","\n## Must act",'''- `edge/words`, and the screens of a source (`w5-sources-contracts.md`, "Owed by others"): they are to say, where something is expunged, that a part nobody has opened "won't bring it back". Of a source link that holds for each link that was held here. An earlier link of the same source and person, which only a part still closed holds, comes back with that part, where the two were linked anew before it was opened: nothing kept says whom an expunged link joined (`expungeOfPerson`). The words say so, unless the question in this unit's account is decided otherwise.
'''),
("- `substrate/people` * -> none:","\n",'''- `substrate/people` * -> none: `PEOPLE_EXPORT_CLASSES`, whose classes changed, and `peopleLocked`, which is new, are used by nobody; the comments of `PEOPLE_PACKAGE` and `PEOPLE_READINGS` say what holds, and that of `expungeOfPerson` that who could read an expunged source link is kept, which no answer of it tells: their users take all three as they are.'''),
])
