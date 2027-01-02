# contactFinder: numbers of other countries (nr107z9pb)

Against the comment of `contactFinder`: what it finds today stays found, whole as now; each "is none" of today
stands unless (1) or (2) contradicts it. The one that goes is "ten digits that can't be North American are none"
where they begin with a trunk 0 and are grouped 3-3-4 (Ireland, Thailand, Malaysia, Israel, South Africa).

1. By a word. New kind `phone_words`. A whole word, a few signs, then groups of digits: 5 to 15, by blanks, dashes,
   points, slashes, parentheses. Also a run right before "(<word>)". The run stops before a street found, before
   another whole number, at a sentence's end, at a line's end once 9 digits stand. A list goes on on its line.
   None: a whole date. Parcels named are blanked first, so the nearer word wins.
2. By shape, without a word. Begins with 0, grouped as a trunk number is, 9 to 12 digits; or 00 and a country code.
   None: date, time by points, ZIP+4, parcel's shape by one sign, after a currency sign, "#", "§", or a word for a
   number of another kind. Without a zero: only shapes that are no date, sum or case number.
3. Both only add stretches; the union is what `apart` already makes. Nothing else changes: streets, NA numbers.
Linear: each scan is bounded (15 digits, 24 characters of signs), and goes on after what it read.
Measure: before/after over every text file in the repository; read all that is new.
