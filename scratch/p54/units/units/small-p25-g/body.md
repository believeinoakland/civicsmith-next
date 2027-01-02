Before a case is signed, a co-attestation that failed is asked for again (`mxjzg3`). For a file cut from an archive, `readyEvidence` of `slice/case-evidence` asked only for the file itself, though such a file carries its archive's co-attestation (`5amcbs`): an archive whose public copy had failed was not asked for again. It now has `retryAttestations` of `intake/attestations` ask for what the archive lacks, which gives that item the user it was made for. None is asked on a day whose hours the case may not tell, nor where the file's source is withheld.

Closes the flaw notice `nbaa98nsp`. No contract type changes; `intake/attestations` is untouched.

One new test: the archive's failed copy is asked for again, and not on the day an unnamed source's material came in. It fails without the change. `pnpm check packages/slice/case-evidence` passes.

Found beside it and raised as the flaw notice `nzj77bag1`: a case still tells a cut file as co-attested by the file's own timestamp alone, whatever its archive lacks. That was so before, and takes four more packages.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
