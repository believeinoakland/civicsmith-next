# Second reading: what the blind reader mended (143b86270)
Faults found and mended (found/redaction office-pictures.ts, found/images clean/html.ts):
1. twinsOf, blip: only the innermost was asked. Marked picture in a blip that stands in another's: the other's picture stayed. LEAK, seen on the old code. Now all in the outermost.
2. twinsOf, AlternateContent: only the innermost was asked. Written so again within a branch: what stands beside the outer branch stayed, and nothing refused. LEAK by reading (its test fails before with 1). Now each around it is judged, or the file refused. The picture itself standing again in a group is no doubt of which is which.
3. usesIn: a relationship was known by the prefixes r: and o: alone; with another prefix a form was not seen. LEAK by reading. Now by its number, any prefix; ODF frame/image/href by local name.
4. A drawing made black, its old uses still asked by element number: the copy failed ("failed") where it named another form. Seen. Its uses are now dropped.
5. Branch after branch in one AlternateContent cost their square (4,000: 1.07 s, now 0.22). Each is gone through once.
6. found/images: a tag's name ended at \xa0 and \v, so <title\xa0> was a title and hid the comments after it. Seen. Now a browser's white space.
Right, nothing to mend:
- tag.ts and its two copies: against the HTML standard state by state, 300,000 random tags, 0 differ; read for limit, window carry, end tags, cut-off tags, `<!`.
- insertions: text to the innermost kept, given outward at its end: same words, order and line breaks as origin/main; `inserting` stays in step with `kept` (only begins/keepChange change it).
- state form 9: only reader of a stored state is intake/acquisition saved.ts; refused = null = begun again in place. No other place stores a cursor (interpretation's stand in one call).
- page.ts, xml.ts white space; a declaration's end.
Known and unchanged: a page that ends inside a tag keeps what follows it as it stands in images' copy; no browser shows it.
