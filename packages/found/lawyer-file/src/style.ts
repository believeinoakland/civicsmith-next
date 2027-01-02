// The page's look, over the device's own faces: the page may load none.
export const STYLE = `
:root { color-scheme: light dark; }
body { margin: 0; font: 1rem/1.5 system-ui, sans-serif; }
main { max-width: 46rem; margin-inline: auto; padding: 1.5rem 1rem 4rem; }
h1 { font-size: 1.5rem; line-height: 1.3; }
h1:focus { outline: none; }
h2 { font-size: 1.2rem; margin-top: 2rem; }
h3 { font-size: 1.1rem; margin-top: 1.5rem; }
h4 { font-size: 1rem; margin: 0 0 .5rem; }
article { margin-block: 1rem; padding: 1rem; border: 1px solid; }
dl { display: grid; grid-template-columns: minmax(6rem, 12rem) 1fr; gap: .4rem 1rem; margin: 0; }
dt { font-weight: 600; }
dt, dd, bdi { overflow-wrap: anywhere; }
dd { margin: 0; white-space: pre-wrap; }
input[type="password"], input[type="text"] { box-sizing: border-box; width: 100%; padding: .6rem; font: 1rem/1.5 ui-monospace, monospace; }
button { min-height: 2.75rem; padding: .5rem 1rem; font: inherit; }
label { display: block; margin-block: .75rem; }
.warned { padding: .75rem; border-inline-start: 4px solid; font-weight: 600; }
@media (max-width: 30rem) { dl { grid-template-columns: 1fr; gap: 0; } dd { margin-bottom: .6rem; } }
`;
