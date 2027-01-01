// The words that an outcome was worked out from, as the case carries them: one walk over the type, each field named, so
// that a new place of words doesn't compile without it.
import {
  type AnswerGiven,
  type Asked,
  type DocumentLaid,
  daysIn,
  type Laid,
  type RecordLooked,
  type WordsRead,
} from "@civicsmith/found-rule-questions";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CarriedInCase } from "@civicsmith/slice-case-checks";
import type { Statement } from "@civicsmith/slice-determinations";

type D = Id<string>;
type Read = WordsRead<D>;
const orNull = <T, U>(one: T | null, make: (one: T) => U): U | null => (one === null ? null : make(one));

type Place = Asked<D>["by"]["place"];
/** Whether what travels of words gives the days that they do. */
export function isDayCarried(one: Read, carried: Read, place: Place): boolean {
  const days = ({ words }: Read) => JSON.stringify(daysIn(words, place).map(({ day }) => day));
  return carried.words === one.words || days(carried) === days(one);
}

/** What the walk met: the documents whose words can't be given as they travel; those of which something is covered; and
 *  whether a copy, or a text, isn't there yet. Where one of the first or the last was met, what it made isn't used. */
export class Walk {
  readonly #can: Pick<CarriedInCase, "asCarried" | "listed">;
  readonly #place: Place;
  readonly lost = new Set<D>();
  readonly covered = new Set<D>();
  waits = false;
  constructor(can: Pick<CarriedInCase, "asCarried" | "listed">, place: Place) {
    this.#can = can;
    this.#place = place;
  }

  read = (one: Read): Read => {
    const carried = this.#can.asCarried(one);
    if (carried === "waits") this.waits = true;
    else if (carried === null) this.lost.add(one.passage.document);
    else {
      if (carried.words !== one.words) this.covered.add(one.passage.document);
      return carried;
    }
    return one;
  };
  /** Words that give a day which is stated beside them and read by nobody again as the outcome is worked out anew: of the
   *  act, of a document, or of a list. Where what travels gives other days, the day would tell what a copy covers. */
  // canon:8rmqvz — The unredacted original stays in the team as it is, and only the redacted copy leaves
  dated = (one: Read): Read => {
    const carried = this.read(one);
    if (!isDayCarried(one, carried, this.#place)) this.lost.add(one.passage.document);
    return carried;
  };
  // By whom a paper was handed over is a member's word, as what a sum is, and is judged as such (`case-judging`).
  #of = ({ document, as, marks, copy, had, dated }: DocumentLaid<D>): DocumentLaid<D> => {
    const listed = this.#can.listed(document);
    return { document, as, marks: marks.map(this.read), copy: listed === null ? copy : listed.copy, had, dated };
  };
  #laid = ({ laid, of, shows, day, votes, elsewhere, through, sums }: Laid<D>): Laid<D> => ({
    laid,
    of: this.#of(of),
    shows: this.read(shows),
    day: orNull(day, this.read),
    votes: orNull(votes, ({ inFavor, against, present }) => ({
      inFavor: this.read(inFavor),
      against: this.read(against),
      present: orNull(present, this.read),
    })),
    elsewhere: elsewhere.map(this.read),
    through,
    sums: orNull(sums, ({ each, through: read }) => ({
      each: each.map((one) => ({ read: this.read(one.read), said: one.said })),
      through: read,
    })),
  });
  #look = ({ looked, listed, held, terms }: RecordLooked<D>): RecordLooked<D> => ({
    looked,
    listed: listed.map(({ of, through, days, begins, reaches, year }) => ({
      ...{ of: this.#of(of), through, begins, reaches, year: orNull(year, this.read) },
      days: days.map(({ day, read }) => ({ day, read: this.dated(read) })),
    })),
    held: held.map(({ day, of, through, named }) => ({
      ...{ day, of: this.#of(of), through, named: named.map(this.read) },
    })),
    terms: terms.map(({ term, read }) => ({ term, read: this.read(read) })),
  });
  #answer = ({ question, laid, looks, keeper, unread, removed }: AnswerGiven<D>): AnswerGiven<D> => ({
    question,
    laid: laid.map(this.#laid),
    looks: looks.map(this.#look),
    keeper: keeper.map(this.#laid),
    unread,
    removed,
  });
  asked({ list, stands, answers, by }: Asked<D>): Asked<D> {
    return { list, stands, answers: answers.map(this.#answer), by };
  }
}

/** The documents that the statement of an outcome names: laid, looked through or of the keeper's; giving a day of the
 *  act; and left out on a member's word alone. One that only gives its own day is among those laid. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
export function documentsNamed({ from, actShownBy, datedBy, leftOut }: Statement): readonly D[] {
  const named = new Set<D>();
  const all = new Walk(
    {
      asCarried: (one) => {
        named.add(one.passage.document);
        return one;
      },
      listed: (document) => {
        named.add(document);
        return null;
      },
    },
    from.by.place,
  );
  all.asked(from);
  for (const one of [...actShownBy, ...datedBy.map(({ read }) => read)]) all.read(one);
  for (const { document, checked } of leftOut) if (!checked) named.add(document);
  return [...named].sort();
}
