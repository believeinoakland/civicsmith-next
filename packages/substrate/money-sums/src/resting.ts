// What governs a check or a detector by a passage of documents about to be limited to some projects.

/** What governs for the whole team by a passage of the documents listed, as JSON: a check's parameter, told by the
 *  contract it is stated for, or by the check where it is for every contract; and a detector's current version. One that a
 *  later act replaced governs nothing, and is read by nobody. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
// canon:7078en — A detector is data-defined and carries its denominator and its cited derivation
const statedBy = (state: MoneyState, limited: string): readonly string[] =>
  state
    .rows(
      sql`SELECT CASE contract WHEN '' THEN check_name ELSE contract END AS id FROM ${CHECK_PARAMETER} WHERE seq IN (SELECT max(seq) FROM ${CHECK_PARAMETER} GROUP BY check_name, name, contract) AND json_extract(cites, '$.passage.document') IN (SELECT value FROM json_each(${limited})) UNION SELECT v.detector FROM ${DETECTOR_VERSION} v, json_each(v.parameters) p WHERE v.version = (SELECT max(x.version) FROM ${DETECTOR_VERSION} x WHERE x.detector = v.detector) AND json_extract(p.value, '$.cites.passage.document') IN (SELECT value FROM json_each(${limited}))`,
    )
    .map((row) => text(row.id));
