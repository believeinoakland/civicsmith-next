/** An AI's reply that names these lines for one thing asked. With "some" another thing has no line, in the words of `left`. Those of
 *  `differ` are one group. */
export const reply = (
  answers: "all" | "some" | "none",
  lines: readonly string[],
  differ: readonly string[] = [],
  left = "",
) => ({
  parts: [
    ...(answers === "none" ? [] : [{ asked: "", lines, whole: true }]),
    ...(answers === "all" ? [] : [{ asked: left, lines: [], whole: false }]),
  ],
  with: [],
  differ: differ.length === 0 ? [] : [differ],
});
