export const head = `// The contract of \`found/register-files\`: a public register's file, read. It opens one, unpacks and decodes it, parts
// it into rows from any place in it, and takes the street addresses and telephone numbers out of them, keeping of an
// address where it is.
// It knows no register that a team holds, no member and no table, and keeps nothing. It has no clock, no sight and no
// words, asks no source anything, and takes the bytes from whoever holds them. Which columns a register has, which rows
// are wanted and which are known already are \`slice/registers\`'. Every refusal is a returned code.`;
export const sections = [
  ["parting a text into records", ["FieldParted", "RecordParted", "RECORD_CHARS_MAX", "PartedAs", "TextParting", "partText"]],
  ["a file, and its rows", ["RegisterForm", "RegisterBytes", "ReadFrom", "READ_FROM_MAX", "RegisterFileAsked", "FileTold", "RowUnread", "RowStated", "FileUnread", "FileStretch", "readStretch"]],
  ["what is left out of a row", ["headingReads", "ColumnCut", "PHONE_LEFT_OUT", "ADDRESS_LEFT_OUT", "AddressKept", "CellCut", "RowCutter", "rowCutter", "AddressSaid", "addressSaid", "writeLine"]],
];
export const passed = {}; export const files = ["new-files.ts"]; export const handle = null;
export const edits = {
  PHONE_LEFT_OUT: [["the reading counts the cells by column.", "whoever reads the file counts the cells by column.", "names no package above"]],
  ADDRESS_LEFT_OUT: [["the address is sent nowhere and stored nowhere.", "the address is sent nowhere and stored nowhere (`AddressSaid` reads the words back).", "how it's read back"]],
};
