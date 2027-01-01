(flaw, found/images, item `cleanDocument`; found by reading alone on claude/br-cover, 1 January 2027; weight 2)

A cleaned copy of a member's document still says some things that no page shows, and nobody is told. It goes out with a published case and on its docket (k8jkfx: "cleaned of its hidden details").

- **PDF** (`src/clean/pdf.ts`): `/Info`, XMP and who wrote a comment go. Bookmarks' titles, descriptions for those who can't see the page (`ActualText`, `Alt`), the names and tooltips of form fields (`/T`, `/TU`), a comment's subject (`/Subj`), the names of layers and of places to go to stay.
- **Office** (`src/clean/package.ts`, `ownRules`): the writer, company and manager go. In docProps/core.xml the title, subject, description, keywords and category stay.

A paper whose subject is "4 Mast Lane" is published with it, though no page prints it. Where something is covered in the document too, this is mended since br-cover: the covered copy is made first and holds none of it. It is open where nothing is covered.

To mend: take the same out as `found/redaction` does (`src/pdf/kept.ts`, `src/office.ts` `removeProperties`), or look through those texts for addresses and telephone numbers. Bob may want a title kept in a published document; that is a question for him.
