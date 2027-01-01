On ui/shell `graph` (src/kit/graph.ts), kind flaw. Weight 4. From the first internal walk, F9.
Way: a money trail's picture with six figures between the same two. Two lines left the frame at both sides, two amounts stood nowhere, the others couldn't be matched with their lines, and no line showed its direction.
ui/subjects now draws one line for each pair and direction, so six lines between two no longer come from there; any other caller can still ask for them.
Should: every line and every label lies within the frame, and a line shows which way it goes.
Cause, not proved: the frame (`viewBox`, line 416) and the bend of lines between the same two. Look there first. No line has a mark at its end.
