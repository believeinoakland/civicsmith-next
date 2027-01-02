Weight 2. Read in the code of claude/sm-b34-answers, not run.

A table's heading of several lines melts into one line in the text of a paper, so that the words of two or three columns stand in one run. The program can't tell such a heading from any other long heading (src/sentences.ts of this package cuts by what the text gives). So where an answer shows a row of such a table with its heading, a member may set a figure under the wrong column, and nothing tells them to look at the page.

Should: under a row whose heading may have melted, the member is told to see its columns on the page. That takes the columns' places from whoever reads the table (fleet/pdf-worker, found/formats-pdf), since the text alone doesn't tell it.

Left open by Arch #47's page on answering from the record (item 1420, its §1 point 8): nothing is shown until the program can tell one, since a word under every long heading would teach nobody anything.
