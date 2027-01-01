# Blind check of found/row-changes (paths under packages/found/row-changes)

V1 defect, src/json.ts:246 (with 209, 239-241). A list of records is thrown out as "a list that describes another's columns" whenever the number of its records equals the width of any list of lists, even one inside its own rows, and though its records have the key. GeoJSON with a LineString per feature: 1 or 3 features read as their rows; exactly 2 features read as 4 coordinate pairs with no key. Comparing 3 features with 2 of them gives undetermined 7 in place of removed 1. `{"people":[{"id":"1"},{"id":"2"}],"m":[[1,2],[3,4],[5,6]]}` with key `id` gives the matrix. Breaks openRows: "from the list whose records have that field"; v4vvtc.

V2 defect, src/plain.ts:495 (and 230-245). One quotation still open at the end makes the whole text be read without quotes. A CSV of `0,"Oak, 0 St","n"` rows against the same file cut inside the last quotation: changed 6 of 6, `was "Oak, 0 St"`, `now "\"Oak"`, though no row reads otherwise. One more row with a stray quote does the same to all the others. With no key (or a head whose first quoted cell passes 262,144 characters) the same file is "lines". Breaks RowChanged ("each field that reads otherwise, with what it read and reads"), v4vvtc, task (b) and (c).

V3 defect, src/open.ts:27-28. FIRST backtracks exponentially over comments (each lazy `[\s\S]*?` may run past the next `-->`). 26 comments then text: 6.3 s; 30: 19 s; a page of 27 short comments and one longer than the 4,096-byte head before <html>: not finished after 60 s. Any site read can hang the Worker. Breaks "read one at a time however long it is", cost in step with the rows.

V4 defect, src/markup.ts:137-139. Whether a document type has declarations in brackets is decided on what has arrived. Where a slice ends between `<!DOCTYPE rows` and `[`, it is skipped to the first `>` inside the brackets and the text is no XML. The same XML of two rows: pieces of 20, 40 or 65,536 bytes give xml, 2 rows; pieces of 7 or 35 give lines, 1 row. Breaks RowsText: "in pieces of any length".

V5 defect, src/markup.ts:140-146 (and xml.ts:61). An internal subset never closed is held whole and looked through anew at each slice; past ROW_CHARS_MAX `broken` is set but reading goes on. `<!DOCTYPE r [` and 9, 18, 36 million characters: 0.8, 2.9, 14.3 s: the square, and the whole text in memory. Breaks "read one at a time however long the text is"; task (b).

V6 defect, src/plain.ts:416. Each continuation line of a record joins and trims the whole value again. 10,000, 20,000, 40,000 lines of 100 characters: 1.3, 5.6, 28.9 s for one record under the bound. Breaks cost in step with the text.

V7 defect, src/text.ts:44, 52. A U+FFFD that stands in valid UTF-8 is counted as a byte that could not be read. `id,name\n1,Pe<U+FFFD>a\n` (UTF-8) is read as windows-1252 and gives `Peï¿½a`; a file with more of these than other letters beyond ASCII is misread whole, and a version that crosses that line tells every such row as changed. Breaks qna2sa ("valid UTF-8 ... is read as UTF-8"), which the code cites.

V8 defect, src/text.ts:107. Any `iso-8859-<digits>` or `windows-125<digit>` a text declares goes to TextDecoder; `iso-8859-12` and `windows-1259` make openRows throw a RangeError. Breaks 19f91f and the contract's head ("every refusal is a returned code"; it throws only where `read` does).

V9 defect, src/json.ts:110, 145, 207 and src/xml.ts:78, 127 (limits.ts PLACES_MAX, LISTS_MAX). A list of rows is answered `no_rows` once the text has over 2,000 places with a list or 100,000 places, places inside the rows included. `[{"id":i,"by":{"k<i>":[1]}}...]`: 1,500 rows read, 2,500 are `no_rows`; 100,001 with an object there likewise. The text does hold rows, and the bound is told nowhere. Breaks NoRows, 6x5p7p, task (b) "a bound is told and never passed in silence".

V10 gap, src/json.ts:54, 167, 196 (limits.ts NAMES_MAX). Bounds passed in silence on a JSON list of lists: with 2,001 columns the header is given as a row, no field has a name and every key is null (2,000 are read rightly); a header's name over 1,000 characters is cut, though "a field's name exactly" is promised. Breaks SourceRow, 6x5p7p.

V11 gap, src/json.ts:218-220. An empty list yields to the root as a record when the root has the key's field: `{"id":"ds","at":1,"rows":[]}` against `"at":2` gives changed 1. Breaks compareRows: "Two versions that list nothing differ in nothing".

V12 gap, src/xml.ts:134. With one record left, an element around it that has the field too is taken in its place: RSS keyed by `title` gives items A and B with two items, and with one item the channel, keyed by the channel's title. A feed that goes from two items to one is then all undetermined. Breaks "from the list whose records have that field".

V13 gap, src/table.ts:134-146. Spans over rows are bounded by row (10,000 cells) but not together: 10 cells of colspan 1000 rowspan 65534 followed by n empty `<tr>` make 10,000 cells for every 4 characters; a page of 20 KB (5,000 `<tr>`) takes 15 s to read. Cost is not in step with the text.

V14 standard, src/json.ts:205, src/xml.ts:124, src/table.ts:186. `f3zmz5 — Vintage, of a table` (the period for which a version of a table is valid) is cited on the choice of a list; no change to it would change this code. Breaks jjnbmj. (The contract's own citation on openRows is the paper's.)

Looked at and right: hashes over 1 to 3 million keys of six shapes had no collision; 100,000 to 400,000 rows compare in 1.0, 1.4, 3.4 s; key list, lint, tsconfig, contract word for word but its bindings.

## From the account

A1 gap, src/plain.ts:285-345 (Columns). "A report with a title above them is read as lines": its columns, with the key's own name over them, are then not read, and a line's words are its key. One fee that changed (6 to 8) under a title line is told as removed 1, added 1; without the title, as changed 1. Parted texts and tables do look for the header below a title. Breaks RowForm ("fields in columns of a fixed width"), "from the list whose records have that field", v4vvtc (keyed field by field) and task (c), "never as rows gone".

A2 gap, src/numbers.ts:22-34. The account says that whoever controls a source can build two rows that share the numbers: the mix is public, unseeded and no digest. A changed row can so be made to tell as the same. The contract promises "once in some billions" for any two rows that differ, with no exception for a source that wants it.

A3 gap, src/shelved.ts:64-79. A bin is held whole, and all rows of one key fall in one bin: at 24 bytes and 4 for the order, some 4 million rows of one repeated key pass a Worker's 128 MB, shelf or no shelf. Breaks "a text of rows itself may be of any size" and the shelf's purpose; no refusal tells it.

A4 gap, packages/edge/words/package.json, tsconfig.json and test/unmet-types.ts. The branch adds a package with code, and edge/words' test "every package is a dependency" asks each to be named there; it names no row-changes, so `ci` fails on this branch as it stands. The account and the owed page tell it, and say what to add; it must be in this landing. (Read, not run.)
