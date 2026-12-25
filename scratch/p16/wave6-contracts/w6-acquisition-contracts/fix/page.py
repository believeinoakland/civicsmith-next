import re
p='docs/engineering/slices/port/owed/w6-acquisition-contracts.md'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r('| 87,444 | 89,522 |','| 87,741 | 89,819 |'); r('| 76,295 | 78,396 |','| 77,986 | 80,087 |'); r('| 64,869 | 66,310 |','| 66,088 | 67,529 |')
r('| `intake-acquisition.ts` | 66,088 | 67,529 | one |','| `intake-acquisition.ts` | 66,088 | 67,529 | one |\n\nA fourth, [`intake-file-safety.ts`](../../splits/contracts/intake-file-safety.ts), holds only what the contract of `intake/file-safety` gains first.')
r('178 with their words unchanged','170 with their words unchanged')
r('stands under 500 bytes below','stands under 200 bytes below')
i=s.index('The items, after `useChangesAfter`:'); j=s.index('- `intake/captured-files`: how altered bytes')
s=s[:i]+'The items, and the daily look that the comment on `startFileSafety` gains, are in [`intake-file-safety.ts`](../../splits/contracts/intake-file-safety.ts). `judgeBytes` keeps no answer for a while: it is asked with the instant of the worker\'s word, and only a reading begun since then answers it, so that neither a file altered later nor one found sound again is told wrongly.\n'+s[j:]
r('stands at 98,955 bytes','stands at 98,984 bytes')
r('- `intake/captured-files`: how altered bytes are put back.','- `intake/captured-files`: how altered bytes are put back (`nzb7vvby1`, raised by this unit).')
i=s.index('- `found/reading`: a letter for a transcribed page'); j=s.index('\n',i)
s=s[:i]+'- `found/reading`: a letter for a transcribed page whose model is calibrated: `ReadPart` gives a model none (`ne0rqxjts`, raised by this unit). `recordCalibration` promises it (`t9nges`, `bfr9fv`), and it must land before `slice/assistant` fills `registerTranscriber`; until then no page is transcribed, so nothing is without its letter. The code of this family doesn\'t wait.'+s[j:]
r('- `slice/content`, `slice/find`, `slice/contradiction`: read `PassageText.read`','- `slice/content`: `now` of `ReadingChanged` is `null` where a text was cleared: it marks what was cited from it then, and the next reading comes with no `before`. **On the day:** the second job.\n- `slice/following`, `slice/operations`, `slice/inquiry`: `readingsAfter` tells of a text cleared, as of one refused whole (`reading` is `null`). Nothing.\n- `slice/content`, `slice/find`, `slice/contradiction`: read `PassageText.read`')
r('contracts of `text` 90, `interpretation` 78, `acquisition` 66','contracts of `text` 90, `interpretation` 80, `acquisition` 68')
r('`text` 87 (90 bound), `interpretation` 76 (78), `acquisition` 65 (66)','`text` 88 (90 bound), `interpretation` 78 (80), `acquisition` 66 (68)')
s=s.replace('Consumers `part-asked`, `agenda-files`.','Consumers `part-asked`, for what somebody waits for, and `part-again`, for what waits again by itself.')
assert 'part-again' in s
open(p,'w').write(s)
i=s.index('**`AcquisitionStart`, field'); print(s[i:i+900])
for l in s.split('\n'):
    if 'text-asked' in l or 'telephone numbers and streets' in l or 'the three pieces' in l or 'Which calibration' in l or 'Its two tables' in l: print('>>',l)
