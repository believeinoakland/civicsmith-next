export const head = `// The contract of \`found/row-changes\`: the rows of a text, and how two versions of them differ. It tells how a text
// writes its rows, reads them one at a time however long the text is, and sets two versions against each other row by
// row and field by field. It takes what it reads and gives what it found: no storage, no clock, no sight and no words;
// every refusal is a returned code.`;
export const sections = [["reading rows", ["ROW_CHARS_MAX", "RowsText", "RowForm", "SourceRow", "RowsGiven", "NoRows", "RowOver", "RowsOpened", "openRows"]], ["comparing two versions", ["RowCounts", "RowChanged", "RowShelf", "RowPlaceMalformed", "RowsCompared", "compareRows"]]];
export const passed = {};
export const edits = {};
export const files = ["new-rows.ts"];
export const handle = "";
