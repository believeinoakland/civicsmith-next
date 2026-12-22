// The page images the cases import as bytes.

declare module "*.pdf" {
  const bytes: ArrayBuffer;
  export default bytes;
}

declare module "*.jpg" {
  const bytes: ArrayBuffer;
  export default bytes;
}
