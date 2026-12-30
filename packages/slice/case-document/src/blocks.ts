// The plain pieces that a section is made of, before either form writes them.

/** One piece of a section. An item of a list may hold further pieces beneath it, and be one a reader must not miss, whose
 *  words say so and which a form that can marks as well. */
export type Block =
  | { readonly is: "heading"; readonly text: string }
  | { readonly is: "paragraph"; readonly text: string }
  | { readonly is: "quote"; readonly text: string }
  | { readonly is: "list"; readonly items: readonly Item[] };
export type Item = { readonly text: string; readonly under: readonly Block[]; readonly highlighted?: true };

export const heading = (text: string): Block => ({ is: "heading", text });
export const paragraph = (text: string): Block => ({ is: "paragraph", text });
export const quote = (text: string): Block => ({ is: "quote", text });
export const item = (text: string, under: readonly Block[] = []): Item => ({ text, under });
export const list = (items: readonly (string | Item)[]): Block => ({
  is: "list",
  items: items.map((one) => (typeof one === "string" ? item(one) : one)),
});
export const listed = (items: readonly (string | Item)[]): readonly Block[] => (items.length > 0 ? [list(items)] : []);
