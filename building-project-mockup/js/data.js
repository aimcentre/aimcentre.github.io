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
    majorDonations: { label: "Major donations", received: 92500, committed: 60000 },
    grants:         { label: "Grants",          received: 0,     committed: 0 },
    general:        { label: "One-time gifts",  received: 18600, committed: 0 }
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

  // Events to mark on the "Since launch" chart.
  milestones: {
    "2026-08": "Monthly Building-fund Donors program launched"
  },

  // Parts of the building that donors can sponsor. raised = received + committed.
  // Use cost: null to show "TBD" until there is an estimate; enter a number to show it.
  parts: [
    { name: "Building foundation",                cost: null, raised: 0,     icon: "fa-trowel-bricks",     naming: false },
    { name: "Building shell and structure",       cost: null, raised: 0,     icon: "fa-building",          naming: false },
    { name: "Main meditation and assembly hall",  cost: null, raised: 30000, icon: "fa-people-roof",       naming: true },
    { name: "Commercial kitchen",                 cost: null, raised: 68000, icon: "fa-kitchen-set",       naming: true },
    { name: "Washrooms and accessibility",        cost: null,  raised: 7000,  icon: "fa-wheelchair",        naming: true },
    { name: "Stage, classrooms, and sound", cost: null, raised: 22500, icon: "fa-microphone-lines",             naming: false },
    { name: "Landscaping and parking",            cost: null,  raised: 0,     icon: "fa-tree",              naming: false },
    { name: "Professional fees and permits",      cost: null,  raised: 0,     icon: "fa-compass-drafting",  naming: false },
    { name: "Contingency",                        cost: null,  raised: 0,     icon: "fa-shield-halved",     naming: false }
  ],

  grants: [
    // No grants have been applied for yet. Status: Planned, Submitted, Approved, Declined or Received.
    { funder: "Alberta Community Facility Enhancement Program (CFEP)", requested: 500000, status: "Planned", decision: "Not yet applied" },
    { funder: "Local community foundation (to be chosen)",            requested: 25000,  status: "Planned", decision: "Not yet applied" },
    { funder: "Enabling Accessibility Fund (federal)",                 requested: 75000,  status: "Planned", decision: "Not yet applied" }
  ],

  // Recognition tiers (names and thresholds are for the committee to decide).
  tiers: [
    { id: "foundation", name: "Foundation", min: 25000, note: "$25,000 and above" },
    { id: "pillar",     name: "Pillar",     min: 10000, note: "$10,000 to $24,999" },
    { id: "builder",    name: "Builder",    min: 5000,  note: "$5,000 to $9,999" },
    { id: "supporter",  name: "Supporter",  min: 0,     note: "Up to $4,999" }
  ],

  // Donors who agreed to be named. Amounts are never shown, only tiers.
  donors: [
    { name: "Donor Family A",                         tier: "foundation", type: "one-time", part: "Commercial kitchen" },
    { name: "Donor Family B",                         tier: "foundation", type: "committed" },
    { name: "In memory of a beloved mother",          tier: "pillar",     type: "tribute",  part: "Main meditation and assembly hall" },
    { name: "Donor C",                                tier: "pillar",     type: "one-time" },
    { name: "Donor Family D",                         tier: "builder",    type: "monthly" },
    { name: "Donor E",                                tier: "builder",    type: "one-time", part: "Stage, classrooms, and sound" },
    { name: "Donor Family F",                         tier: "builder",    type: "monthly" },
    { name: "Anonymous",                              tier: "builder",    type: "one-time" },
    { name: "Donor G",                                tier: "supporter",  type: "monthly" },
    { name: "Donor Family H",                         tier: "supporter",  type: "monthly" },
    { name: "In honour of our teachers",              tier: "supporter",  type: "tribute" },
    { name: "Donor I",                                tier: "supporter",  type: "one-time" },
    { name: "Donor Family J",                         tier: "supporter",  type: "monthly" },
    { name: "Anonymous",                              tier: "supporter",  type: "monthly" }
  ],

  // Promised but not yet received.
  commitments: [
    { who: "Donor Family B",                   what: "Foundation tier major donation, paid in installments", when: "2027 to 2028" },
    // The two monthly PAD rows are added by the page from the pad list above.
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
