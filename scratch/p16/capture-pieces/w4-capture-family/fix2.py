exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture-family/fix1.py').read().split('# V1')[0])
p='intake/review/src/fitting.ts'; s=open(p).read()
import re
print(s[:3500])
sub('slice/operations/src/judging.ts',[
('''sql`SELECT MAX(at_ms) AS last FROM ${LOOK}''','''sql`SELECT MAX(CASE WHEN route IS 'archive' THEN served_ms ELSE at_ms END) AS last FROM ${LOOK}'''),
('''AND against = ${String(look.against)} AND word = 'unchanged' AND route IS NOT 'archive'`,''','''AND against = ${String(look.against)} AND word = 'unchanged'`,'''),
(''' *  found the source serving that one again. */
// canon:vxyv0j''',''' *  found that the source served that one again since: at that look, or as an archive's copy taken after it was flagged
 *  shows. An archive's copy that nothing dates shows no such thing. */
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
// canon:vxyv0j'''),
('''    sql`SELECT MAX(look) AS last FROM ${LOOK} WHERE act = ${name} AND document = ${textOrNull(look.document)} AND against = ${against} AND flagged = 1 AND look > ${Number(act.against_from)} AND look <> ${number}`,
  )?.last;
  if (told == null) return false;
''','''    sql`SELECT look, CASE WHEN route IS 'archive' THEN COALESCE(served_ms, at_ms) ELSE at_ms END AS served FROM ${LOOK} WHERE act = ${name} AND document = ${textOrNull(look.document)} AND against = ${against} AND flagged = 1 AND look > ${Number(act.against_from)} AND look <> ${number} ORDER BY look DESC LIMIT 1`,
  );
  if (told === null) return false;
'''),
('''AND word = 'unchanged' AND route IS NOT 'archive' AND look > ${told} AND look < ${number} LIMIT 1`''','''AND word = 'unchanged' AND (route IS NOT 'archive' OR served_ms > ${Number(told.served)}) AND look > ${Number(told.look)} AND look < ${number} LIMIT 1`'''),
])
# A2
sub('kernel/provenance/contract.ts',[
('''/** Takes provenance's handle, the caller's open transaction, which it joins with its own store handle, the call's
 *  context, the capture's digest, the document''','''/** Takes an observation and the call's context, and answers whether `recordReceipt` would take the observation by what
 *  it states alone, so that a file can be refused before a document is written for it. What `ObservationMalformed` says
 *  of the container's, the page's or the original's own receipts and bytes is judged only as the receipt is recorded. */
// canon:dxxr73 — The system builds the chain of hops and never accepts one from a caller
export const isObservationSound: (observed: Observation, ctx: CallContext) => boolean = observationSoundImpl;

/** Takes provenance's handle, the caller's open transaction, which it joins with its own store handle, the call's
 *  context, the capture's digest, the document'''),
('import { isCopyStated as isCopyStatedImpl } from "./src/chain.ts";','import { isCopyStated as isCopyStatedImpl, observationSound as observationSoundImpl } from "./src/chain.ts";'),
])
p='intake/capture/src/observed.ts'; s=open(p).read()
i=s.index('/** A text with each sign of it that is encoded written plainly'); j=s.index('/** Whether a giver stated, or the receipt given for a sender')
s=s[:i]+'''
/** Whether `kernel/provenance` would take what was observed, and whether what it takes in words is within the bound
 *  here: judged beforehand, since it records a receipt only once a document is written. */
// canon:tkead5 — Every submission carries the bytes as obtained and, per document, its provenance
export function judgeObserved(
  ctx: CallContext,
  observed: Observation,
  most: number,
): C.WordsMalformed | "observation_malformed" | null {
  if (!isObservationSound(observed, ctx)) return "observation_malformed";
  const words: readonly string[] = [
    ...("locator" in observed && observed.locator.locator === "in_hand" ? [observed.locator.custody] : []),
    ...(observed.route === "upload" ? [observed.source.giver] : []),
    ...(observed.route === "in_person" ? [observed.deviceOrSetting, observed.attestation] : []),
  ];
  return words.every((one) => isWords(one, most)) ? null : "words_malformed";
}

'''+s[j:]
s=s.replace('const isBlank = (text: string): boolean => text.trim() === "";\n','').replace('import { type Fetch, isCopyStated, type Observation }','import { type Fetch, isObservationSound, type Observation }')
open(p,'w').write(s)
