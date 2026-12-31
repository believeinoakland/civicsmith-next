On ui/question `question`, kind flaw. Weight 4. From the first internal walk, E33.
A passage of a table read from a CSV file is named "csv!A1:C3". "csv" is no sheet of the file but the name that `found/formats` gives its one table (src/rows/delimited.ts:49), and tells a member nothing.
Cause: src/targets.ts:272 says the place's `ref` as it is.
To do: for a place in cells whose `sheet` is "csv", say "cells A1:C3", by the extent's own fields. ui/subjects does the same in `placeSaid` of its parts.
