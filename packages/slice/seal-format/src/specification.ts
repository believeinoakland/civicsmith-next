// The open specification of each format: published words that a stranger builds a check from, so a change to how the
// code reads, digests or checks is a new format and a new text here. The digests in its examples are written out and
// not computed, so that a mistake in the code cannot agree with itself.
import type { SealFormat } from "../contract.ts";
import { OPENING_BYTES, OPENING_LINES, SEAL_DEPTH, SEAL_TOKEN_BYTES } from "./format.ts";

const number = (value: number): string => String(value).replace(/\B(?=(\d{3})+$)/g, ",");

// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
// canon:m3dhgw — A notice states its honest limit: a signature proves who said it, not that it is true
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
const VERSION_1 = `# The weekly seal, \`civicsmith-weekly-seal/1\`

When a week has ended, a team's copy of Civicsmith lists what each of its projects worked on in that week. It seals all the lists under one digest and has an independent authority timestamp that digest. Nothing is shown at the time. When a project publishes a case, the copy opens the lines that name something the case names. What it publishes for one week is an **opening**, a small file described here.

Anyone can check an opening with a program that computes SHA-256 and with OpenSSL. Civicsmith is not needed.

## What an opening proves, and what it does not

If every step below holds, a list that named this team, this week and these lines existed at the instant the timestamp states.

It does not prove any of these:

- **That the work was done, or done in that week.** That is the team's word.
- **That there was only one list.** A team that altered its copy, or ran several, could have had several lists timestamped for one week and opened the one that suits it. Nothing public would show it.
- **Who made the list.** Nobody signs a seal. It names a team, and anyone can write a team's name.
- **That it belongs to a case.** The case and the edition are under no digest. They count only as the team's own published record gives them. An opening copied beside another case proves nothing about that case.
- **That a member worked on a thing named.** A line marked \`cited\` says only that something the project worked on in that week cites the thing. The citation may be old and may be anyone's.

An opening does not say how many lines stay closed, or whether any do.

## The file

An opening is one JSON object in UTF-8, at most ${number(OPENING_BYTES)} bytes, in canonical form:

- the fields of every object are in alphabetical order, by character code;
- there is no space or line break between them;
- strings and numbers are written as JavaScript's \`JSON.stringify\` writes them: whole numbers in plain digits, and in a string only the quotation mark, the backslash, control characters and unpaired surrogates escaped.

It has exactly these fields. A file that lacks one, or has another, is not an opening.

| Field | What it holds |
|---|---|
| \`format\` | \`civicsmith-weekly-seal/1\` |
| \`case\` | The id of the published case the week was opened for, which begins \`CASE-\` |
| \`edition\` | The number of that case's edition, from 1 |
| \`team\` | The team's short name: lower-case letters and digits, in words joined by hyphens |
| \`week\` | The week by its ISO 8601 name, such as \`2026-W52\`: from Monday 00:00 to the next, in UTC |
| \`part\` | This opening's number, from 1, among those of the same edition and week |
| \`parts\` | How many openings that edition and week have |
| \`work\` | The lines opened: a list of 1 to ${OPENING_LINES} |
| \`project\` | The project's week |
| \`root\` | The week's root: one digest over every project's week |
| \`timestamp\` | The timestamp over the week's statement |

Each line in \`work\` has:

| Field | What it holds |
|---|---|
| \`record\` | The id of a thing in the team's record, of any kind |
| \`as\` | \`itself\` where a member worked on the thing, or \`cited\` where something the project worked on cites it |
| \`salt\` | 32 random bytes, drawn for this line alone |
| \`place\` | Where the line stands in the project's tree |

\`project\` has:

| Field | What it holds |
|---|---|
| \`project\` | The project's id, which says nothing of what the project is about |
| \`root\` | The root of the project's tree of lines |
| \`salt\` | 32 random bytes, drawn for this project and week alone |
| \`place\` | Where the project's week stands in the team's tree |

Each \`place\` has:

| Field | What it holds |
|---|---|
| \`at\` | A whole number from 0 to ${number(2 ** SEAL_DEPTH - 1)} |
| \`beside\` | A list of exactly ${SEAL_DEPTH} digests, from the lowest level of the tree upward |

\`timestamp\` has:

| Field | What it holds |
|---|---|
| \`service\` | The authority that was asked, as any text |
| \`states\` | The instant the token states, in UTC, such as \`2026-12-28T00:10:00.000Z\` or, in whole seconds, \`2026-12-28T00:10:00Z\` |
| \`token\` | The RFC 3161 token in padded base64, at most ${number(SEAL_TOKEN_BYTES)} bytes once decoded. It is the token alone, not the authority's whole response |

Every digest and every salt is written as 64 lower-case hexadecimal characters. No two lines have both the same \`record\` and the same \`as\`, and no two have the same \`at\`. \`part\` is not above \`parts\`.

The values below are written in these forms and no other. Each form is a regular expression that the whole value matches:

- **\`case\`:** \`^CASE-[0-9]{4}-([0-9]{4,}|[a-z0-9]{16})(-[a-z0-9]+)*$\`. That is a year, then four or more digits or exactly sixteen letters and digits, then any number of words.
- **\`record\`:** \`^[A-Z]{2,}-[0-9]{4}-([0-9]{4,}|[a-z0-9]{16})(-[a-z0-9]+)*$\`. It is the same, after the capital letters of any kind of thing.
- **\`project\`, the id:** \`^PROJ-[0-9]{4}-[a-z0-9]{16}$\`.
- **\`team\`:** \`^[a-z0-9]+(-[a-z0-9]+)*$\`.
- **\`week\`:** \`^[0-9]{4}-W[0-9]{2}$\`. The year has a week of that number, and the week begins and ends within the years 0000 to 9999.
- **\`states\`:** \`^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}([.][0-9]{3})?Z$\`. The day exists, and the time is from 00:00:00 to 23:59:59.
- **\`token\`:** \`^([A-Za-z0-9+/]{4})*([A-Za-z0-9+/][AQgw]==|[A-Za-z0-9+/]{2}[AEIMQUYcgkosw048]=)?$\`. That is base64 with its padding, no spaces, and the unused bits of the last character zero.

\`edition\`, \`part\` and \`parts\` are whole numbers from 1 to ${number(Number.MAX_SAFE_INTEGER)}.

## The digests

Every digest is SHA-256 over text in UTF-8. The text begins with a line that says what kind of digest it is, and ends without a line break.

**A line.** The canonical JSON of its \`as\`, \`record\` and \`salt\`, without its \`place\`. For example, the digest of

\`\`\`text
civicsmith-seal-work/1
{"as":"itself","record":"DOC-2026-0001-meeting-minutes","salt":"0000000000000000000000000000000000000000000000000000000000000001"}
\`\`\`

is \`64ae75e35b9223b812423eb98a96dad9070a5a8dcfd50f93c3acfbfd6734b306\`.

**A project's week.** The canonical JSON of its \`project\`, \`root\` and \`salt\`, without its \`place\`. The digest of

\`\`\`text
civicsmith-seal-project/1
{"project":"PROJ-2026-0123456789abcdef","root":"0000000000000000000000000000000000000000000000000000000000000002","salt":"0000000000000000000000000000000000000000000000000000000000000003"}
\`\`\`

is \`d41e732528c88bd7442ce47b9c6695e8ba7bd1ace091ec4f0ec0871a2467f04d\`.

**A pair.** The left digest and the right, with nothing between them. The digest of

\`\`\`text
civicsmith-seal-pair/1
00000000000000000000000000000000000000000000000000000000000000040000000000000000000000000000000000000000000000000000000000000005
\`\`\`

is \`4dccfd0d6966a17daad84f3f50c547084541f5b57bf6342d935b9180253c45cb\`.

## The trees

A project's lines stand in a tree of ${SEAL_DEPTH} levels, and so do the team's projects in a second one. To climb from a digest to its tree's root, given its \`place\`:

1. Begin with the digest and the number \`at\`.
2. Take the next digest in \`beside\`. If the number is even, yours is the left of the pair and that one the right. If the number is odd, that one is the left and yours the right.
3. The digest of the pair is now yours. Halve the number, dropping any remainder.
4. Repeat from step 2 until \`beside\` is used up. What you then have is the root.

Places are drawn at random, and where a branch of the tree has nothing under it, 32 random bytes stand in its place. So a digest in \`beside\` may stand for more lines or for nothing, and nobody outside the team can tell which.

## The week's statement

The timestamp is over the SHA-256 of a text of four lines, in UTF-8: the format, the team, the week and the week's root. Each line, the last included, ends with one line feed. The digest of

\`\`\`text
civicsmith-weekly-seal/1
example-team
2026-W52
0000000000000000000000000000000000000000000000000000000000000006
\`\`\`

with its last line feed is \`198949091224edaad209aa6110f83d2ebc0362829dc402e4858b9802fd1f3c27\`.

## How to check an opening

1. **Read it.** The file is as described under "The file".
2. **Check each line.** Make the digest of the line and climb from it by the line's \`place\`. The root you reach is the \`root\` in \`project\`.
3. **Check the project.** Make the digest of the project's week and climb from it by the \`place\` in \`project\`. The root you reach is the \`root\` of the opening.
4. **Check what was timestamped.** Write the week's statement to a file, and the decoded token to another. This reads the token:

   \`\`\`sh
   printf '%s\\n%s\\n%s\\n%s\\n' civicsmith-weekly-seal/1 TEAM WEEK ROOT > statement.txt
   printf '%s' TOKEN | openssl base64 -d -A > token.der
   openssl dgst -sha256 statement.txt
   openssl ts -reply -in token.der -token_in -text
   \`\`\`

   The token's hash algorithm is SHA-256 and its message data is the digest of the statement. Its time stamp is the instant \`states\` gives, which holds no more than three decimals of a second: anything finer is cut off. That instant is not before the week had ended, at 00:00 UTC on the Monday after it: a list of a week's work cannot be whole sooner.
5. **Check the authority's signature.** Get the authority's root certificate from the authority itself, never from the team, and run:

   \`\`\`sh
   openssl ts -verify -data statement.txt -in token.der -token_in -CAfile root.pem
   \`\`\`

   It answers \`Verification: OK\`. If a certificate has expired since the timestamp was made, add \`-attime\` with the timestamp's instant in seconds since 1970. If the token does not hold the authority's other certificates, give them with \`-untrusted\`.
6. **Compare it with the case.** Take the case from the team's own published record. Its id, edition, team and project are the ones the opening gives, and its signed text names every \`record\` in \`work\`. It names a thing where one of its facts gives the id, as for a finding, a document or a calculation. An id that only stands in a title or a sentence is that text's words, and names nothing. The project's own id is never a \`record\`. If anything differs, the opening says nothing about that case.

Steps 2 to 5 fail if anything they cover was changed after the timestamp. A change to \`case\`, \`edition\`, \`part\`, \`parts\` or \`service\` makes none of them fail, since no digest covers those fields.
`;

const SPECIFICATIONS: Readonly<Record<SealFormat, string>> = { "civicsmith-weekly-seal/1": VERSION_1 };

export const openingSpecification = (format: SealFormat): string => SPECIFICATIONS[format];
