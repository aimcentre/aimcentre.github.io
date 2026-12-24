/*
 * Sample data for the Community Hall mockup.
 * Every figure, name and date here is a PLACEHOLDER for committee review.
 * Change the numbers here and reload the page: the progress bar, chart,
 * stream totals, building parts and donor wall all update from this file.
 */
window.CAMPAIGN = {
  goal: 1200000,
  lastUpdated: "2026-12-15",

  // ABVA savings put towards the hall (to be confirmed by the treasurer).
  // The balance at launch, plus a monthly contribution from savings after that.
  launchMonth: "2026-06",
  openingSavings: 150000,
  savingsMonthly: 500,

  // Totals for each funding stream.
  // received  = money in the bank
  // committed = promised but not yet received (approved grants, pledges, future PAD payments)
  streams: {
    majorDonations: { label: "Major donations", received: 0, committed: 60000 },
    grants:         { label: "Grants",          received: 0,     committed: 0 },
    general:        { label: "One-time gifts",  received: 0, committed: 0 }
  },

  // Target completion month. Forecasts count money expected before this month.
  targetDate: "2030-01",

  // Three-year monthly PAD donors. Each one starts as a pledge (the month they sign up)
  // and is confirmed when the first payment is made. firstPayment after lastUpdated
  // means the pledge is not confirmed yet, and the date is when we expect it.
  // count = how many donors gave that amount in that month (default 1).
  // The page works out the PAD totals, the chart and the forecasts from this list.
  pad: {
    termMonths: 36,   // the commitment donors are asked for; the calculations run payments on to targetDate
    donors: [
      // August pledges: $2,000 a month, confirmed in September.
      { amount: 25,  count: 4,  pledged: "2026-08", firstPayment: "2026-09" },
      { amount: 50,  count: 8,  pledged: "2026-08", firstPayment: "2026-09" },
      { amount: 100, count: 15, pledged: "2026-08", firstPayment: "2026-09" },
      // September pledges: $850 a month. Two $100 donors paid a month late.
      { amount: 25,  count: 2,  pledged: "2026-09", firstPayment: "2026-10" },
      { amount: 50,  count: 4,  pledged: "2026-09", firstPayment: "2026-10" },
      { amount: 100, count: 4,  pledged: "2026-09", firstPayment: "2026-10" },
      { amount: 100, count: 2,  pledged: "2026-09", firstPayment: "2026-11" },
      // October pledges: $550 a month.
      { amount: 25,  count: 2,  pledged: "2026-10", firstPayment: "2026-11" },
      { amount: 50,  count: 2,  pledged: "2026-10", firstPayment: "2026-11" },
      { amount: 100, count: 4,  pledged: "2026-10", firstPayment: "2026-11" },
      // November pledges: $500 a month.
      { amount: 50,  count: 4,  pledged: "2026-11", firstPayment: "2026-12" },
      { amount: 100, count: 3,  pledged: "2026-11", firstPayment: "2026-12" },
      // December pledges: $750 a month, first payment expected in January.
      { amount: 25,  count: 2,  pledged: "2026-12", firstPayment: "2027-01" },
      { amount: 50,  count: 4,  pledged: "2026-12", firstPayment: "2027-01" },
      { amount: 100, count: 5,  pledged: "2026-12", firstPayment: "2027-01" }
    ]
  },

  // Donation tax credits, federal + Alberta (treasurer to confirm, and review each January).
  // The first $200 is per person per year, across all charities. Donors with income in the
  // top federal bracket can get more; the page describes "most Alberta donors".
  taxCredits: {
    year: 2026,
    threshold: 200,
    lowRate:  0.14 + 0.60,   // up to the threshold: federal 14% + Alberta 60%
    highRate: 0.29 + 0.21,   // above it: federal 29% + Alberta 21%
    exampleYearly: 1200      // the example in the FAQ
  },

  // Events to mark on the "Since launch" chart.
  milestones: {
    "2026-08": "Monthly Building-fund Donors program launched"
  },

  // Parts of the building that donors can sponsor. raised = received + committed.
  // Use cost: null to show "TBD" until there is an estimate; enter a number to show it.
  parts: [
    { name: "Building foundation",                cost: null, raised: 0,     icon: "fa-trowel-bricks",     naming: false },
    { name: "Building shell and structure",       cost: null, raised: 0,     icon: "fa-building",          naming: false },
    { name: "Roof",                               cost: null, raised: 0,     icon: "fa-house-chimney",     naming: false },
    { name: "Main meditation and assembly hall",  cost: null, raised: 30000, icon: "fa-people-roof",       naming: true },
    { name: "Commercial kitchen",                 cost: null, raised: 68000, icon: "fa-kitchen-set",       naming: true },
    { name: "Washrooms and accessibility",        cost: null,  raised: 7000,  icon: "fa-wheelchair",        naming: true },
    { name: "Stage",                              cost: null, raised: 7500,  icon: "fa-microphone-lines",  naming: false },
    { name: "Classrooms",                         cost: null, raised: 7500,  icon: "fa-chalkboard-user",   naming: false },
    { name: "Sounds",                             cost: null, raised: 7500,  icon: "fa-volume-high",       naming: false },
    { name: "Landscaping and parking",            cost: null,  raised: 0,     icon: "fa-tree",              naming: false },
    { name: "Professional fees and permits",      cost: null,  raised: 0,     icon: "fa-compass-drafting",  naming: false }
  ],

  // Recognition tiers, based on a donor's total gifts and commitments to the building
  // project over the 3-year campaign (names and thresholds are for the committee to decide).
  tiers: [
    { id: "cornerstone", name: "Cornerstone", min: 25000, note: "$25,000 and above" },
    { id: "pillar",     name: "Pillar",      min: 10000, note: "$10,000 to $24,999" },
    { id: "builder",    name: "Builder",     min: 5000,  note: "$5,000 to $9,999" },
    { id: "friend",     name: "Friend of the Hall", plural: "Friends of the Hall", min: 0,     note: "Up to $4,999" }
  ],

  // Donors who agreed to be named. Amounts are never shown. The tier is based on
  // each donor's total gifts and commitments to the building project over the
  // 3-year campaign. listing "name-only": the donor asked not to be tied to a tier,
  // so the name shows only when all tiers are shown.
  donors: [
    { name: "Donor Family A",                 tier: "cornerstone", type: "one-time", part: "Commercial kitchen" },
    { name: "Donor Family B",                 tier: "cornerstone", type: "committed" },
    { name: "Donor C",                        tier: "pillar",      type: "one-time", listing: "name-only" },
    { name: "In memory of a beloved mother",  tier: "pillar",      type: "tribute",  part: "Main meditation and assembly hall" },
    { name: "Donor Family K",                 tier: "pillar",      type: "monthly" },
    { name: "Donor Family D",                 tier: "builder",     type: "monthly" },
    { name: "Donor E",                        tier: "builder",     type: "one-time", part: "Classrooms" },
    { name: "Donor Family F",                 tier: "builder",     type: "monthly" },
    { name: "Donor L",                        tier: "builder",     type: "monthly",  listing: "name-only" },
    { name: "Anonymous",                      tier: "builder",     type: "one-time" },
    { name: "Donor G",                        tier: "friend",      type: "monthly" },
    { name: "Donor Family H",                 tier: "friend",      type: "monthly" },
    { name: "In honour of our teachers",      tier: "friend",      type: "tribute" },
    { name: "Donor I",                        tier: "friend",      type: "one-time" },
    { name: "Donor Family J",                 tier: "friend",      type: "monthly" },
    { name: "Donor M",                        tier: "friend",      type: "monthly" },
    { name: "Donor Family N",                 tier: "friend",      type: "monthly" },
    { name: "Donor O",                        tier: "friend",      type: "one-time" },
    { name: "Donor Family P",                 tier: "friend",      type: "monthly" },
    { name: "Donor Q",                        tier: "friend",      type: "monthly" },
    { name: "In memory of our grandparents",  tier: "friend",      type: "tribute" },
    { name: "Donor Family R",                 tier: "friend",      type: "monthly" },
    { name: "Donor S",                        tier: "friend",      type: "one-time" },
    { name: "Donor Family T",                 tier: "friend",      type: "monthly" },
    { name: "Donor U",                        tier: "friend",      type: "monthly" },
    { name: "Donor Family V",                 tier: "friend",      type: "monthly" },
    { name: "Donor W",                        tier: "friend",      type: "one-time" },
    { name: "Donor Family X",                 tier: "friend",      type: "monthly" },
    { name: "Anonymous",                      tier: "friend",      type: "monthly" },
    { name: "Anonymous",                      tier: "friend",      type: "one-time" }
  ],

  timeline: [
    { when: "Jun 2026",  title: "Project and fundraising launched",  status: "done" },
    { when: "Dec 2026",  title: "Concept design and 3D renderings",  status: "done" },
    { when: "2027",      title: "Grant applications submitted",      status: "current" },
    { when: "2027",      title: "Detailed drawings and development permit", status: "upcoming" },
    { when: "2027",      title: "Building permit and contractor selected",  status: "upcoming" },
    { when: "2028",      title: "Ground-breaking ceremony",          status: "upcoming" },
    { when: "2028 to 2029", title: "Construction",                   status: "upcoming" },
    { when: "Jan 2030",  title: "Target completion and opening",     status: "upcoming" }
  ],

  updates: [
    { date: "2026-12-15", title: "First look at our new hall", tag: "Design",
      text: "Our volunteer designer has shared the first 3D renderings of the hall and the kitchen. Thank you to everyone who gave feedback at the November meeting." },
    { date: "2026-11-20", title: "Monthly donations are growing", tag: "Fundraising",
      text: "More than 50 families now give every month as Monthly Building-fund Donors, and more have pledged to join in January." },
    { date: "2026-08-07", title: "Monthly Building-fund Donors program launched", tag: "Fundraising",
      text: "Families can now support the hall with a monthly gift for three years. The first families signed up in the first month." }
  ]
};
