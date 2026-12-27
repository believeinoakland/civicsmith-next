# nea9st6mn: each reader once, not each set of limits

Way. A reader sees an attestation when let in by every limit it rests on. What they read turns on a few choices: the first
they see of the days before and of the days after; the first of the statuses on each side; where that is `rescheduled`,
where the row of put-offs ends for them, and the first day of that one; and, for whom it is told to later, the first by which they saw
the event before. So go through the choices, not the limits: at each list take each item in turn as the first seen, with
its limits joined to those the reader has already, and leave it out where those would let them see one passed over before.

Why the same.
- Every answer is judged by today's rule (`moveFor`, `movedForReader`) for a real reader: one let in by just the limits
  joined. Nothing is answered that no reader reads.
- Whoever reads anything, take only the limits of their choices: they still see each chosen one, and of what was passed
  over still nothing (seeing only shrinks with fewer limits). So they choose the same, by no document more.
- For whom it is told later, that reader's documents are among the fuller reader's, so whoever is told by the fuller
  one's is told by theirs. Only lists that hold another kept one whole are left out.
- Put-offs in a row: each later status keeps the statuses before it. One whose own list is the rest of the list it is met
  in changes nothing of what comes after, so whether the reader saw it matters only if it is the last. So take each as
  the last, not each set of them.

Cost. d days, s statuses, f days a status keeps, l different sets of limits. Readers tried at most:
  when: d^2;  given: (d * s * s^2 * f)^2, and in practice d * s * s^2 * f times what the act added, since the first seen
  after is settled by the first seen before where the lists agree. Each costs O((d + s) * l) comparisons of sets.
Shape with a larger bound: a put-off kept by a list that a merge interleaved isn't the rest of that list; each such
merge between two of them adds a factor s. Bounded by the merges, never by the limits. (An attestation on several documents of
different limits is one item, taken or passed over whole, so it adds nothing.)
