# `w2-authority`: `kernel/authority` after the split

What its contract on paper newly promised: `lifecycleReader`, `ownProjects`, `projectOrigin`. The rest of the piece landed with `w2-members`.

## Met

- `kernel/authority`: "Say where a cloned project came from": `projectOrigin`.
- `kernel/authority`: "A list of the caller's own projects, with their names": `ownProjects`.

## Owed by others

- `slice/projects`, in its code: `app/plane` gives it `lifecycleReader`, as the reader of who deactivated a project and when. *`main` has* the reader; nothing takes it yet.
- `ui/intake`, `ui/document`, `ui/settings`, `ui/find`: a project is chosen from `ownProjects`, wherever the screen was opened from.
- The project screens: a clone says where it came from, by `projectOrigin`, which answers `null` both for no clone and for an original the reader may not be told of, so a screen says nothing on `null`.

## Must act

- `kernel/authority` * -> none: three reads and their types are new, and every other item is as it was.
