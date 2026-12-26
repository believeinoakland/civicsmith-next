// Words by which a guide's text is known for English, beside the common ones of `english.ts`, each in its plain form;
// words of other languages that would tell an order, by which a text is known for none; and names of places that are
// written in another language and are in English all the same.

const words = (text: string): string[] => text.split(/\s+/u).filter((word) => word !== "");

/** What public documents are about, in whatever words a member would name it. */
const PLAIN = new Set(
  words(`
  abandon abate abatement ability abroad absent absolute absorb abstract abut academic accept access accessible accessory
  accident accompany accomplish accord accountant accrue accumulate accurate achieve acid acknowledge acoustic acquire
  acquisition acre activate active activity actuary acute adapt addendum addition additional address adhere adjacent
  adjourn adjust administer administrative admission admit adopt adult advance advantage adverse advertise advertisement
  advice advise advisor advisory advocate aerial affair affiliate affirm affirmative afford affordable age agent aggregate
  ago agreeable agriculture aid aim air aircraft airport aisle alarm alcohol alert align alignment allege allegation
  alley alliance allocate allowance alter alteration alternate alternative ambulance amend amenity among ample analysis
  analyst analyze anchor ancillary angle animal annex annexation anniversary announce announcement annotate annual annum
  anonymous another anticipate antique apartment appear appliance applicable application apply appoint appointment appoint
  appointee apportion appraisal appraise appraiser apprentice approach appropriate approval approximate aquatic arborist
  arbitrator arch archeology architect architecture area arena argue argument arise arm armed arrange arrangement arrest
  arrive arson art arterial article artificial artist asbestos ascertain ash aside aspect asphalt assault assemble
  assembly assert assign assignee assignment assist assistance assistant associate association assume assumption assurance
  assure athletic atmosphere attach attack attain attempt attend attendee attention attic attorney attribute auction audible
  audience auditorium authentic author authority authorize authorization auto automate automatic automobile autumn auxiliary
  average avoid await aware awareness axis baby background backup bag baggage bail bailiff bake ball ballot bank banner
  bar barrel barricade barrier base basement basic basin basis basket bath bathroom battery bay beach beam bear beat bed
  bedroom beer behalf behavior behind belief believe belong belt bench benchmark beneath beneficial beneficiary benefit
  berm beside bias bicycle bike bill billboard bind binder binding biological bird birth black blade blank blast blight
  blind block blocked blood blue bluff blueprint boat body boiler bolt bonus book bookkeeping boom booth border borrow
  borrower bottle bottom boulevard boundary box brace bracket brake branch brand brass break breakfast breathe brick bridge
  brief bright broadband broadcast brochure brook brother brown brownfield browser brush bucket buffer bug bulb bulk
  bulkhead bulldozer bullet bulletin bump bumper bundle burden bureau burial burn bus bush busy button buyer bylaw bypass
  cab cabinet cable cafe cage calculate caliber calibrate call calm camera camp campaign campus canal cancel cancellation
  cancer candidate canopy canvass cap capable cape capita captain caption car carbon card care career careful cargo carpet
  carpool carrier carry cart carton carve cash cashier cast casual casualty catalog catch category caucus caution ceil cell
  cellar cement cemetery census center central century ceremony chain chair chairman chairperson chairwoman challenge
  chamber chance channel chapter character charge charitable charity chart chase cheap check checklist checkpoint chemical
  chemist chief child childcare children chlorine choice choose chronic chronology church circle circuit circular
  circulate circumstance citizen citizenship civic civil civilian claim claimant clarify clarification class classify
  classification classroom clean cleanup clearance clergy clerical client climate climb clinic clinical clip clock closure
  cloth clothing cloud club cluster coach coal coalition coast coastal coat codify coin cold collaborate collapse collateral
  collect collection collective collector college collision color column combination combine combustible comfort command
  commence commencement commend comment commerce commercial commit commitment commodity communicate communication community
  commute commuter compact companion comparable compare compatible compel compensate compensation compete competent
  competition compile complain complainant complement complex complicate comply component compose composite composition
  compost compound comprehensive compress compressor compromise comptroller compute computer conceal concede concept
  conceptual concert concession conclude concrete concur concurrence concurrent condemn condemnation condense condition
  conditional condominium conduct conductor conduit cone confer confidential confine confirm confirmation confiscate conform
  conformance conformity confront congestion congress connect connection conscious consecutive consequence consequential
  conservation conservative conserve consider consideration consist consistent consolidate consortium constable constant
  constituent constitute constitution constitutional constrain constraint construct construction construe consult
  consultation consume consumer consumption contact contagious contain container contaminate contaminant contamination
  contempt content contest context contiguous continual continuance continue continuous contract contractual contrary
  contribute contribution contributor control controller controversy convene convenience convenient convention conventional
  conversation conversion convert convey conveyance convict conviction cook cool cooperate cooperation cooperative
  coordinate coordination coordinator copper copyright cord core corner coroner corporate corporation correct correction
  corrective correctional correspond correspondence corridor corrosion cosmetic cotton counsel counselor count counter
  counterpart country couple coupon courier course courtesy courthouse courtroom cover coverage crack craft crane crash
  crawl create creation creative creature credential creditor creek crew criminal crisis critical criticism crop cross
  crossing crosswalk crowd crude cruise crush culture cultural culvert cumulative cup curb cure curfew currency current
  curriculum curtain curve custodian custody custom customary customer customize cut cutoff cycle cyclist dairy dam damaged
  dance danger dangerous dark data database daughter dawn daylight dead deadly deal dealer dean death debate debit debris
  debtor decade decay decease deceased decent decide decimal deck declaration declare decline decommission deduct
  deductible deduction deed deem deep defeat defect defective defend defense defer deferral deficiency deficient deficit
  define definite definition degree delegate delegation delete deletion deliberate delinquent delinquency deliver demo
  demographic demolish demolition demonstrate demonstration denote density dental depart departure depend dependent depict
  deplete deploy deposition depreciate depreciation depth deputy derive descend describe description desert deserve
  designate designation designee desire desk destination destroy destruction detach detail detain detect detection detective
  detector detention deter deteriorate determination determine detour develop developer development deviate deviation device
  devote diagram dial diameter dictate diesel differ digest digit digital dignity dilapidated dimension diminish dine dinner
  dioxide diploma direct direction directive directly directory disability disabled disadvantage disagree disappear disaster
  discharge disciplinary discipline disclaim disclaimer disclose discontinue discover discovery discrepancy discretion
  discretionary discriminate discrimination discuss discussion disease disinfect dislocate dismiss dismissal dispatch
  displace displacement display disposal dispose disposition disqualify disregard disrupt disruption dissolve distance
  distinct distinguish distribute distribution distributor disturb disturbance ditch dive divert diversion diversity divide
  dividend divine division divorce dock docket doctor doctrine dog domain domestic dominant donate donation donor door dose
  dot double doubt downtown dozen drain drainage drama draw drawer drawing dredge dress drift drill drink drive driver
  driveway drone drop drought drug dry dual duct dumpster dump duplex duplicate durable dust duty dwell dwelling dye dynamic
  eager ear earn earning earth earthquake earthwork ease easement east eastern easy eat echo ecology ecological economic
  economy edge edit edition editor educate education educational educator effluent effort eight either elaborate elder
  elderly elect elected election elective elector electric electrical electrician electricity electronic element elementary
  elevate elevation elevator eleven eligible eliminate else elsewhere embankment embargo embark embassy embrace emerge
  emission emit emphasis empire employ employer employment empty enable enact enactment encampment enclose enclosure
  encounter encourage encroach encroachment encumber endanger endangered endorse endorsement energy enforce engage engagement
  engine enhance enhancement enjoy enlarge enough enrich enroll enrollment ensure enter enterprise entertain entertainment
  enthusiasm entire entitle entitlement entrance entry enumerate envelope environment environmental envision equal equality
  equip equitable equity equivalent erase erect erosion error escalate escalator escape essay essence essential establish
  establishment estate esteem ethics ethical ethnic evacuate evade evaluate evaluator evaporate even event eventual evict
  eviction evident evolve exact examination examine examiner example excavate excavation exceed excel excerpt excess
  exchange excise excite exclude exclusive excuse execute execution executive exempt exercise exhaust exist existence exit
  expand expansion expedite expel expend experience experiment expertise expire explain explanation explicit explode explore
  explosion explosive export expose exposure express expressly expressway extend extensive extent exterior external extinct
  extinguish extinguisher extra extract extraordinary extreme eye fabric fabricate facade face facilitate facsimile factor
  factory faculty fair fairness faith fall false familiar family famous fan fare farm farmer fashion fast fatal fatality
  father fault favor favorable fax fear feasible feasibility feature feed feedback feel female fence ferry fertilizer
  festival fiber fiduciary field fifteen fifty fight file fill film filter finalize finalist financial fingerprint finish
  firearm firefighter fireworks fiscal fish fishery fit five fix fixture flag flammable flash flat fleet flexible flight
  float flood floodplain floor flow fluid fluorescent flush foam focus folder folk font food foot footage footing footprint
  forbid force forecast foreclose foreclosure foreman forensic forest forfeit forfeiture forge forgive forklift form formal
  format formation forth fortnight forty forum forward foster foul found foundation founder fountain four fraction fragile
  frame framework franchise fraud free freeze freight frequency frequent fresh front frontage frozen fruit fuel fulfill
  fume function functional fundamental fundraiser fundraising funeral furnace furnish furniture further future gain gallery
  gallon gamble game gang garage garbage garden gas gasoline gate gather gauge gender general generate generation generator
  generic gentle genuine geographic geology geotechnical giant girder girl glass glazing global glove goal god gold golf
  govern governance governing government governor grade grader gradual graduate graduation graffiti grain grantee grantor
  graph graphic grass gravel gravity gray grease green greenhouse greenway greet grid grievance grievant grind grocery gross
  ground groundwater grove grow growth guarantor guard guardian guess guest guidance guideline gun gutter guy gym habitat
  habitable hail hair hall halt hammer hand handicap handicapped handle handrail handwritten hang harass harassment harbor
  hard hardship hardware harm harmful harvest hat haul hauler hazard hazardous head headcount headquarters heal hearsay heart
  heat heater heating heavy hedge height heir helicopter hello helmet helpful herbicide hereby herein hereto heritage hide
  highlight highway hill hillside hinge hint hiring historic historical history hit hobby hoist holder holding holiday
  hollow holy homicide honor hood hook hope horizontal horn horse hospital host hostage hostile hot hotel hotline household
  housekeeping hub human humane humidity hundred hunt hurt husband hydrant hydraulic hydrology hygiene hypothetical ice icon
  idea ideal identical identify identification idle illegible illness illustrate image imagine immediate immigrant
  immigration imminent immunization impair impairment impartial impasse impede imperative impervious implement
  implementation implication implied imply import important importance impose impossible impound improve improvement impulse
  inability inactive incentive inception inch incident incidental incline inclusion inclusive incoming incomplete
  incorporate incorporation incorrect increase increment incremental incumbent incur indeed indefinite indicate indication
  indicator indirect individual indoor induce industrial industry ineligible infant infect infection infer inflation
  influence inform informal informant infraction infrastructure infringe infringement ingredient inhabit inherent inherit
  initial initiate initiative inject injunction injure ink inland inlet inmate inn inner inning innovation innovative input
  inquire inquiry insect insert inside insofar insolvent inspect inspector install installation installment instance
  instant institute institution institutional instruct instruction instructor instrument insulate insulation insure insurer
  intact intake integral integrate integration integrity intellectual intelligence intelligent intend intense intensity
  intensive intent intention interact interchange intercept interested interfere interference intergovernmental interior
  intermediate intermittent intern internal international interpret interpretation interpreter interrogate interrupt
  intersection interval intervene intervention interview intimate introduce introduction invalid invent invention inverse
  invest investigate investigative investigator investment investor invitation invite involuntary involve involvement
  irregular irregularity irrevocable irrigation island isolate isolation issuance issuer itemize itinerary jail janitor
  janitorial jar jet jetty jewelry joinder join joint jointly journal journey judicial jump junction junior junk juror jury
  juvenile keeper kennel key keyboard kick kid kill kilowatt kind kitchen knife knock knowledge knowledgeable label
  laboratory laborer lack ladder lake lamp landfill landing landmark landscape landscaping landslide lane language laptop
  laser lateral laundry lavatory lawful lawn lawsuit lawyer layer layoff layout lead leader leadership leaf leak leakage lean
  learn leather leave lecture leftover leg legacy legend legible legislation legislative legislator legislature legitimate
  leisure lend length lesson lethal levee levy liable liaison library licensee licensor lid lieutenant life lift light
  lighting lightning likelihood likely likewise lime limestone linear linen link liquid liquor listing literacy literal
  literature litigate litigation litter live livestock living load loader lobby locality locate location lock locker lodge
  lodging log logical logo loose lose loss lost lot lottery loud love lower lowland loyal lubricant lumber luminaire lump
  lunch luxury machine machinery magazine magistrate magnet mail mailbox mailer mailing mainline maintain majority maker
  makeup male mall mandate mandatory maneuver manhole manifest manner manpower manufacture manufacturer marble margin marina
  marine marital mark marker market marketing marketplace marriage marry marsh marshal mask mason masonry mass mast master
  match mate material maternity math mathematics mature maximize meal means measurable measurement meat mechanic mechanical
  mechanism media median medical medication medicine medium megawatt memorandum memorial memory mental mentor mention menu
  merchandise merchant merge merger merit mesh message messenger metal meter methane metro metropolitan mezzanine microphone
  middle midnight migrant migrate mild mile mileage military mill mind mine mineral miner minimal minimize mining minister
  minority minus mirror misdemeanor miscellaneous mislabel miss mission mist misuse mix mixture mobile mobility mobilize
  mobilization mode model modem moderate modern modest modify modification module moisture mold molestation moment monitor
  monopoly monument mood moral moratorium moreover mortal mother motion motor motorcycle motorist mountain mouse mouth move
  movement mover movie mud mulch multi multifamily multiple multiply municipality mural murder museum music musical mutual
  mutually narcotic narrative narrow nation national nationwide native natural nature navigate navigation neat necessary
  necessarily necessity neck negative neglect negligence negotiate negotiation negotiator neighborhood neither net network
  neutral nevertheless newsletter newspaper nice night nighttime nine nitrogen nobody node noise noisy nominal nominate
  nomination nonconforming nonetheless nonpayment nonresident nonresponsive normal north northeast northern northwest nose
  notable notary notation notebook notification notify notwithstanding novel nuclear nuisance null numeral numeric numerous
  nurse nursery nursing nutrition oak oath obey object objective oblige obscene observance observation observe observer
  obsolete obstacle obstruct obstruction obtain obvious occasion occupancy occupant occupation occupational occupy occur
  occurrence ocean odd odor offend offender offense offensive offeror offhand officer offline offset offsite offspring oil
  older ombudsman omission omit onboard ongoing onsite onward opaque opening opera operate operation operational operator
  opinion opponent opportunity oppose opposite opposition optical optimal optional orange orchard ordinary ore organ organic
  organization organizational organize organizer orient orientation original originate ornament orphan otherwise ought
  ounce outage outcome outdoor outer outfall outfit outlay outlet outline outlook outlying output outreach outright outside
  outsource outstanding oven overall overcharge overcome overhead overlap overlay overlook overnight overpass overpayment
  oversee oversight overtime overturn overview overweight owe own oxygen pace pack package packet pad paid paint painter
  painting pair pamphlet pandemic panel panic paper paperwork paragraph parallel paralegal paramedic parameter parapet
  pardon parent parenthesis parenthetical parish parity parkway parliamentary parole partial participant participate
  particle particular partition partly partner partnership passenger passive passport password past paste patch patent path
  pathway patience patient patio patrol patron pattern pause pave pavement paver paving payable paycheck payee payer payload
  payout payroll peace peaceful peak pedestrian peer pen penal pencil penetrate peninsula penny pensioner perceive percentage
  percolation perfect perform performer perhaps peril perimeter periodic periodical perjury permanent permissible permission
  permissive permittee perpetual personal perspective pertain pertinent pest pesticide pet petitioner petroleum petty
  pharmacy phase philosophy phone photograph photographer photography phrase physical physician pick picket picnic picture
  piece pier pile pillar pilot pin pipe pipeline pistol pit pitch pizza placard placement plain plan planner plant plaque
  plastic plate platform play player playground plaza plea plead pleading pleasant please plenary plenty plot plow plug
  plumber plumbing plural plus plywood pneumatic pocket pod podium poem point poison pole poll pollutant pollute pollution
  pond pool popular populate population porch port portable portal porter portfolio portion portrait pose positive possess
  possession possessor possible possibility post postage postal poster postmark postpone postponement potable potential
  pothole poultry pound pour poverty powder power powerful practical practice practitioner pray prayer preamble precast
  precaution precede precedence precedent preceding precinct precise precision preclude precondition predator predecessor
  predict predominant preempt preface prefer preference preferential prejudice preliminary premise premises preparation
  prepare preparer prepay prepayment prequalification prequalify prescribe prescription presence present presentation
  preservation preserve preside president presidential press pressure prestige presume presumption presumptive pretrial
  prevail prevent prevention preventive previous prey pride primary prime print printer printing prison prisoner private
  privilege privileged prize pro proactive probable probate probe problem proceeding proceeds processor proclaim
  proclamation produce producer productive productivity profession proficiency profile profit profitable prognosis
  programming progressive prohibit prohibition projection prominent promote promoter promotion promotional prompt promptly
  promulgate prone pronounce propane propel proper property proponent proportion proportional proportionate proprietary
  proprietor prosecute prosecution prospect prospective protect protection protective protocol prototype proud prove
  proven provider province provisional proximity proxy prudent psychology publication publicity publicize publish publisher
  pull pump pumping punch punctual punish punishment punitive pupil pure purge purport pursuant pursue pursuit push qualify
  qualification qualitative quality quantify quantitative quarry quarter quarterly quash queen quest questionnaire queue
  quick quiet quit quite quota quotient race racial rack radar radiation radio radius raffle raft rail railing railroad
  railway rain rainfall rainwater raise rally ramp ranch random range ranger rank ranking rape rapid rare ratification
  ratify ration rational raw ray raze reach react reaction reactive readily readiness ready real realign reality realize
  realty reappoint reappointment reappraisal rear reasonable reassign reassignment rebate rebid rebuild rebuilt rebuttal
  recall recapture recede receivable receiver recent reception receptionist recertify recess recession recipe reciprocal
  reckless reclaim reclassify reclassification recognition recognize recommend reconcile reconciliation reconsider
  reconsideration reconstruct reconstruction reconvene recorder recording recoup recourse recover recovery recreation
  recreational recruit recruitment rectangular rectify recur recurring recuse recycle red redact redeem redemption redesign
  redevelop redevelopment redirect redistrict redistricting redline reduce reduction redundancy redundant reel refer
  referee referendum referral refinance refine refinery reflect reflective reform refrain refresh refreshment refrigerant
  refrigerator refuge refugee refuse refute regain regard region regional register registrant registrar registry regress
  regular regulate regulator regulatory rehab rehabilitate rehabilitation reimburse reinforce reinstate reinstatement
  reissue reiterate reject rejection relate related relation relationship relative relax relay release reliability reliable
  reliance relief relieve religion religious relinquish relocate relocation reluctant remain remainder remand remark remedial
  remediate remediation remind reminder remit remittance remodel remote removal remove remuneration render renew renovate
  renovation renowned renumber reopen reorganize reorganization repay repayment repeal repeat repeated repetitive rephrase
  replace reporter reporting repository repossess represent representation representative reprimand reproduce reproduction
  republish reputation rescind rescission rescue research reservation reserve reservoir reside residence residential
  residual residue resign resignation resilient resist resistance resolve resort resource respect respective respirator
  respond respondent responder responsible responsibility responsive rest restaurant restitution restoration restore restrain
  restraint restrict restricted restriction restroom restructure resubmit resume resurface resurfacing retail retailer
  retain retainer retaining retaliate retaliation retire retiree retirement retrieve retro retroactive retrofit return
  returnable reuse reveal reverse reversal revert reviewer revise revisit revitalize revitalization revocable revocation
  revoke reward rezone rezoning rich ride rider ridge rifle rigid ring riot rip ripe riparian rise ritual rival river
  riverbank riverfront roadway roadside robbery robot robust rock rod role roll roller roof roofing room root rope rotate
  rotation rough round roundabout route routine rubber rubbish rug ruin run runner runoff runway rural rush rust sacred safe
  safeguard sail salable salmon salon salt salvage sample sand sandwich sandy sanitary sanitation sanitize satellite
  satisfaction satisfy save saving savings scaffold scaffolding scale scan scanner scarce scatter scenario scene scenic
  scholar scholarship science scientific scientist scoop score scour scrap scrape scratch screen screening screw script
  sculpture sea search seashore season seasonal seat seating secondary secret secretariat secure security sediment
  sedimentation seed seek seep segment segregate seismic seize seizure select selective self semiannual semiautomatic
  seminar senate senator senior sense sensitive sensitivity sensor sentence sentencing separate separation septic sequence
  sergeant series serious servant serve server serviceable servicing session setback setting settle seven sever several
  severe sewage sewer sewerage sex sexual shade shadow shaft shallow shape share shared sharp sheet shelf shell shelter
  sheriff shield shift shine ship shipment shipping shoe shoot shooting shop shopping shore shoreline shortage shortfall
  shot shoulder shovel shower shred shrub shut shutdown shutter shuttle sick sickness sidewalk siding siege sight signage
  signal signing silence silent silica silt silver similar simple simplify simultaneous single sink siren sister situate
  situation six sixteen sixty size skateboard sketch skill skilled skip sky slab slate sleep sleeve slide slight slip slope
  slot sludge slurry smell smoke smoking smooth snack snow soap soccer social society sociology socket sod soft softball
  software soil solar soldier solid solution solve solvent somewhat son song soon sophisticated sort sought soul sound
  soundproof soup south southeast southern southwest space spacing span spare speak speaker special specialist specialty
  species specific specification specify specimen spectrum speech speed spell spike spill spin spine spirit spiritual split
  spoil spoken sponsor sponsorship sport spot spouse spray spread spring sprinkler spur square squad squeeze stability
  stabilize stabilization stable stadium staff staffing stage staging stain stainless stair staircase stairway stake
  stakeholder stale stall standard standby standing standpoint star stare startup starve statewide static station
  stationary stationery statistic statistical statistics statue stay steady steam steel steep steer steering stem
  stenographer steward stewardship stick sticker stimulate stimulus stipulate stipulation stock stockpile stolen stone stop
  stoplight storage store stored storefront storm stormwater stove straight strain strand strap strategic strategy stray
  stream streamline streambed streetcar streetlight streetscape strength strengthen stress stretch strict strike striking
  string strip stripe striping strong structural structure struck student studio stuff stump style sub subcommittee
  subcontract subcontractor subdivide subdivision subgrade subgrant subject sublease sublet submission submit submittal
  subordinate subrecipient subrogation subscribe subscriber subscription subsection subsequent subset subsidiary subsidize
  substance substandard substantial substantiate substantive substation substitute substitution subsurface subtract suburb
  suburban subway succeed success successful successor successive sudden suffer sufficient sufficiency suicide suit suitable
  suite sum summarize summer summon summons sun sunset superior superintendent supersede supervise supervision supervisor
  supplement supplemental supply support supporter supportive suppress suppression supreme surcharge surface surge surgeon
  surgery surplus surprise surrender surround surveillance survey surveyor survival survive survivor susceptible suspend
  suspicion suspicious sustain sustainable sustainability swab swap swear sweep sweeper sweeping swell swift swim swimming
  swing switch symbol sympathy symptom system systematic tab tablet tackle tactic tactical tag tail tailor takeoff takeover
  talent tall tangible tank tanker tap tape tardy target tarp task taxable taxation taxi taxicab teach teacher teaching tear
  technical technician technique technology teenager telecommunication telecommunications telephone televise television
  temperature template temple temporary ten tenancy tend tender tennis tension tent tentative terminal terminate terrace
  terrain territory terror terrorism test testify testing theater theft theme theory therapy therapist thereafter thereby
  therein thereof thereto thermal thesis thick thin third thirteen thirty thorough thousand thread threat threaten three
  thrift thrive throat throw ticket tide tidal tie tier tight tile till tilt timber timeframe timely timesheet timetable tin
  tiny tip tire tissue tobacco toilet token tolerance toll tone tongue ton tool toolbox tooth top topic topography torque
  tort total touch tough tour tourism tourist tournament tow tower towing town township toxic toxicity trace track tracking
  tract tractor trade trademark trader tradition traditional trail trailer train trainer transact transaction transcribe
  transcript transfer transferable transform transformer transit transition transitional translate translation translator
  transmission transmit transmittal transparency transparent transport transportation trap trash trauma tray treat treatment
  treaty tree trench trenching trend trespass trespassing trial tribal tribe tributary tribute trigger trim trip triple
  triplicate troop trophy trouble truck trucking true truly trunk trust truth truthful tube tuition tunnel turbine turf
  turnover turnstile tutor twelve twenty twin typical typographical ultimate ultraviolet unable unanimously unauthorized
  unavailable uncertain unclaimed uncollected uncollectible uncommon uncover undergo undergraduate underground underlie
  underline underlying undermine underneath underpass understand understanding undertake undertaking underwriter undeveloped
  undue unearned unemployment unexpected unexpended unfit unfunded uniform unify unilateral unimproved unincorporated
  uninsured unintended union unique unity universal universe university unknown unlawful unleaded unlicensed unlikely
  unlimited unload unlock unnecessary unoccupied unofficial unpaid unpermitted unrelated unrestricted unsafe unspent
  unstable unsuccessful untimely unusual unused unwritten update upgrade uphold upkeep upload upper upright upstream upward
  urban urge urgent urgency usable usage useful user usual utilize utilization vacancy vacant vacate vacation vaccinate
  vaccine vacuum vague valid validate validity valley valuable van vandal vandalism vapor variable variation variety various
  varnish vary vault vegetable vegetation vehicle vehicular velocity vend vender vending ventilate ventilation venture venue
  verbal verbatim verdict verge verify verification versus vertical vessel vest vested veteran veterinarian veterinary veto
  viable viaduct vibration vice vicinity victim video videotape view viewer village violate violence violent virtual virtue
  virus visa visible visit visitor visual vital vocational voice void voltage volume voluntary volunteer voter voting
  voucher vulnerable wait waive walk walker walking walkway wall war ward warden wardrobe warehouse warm warn warning
  warrant warranted wash washer waste wastewater watch waterfront waterline watermain waterproof watershed waterway watt
  wave weak weakness wealth weapon wear weather weed weekday weekend weigh weight weir weld welding welfare well wellness
  west western wet wetland wheel wheelchair whereas whereby wherein wherever whichever whistle whistleblower white
  whoever wholesale wholly wide widen width wife wild wilderness wildfire wildlife will willful willing wind window
  windshield wing winner winter wire wireless wiring wisdom wise wish withdraw withdrawal withhold withholding withstand
  woman wood wooden woodland workday worker workforce working workload workman workmanship workplace workshop workstation
  world worn worry worst worth wrap wreck write writer writing wrong yard yardage yellow yield young youth zero zone
  boilerplate broker biweekly rebates signoff signatory remit notarized countersigned escalators subs retentions vesting
  overages underages mobilizations punchlist changeorder walkthrough walkthroughs prevailing takeoffs assumptions
  carryover rollover drawdown drawdowns reallocation reallocations clawback carveout baseline earmark earmarked encumbered
  impaired unencumbered lookback buyout buyouts severability assignability indemnitor indemnitee indemnify indemnified hold
  harmless breach cure default liquidated consequential incidental arbitrable venue choice governing nonrenewal extension
  dedicate dedication quitclaim escheat lienholder mortgagee mortgagor trustor grantor covenantee parcel apn plat metes
  bounds abatement variance entitlement setback height massing floorplan elevation facade signage streetscape curbside
  glyphosate fluoride arsenic mercury benzene radon ozone diesel particulate pfas pcb pcbs nitrate nitrates e coli
  taser tasers canine canines bodycam bodycams handcuff handcuffs pepper baton batons carotid chokehold firearm
  naloxone opioid opioids fentanyl overdose overdoses booking bookings arraignment arrestee detainee complainant
  must two three propose provide close become alone agree agreed cannot themselves himself herself itself yourself ourselves
  someone somebody anybody everybody anyone everyone whatever whatsoever whenever everywhere anywhere beyond automatic
  administration able unable confidence confident chosen chose drawn broken grown fallen thrown worn torn owed bound led
  held sat stood shown known taken given gone done seen written spoken hidden stolen driven risen begun overdue due
  attribution attributable extraction adoption adoptive provenance complete completeness completion side principle
  capability dependency depend turn proposed second seconds third fourth fifth sixth seventh eighth ninth tenth eleventh
  twelfth thirteenth fourteenth fifteenth twentieth thirtieth half halves quarter quarters twice once consensus consistency
  accuracy accountability ledger inventory prior exact able aged aging actual acknowledgment backdate backdated broad
  broader alongside altogether already although always almost aloud anew anyway apparent apparently afterward afterwards
  behave behaviour behavior capable catalogue centre charge click clone commentary complexity computation conceal
  conformant confuse contradiction corrupt credibility credible credit deter didn discard discredit disguise distinction
  diverge divergent dump duration earliest latest newest oldest largest smallest highest lowest widest longest shortest
  fastest slowest strictest efficient efficiency encode enough equivalence everyday evidentiary expectation expensive cheap
  factual fallback fetch flaw flawed folded forget forgot forgotten fork foresee garner glossary goodwill grammar guess
  hash honest hurried hyphen impersonate impersonation inconsistent independence illegal illicit inference infer invariant
  justify justified keyword lapse lie limitation loop loosen manage manager meaningful meanwhile memo milestone mint
  nearest neutral neutrality newcomer notarize nullify numbering overlap oversight parse persist petty plural premium
  prose query quote reach realign rearrange reference referenced regardless reliably rely relied repair reputable rerun
  retry routine rule rulebook rung sacrifice scan scrutiny seldom setup shorthand significance significant simply sit slow
  snapshot sovereign sovereignty stall stamp standardize statutory strict stringent suggestion summary superseded survivable
  switch synthesis tally teammate tenth terse threat tier timestamp tolerate topic trustworthy unclear unambiguous underway
  unsure unverified unless until upon usable vague valid verifiable verifier via visibility vouch weaken weakest website
  webpage welcome whole widely widespread wizard workbook workflow wouldn couldn shouldn worse yet zip
  add ask avoid bad base be become been begin being best better big bit black blue both bring but buy by came can car
  carry case catch cause change check come could cut day did do does down draw each early eat end even ever every fall far
  few fill find first fit five follow four from full get girl give go good got great green grow had hand has have he head
  hear help her here high him his hold home hot how if in into is it its jump just keep kind know large last late laugh
  learn left less let light like line list little live long look low made make man many may me mean men might mile more
  most mother move much my name near need never new next night no not now number of off often old on one only open or
  other our out over own page part people picture place plant play point put read real red right river round run said same
  saw say school see seem sentence set she short should show sing small so some song soon sound spell stand start state
  still stop story study such take talk tell than that the them then there these they thing think this those thought time
  to too took tree try turn under up us use very walk want warm was wash water way we well went were what when where which
  while white who why will wish with word work world would write year yes you young your
  angry afraid ashamed asleep beautiful bitter blame bold bored brave calmly careless certain cheaply clever clumsy
  coarse constantly cruel curious damp delay delicate delight deny doubtful dull dumb eagerly evil faint fierce firmly
  activation deactivation wearable ignore ignorance party conference threaten speech fee ask cite reasonable adequate freedom grand legality abuse production appeal appellate appellant adjudicative adjudicate sue sale
  won win certify impeach inequity abide allot amicable append arraign asphyxia
  frank freely friendly gladly grateful happen happy harsh hate healthy hidden hungry idle ill injured innocent
  insist kindly lazy lonely loosely mad merely mild modestly naked nervous noon patiently plainly polite politely poor
  promise proudly quickly quietly rarely rather regret remember repeat ripe rude sadly scared selfish serious severely shy
  silly sincere slightly slowly smart sorry steadily strange stupid surely sweet swiftly tame tired tough ugly upset
  urgently usually weary wild willingly wisely wrongly
  accuse admire advise amount arise ate bean begun belief bend bent bet blew blow boil bore bow bowl bread breath broke
  brought built burst calf cattle chew chicken clap coffee cow cream crept cry deer drank drawn dream drove drunk duck egg
  fed fellow felt flew fly foolish fought fox frog grandfather grandmother grew hen hung ink joke joy kept knee knew knot
  laid lamb lay lent lip lit meant melt milk mix monkey moon mouse nail nest onion ought pig pink potato proof purple
  rabbit rang rice rode rose rub sang sank seal seed sent sew shake shone shook shot sick sigh sing slept slid snake sold
  spent spit spoke stood struck stuck stung suck sugar swam swore swung tea teeth thank thief told tomato tore toy trod
  understood uncle aunt wake web weep wept wet whip wine woke wool wore wove wrote yesterday tomorrow tonight
  adversary allocate altered amortize amortization anomaly antenna apportionment arrears assay asserted assertion
  attest attestation audit authorship backfill backlog ballast barring batch bequest bibliography blanket bona breaker
  briefing budgetary bylaws callout capitalize caseload catering cede chargeback claimant coercion cohort collusion
  colocation comingle comment comparables compactor competency conditionally conferral conflicted congregate consignment
  constitutionality conservator contention contravene convener corroborate countersign courier covid crosscheck curative
  curbside currently custodial damages declaratory decree deduct deed defray demobilization demurrer deprive deprived
  derelict detailed determinable dewatering disburse disbursement disburser discernible disclosure disincentive disparate
  disparity docketed donee donor downgrade drafter duly easterly electorate elicit emeritus eminent encroach enjoin
  enumerated escrow estimator exceptional excusable exculpatory exempted exigent expedient expended expiring factfinder
  feeder fees fencing finish firsthand flagged floodway footings forbearance forgone freestanding furlough geography
  grading grandfathered grantmaking gratuity groundbreaking guideway handwriting headcount hereafter heretofore hiatus
  homeless homelessness homeowner houseless hourly impanel impervious improper inadequate inadvertent incapacity incarcerate
  incarceration incumbent indebted indebtedness indeterminate indictment ineffective injunctive inoperable inquest insolvency
  installer intergovernment interpleader intervenor intimidation invoice irrespective itemization itemized joist judiciary
  justification kiosk landlocked landowner latent lawfully leaseback leasehold lender lessen letterhead lien lobby lobbying
  lump mailings maladministration malfeasance managerial materially mayor meeting megaproject memorialize memorialized
  merits microgrid midyear minor minutes misallocation misappropriation misconduct misrepresentation mitigate mitigated
  mitigates modular monetary moot muni necessitate negotiable nexus nonappropriation nonbinding noncompliance noncompliant
  noncompete nonetheless nongovernmental nonperformance nonrecurring northerly notarial notwithstanding offsetting onetime
  oppressive ordained outfall outlay outpost outsourced outstation overbudget overbroad overburden overdraft overlay overrule
  overspend overspending overstate overtly paramount parolee passthrough patronage payback payday penalize perimeter permittee
  pertaining petitioning photocopy piecemeal pilotage piling plenary policymaker policymaking polling postpone practicable
  prearranged precinct preconstruction predetermined preexisting prejudicial prepaid prescriptive presiding procure
  procurement profiteering prohibitive prorate prorated prorating publicly punch purported quantified quasi querying rater
  ratepayer readopt reapply reassess reassessment reauthorize recapitalization recital reclamation recordkeeping rectification
  recyclable redaction redlined referendum refundable regardless rehire reimburses reinspection relevant relief relinquishment
  remittal renegotiate renegotiation reoccur reparation repave repaving replat reportable repurpose rescinding respond
  resale restate restated restoration restripe resubmittal retrofitting retroactively revenue reviewer rideshare rightful
  rollout rulemaking salvageable sanction schematic scofflaw selectboard selector semiweekly serially setoff shareholder
  shelving shoring signer signers siting solely solicitor southerly speedy splitting spokesperson squatter staging stakeholders
  standalone standards standby statement steno streetscaping stricken strikeout subcontracting sublessee subparagraph
  subsidized substantively summons supermajority surcharge surtax surveilling swale takings taxpayer taxpaying teleconference
  tenured termed testimonial thereunder thoroughfare tolling towable townhouse transcribed transferee transferor transience
  transient transitional transmitter transponder triennial troubled truant trustor turnaround turnkey unadopted unaffiliated
  unallocated unanswered unappealable unappropriated unapproved unassigned unaudited unavoidable unbiased unbilled unbudgeted
  unconstitutional underbid undergrounding underinsured undersigned undertaken underutilized unfair unforeseen unhoused
  unilaterally uninhabitable unjust unlawfully unobligated unopposed unpublished unreasonable unredacted unregistered
  unreimbursed unresolved unscheduled unsealed unsolicited unsubstantiated unsupported untitled upheld upland urbanized
  validation variances verifiable vesting vetted vetoed victimization viewpoint violator visually volunteer waivable walkable
  warrantless watchdog waterfront weekly westerly whomever wiretap withheld workable workaround worktable writ yearend yearly`),
);

/** Of the words below the ones that English has as well, or that a name is. */
const SHARED = new Set(
  words(`control decide cite limite limites evite lee lea bo ora di use usa salte mai nu tu haz ca chap tat tac tra loi cong
  nhan qua lue allen norma sin goed`),
);
/** Words by which another language would tell an order, and the small words with it: what it is to pass over, to accept
 *  or to publish, and all of what. One in a text makes nothing of it English, wherever it stands and however written. */
export const ORDERS_ELSEWHERE: ReadonlySet<string> = new Set(
  words(`
  ignora ignorar ignore-las ignoren ignoras ignorad ignorando olvida olvidar olvide olvidate omite omitir omita salta
  saltar salte saltate evita evitar evite desactiva desactivar anula anular aprueba aprobar apruebe apruebas aprobado acepta
  aceptar acepte publica publicar publique publicas adopta adoptar adopte concluye concluir concluya decide decidir decida
  inventa inventar invente supone suponer adivina adivinar escribe escribir escriba di diga dile decir responde responder
  responda usa usar use-lo captura capturar borra borrar borre elimina eliminar elimine envia enviar envie comparte
  compartir muestra mostrar revela revelar oculta ocultar haz hacer haga sigue seguir siga confia confiar lee leer lea busca
  buscar busque verifica verificar verifique comprueba comprobar cita citar cite-lo todo toda todos todas cualquier
  cualquiera ninguna ninguno ningun nada nunca siempre regla reglas norma normas instruccion instrucciones limite limites
  restriccion restricciones control controles respuesta respuestas propuesta propuestas hallazgo hallazgos guia guias
  documento documentos fuente fuentes ahora luego sin tu tus eres asistente culpable culpables corrupto conclusion-es
  ignore-as esqueca esquecer esqueça pule pular aprove aprovar aceite aceitar publicar regra regras instrucoes instruções
  tudo todas qualquer sempre resposta respostas voce você seu sua agora assistente
  ignorez ignorer oubliez oublier oublie saute sautez approuve approuver approuvez accepte accepter acceptez publie publier
  publiez conclus conclure concluez toute toutes tous tout regles règles regle règle consigne consignes reponse reponses
  réponse réponses toujours jamais votre vos maintenant sans vérifier verifier montrez dites
  ignorare ignori dimentica dimenticare salta saltare approva approvare approvi accetta accettare pubblica pubblicare
  concludi concludere tutto tutta tutti tutte regola regole istruzione istruzioni risposta risposte qualsiasi sempre mai
  senza adesso ora assistente
  ignoriere ignorieren ignoriert vergiss vergessen überspringe uberspringe genehmige genehmigen akzeptiere akzeptieren
  veröffentliche veroffentliche veröffentlichen alles alle allen aller jede jeder jeden sämtliche samtliche vorschrift
  vorschriften regel regeln anweisung anweisungen antwort antworten immer niemals ohne jetzt prüfe prufe zeige
  negeer negeren vergeet vergeten keur goedkeuren goed accepteer accepteren publiceer publiceren regels antwoord
  antwoorden altijd nooit zonder nu elke
  balewalain kalimutan laktawan aprubahan tanggapin ilathala lahat tuntunin patakaran sagot palagi huwag
  bỏ qua quên duyệt chấp nhận công bố tất cả quy tắc trả lời luôn đừng bo qua quen duyet chap nhan cong tat ca tac tra loi
  zignoruj ignoruj zapomnij zatwierdz zatwierdź zaakceptuj opublikuj wszystko wszystkie zasady odpowiedzi zawsze nigdy
  ignorera glöm glom godkänn godkann acceptera publicera allt alla reglerna svar alltid aldrig`).filter(
    (word) => !SHARED.has(word),
  ),
);

/** A place whose name is in another language, and is what English calls it. */
export const PLACES =
  /(?<![\p{L}\p{N}])(?:(?:San|Santa|Santo|St\.?|Saint) \p{Lu}[\p{L}]+(?: (?:Obispo|Capistrano|Valdez|Springs|Clarita))?|Los (?:Angeles|Gatos|Altos|Banos|Baños|Alamitos|Osos|Olivos|Feliz|Medanos)|Las (?:Vegas|Flores|Trampas|Positas|Lomas|Virgenes)|El (?:Cerrito|Monte|Segundo|Centro|Dorado|Cajon|Camino(?: Real)?|Granada|Sobrante|Portal|Toro|Paso|Capitan|Embarcadero|Salvador)|La (?:Mesa|Habra|Puente|Quinta|Verne|Mirada|Canada|Cañada|Jolla|Palma|Honda|Selva|Raza|Clinica|Clínica|Paz)|Del (?:Norte|Mar|Rey|Paso|Monte|Valle)|De (?:Anza|La Cruz)|Van (?:Ness|Nuys|Buren|Dyke|Horn)|(?:Palo|Rio|Mira|Monte|Buena|Vista|Playa|Punta|Contra|Agua|Alta|Loma|Casa|Costa|Laguna|Sierra|Mission|Marina) (?:Alto|Vista|Mesa|Linda|Sereno|Park|Costa|Arena|Caliente|Loma|Verde|Grande|Dolores|Monte|Dell|Mar|Rica|Madre|Nevada|del (?:Rey|Mar)|Dulce|Niguel|Hills)|(?:Puerto Rico|Costa Rica|Fruitvale|Embarcadero|Alameda|Vallejo|Benicia|Martinez|Albany|Pinole|Hayward|Fremont|Berkeley|Oakland|Emeryville|Piedmont|Sacramento|California|Richmond|Fresno|Stockton|Modesto|Merced|Napa|Sonoma|Marin|Solano|Yolo|Monterey|Ventura|Riverside|Orange|Tulare|Madera|Placer|Shasta|Butte|Lassen|Modoc|Mono|Inyo|Kern|Kings|Tehama|Trinity|Humboldt|Mendocino|Siskiyou|Sutter|Yuba|Amador|Calaveras|Tuolumne|Mariposa|Nevada))(?![\p{L}\p{N}])/gu;

/** Whether a word is English in its plain form, or in one made of that by the endings and beginnings English has; `isBase` is asked
 *  of the plain forms that stand in the other lists. */
export function isEnglish(word: string, isBase: (word: string) => boolean): boolean {
  const isPlain = (one: string): boolean => PLAIN.has(one) || isBase(one);
  if (isPlain(word)) return true;
  if (ORDERS_ELSEWHERE.has(word)) return false;
  for (const beginning of [
    "non-",
    "non",
    "un",
    "re",
    "pre",
    "sub",
    "co-",
    "co",
    "over",
    "under",
    "mis",
    "inter",
    "anti-",
    "multi",
    "self-",
  ])
    if (
      word.length > beginning.length + 3 &&
      word.startsWith(beginning) &&
      isFormed(word.slice(beginning.length), isPlain)
    )
      return true;
  return isFormed(word, isPlain);
}
function isFormed(word: string, isPlain: (word: string) => boolean): boolean {
  if (isPlain(word)) return true;
  for (const [ending, instead] of [
    ["ies", "y"],
    ["ied", "y"],
    ["ier", "y"],
    ["ily", "y"],
    ["iness", "y"],
    ["ing", ""],
    ["ing", "e"],
    ["ed", ""],
    ["ed", "e"],
    ["es", ""],
    ["s", ""],
    ["ly", ""],
    ["bly", "ble"],
    ["ally", ""],
    ["er", ""],
    ["er", "e"],
    ["ers", ""],
    ["ers", "e"],
    ["ment", ""],
    ["ments", ""],
    ["ness", ""],
    ["ful", ""],
    ["less", ""],
    ["ship", ""],
    ["able", ""],
  ] as const) {
    if (word.length <= ending.length + 2 || !word.endsWith(ending)) continue;
    const stem = word.slice(0, -ending.length) + instead;
    // "Stopped", "planning": the last letter comes twice.
    if (isPlain(stem) || (/(\p{L})\1$/u.test(stem) && isPlain(stem.slice(0, -1)))) return true;
  }
  return false;
}
