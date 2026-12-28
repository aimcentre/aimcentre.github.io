/*
 * Program data for the homepage mockup.
 * Source: "AIMC 2027 Program and Event Calendar.pdf", with descriptions from programs.docx.
 * Every list on the page is worked out from this file. Edit it and reload.
 *
 * lang:  "en", "si", "both", or null when the documents don't say
 * place: "centre", "online", or the name of another venue
 * easy:  true when the source says no experience is needed
 */
window.AIMC = {
  // Used when today's date is outside 2027.
  defaultDate: "2027-01-04",
  year: 2027,

  // ---------- Weekly and biweekly programs (dates are calculated) ----------
  // dow: 0 = Sunday. nth: which ones in the month; leave out for every week.
  regular: [
    {
      id: "beginners", title: "Meditation for Beginners", kind: "meditation",
      dow: 1, when: "Every Monday", start: "19:00", end: "20:00",
      lang: "en", place: "centre",
      short: "Clear, guided instruction for newcomers, then a short discussion.",
      about: "Made for people who are new to meditation. Each session has step-by-step guided practice, followed by a short discussion of a related teaching. You don't need any experience.",
      easy: true,
      register: true, registerNote: "Register once, then come any Monday."
    },
    {
      id: "samma-ditti", title: "Samma Ditti Meditation Program", gloss: "Right view", kind: "meditation",
      dow: 6, when: "Every Saturday", start: "18:30", end: "20:30",
      lang: "si", place: "online",
      short: "Meditation practice and discussion based on the Four Foundations of Mindfulness.",
      about: "Meditation practice and discussion based on the Four Foundations of Mindfulness (Satara Satipaṭṭhāna), with an emphasis on bringing mindful awareness into daily life.",
      register: true, registerNote: "Register once to receive the Zoom link."
    },
    {
      id: "great-disciples", title: "The Great Disciples of the Buddha", kind: "study",
      dow: 3, nth: [2, 4], when: "2nd and 4th Wednesdays", start: "19:00", end: "20:00",
      lang: "en", place: "online",
      short: "The lives of the Buddha's leading students, and what we can learn from them.",
      about: "Stories and teachings from the lives of the Buddha's leading students: their wisdom, ethics, mindfulness and dedication, and how their example applies to life today."
    },
    {
      id: "ask-a-monk", title: "Ask a Buddhist Monk", kind: "study",
      dow: 6, nth: [2, 4], when: "2nd and 4th Saturdays", start: "09:00", end: "10:30",
      lang: "en", place: "online",
      short: "Bring any question about life, meditation or Buddhism to an open conversation.",
      about: "An open conversation with Ajahn Vineetha about life experiences, meditation practice and Buddhist teachings. Ask a question, or simply listen.",
      register: true, registerNote: "Register once to receive the Zoom link."
    },
    {
      id: "dhammapada", title: "Dhammapada Program", gloss: "Verses of the Buddha", kind: "study",
      dow: 3, nth: [1, 3], when: "1st and 3rd Wednesdays", start: "19:00", end: "21:00",
      lang: "si", place: "online",
      short: "A verse-by-verse study of one of the best-loved Buddhist texts.",
      about: "A systematic study of the Dhammapada, verse by verse, looking at meaning, key Pāli terms and context. Guided discussion connects each verse to everyday life."
    },
    {
      id: "vimansa", title: "Dhamma Vimansa", gloss: "Exploring the teachings", kind: "study",
      dow: 5, nth: [2, 4], when: "2nd and 4th Fridays", start: "19:00", end: "21:00",
      lang: "si", place: "online",
      short: "Raise questions and clear up doubts about the Buddha's teachings.",
      about: "An open opportunity to raise questions, clarify doubts and deepen your understanding, with explanations grounded in the original Pāli texts. Led by Venerable Omare Somissara Thero."
    },
    {
      id: "ogha", title: "Ogha Tharana Sutta Study", gloss: "Study of the Buddha's discourses", kind: "study",
      dow: 0, nth: [1, 3], when: "1st and 3rd Sundays", start: "18:30", end: "20:30",
      lang: "si", place: "online",
      short: "In-depth study of selected discourses, closely tied to meditation practice.",
      about: "An in-depth study of selected discourses (suttas) from the Pāli Canon, showing how they work together. Guided by the Four Foundations of Mindfulness, it links reading with practice.",
      register: true, registerNote: "Register once to receive the Zoom link and resources."
    }
  ],

  // ---------- Monthly programs (dates come from the events list below) ----------
  monthly: [
    {
      id: "retreat", slot: [6, 1], title: "One-Day Meditation Retreat", when: "First Saturday", start: "07:30", end: "17:30",
      lang: null, place: "centre", image: "images/outdoor-circle.jpg",
      alt: "A large circle of people sitting on the grass in meditation, with autumn trees behind them",
      short: "A full day away from screens and errands, given over to meditation.",
      about: "A full day dedicated to meditation practice at the centre, away from the demands of daily life."
    },
    {
      id: "guided", slot: [5, 3], title: "Guided Meditation Evening", when: "Third Friday", start: "19:00", end: "20:30",
      lang: null, place: "centre", image: "images/evening-meditation.jpg",
      alt: "People seated on cushions and chairs facing a teacher in the centre's meditation room",
      short: "An easy way to begin a practice, or to strengthen the one you have.",
      about: "An accessible evening session for anyone who wants to begin or strengthen a meditation practice."
    },
    {
      id: "sil", slot: [6, 3], title: "Day of Practice", gloss: "Sil program", when: "Third Saturday", start: "07:30", end: "17:30",
      lang: "both", place: "centre", image: "images/practice-day.jpg",
      alt: "Rows of people sitting on meditation cushions in a bright hall, seen from above",
      short: "A day lived simply and ethically, with meditation and teachings.",
      about: "A full-day program in a supportive setting. Participants observe a set of ethical commitments for the day (sīla, or precepts), with periods of meditation and teaching."
    }
  ],

  // ---------- Programs without fixed dates (Programs page only) ----------
  other: [
    {
      id: "personal", title: "Personal Introduction", when: "By arrangement", lang: "both", easy: true,
      short: "One-on-one time with a teacher, at your own pace.",
      about: "A gentle, practical introduction to the basics of meditation, shaped around your background, interests and experience. It gives you a clear foundation, and the confidence to join the group programs.",
      link: ["Email to arrange a time", "mailto:abbot@abva.org?subject=Personal%20introduction%20to%20meditation"], joinNote: "Or call 780-641-9795."
    },
    {
      id: "dhamma-school", title: "Sunday School", gloss: "Dhamma School", when: "Sundays",
      short: "Lessons and activities that help children live with kindness and good judgment.",
      about: "Children learn about the life of the Buddha, Buddhist culture and the core teachings through interactive lessons and guided activities suited to their age. The school is built on six values: compassion, acceptance, insight, interest, respect and virtue.",
      link: ["Visit the school's website", "https://dhammaschool.abva.org"]
    }
  ],

  // ---------- Programs page: sections, and which programs go in each ----------
  // events: which dated events (not monthly programs) are listed under the section
  groups: [
    { id: "meditation", nav: "Meditation", title: "Learn and practise meditation", image: "images/evening-meditation.jpg", alt: "People seated on cushions in the meditation hall, facing two monks and a Buddha statue",
      intro: "Guided practice in calming the mind (samatha) and seeing clearly (vipassanā), for beginners and experienced meditators.", items: ["beginners", "personal", "guided", "samma-ditti"] },
    { id: "retreats", nav: "Days and retreats", title: "Full days and retreats", image: "images/practice-day.jpg", alt: "Rows of people sitting on meditation cushions in a bright hall, seen from above",
      intro: "Step away from the usual pace for a day or longer.", items: ["retreat", "sil"], events: "retreat", eventsTitle: "Special programs coming up" },
    { id: "study", nav: "Study", title: "Study the teachings", image: "images/bhante-nanda.jpg", alt: "Bhante Nanda speaking at a lectern",
      intro: "Explore what the Buddha taught, ask questions, and see how it applies to daily life. All of these meet on Zoom, so you can join from anywhere.", items: ["ask-a-monk", "great-disciples", "dhammapada", "vimansa", "ogha"] },
    { id: "children", nav: "Children and youth", title: "Children and youth", image: "images/gardening-day.jpg", alt: "Young volunteers planting shrubs in the centre's garden",
      intro: "A friendly place for young people to grow in confidence and compassion.", items: ["dhamma-school"], events: "youth", eventsTitle: "Coming up for young people" }
  ],

  // ---------- Dated events from the 2027 calendar ----------
  // program: links an event to a monthly program above.
  // kind: "meditation", "study", "community" or "ceremony"
  events: [
    // January
    { date: "2027-01-01", start: "09:00", end: "10:00", title: "New Year Blessing Ceremony", kind: "ceremony" },
    { date: "2027-01-07", start: "19:00", end: "20:00", title: "Evening talk with Ven. Buthpitiye Samitha Thero", gloss: "Dhamma sermon", kind: "study", lang: "si" },
    { date: "2027-01-09", endDate: "2027-01-10", start: "09:00", end: "17:00", title: "Two-Day Meditation Retreat", group: "retreat", kind: "meditation", lang: "si", register: true, image: "images/evening-meditation.jpg",
      about: "Two days of meditation led by visiting teacher Ven. Buthpitiye Samitha Thero." },
    { date: "2027-01-14", start: "19:00", end: "20:00", title: "Evening talk with Ven. Buthpitiye Samitha Thero", gloss: "Dhamma sermon", kind: "study", lang: "si" },
    { date: "2027-01-16", program: "sil", gloss: "Duruthu Poya Sil Program" },
    { date: "2027-01-17", start: "18:00", end: "19:00", title: "Evening talk with Ven. Buthpitiye Samitha Thero", gloss: "Dhamma sermon", kind: "study", lang: "si" },
    { date: "2027-01-19", start: "19:00", end: "20:00", title: "Evening talk with Ven. Buthpitiye Samitha Thero", gloss: "Dhamma sermon", kind: "study", lang: "si" },
    // February
    { date: "2027-02-06", program: "retreat" },
    { date: "2027-02-20", program: "sil", gloss: "Navam Poya Sil Program" },
    // March
    { date: "2027-03-06", program: "retreat" },
    { date: "2027-03-14", start: "16:30", end: "18:30", title: "Annual General Meeting", gloss: "Alberta Buddhist Vihara Association", kind: "community" },
    { date: "2027-03-19", program: "guided" },
    { date: "2027-03-20", program: "sil", gloss: "Medin Poya Sil Program" },
    // April
    { date: "2027-04-03", program: "retreat" },
    { date: "2027-04-11", start: "08:15", end: "16:00", title: "Sri Lankan New Year Celebration", gloss: "Dhamma School", kind: "community", place: "Venue to be announced" },
    { date: "2027-04-16", program: "guided" },
    { date: "2027-04-17", program: "sil", gloss: "Bak Poya Sil Program" },
    { date: "2027-04-18", start: "19:00", end: "20:00", title: "New Year Blessings", gloss: "Pūjā", kind: "ceremony" },
    // May
    { date: "2027-05-08", start: "12:15", end: "14:00", title: "Community Blood Donation", gloss: "Organized by our youth association, ABYA", kind: "community", place: "Canadian Blood Services, Edmonton", register: true, image: "images/blood-donation.jpg",
      about: "Our yearly group donation in support of Canadian Blood Services, organized by our young members." },
    { date: "2027-05-16", start: "08:45", end: "13:30", title: "Children's Day of Practice", group: "youth", gloss: "Vesak Sil Program for Children", kind: "meditation", register: true, image: "images/outdoor-circle.jpg",
      about: "A morning of practice and teachings for children, in the season that marks the Buddha's birth and awakening." },
    { date: "2027-05-19", start: "18:00", end: "19:00", title: "Vesak Ceremony", gloss: "The Buddha's birth, awakening and passing", kind: "ceremony" },
    { date: "2027-05-21", program: "guided" },
    { date: "2027-05-22", program: "sil", gloss: "Vesak Poya Sil Program" },
    { date: "2027-05-23", endDate: "2027-05-30", timeText: "Evenings", title: "Vesak Season Evening Programs", kind: "study" },
    // June
    { date: "2027-06-05", program: "retreat" },
    { date: "2027-06-06", start: "13:30", end: "17:30", title: "Cleaning and Gardening Day", kind: "community" },
    { date: "2027-06-13", start: "17:00", end: "19:00", title: "Public Mindfulness Program", group: "retreat", kind: "meditation", tentative: true, register: true, image: "images/centre.jpg",
      about: "An introduction to mindfulness for the wider community." },
    { date: "2027-06-18", program: "guided" },
    { date: "2027-06-19", program: "sil", gloss: "Poson Poya Sil Program" },
    { date: "2027-06-26", start: "19:30", end: "22:30", title: "Poson Evening of Song and Shared Food", gloss: "Bhakthi Gee and Dansala", kind: "ceremony", place: "Devon Community Centre" },
    // July
    { date: "2027-07-03", program: "retreat" },
    { date: "2027-07-10", start: "09:00", end: "15:00", title: "Children's Summer Camp", group: "youth", kind: "community", tentative: true, register: true, image: "images/gardening-day.jpg",
      about: "A day of activities for children at the centre." },
    { date: "2027-07-11", start: "14:00", end: "16:00", title: "Rainy Season Robe Preparation", kind: "ceremony" },
    { date: "2027-07-16", program: "guided" },
    { date: "2027-07-17", start: "18:00", end: "22:00", title: "Rains Retreat Invitation Ceremony", gloss: "Start of the monks' three-month retreat", kind: "ceremony" },
    { date: "2027-07-24", program: "sil", gloss: "Esala Poya Sil Program" },
    // August
    { date: "2027-08-01", start: "07:30", end: "17:30", title: "Mindfulness Day for Youth", group: "youth", gloss: "With our youth association, ABYA", kind: "meditation", tentative: true, register: true, image: "images/gardening-day.jpg",
      about: "A day for young people to experience mindfulness and meditation practice." },
    { date: "2027-08-07", program: "retreat" },
    { date: "2027-08-15", start: "10:00", end: "14:00", title: "Annual Almsgiving", gloss: "Offering a meal to the monks", kind: "ceremony" },
    { date: "2027-08-20", program: "guided" },
    { date: "2027-08-21", program: "sil", gloss: "Nikini Poya Sil Program" },
    { date: "2027-08-29", start: "18:00", end: "19:00", title: "Back-to-School Blessing", kind: "ceremony" },
    // September
    { date: "2027-09-01", endDate: "2027-09-06", timeText: "Starts Wed 6 pm, ends Mon 2:30 pm", title: "Five-Day Residential Retreat", group: "retreat", kind: "meditation", place: "Westlock Meditation Center", register: true, image: "images/outdoor-circle.jpg",
      about: "Our longest retreat of the year: five days of dedicated practice, staying on site at the Westlock Meditation Center." },
    { date: "2027-09-17", program: "guided" },
    { date: "2027-09-18", program: "sil", gloss: "Binara Poya Sil Program" },
    // October
    { date: "2027-10-02", program: "retreat" },
    { date: "2027-10-15", program: "guided" },
    // November
    { date: "2027-11-12", endDate: "2027-11-13", timeText: "Fri 6:30 pm to Sat 5 am", title: "Kathina Overnight Chanting", gloss: "Pirit", kind: "ceremony" },
    { date: "2027-11-13", endDate: "2027-11-14", timeText: "Times to be announced", title: "Kathina Robe Offering", gloss: "The year's main community celebration", kind: "ceremony", place: "The centre and Devon Community Centre" },
    { date: "2027-11-19", program: "guided", tentative: true },
    // December
    { date: "2027-12-04", program: "retreat" },
    { date: "2027-12-11", start: "19:00", end: "20:00", title: "Year-End Blessings", gloss: "Pūjā", kind: "ceremony" },
    { date: "2027-12-17", program: "guided" },
    { date: "2027-12-18", program: "sil", gloss: "Unduwap Poya Sil Program" }
  ]
};
