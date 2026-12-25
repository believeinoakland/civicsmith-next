p='packages/ui/subjects/src/due-date.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r('''type TakenBack = { readonly key: string; readonly status: string };
''','''/** A quotation as a row of the page: its status, all it says as text, and its number among those that say the same. */
type Quoted = { readonly status: string; readonly whole: string; readonly number: number };
''')
r('''  /** The quotation last taken back, by its place among the rows, whose act stays drawn with its receipt. */
  readonly takenBack: TakenBack | null;
''','''  /** The quotation last taken back, whose act stays drawn with its receipt. */
  readonly takenBack: Quoted | null;
  /** The number that the first of the quotations alike has, once one of them was taken back: a row's number is never
   *  used again, or the one left would show the receipt of the one that went. */
  readonly numbers: Readonly<Record<string, number>>;
''')
r('''  const keys = reported.map((one, nth) => {
    const alike = reported.slice(0, nth).filter((other) => isSameQuote(one, other)).length;
    return `reported ${alike} ${btoa(encodeURIComponent(wholeOf(one)))}`;
  });
  const { takenBack } = memory;
  const gone = isHeld && takenBack !== null && !keys.includes(takenBack.key) ? takenBack : null;
''','''  const keyOf = ({ whole, number }: Quoted): string => `reported ${number} ${btoa(encodeURIComponent(whole))}`;
  const quoted = reported.map((one, nth): Quoted => {
    const [whole, alike] = [wholeOf(one), reported.slice(0, nth).filter((other) => isSameQuote(one, other)).length];
    return { status: one.status, whole, number: (memory.numbers[whole] ?? 0) + alike };
  });
  const gone = isHeld ? memory.takenBack : null;
''')
r('''              const key = keys[nth] as string;
              return row({
                key,
''','''              const row_ = quoted[nth] as Quoted;
              return row({
                key: keyOf(row_),
''')
r('''takingBack(view, given, one, { key, status: one.status })''','''takingBack(view, given, one, row_)''')
s=s.replace('row_','asRow')
r('''                  key: gone.key,
''','''                  key: keyOf(gone),
''')
r('''  { remember, now }: DueView,
  { id: obligation, fields }: Obligation,
  one: ReportedStatus | null,
  taken: TakenBack,
''','''  { memory, remember, now }: DueView,
  { id: obligation, fields }: Obligation,
  one: ReportedStatus | null,
  taken: Quoted,
''')
r('''    then: () => remember({ takenBack: taken }),
''','''    then: () =>
      remember({ takenBack: taken, numbers: { ...memory.numbers, [taken.whole]: taken.number + 1 } }),
''')
r('''    takenBack: null,
''','''    takenBack: null,
    numbers: {},
''')
open(p,'w').write(s)
