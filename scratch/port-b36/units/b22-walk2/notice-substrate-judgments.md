On `registerProceeding`, kind flaw. Weight 3. From the first internal walk, E19.
A case registered twice can be neither withdrawn nor joined: `registerProceeding` and `correctProceeding` are the only acts on it (contract.ts:325-373). ui/subjects names one that is held already before a second is entered, which doesn't help where two stand.
To do: withdraw a facet that was entered twice, with a reason, naming the case that stands. Its parties, orders and links stay where they are and are told of there.
