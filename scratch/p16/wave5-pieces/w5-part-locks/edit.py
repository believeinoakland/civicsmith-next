import re,json
def ed(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
ed('tsconfig.json',('''    {
      "path": "packages/found/signatures/test"
    },
''','''    {
      "path": "packages/found/signatures/test"
    },
    {
      "path": "packages/found/part-locks/test"
    },
'''))
K='packages/kernel/credentials/'
ed(K+'contract.ts',(''' *  one, and is made anew for each look. Whoever holds this looks for a member only at what that member asked for, or
 *  to go on with what they signed. What is found is told to that member alone, but that a signed case was not
 *  published, and by which check, which its project's owners are told too. */
''',''' *  one, and is made anew for each look. Whoever holds this looks for a member only at what that member asked for, or
 *  to go on with what they signed; but `intake/source-parts` looks for every active member at what they may see of a
 *  source, asked or not, while a complete copy of the team's record is made, to lock it for them alone or to tell them
 *  alone that it isn't locked. What is found is told to that member alone, but that a signed case was not published,
 *  and by which check, which its project's owners are told too. */
'''),('''a member acts through their own signed-in session
export type AwayCredentials =''','''a member acts through their own signed-in session
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export type AwayCredentials ='''),(''' *  the package that keeps standing questions and the one that publishes signed cases, and no other. */''',''' *  the package that keeps standing questions, the one that publishes signed cases and `intake/source-parts`, which locks
 *  each member's part of a team's copy, and no other. */'''))
ed(K+'CLAUDE.md',("for the package that keeps standing questions and the one that publishes signed cases alone:","for the package that keeps standing questions, the one that publishes signed cases and `intake/source-parts`, which locks each member's part of a team's copy, alone:"))
M='packages/kernel/members/'
ed(M+'contract.ts',('''  activeMemberReader as activeMemberReaderImpl,
''','''  activeMemberReader as activeMemberReaderImpl,
  activeMembersReader as activeMembersReaderImpl,
'''),('''export const activeMemberReader: (root: MembersRoot) => ActiveMemberReader = activeMemberReaderImpl;
''','''export const activeMemberReader: (root: MembersRoot) => ActiveMemberReader = activeMemberReaderImpl;

/** Answers every member active on the team now, in order of handle. It asks no caller, and is for work done for each
 *  member alone with no session behind it, as when each one's part of a team's copy is locked (`intake/source-parts`).
 *  What a session is shown of the members is `membersByHandle`'s. */
export type ActiveMembersReader = () => readonly Actor[];

/** Takes this package's hold, and returns the reader of every active member. */
export const activeMembersReader: (root: MembersRoot) => ActiveMembersReader = activeMembersReaderImpl;
'''))
ed(M+'src/readers.ts',('''// contribute, whether a member is active or contributes, their cover, and when they last left. Each is read from the
// record at every call.''','''// contribute, whether a member is active or contributes, every active member, a member's cover, and when they last left.
// Each is read from the record at every call.'''),('''  ActiveMemberReader,
''','''  ActiveMemberReader,
  ActiveMembersReader,
'''),('''  return (member) => auth.member(member)?.active === true;
}
''','''  return (member) => auth.member(member)?.active === true;
}

export function activeMembersReader(root: MembersRoot): ActiveMembersReader {
  const auth = Members.of(root);
  return () => auth.activeMembers();
}
'''))
ed(M+'src/state.ts',('''  /** The caller as a member's own signed-in session, or `not_a_session`''','''  activeMembers(): readonly Actor[] {
    return this.rows(sql`SELECT member FROM ${MEMBERS} WHERE active = 1 ORDER BY member`).map((row) => row.member as Actor);
  }

  /** The caller as a member's own signed-in session, or `not_a_session`'''))
ed(M+'CLAUDE.md',("`activeMemberReader`, `memberContributesReader`","`activeMemberReader`, `activeMembersReader` (every one of them, in order of handle), `memberContributesReader`"))
