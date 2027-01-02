TYPES PUSHED 2d79e52977 on claude/sm-b36-flow (types green over every dependent)
found/ai-jobs/contract.ts, AnswerFromRecord (all required, filled empty for now):
- with[].replaced: number[] (of needs)
- twoAmounts: [number[], number[]][]
- heads: { number, lines: number[] }[]
- counted.at: [number[], number[]] (empty now; piece 2's reckoned.ts, mine, fills it)
slice/answer-check/contract.ts, AnswerSearched (all optional):
- replaced?: { at, by: number[] }[]   (NOT inside with: by paper-read 1.4)
- parts?: { asked: string | null, lines: number[], isWhole: boolean }[]   (piece 3's builder fills it)
- twoAmounts?: [number[], number[]][]
- heads?: { number, at: number[] }[]
- counted.at?: [number[], number[]]   (piece 3's builder fills it)
- SearchedLeft = { withheld: true } & Pick<AnswerSearched, notes|with|first|replaced>, used in RunResult
slice/run-kinds/contract.ts, SaidBefore: the sentence on an empty list of quotes.
Not here: adjusted, LineAt, MemberPick, picked, unpicked, PickedFrom, Adjusted (ui/ai, piece 3's own).
Mine from now: found/ai-jobs/src/*, slice/answer-check/src/without.ts, slice/assistant/src/{papers-own,expunging}.ts and
exchange.ts (ofNow, resultOf: the lines of standing and the three lists), ui/ai/src/searched.ts, conversation.ts's bodyOf and sayings,
edge/words/src/words/assistant-screens.ts.
