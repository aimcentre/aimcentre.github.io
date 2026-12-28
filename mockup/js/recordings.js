/* Teachings page: the external library, and the recordings of our own programs.
   Recordings come from the centre's two YouTube channels, read on December 27, 2026.
   To add one, add a line to its series. The page works out the counts, years, order and "latest" by itself.

   Recording: { yt, date, sec, title, si, kind, by, ref, added }
     date   when it was recorded. With added: true, only the day it was put on YouTube is known.
     kind   meditation, talk, study or chanting (left out: the kind of its series)
     si     the name in Sinhala, so people can search for it (groupSi: the same for a group's heading)
     by     teacher, left out where the source doesn't say
     ref    the discourse on SuttaCentral, as [address, English title]                                   */
window.TEACHINGS = {
  library: [
    { id: "english", title: "In English", items: [
      { name: "The Dhammapada", url: "https://www.accesstoinsight.org/tipitaka/kn/dhp/dhp.intro.than.html", text: "Short, much-loved verses on how to live, translated by Thanissaro Bhikkhu.", first: true },
      { name: "SuttaCentral", url: "https://suttacentral.net/?lang=en", text: "The Buddha's discourses in modern English, beside the original Pali. Many other languages too." },
      { name: "Access to Insight", url: "https://www.accesstoinsight.org/", text: "Hundreds of discourses in English, with essays and study guides from the Theravada tradition." }
    ] },
    { id: "sinhala", title: "In Sinhala", si: "සිංහල", items: [
      { name: "Buddha Jayanthi Tripitaka", url: "https://pitaka.lk/bjt/", text: "The complete canon, with Pali and Sinhala side by side." },
      { name: "Aathaapi", url: "http://www.aathaapi.org/index.php", text: "Discourses and Dhamma resources in Sinhala." }
    ] },
    { id: "pali", title: "In Pali", items: [
      { name: "Tipitaka in Roman letters", url: "https://tipitaka.org/romn/", text: "The Pali canon in the Sixth Council edition." },
      { name: "Tipitaka in Sinhala script", url: "https://tipitaka.org/sinh/", text: "The same edition, in Sinhala letters." }
    ] }
  ],
  more: [
    { title: "Listen to another teacher", items: [
      { name: "The Middle Length Discourses, with Bhikkhu Bodhi", url: "https://youtu.be/qE9L5JCE6Tg", text: "A respected translator explains the first discourse of the collection. English, 49 minutes, on YouTube." }
    ] },
    { title: "Ask an AI tool", note: "These can be handy for finding a passage, but they make mistakes. Check what they say against the texts above, or <a href=\"programs.html#ask-a-monk\">ask a monk</a>.", items: [
      { name: "BuddhaBot", url: "https://chatgpt.com/g/g-uIukzpVuG-buddhabot", text: "Runs in ChatGPT." },
      { name: "Ask Buddha", url: "https://askbuddha.ai/" },
      { name: "Norbu", url: "https://norbu-ai.org/" }
    ] }
  ],

  kinds: { meditation: "Guided meditation", talk: "Talks", study: "Study sessions", chanting: "Chanting" },
  teachers: { nanda: "Bhante Nanda", somissara: "Bhante Somissara", damitha: "Bhante Damitha" },

  series: [
    { id: "four-noble-truths", title: "The Four Noble Truths", si: "චතුරාර්ය සත්\u200dය", kind: "talk", by: ["damitha"],
      short: "The heart of the Buddha's teaching, in four talks from the 2026 rains retreat.",
      playlist: "PLVhucJLO1sEI",
      items: [
        { yt: "bemHrI5SjVM", date: "2026-08-22", added: true, sec: 5664, title: "1. Understanding suffering" },
        { yt: "mIpUGI8GhoA", date: "2026-09-05", added: true, sec: 6116, title: "2. How suffering arises" },
        { yt: "plmu3GGXPcQ", date: "2026-10-03", added: true, sec: 6313, title: "3. The role of craving" },
        { yt: "tlKeHQkjuzM", date: "2026-11-08", added: true, sec: 6296, title: "4. Final part" }
      ] },
    { id: "days-of-practice", title: "Days of Practice", si: "සීල වැඩසටහන්", kind: "talk", live: "sil",
      short: "Meditation guidance, talks and chanting from our full days at the centre.",
      playlist: "PLHMei2X6uophJbQ7edVvvzn05-xcaL7aC",
      items: [
        { group: "September 19, 2026", yt: "b525Hdi4YBg", date: "2026-09-19", sec: 1844, title: "Opening session", by: "nanda" },
        { group: "September 19, 2026", yt: "y-_N3ZW7GE0", date: "2026-09-19", sec: 1066, title: "Guidance for breathing meditation", si: "ආනාපානසති භාවනාව", kind: "meditation", by: "somissara" },
        { group: "September 19, 2026", yt: "ZyPwoKBnPYU", date: "2026-09-19", sec: 4033, title: "Talk on the Bahudhitu Sutta", si: "බහු ධීතු සූත්\u200dරය", by: "nanda" },
        { group: "September 19, 2026", yt: "vxS-BjAQSr4", date: "2026-09-19", sec: 3444, title: "Chanting the Salayatana Vibhanga Sutta", kind: "chanting", by: "damitha", ref: ["mn137", "The Analysis of the Six Sense Fields"] },
        { group: "September 19, 2026", yt: "s1NxmiHLwTQ", date: "2026-09-24", added: true, sec: 3540, title: "Talk on the Sabbasava Sutta", si: "සබ්බාසව සූත්\u200dරය", by: "somissara", ref: ["mn2", "All the Defilements"] },
        { group: "July 18, 2026", yt: "5KuELXFYKHM", date: "2026-07-18", sec: 811, title: "Guidance for breathing meditation", si: "ආනාපානසති භාවනාව", kind: "meditation", by: "somissara" },
        { group: "July 18, 2026", yt: "KFEpVIE52W8", date: "2026-07-18", sec: 3906, title: "Dhamma talk", by: "nanda" },
        { group: "July 18, 2026", yt: "6u31V7igbbU", date: "2026-07-18", sec: 3125, title: "Introducing and chanting the Mulapariyaya Sutta", kind: "chanting", by: "damitha", ref: ["mn1", "The Root of All Things"] },
        { group: "July 18, 2026", yt: "cr6R8G59ehM", date: "2026-07-18", sec: 3800, title: "Talk on the Maha Kamma Vibhanga Sutta", si: "මහා කම්ම විභංග සූත්\u200dරය", by: "somissara", ref: ["mn136", "The Longer Analysis of Deeds"] },
        { group: "July 18, 2026", yt: "XjA5HJbZ9EE", date: "2026-07-18", sec: 4810, title: "Dhamma discussion", kind: "study", by: "damitha" },
        { group: "July 18, 2026", yt: "JTXCdU8_h9M", date: "2026-07-18", sec: 480, title: "Closing and blessings", kind: "chanting", by: "nanda" },
        { group: "Vesak, May 2026", yt: "EcAVGKApjEQ", date: "2026-05-24", added: true, sec: 4201, title: "Recollecting the qualities of the Buddha", si: "බුද්ධානුස්සති භාවනාව", kind: "meditation", by: "somissara" },
        { group: "Vesak, May 2026", yt: "3eE0Ek9Uajs", date: "2026-05-24", added: true, sec: 4259, title: "Talk on the Maha Parinibbana Sutta", si: "මහා පරිනිබ්බාන සූත්\u200dරය", by: "nanda", ref: ["dn16", "The Great Discourse on the Buddha’s Extinguishment"] },
        { group: "Vesak, May 2026", yt: "_M8PRAIgozY", date: "2026-05-24", added: true, sec: 2519, title: "Introducing and chanting the Dhammacakkappavattana Sutta", si: "ධම්මචක්කප්පවත්තන සූත්\u200dරය", kind: "chanting", by: "damitha", ref: ["sn56.11", "Rolling Forth the Wheel of Dhamma"] },
        { group: "Vesak, May 2026", yt: "fS5_5tvfIQ8", date: "2026-05-24", added: true, sec: 3612, title: "Talk on the Maha Sihanada Sutta", si: "මහා සීහනාද සූත්\u200dරය", by: "somissara" },
        { group: "Vesak, May 2026", yt: "uIB22cW9h84", date: "2026-05-24", added: true, sec: 582, title: "Offering the midday meal", kind: "chanting", by: "nanda" },
        { group: "Vesak, May 2026", yt: "MsR2b-E0UiE", date: "2026-05-29", added: true, sec: 4534, title: "Talk on the Bodhi Suttas", si: "බෝධි සූත්\u200dරය", by: "damitha" }
      ] },
    { id: "vimativinodani", title: "Vimativinodani Discussions", si: "විමතිවිනෝදනී", kind: "study", live: "vimansa",
      short: "Close study of one discourse at a time, clearing up doubts along the way.",
      playlist: "PLHMei2X6uopjR0IUzpHytlAO-CWKND3pf",
      groupSi: { "Patika Sutta": "පාතික සූත්\u200dරය", "Upali Sutta": "උපාළි සූත්\u200dරය", "Cula Vedalla Sutta": "චූල වේදල්ල සූත්\u200dරය" },
      items: [
        { group: "Patika Sutta", yt: "vXiLZIMICRw", date: "2026-11-27", sec: 4338, title: "Patika Sutta", by: "somissara", ref: ["dn24", "About Pāṭikaputta"] },
        { group: "Upali Sutta", yt: "QAO--rfjHcg", date: "2026-09-11", sec: 6641, title: "Upali Sutta, part 1", by: "somissara", ref: ["mn56", "With Upāli"] },
        { group: "Upali Sutta", yt: "QMrnB2ejjn8", date: "2026-10-09", sec: 5235, title: "Upali Sutta, part 2", ref: ["mn56", "With Upāli"] },
        { group: "Cula Vedalla Sutta", yt: "rETs51iJzlk", date: "2026-04-26", added: true, sec: 5461, title: "1. Introduction", ref: ["mn44", "The Shorter Classification"] },
        { group: "Cula Vedalla Sutta", yt: "OwJHRr6p6oI", date: "2026-04-03", sec: 7186, title: "2. The four kinds of clinging", ref: ["mn44", "The Shorter Classification"] },
        { group: "Cula Vedalla Sutta", yt: "3aIlnZ3LQng", date: "2026-04-26", added: true, sec: 6086, title: "3. How the view of a self arises", ref: ["mn44", "The Shorter Classification"] },
        { group: "Cula Vedalla Sutta", yt: "LUN43bxSAVE", date: "2026-05-11", added: true, sec: 5823, title: "4. What is the noble eightfold path?", by: "somissara", ref: ["mn117", "The Great Forty"] },
        { group: "Cula Vedalla Sutta", yt: "gZwN9F1k-SA", date: "2026-06-12", sec: 5416, title: "5. Concentration", ref: ["mn44", "The Shorter Classification"] },
        { group: "Cula Vedalla Sutta", yt: "wfvvDxDSkSQ", date: "2026-07-24", sec: 5821, title: "6. Final part", ref: ["mn44", "The Shorter Classification"] }
      ] },
    { id: "ogha-tharana", title: "Ogha Tharana Sutta Study", si: "ඕඝතරණ", kind: "study", live: "ogha",
      short: "Our long-running Sunday evening study group, recorded since January 2024.",
      playlist: "PLHMei2X6uopj-jWwho-i8lIWeV-ulxpGS",
      sessions: [
      ["q_biCDBVi6g", "2024-01-07", 4321], ["Sv1CvPo8aRE", "2024-01-21", 3465], ["z4Gu7SG_wEs", "2024-02-04", 3848],
      ["n5Hab5rAL0c", "2024-02-18", 3721], ["grJlMHBEzEg", "2024-03-03", 3848], ["jV_CEoNz2KA", "2024-03-17", 3355],
      ["MQ2eo143B5Q", "2024-04-21", 3566], ["KiI_hlDcY0Q", "2024-05-05", 3267], ["Mkqk4JI0_cI", "2024-05-19", 3584],
      ["K3zwy43bk5w", "2024-06-02", 3394], ["0iS4ISWEOUc", "2024-07-07", 3124], ["hi_jFVO8f4o", "2024-07-21", 3401],
      ["jQt6A86KJTA", "2024-08-04", 3121], ["XnRgfQkNeYA", "2024-09-15", 3216], ["SWrle-1piBc", "2024-10-06", 3578],
      ["Kh5wnGGDBIY", "2024-11-17", 3601], ["EXa3jSF5G1Y", "2024-12-01", 3356], ["DcN8zRcon2g", "2024-12-15", 2897],
      ["P5LDKTuVkDw", "2025-01-05", 2985], ["X3gDF5XY4E4", "2025-01-19", 3398], ["1b9an1EDNcU", "2025-02-02", 3330],
      ["cZe97GDcF0s", "2025-02-16", 3268], ["Elq-0Nd_E3o", "2025-03-02", 3508], ["AR9Bx4xDAwk", "2025-03-16", 3441],
      ["OrIWB9S2Vos", "2025-04-06", 6716], ["G33yBdYqpx8", "2025-04-20", 5512], ["wQrGTnm-qd4", "2025-05-04", 6137],
      ["E5G7kx20aDE", "2025-06-01", 6794], ["NHygWTuFN-M", "2025-07-06", 4850], ["oHlpXh190HI", "2025-07-20", 4332],
      ["kSRoXOta3Mw", "2025-08-03", 6505], ["dB8yvLLBVnk", "2025-08-17", 6910], ["oUIvXeho67E", "2025-10-05", 4864],
      ["ewNBD-H-JB4", "2025-12-07", 5711], ["ZI61NXYAVm8", "2025-12-21", 4950], ["nrbR3VRt3cE", "2026-04-19", 6386],
      ["XcDflOMEeIA", "2026-05-03", 4869], ["4ACbJBcCO78", "2026-05-17", 5383], ["lwlZVMoypz8", "2026-06-07", 5310],
      ["oHA9Rm18JRs", "2026-06-21", 4066], ["ZKrKB7HKLRk", "2026-08-02", 4691], ["dBx4tkkpRF4", "2026-08-16", 4423],
      ["fzzVM-OfXi4", "2026-09-06", 4914], ["2LY4RC8qtT8", "2026-10-04", 5023], ["HelkIWBLtz0", "2026-11-15", 4011]
      ] },
    { id: "pali-canon", title: "Overview of the Pali Canon", si: "ත්\u200dරිපිටක පරිශීලනය", kind: "study", by: ["nanda", "damitha"],
      short: "What the Tipitaka contains and how to use it. A good base for all later study.",
      items: [
        { yt: "RBSXSj7VHP0", date: "2020-08-09", sec: 5195, title: "1. Overview of the Tipitaka" },
        { yt: "2MKL1HXAhoM", date: "2020-08-23", sec: 7029, title: "2. Topics from the Vinaya Pitaka" },
        { yt: "jkvVZTXQzA4", date: "2020-09-13", sec: 6888, title: "Part 3" },
        { yt: "IeSc2a3wjoI", date: "2020-09-27", sec: 6653, title: "Part 4" },
        { yt: "exxO61ilVzU", date: "2020-10-11", sec: 5938, title: "Part 5" },
        { yt: "SjxE4y6DpMA", date: "2020-10-25", sec: 5486, title: "Part 6" },
        { yt: "5eWRf0n2Xag", date: "2020-11-22", sec: 6021, title: "Part 7" },
        { yt: "szi_sb5Mtfw", date: "2020-12-06", sec: 5648, title: "Part 8" },
        { yt: "0UTPv-P9cM0", date: "2020-12-13", sec: 4905, title: "Part 9" }
      ] },
    { id: "how-to-study", title: "How to Study a Discourse", si: "සුත්\u200dර පරිශීලනය", kind: "study",
      short: "Practical guidance for reading the Buddha's discourses on your own.",
      items: [
        { yt: "_gNhTd4bqIs", date: "2021-01-03", sec: 6232, title: "Part 1" },
        { yt: "sd0XVbkamdQ", date: "2021-01-17", sec: 5620, title: "Part 2" },
        { date: "2021-01-31", title: "Part 3", missing: true },
        { yt: "KevfcxTZPuc", date: "2021-02-14", sec: 6600, title: "Part 4" },
        { yt: "g_S7tFN5n3w", date: "2021-02-28", sec: 6836, title: "Part 5" }
      ] },
    { id: "special-days", title: "Special days and single talks", kind: "talk",
      short: "Vesak, Kathina and other recordings that stand on their own.",
      items: [
        { yt: "ypZGnG8Lzvw", date: "2026-11-08", added: true, sec: 5945, title: "Kathina ceremony: protective chanting (pirit)", kind: "chanting" },
        { yt: "QjIvcesPqGg", date: "2026-06-07", added: true, sec: 5439, title: "Reflecting on the qualities of the Buddha", si: "බුදු ගුණ මනසිකාරය", kind: "meditation", by: "somissara" },
        { yt: "_dq0jv485zc", date: "2026-05-31", added: true, sec: 3449, title: "Closing devotions for Vesak week", kind: "chanting" },
        { yt: "hNv-8PAzpT8", date: "2026-05-30", added: true, sec: 9288, title: "Vesak Dhamma forum, with all three resident teachers", by: ["nanda", "somissara", "damitha"] },
        { yt: "bMHmxWittz0", date: "2026-03-08", added: true, sec: 6437, title: "First talk at the centre by Bhante Somissara", by: "somissara" },
        { yt: "gUBpQsIwV0U", date: "2026-05-20", added: true, sec: 4363, title: "Dhammapada Program, a session from May 2025", kind: "study", si: "ධම්මපද" },
        { yt: "E8hojsUS5x4", date: "2020-08-21", sec: 6521, title: "The book of protective chants, and the stories behind it", si: "පිරිත් පොත", kind: "chanting" }
      ] }
  ]
};
