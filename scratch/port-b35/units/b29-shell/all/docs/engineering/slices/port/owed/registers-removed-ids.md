# A removed row is told under each of its ids

`slice/registers`, notice `npp6kxhdv`, 30 December 2026 (Port B #15).

Where a file's period was corrected, more than one id may name one row (`RowId`). `rowsMovedAfter` told that such a row was removed under its own id alone; now it tells it once under each id that named the row. Rows removed before this are not told again.

## Must act

- `slice/registers` * -> none: `slice/case-checks` and `slice/register-imports` compare each `removed` with the id they kept, an older one included, so they are right by it as they stand.
