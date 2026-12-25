import re
B='/home/user/facts-1/packages/edge/words/'
def sub(f,pairs):
    s=open(B+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(B+f,'w').write(s)
money_fields={
"act":"Whether to include it or leave it out",
"balance_class":"What the balance may be used for",
"buys":"What it pays for",
"check":"Which check",
"debt_part":"Part of the debt",
"denominator":"What it is measured against",
"derivation":"How it is worked out",
"figure":"The figure, as printed",
"fiscal_body":"Whose fiscal year it is",
"fiscal_label":"Its fiscal year, as printed",
"fund_type":"What kind of fund it is",
"label":"Name",
"method":"How it was read",
"payee_identifier":"Number of who was paid",
"payee_identifier_kind":"What kind of number it is, of who was paid",
"payee_written":"Who was paid, as printed",
"payer_identifier":"Number of who paid",
"payer_identifier_kind":"What kind of number it is, of who paid",
"payer_written":"Who paid, as printed",
"purpose":"What it is gathered for",
"quantity":"How much of it",
"reason":"Your reason",
"share":"The share it is measured by",
}
money_faults={
"currency_missing":"its currency isn't given",
"input_unstated":"it reads something that isn't among the settings given",
"label_other_time":"the fiscal year and the dates given beside it are different times",
"label_yearless":"the name of the fiscal year has no year of four digits in it",
"not_money":"it is no amount of money",
"not_a_quantity":"it is an amount of money, and here a number of things is meant",
"not_a_share":"it is no single share, such as 10% or 0.1",
"output_no_share":"it does not end by comparing a share or a ratio",
"period_unstated":"neither dates nor a fiscal year are given",
"team_zone_unstated":"your team's time zone isn't set",
}
obl_fields={
"act":"What has to be done",
"amount":"Amount",
"amounts":"Amounts",
"as_read":"The figure, as printed",
"basis_kind":"What sets the date",
"clause_named":"The paragraph that says so",
"currency":"Currency",
"due_why":"Why it has to come before",
"event_kind":"What kind of event starts it",
"exception_words":"What an exception says",
"figure":"Figure",
"modality":"Whether it is a duty, a prohibition or a power",
"place":"Whether it owes, is owed or can enforce",
"practice_statement":"What the office does",
"reason":"Your reason",
"source_kind":"Where it comes from",
"source_why":"Why it has to come first",
"sum":"Sum",
"total":"Total",
"trigger_kind":"What starts it",
"value_amount":"Amount",
}
obl_faults={
"acting_for_not_public":"the one it is said to act for is no public body or office",
"acting_for_unnamed":"it is outside government, and the public body it acts for isn't named",
"no_tie_seen":"nothing that you can see ties it to the public body it is said to act for",
"not_office_or_body":"it is no office, body or organization",
"own_policy":"this is the organization's own policy",
"person_not_bound":"a member said that this law doesn't bind the person named",
"person_without_law":"a person is named, and what this comes from is no law or order",
}
def lines(d): return ''.join('  %s: %s,\n'%(k,'"'+v+'"') for k,v in d.items())
def lit(name,d,doc): return doc+'\ntype %s =\n'%name+''.join('  | "%s"\n'%k for k in sorted(d))
doc="/** What a refusal tells as a fact of its own: which field it is about, and what is wrong. The contract has no type of\n *  them. */"
for f,fl,fa,after in (("src/words/codes/substrate-money.ts",money_fields,money_faults,'  pattern: "Patterns",\n'),("src/words/codes/substrate-obligations.ts",obl_fields,obl_faults,'    enforcer: "Can enforce it",\n')):
    d={**fl,**fa}
    ind='  ' if 'obligations' in f else ''
    body=''.join(ind+l+'\n' for l in lines(d).splitlines())
    s=open(B+f).read()
    assert s.count(after)==1
    s=s.replace(after,after+body)
    t=lit("Told",d,doc).rstrip('\n')+';\n\n'
    i=s.index('/** The codes a person meets'); s=s[:i]+t+s[i:]
    s=re.sub(r'(type Met = Codes<\n)',r'\1  | Told\n',s,1)
    open(B+f,'w').write(s)
sub('src/words/outside/refusals.ts',[('  "refusal.fact.value": "Given",\n','  "refusal.fact.value": "Given",\n  "refusal.fact.forbidden_word": "Word that can\'t be used here",\n  "refusal.fact.position": "Which one in the list",\n  "refusal.fact.step": "Step",\n')])
sub('CLAUDE.md',[("has words for each code told as a fact.","has words for each code told as a fact. A contract has no type of such a code, so `Met` lists it by its text (`Told` of `codes/substrate-money.ts`).")])
