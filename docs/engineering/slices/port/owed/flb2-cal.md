# `flb2-cal`: a due date's office is never known by its role's title alone

Mends the flaw notice `ntx0e1d8n` (`dueDate` of `substrate/calendar`).

## Must act

- `substrate/calendar` `dueDate`, `proposeDeadline` -> none: an office named by its role's title alone has no level and no calendar of its own there, so a date that a venue's receipt rule moves has two candidates, which `substrate/obligations` reads already; `slice/watches` asks for no office; `slice/action-dates` hands over the office the request went to, as before.
- `substrate/calendar` `OfficeRead`, `OfficeReader`, `registerOfficeReader` -> none: they are new, and `app/plane` fills the slot here. Where a test's world leaves it open, an office is known by its names.
