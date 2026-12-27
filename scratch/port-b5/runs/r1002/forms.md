What goes wrong: a PDF of 3 KB can still end the process that reads it for want of memory. A page paints a form, whose content paints a form, and so on to the eighth, each with resources of its own that weigh nearly 16 MB once parsed (`limit.pdf.object_weight`, the most that one object may). The walk of a page holds the resources of every form it stands in until it leaves it, some 128 MB together. The same would hold for the direct resources of each.

What it breaks: a Worker has 128 MB in all (`pwc60v`), and one that runs out of memory gives no answer about the file.

Where: `paintForm` in `src/text.ts`, `showsText` in `src/pages.ts`, and `placementsOrThrow` in `src/images.ts`: each keeps `Resources`, `/Font` and `/XObject` of the forms above. One object's weight is bounded, and the nodes above a page in the page tree are; these are not counted together.

What to do: count what the resources in scope weigh together, as `pageIndexSteps` does for the page tree, and past one object's ceiling leave the form unread, with the marker that says so (`form-text-unread`, `images-unreadable`, null for `showsText`). Weighing a heavy dictionary again at each painting costs work: count it, or keep the weight beside the object.

How likely: only a file made for it. How sure: run by hand, 27 December 2026, with a heap of 110 MB, on the branch of 1002.
