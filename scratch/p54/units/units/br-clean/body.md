# A cleaned copy says nothing of itself that no page shows (br-clean)

In found/images the files clean-unseen, clean and heavy pass; no suite was run. The type check of found/images, slice/renditions, edge/words and ui/case passes, with claude/sm-b24-joint at a2894e5a4c merged in. Copies of some files were opened in LibreOffice and poppler and show what the originals show; Word, Excel and PowerPoint themselves weren't tried.

## What changes for a member
A document that a member supplied goes out with a case, and on its docket, as a cleaned copy. Until now that copy kept its title, subject, bookmarks and the names of its form's fields, which can name whoever gave it. Now it keeps none of them:
- **PDF:** no bookmarks, no texts for those who can't see a page, no words before page numbers, no scripts, no links to files on somebody's computer, no remarks in a page's code. No page that was taken out of the file but still lay in it, nothing of a field or comment that is hidden, no small pictures of pages, no name in a colour profile. Numbers stand for the names of fields and layers. A link to a named place still leads there. Form values, comments' words and web links stay. The finished copy is opened and read again, and refused if any of this is still in it.
- **Word, Excel, PowerPoint, OpenDocument:** the parts that state properties are written anew, empty. Word's stored variables go too. So do the preview picture of the first page, signatures, sensitivity labels, earlier versions, the recipients of a mail merge, members' own views of a shared workbook, and the numbers by which two papers of one hand can be matched.
- **Addresses on somebody's computer** go in every format. In their place stands `x`, or a number for a file that a formula names, so the file still opens and keeps its values.
- **A Word field's instruction** that names a file on somebody's computer goes whole, also where Word wrote it in several parts or it was taken out while changes were tracked. So does what Word keeps with a field out of sight, which can hold a link's address once more.
- **Fields that draw a property,** such as a title in a Word header, keep the words they showed.
- **Web page:** no title, no description, keywords or cards for other sites, and nothing of what its scripts and hidden fields hold.

- **The member is told,** on the case's documents and before a docket entry is signed, by one new sentence: the copy leaves out the file's properties, such as its title, its author and its dates, and any digital signature; of a PDF also its bookmarks and the descriptions for people who can't see the page.

Copies cleaned before this stand no longer and are made anew by themselves.

## Decisions, for Bob to overturn
1. **The title goes too.** k8jkfx says "cleaned of its hidden details", and Arch's word is that properties go. *Tradeoff:* a reader's window shows the file's name in place of the title. The case still names the document as its members do.
2. **Descriptions in a PDF for people who can't see it go.** *Tradeoff:* a published PDF serves them less well; headings and reading order stay.
3. **In office files and web pages a picture's description stays,** since members are shown it as they read the document. *Tradeoff:* it can name somebody, and a member has to notice it.
4. **The rule stands a second time.** found/redaction keeps a table of what may stay and holds the whole file; found/images, beneath it, goes through a file object by object in little memory. Sharing one table would mean writing one of them anew. *Tradeoff:* whoever changes one must look at the other; only the new file (src/clean/pdf-unseen.ts) says so yet, since br-cover is being read elsewhere.
5. **A web page's scripts go.** *Tradeoff:* a page that only its scripts draw shows nothing in the copy.
6. **A PDF that is drawn from an XFA form alone is refused** as one that can't be read, since its copy would say only "Please wait". *Tradeoff:* a member has to print it to a PDF and bring in that one.

## Text for the canon (suggested, not raised)
k8jkfx, to add after "cleaned of its hidden details": "its title, subject and every other property among them, its bookmarks, and the names its maker gave fields and layers".

## Notice closed
The one raised on found/images `cleanDocument` from br-cover's notices/1.

## Notices to raise
notices/descriptions.md and notices/not-shown.md, both on found/images `cleanDocument`.
