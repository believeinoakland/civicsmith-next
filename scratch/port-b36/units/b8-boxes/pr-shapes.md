Follows pull request 1085, which is on `main`.

`found/redaction` took all shapes of a slide's or sheet's older drawing (a VML part) for one drawing, and tied it to everything on that slide or sheet, since which thing a shape belongs to was not gone into. Tried with VML shapes, OLE objects and ActiveX controls in DOCX, XLSX and PPTX, each marked and beside a marked picture:

- **Pictures blackened for no reason.** On a slide with a linked object or a control, marking any photo blackened every picture of the slide. In a workbook, marking a header's logo or a sheet's background blackened the pictures that fill its comments, and marking one comment's fill blackened the others.
- **A form that stayed.** Where the marked picture was the older drawing's picture of a control, the copy was made with the control still in it, which a program draws again. It refuses now, as it did where the slide's or sheet's own picture of that control was marked.
- **A linked object on a slide** refused when its picture was marked, though its other form is a picture that can go black. It is copied now, with both black.

What was decided: each shape of an older drawing is a drawing of its own (`src/office-drawings.ts`). An object or control says its shape's number (`spid`, `shapeId`), and that number names the shape's pictures as a relationship's would. A number shows whose a shape is only where one shape has it and one object says it.

Where an object or control isn't shown to have a shape of its own (it says no number, or one that no shape has, that two shapes have or that another object says too), every shape that nothing explains is taken for its picture: it goes black with it, or the copy is refused. A shape explains itself where it is a comment's (it says it is a note) or a header's (the sheet names its drawing as the headers'). It then stands alone, and is told in `unread` like any picture nobody marked; so does a shape with no number said where every object has found its own. This takes the place of the rule that tied the whole part.

A file with an embedded object or a control's binary part still refuses, whatever is marked: what they hold can't be judged. Word's own shapes stand in its text and were right.

Checked: 51 made files of these kinds, seven of them with a number missing, wrong, doubled or not to be read, give what is described here; 300 random DOCX, XLSX and PPTX files left no form of the marked picture and lost no separate one; `pnpm check packages/found/redaction` passes. One test is new, of a slide with an object, with a number missing or doubled, and with a control.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
