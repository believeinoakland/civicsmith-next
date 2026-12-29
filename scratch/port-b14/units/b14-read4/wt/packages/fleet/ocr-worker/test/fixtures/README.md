# The page images

- `scan-ccitt-g4-page.pdf`: one scanned page of a public council resolution, 300 dpi, stored on its side with `/Rotate 270`: the page a person transcribed and the engine's fidelity was measured on. The digest its test expects was made from it by pypdf 6.14.2 and Pillow 11.3.0, never by this package.
- `three-line-scans.pdf`: two generated scans of three short lines each, stored upright with `/Rotate 90`.
- `page-*.jpg`: generated pages photographed at 110 dpi: clean; noisy and unevenly lit; tilted, in perspective and noisy; too blurred to read; and blank. `page-words.json` is the text drawn on the readable ones.
