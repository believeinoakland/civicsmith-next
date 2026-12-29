# The page of the map

A private page, "Civicsmith AI model map" (slug `f4c0fa5b-7363-4d4e-a7f7-437e2b126d91`), shows what these files hold: which model did how well at which job, what was tested, by which protocol, at what cost, and what comes next. It is made from the artifact type "Data"; its page is `index.html` here, the document `files/index.html` of its database.

**After each stage,** in this order:

1. `docs/engineering/ai-map.md` on `main`, then `jobs.ts` with its path, which writes `jobs.csv`.
2. `forms.csv`: one row for each test and model, the newest counted round in place of the older. `basis` is `counted` from ten items a form, else `first look`. `cleared` is how many of the `flawless` the program had failed and a reader cleared, as `canon ai-tests export` writes it; a file without that column has none. `file` is `store` for the tests as they are now; a model with none of those shows as "older tests" and is left out of every comparison. `cost` (dollars) and `seconds` (the median) as `trial.ts` prints them, or empty.
3. `judged.csv`: the verdict on each job and model by the marks of item 1119, and why. `within both marks, not shown yet`, `over a mark, not clearly` (it may be chance) or `clearly short` (so bad a result would come less than once in 20 tries from a model exactly at the mark). The page colors by these words' beginnings. `steps.csv` for what is done and what is next. `models.csv` where a model or a price is new.
4. Upload the changed files as new assets, and `update` each one's `source.url` and `updated` in its `datasets/<name>`.

`money.csv`, what was spent with each provider, stands on the page alone and never in this repository, which is public.
