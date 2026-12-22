// Charts and diagrams as Office writes their parts, for the tests of every reader that gives their words.

const cache = (kind: "str" | "num", values: readonly (readonly [number, string])[]): string =>
  `<c:${kind}Ref><c:f>Sheet1!$A$1</c:f><c:${kind}Cache><c:formatCode>General</c:formatCode><c:ptCount val="9"/>${values
    .map(([at, value]) => `<c:pt idx="${at}">\n<c:v>${value}</c:v></c:pt>`)
    .join("")}</c:${kind}Cache></c:${kind}Ref>`;
const rich = (text: string): string =>
  `<c:tx><c:rich><a:bodyPr/><a:p>\n<a:r><a:t>${text}</a:t></a:r></a:p></c:rich></c:tx>`;
const LEVELS =
  '<c:cat><c:multiLvlStrRef><c:multiLvlStrCache><c:lvl><c:pt idx="0"><c:v>2023</c:v></c:pt><c:pt idx="1"><c:v>2024</c:v></c:pt><c:pt idx="2"><c:v>2025</c:v></c:pt></c:lvl><c:lvl><c:pt idx="0"><c:v>Past</c:v></c:pt><c:pt idx="1"><c:v>Past</c:v></c:pt><c:pt idx="2"><c:v>Next</c:v></c:pt></c:lvl></c:multiLvlStrCache></c:multiLvlStrRef></c:cat>';
const series = (name: string, values: readonly (readonly [number, string])[], label = ""): string =>
  `<c:ser><c:tx>${cache("str", [[0, name]])}</c:tx>${label}${LEVELS}<c:val>${cache("num", values)}</c:val></c:ser>`;

/** A chart with a title, an axis's title, a label of its own, categories of two levels and a series with no figures. */
export const chart =
  '<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">' +
  `<c:chart><c:title>${rich("Spending by year")}</c:title><c:plotArea><c:valAx><c:title>${rich("Dollars")}</c:title></c:valAx><c:barChart>` +
  series(
    "Roads",
    [
      [0, "10.5"],
      [1, "12"],
    ],
    `<c:dLbls><c:dLbl>${rich("Council draft")}</c:dLbl></c:dLbls>`,
  ) +
  series("Parks", [
    [0, "3"],
    [2, "4"],
  ]) +
  `<c:ser><c:tx>${cache("str", [[0, "Reserve"]])}</c:tx></c:ser>` +
  "</c:barChart></c:plotArea></c:chart></c:chartSpace>";

/** A chart in the later form, a treemap. */
export const chartEx =
  '<cx:chartSpace xmlns:cx="http://schemas.microsoft.com/office/drawing/2014/chartex" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">' +
  "<cx:chart><cx:title><cx:tx><cx:txData><cx:v>Where it goes</cx:v></cx:txData><cx:rich><a:p><a:r><a:t>Where it goes</a:t></a:r></a:p></cx:rich></cx:tx></cx:title><cx:plotArea><cx:series><cx:tx><cx:txData><cx:f>Sheet1!$B$1</cx:f><cx:v>Share</cx:v></cx:txData></cx:tx></cx:series></cx:plotArea></cx:chart>" +
  '<cx:chartData><cx:data id="0"><cx:strDim type="cat"><cx:f>A</cx:f><cx:lvl ptCount="2"><cx:pt idx="0">Roads</cx:pt><cx:pt idx="1">Parks</cx:pt></cx:lvl></cx:strDim><cx:numDim type="size"><cx:lvl ptCount="2"><cx:pt idx="0">60</cx:pt><cx:pt idx="1">40</cx:pt></cx:lvl></cx:numDim></cx:data></cx:chartData></cx:chartSpace>';

/** A SmartArt diagram of these words, a node each. */
export const diagram = (...nodes: readonly string[]): string =>
  `<dgm:dataModel xmlns:dgm="http://schemas.openxmlformats.org/drawingml/2006/diagram" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><dgm:ptLst><dgm:pt modelId="1" type="doc"/>${nodes
    .map((words) => `<dgm:pt><dgm:t><a:bodyPr/><a:p><a:r><a:t>${words}</a:t></a:r></a:p></dgm:t></dgm:pt>`)
    .join("")}</dgm:ptLst></dgm:dataModel>`;

const OASIS = "urn:oasis:names:tc:opendocument:xmlns:";
/** An OpenDocument chart as an embedded object's own document: its title and the table of its figures. */
export const chartOf = (title: string, rows: readonly (readonly string[])[]): string =>
  `<office:document-content xmlns:office="${OASIS}office:1.0" xmlns:text="${OASIS}text:1.0" xmlns:table="${OASIS}table:1.0" xmlns:chart="${OASIS}chart:1.0"><office:body><office:chart><chart:chart><chart:title><text:p>${title}</text:p></chart:title><table:table table:name="local-table">${rows
    .map(
      (row) =>
        `<table:table-row>${row.map((c) => `<table:table-cell><text:p>${c}</text:p></table:table-cell>`).join("")}</table:table-row>`,
    )
    .join("")}</table:table></chart:chart></office:chart></office:body></office:document-content>`;
