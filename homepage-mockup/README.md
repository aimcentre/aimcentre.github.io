# AIM Centre homepage mockup

Open `index.html` in a browser. No build step. It uses the Albert Sans font from Google Fonts, and falls back to a system font offline.

- `js/data.js`: programs and the 2027 calendar. Every list on the page is worked out from it.
- `js/home.js`: behaviour. `css/styles.css`: look.
- The date box at the very top previews the homepage on any day in 2027. `index.html?date=2027-06-08` does the same in a link. Without a date, it uses today, or January 4, 2027 outside that year.
- Photos are from the site's own gallery, cropped to remove captions. `hall-rendering.svg` is from the Community Hall mockup.
- Registration forms are samples: nothing is sent or saved.

## Where the source documents disagree

| Program | Calendar PDF | Other source | Mockup uses |
| --- | --- | --- | --- |
| Ogha Tharana Sutta Study | 6:30 to 8:30 **AM** | programs.docx: 6:30 to 8:30 **PM** | PM |
| Ask a Buddhist Monk | 9:00 to **10:30** | programs.docx: 9:00 to **11:00** | 10:30 |
| Guided meditation, third Friday | 7:00 to **8:30** | research.docx: 7:00 to **8:00** | 8:30 |
| One-day retreat, first Saturday | **7:30** start | research.docx: **8:30** start | 7:30 |

The calendar also skips some monthly dates: no one-day retreat in January, May, September or November; no guided evening in January or February; no Sil program in October or November. The mockup follows the calendar.

## Wording and facts to confirm

These are not in the source documents:

- Names: "Day of Practice" for the Sil program, "Guided Meditation Evening", and the plain-English event titles in `data.js`. Original names are kept beside most of them.
- FAQ answers: not needing to be Buddhist, chairs, clothing, shoes, and cost.
- Which programs need registration. The mockup assumes all three monthly programs do.
- The language of the one-day retreat and the guided evening.
- That a newcomer will be greeted on their first visit (shown after registering).
- Consent to use the photos on the homepage, especially those showing children.
- A photo of Bhante Somissara, and the charity registration number for funders.
