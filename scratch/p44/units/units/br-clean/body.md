# A cleaned copy says nothing of itself that no page shows (br-clean)

No test was run: the type check of found/images and slice/renditions passes. All below is from reading.

## What changes for a member
A document that a member supplied goes out with a case, and on its docket, as a cleaned copy. Until now that copy kept its title, subject, bookmarks and the names of its form's fields, which can name whoever gave it. Now it keeps none of them:
- **PDF:** no bookmarks, no texts for those who can't see a page, no words before page numbers, no scripts, no links to files on somebody's computer, no remarks in a page's code. Numbers stand for the names of fields and layers. A link to a named place still leads there. Form values, comments' words and web links stay. The finished copy is opened and read again, and refused if any of this is still in it.
- **Word, Excel, PowerPoint, OpenDocument:** the parts that state properties are written anew, empty. Word's stored variables go too.
- **Web page:** no title, no description, keywords or cards for other sites.

Copies cleaned before this stand no longer and are made anew by themselves.

## Decisions, for Bob to overturn
1. **The title goes too.** k8jkfx says "cleaned of its hidden details", and Arch's word is that properties go. *Tradeoff:* a reader's window shows the file's name in place of the title. The case still names the document as its members do.
2. **Descriptions in a PDF for people who can't see it go.** *Tradeoff:* a published PDF serves them less well; headings and reading order stay.
3. **In office files and web pages a picture's description stays,** since members are shown it as they read the document. *Tradeoff:* it can name somebody, and a member has to notice it.
4. **The rule stands a second time.** found/redaction keeps a table of what may stay and holds the whole file; found/images, beneath it, goes through a file object by object in little memory. Sharing one table would mean writing one of them anew. *Tradeoff:* whoever changes one must look at the other; only the new file (src/clean/pdf-unseen.ts) says so yet, since br-cover is being read elsewhere.

## Text for the canon (suggested, not raised)
k8jkfx, to add after "cleaned of its hidden details": "its title, subject and every other property among them, its bookmarks, and the names its maker gave fields and layers".

## Notice closed
The one raised on found/images `cleanDocument` from br-cover's notices/1.
