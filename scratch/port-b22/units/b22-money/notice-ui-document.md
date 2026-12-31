On ui/document `document`, kind flaw. Weight 3. The part of nsexq9g6s (first internal walk, F12) that lies on the document's own page.
Way: read a budget line into a money fact with neither payer nor payee, as the form says where the source names none. The document's page doesn't show it.
Should: the page lists the figures that members read in the document, each leading to its own page, where it can be withdrawn.
To do: `factsFromPassage` of `substrate/money` with the whole document (`{ document, extent: { kind: "document", ref: "-" } }`) and a limit of at most 500, then `factLabelsOf`. Where `more` is true, say that there are more. Figures from a table's rows aren't among them: don't say "all".
