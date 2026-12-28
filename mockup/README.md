# AIM Centre mockup: homepage, Programs, Calendar, Teachings, Gallery, Community Hall, About, Contact and Donate pages

Open `index.html` (homepage), `programs.html`, `calendar.html`, `teachings.html`, `gallery.html`, `community-hall.html`, `about.html`, `contact.html` or `donate.html` in a browser. No build step. It uses the Albert Sans font from Google Fonts, and falls back to a system font offline.

- `js/data.js`: programs and the 2027 calendar. Every list on both pages is worked out from it. `groups` sets the sections of the Programs page.
- `js/recordings.js`: the external resources and the recordings on the Teachings page. To add a recording, add a line to its series.
- `js/common.js`: behaviour shared by all pages (dates, filters, dialogs, menu). `js/home.js`, `js/programs.js` and `js/teachings.js`: each page's own. `css/styles.css`: look.
- **Colours:** the switcher in the bottom corner changes between Original, Spruce, Cedar, and Cream and sage. `index.html?theme=cedar` (or `original`, `spruce`, `sage`) does the same in a link. Original is the default, set in `js/themes.js`. Spruce's values are at the top of `css/styles.css`; the other three and the switcher's look are in `css/themes.css`. Never write a colour straight into a rule: use the variables, so all four sets keep working.
- `programs.html#dhammapada` opens the page at one program. The names are the `id`s in `data.js`.
- `teachings.html#ogha-tharana` opens the page at one series. Videos need the page to be served (see the context document); opened straight from the folder, YouTube may refuse to play them.
- `calendar.html` shows sample events in the same markup as the live Google Calendar block. `js/calendar.js` stands in for the server, `js/google-calendar.js` is an exact copy of the live script (copy it again if that changes), and `css/google-calendar.css` is the new look. Add `?period=week` or `year`, and `timing=fixed`, to see the block's other settings. There are no events outside 2027.
- `contact.html` has its own text, and the subjects in its form. `js/contact.js` runs the form. The map needs an internet connection.
- `donate.html` has its own text and the hall figures. `js/donate.js` runs the choice of payment method and the copy button.
- `community-hall.html` is a copy of the live page's markup, text and figures from December 28, 2026, inside this mockup's header and footer. Only `css/community-hall.css` (the new look) and `js/community-hall.js` (stands in for the server, so the forms send nothing) are written for the mockup. `css/building-project.css` is compiled from the live site's `_building-project.scss`, and `js/building-project.js` and `js/building-forms.js` are exact copies of the live scripts: copy them again if those change. Icons come from Font Awesome, so they need an internet connection.
- `gallery.html` lists the albums in `js/albums.js`, which were read from the shared Google Photos albums on December 28, 2026. `js/gallery.js` runs the search, the year filter and "Show older albums". Covers are small copies in `images/gallery`, named after the last part of each album's link.
- `about.html` has all its own text, including the bios and the committee list.
- The header and footer are copied in each HTML file, so change all nine.
- The date box at the very top previews the homepage on any day in 2027. `index.html?date=2027-06-08` does the same in a link. Without a date, it uses today, or January 4, 2027 outside that year.
- Photos are from the site's own gallery, cropped to remove captions. `hall-rendering.svg` is from the Community Hall mockup.
- Registration forms are samples: nothing is sent or saved.

## Where the source documents disagree

| Program | Calendar PDF | Other source | Mockup uses |
| --- | --- | --- | --- |
| Ogha Tharana Sutta Study | 6:30 to 8:30 **AM** | programs.docx: 6:30 to 8:30 **PM** | PM |
| Ask a Buddhist Monk | 9:00 to **10:30** | programs.docx: 9:00 to **11:00** | 10:30 |
| Guided meditation, third Friday | 7:00 to **8:30** | research.docx: 7:00 to **8:00** | 8:30 |
| Second and fourth Friday study | Dhamma Vimansa | Live site (December 2026): **Vimativinodani Sutta Discussion**, online **or in person** | Dhamma Vimansa, online |
| One-day retreat, first Saturday | **7:30** start | research.docx: **8:30** start | 7:30 |

The calendar also skips some monthly dates: no one-day retreat in January, May, September or November; no guided evening in January or February; no Sil program in October or November. The mockup follows the calendar.

## Wording and facts to confirm

These are not in the source documents:

- Names: "Day of Practice" for the Sil program, "Guided Meditation Evening", and the plain-English event titles in `data.js`. Original names are kept beside most of them.
- FAQ answers: not needing to be Buddhist, chairs, clothing, shoes, and cost.
- Programs page: "Personal Introduction" and "Sunday School" as names, and the wording of the section introductions.
- That people without a registration ask for the Zoom link by form. The live site publishes some links openly.
- Which programs need registration. The mockup assumes all three monthly programs do.
- The language of the one-day retreat and the guided evening.
- That a newcomer will be greeted on their first visit (shown after registering).
- Consent to use the photos on the homepage, especially those showing children. The heading photo (Rains Retreat Invitation 2026) shows people mostly from behind.
- A photo of Bhante Somissara.

## Teachings page: to confirm

The recordings come from the live page and the centre's two YouTube channels (`@Media-ABVA`, and an older one for 2020 and 2021), read on December 27, 2026.

- **How to Study a Discourse, part 3 (January 31, 2021):** the live page plays part 2 again in its place. The mockup shows it as "Not available yet". The right video is needed.
- **Pali Canon Overview:** the live text promises a "Document Index" of supporting material, but no link is there. The mockup leaves it out.
- **Kathina chanting:** its YouTube title says 2026-07-30, but it was added on November 8, 2026. The mockup uses the November date.
- **Dates marked "Added":** the recording date isn't given, so the page shows the day it went on YouTube.
- **Teachers:** left out where the source doesn't name one, including all Ogha Tharana sessions.
- **Language:** taken as Sinhala throughout, from the live page, titles, descriptions and YouTube's automatic captions. Nobody has listened to them to check.
- **"Read it in English" links** to SuttaCentral were matched by the name of the discourse. The Bhantes should check them. Two talks have no link: Bahudhitu Sutta (unsure which discourse) and Maha Sihanada Sutta (there are two).
- **English titles, series descriptions and resource descriptions** were written for the mockup. "Vimativinodani" is linked to the Friday Dhamma Vimansa program, assuming they are the same.
- **Aathaapi** (aathaapi.org) refused an automated check, so its link and description are unverified.
- **Left out:** a second copy of the June 21, 2026 Ogha Tharana session, and a 95-second Poson 2025 clip.
- **Consent:** some recordings may show or name participants. This matters more once they are easy to find.

## Gallery page: to confirm

Each album shows only its Google Photos cover, title, date and number of photos, and opens the album. The list of albums is the live gallery's.

- **Titles** are Google's, spelling included ("Katina Rob Offering", "Pirith Charnting"). Correct them in Google Photos.
- **Dates** are the day of the first photo in the album, taken from the photos. They differ from the live gallery's typed dates in many albums, usually by a day. Some are wrong in Google Photos because of a camera's clock or later uploads: "Vesak Fesitivities at SVMC" shows November 5, 2016 instead of May, and "Rains Retreat Robe Preparation 2025" shows May 16. Correct the photo dates there.
- **Number of photos** includes any videos.
- **Not carried over from the live gallery:** the photographers' names, which were typed in by hand. To keep a credit, add it to the album's title in Google Photos.
- **Left out:** "Mindfulness Program at Devon Library 2019", following the owner's decision about pictures of that monk, and "Building Budumadura" (2022) and "Tranquility Residential Retreat" (2017). The live gallery has no link for the first of these two, and the wrong link (the 2017 bottle drive) for the second.
- **Other covers and albums** may show the same monk. The owner needs to check them.
- **Privacy:** Google's page for a shared album also gives out the names of the people who joined it, and for some an email address. The site must never read or show these. Consider turning off joining and comments in each album's sharing options.
- **Consent:** many covers show children.
- **On the real site:** an editor would paste an album's link, and the site would read the rest from the album's public page and keep a copy. Google has no supported way to read shared albums that an app did not create, so this could break if Google changes that page. Saved albums would still show.

## Calendar page: to confirm

Event names, places and colours were copied from the live calendar on December 27, 2026. Dates and descriptions come from `data.js`. Dhamma School dates are made up (every Sunday except in July and August, the first of each month in person).

- **Zoom links:** several events in Google Calendar have the Zoom link in their location or description, so the live page shows it to everyone. The owner wants "Online, on Zoom" shown instead, as in the mockup. This isn't built in the app.
- **Names:** Google's event names differ from the Programs page (for example "Guided Meditation and Dhamma Discussion" and "Meditation for Beginners"). Choose one name for each.
- **Colour key:** its meanings were worked out from which events have which colour. The key is ordinary page text, so it must be changed by hand if the colours change. Colours used for retreats and special events are assumed.
- **Long titles** are cut to about four lines in the month grid, which can hide part of the Sinhala name. The details, the agenda and phones show it all.
- **"Open in Google Calendar"** opens Google Calendar's front page here. The live block links to the event.
- **Week setting on phones:** a day shows its number but not its weekday. That needs a small change to the view. The live page uses the month setting, so it isn't affected.

## About page: to confirm

Names, dates and roles come from the live About page, read on December 27, 2026. The bios are shortened and reworded.

- **Shared teacher:** the page says all three monks practised under the Most Venerable Gampaha Pemasiri Maha Thero. This was put together from the three live bios. The live page calls him "Nayaka Thero" in one of them; the mockup assumes he is the same person.
- **Meditation hut (kuti):** that building has started, and the hope for walking paths, come from `research.docx`, a draft announcement that wasn't yet approved for release.
- **History:** the owner gave 2006 for the first premises with a resident monk. The mockup takes that to be the Samatha Vipassana Meditation Centre on Millbourne Road West, under Ven. Thalgaswewe Seelananda. The live history page has no content yet.
- **Committee:** check that the list is current. There is no email for Monastic Support ("TBD" on the live page). Membership uses `donations@abva.org`, as on the live page.
- **Photo of Bhante Somissara** is marked "to come".
- **Written for the mockup:** the heading, "Learning by practising", the three short answers beside it, "How the monks live", and the volunteering text.
- **Photos:** consent for the picture of the community on the lawn (Rains Retreat Invitation 2026, from the shared Google Photos album; it includes children) and robe-dyeing (from the live gallery). Both are cropped to remove captions.

## Bylaws and policies: to confirm

The PDFs are in `documents/`, copied from `../../Governance/` with short names, so that the links work wherever the mockup folder is opened from. The links are on About ("How we are governed"), Donate, Contact ("Raise a concern") and the homepage ("What does it cost?"). "Governance" in every footer leads to the About part.

- **Publishing them:** check that the committee and the Bhantes agree to all of them being public. The Operational Policy covers ending a monk's residency, and the Administration Policy covers sponsored trips to Sri Lanka.
- **Unfinished parts:** the Administration Policy has an empty "Operational Procedures (to be developed)" list, and its revision table still shows drafts.
- **Bylaws:** the pages show no adoption date. The PDF's title, which shows in the browser tab, is "ABVA Bylaws - 2026 Aproved": correct the spelling.
- **When a policy changes:** replace its own PDF and the full framework, in both `../../Governance/` and `documents/`.
- **Fundraising policy:** the Community Hall campaign form mentions one, but there is none in the folder.
- **Written for the mockup:** the policy descriptions, "Become a member" (from section 3 of the bylaws), "How do you look after donations?", "Raise a concern", and "Our programs are normally free" (from section 1.3 of the Operational Policy). Concerns go to `president@abva.org`; the policy also names the abbot, the Dhamma School principal and any committee member.

## Contact page: to confirm

The phone number, address, map and the request to call ahead come from the live Contact page, read on December 27, 2026.

- **Message form:** new, not on the live page. The real site would need to deliver the messages and keep out spam. The owner decided to keep it (December 27, 2026).
- **Who answers what (owner, December 27, 2026):** the monks come first, and also answer about visiting and almsgiving invitations. Programs point to online registration, the WhatsApp group and the mailing list, not an email address. Donation and tax receipt questions go to the Membership Director, `donations@abva.org`.
- **Community Hall (owner, December 27, 2026):** the contact list sends people to the hall's own page, which is already built in the app and has its own forms (give or pledge, start a campaign, offer help). The mockup links to `community-hall.html`; the real site should link to the real page. The message form has no hall subject. General donation questions still go to `donations@abva.org`.
- **Program questions in the message form** go to "our programs team" (`programs@abva.org`). Check that someone reads it, and `info@abva.org`.
- **Photo:** consent for the 2025 New Year gathering (live gallery, cropped to remove captions; it includes children). It is only 589 pixels wide, so a larger original would be better.
- **Mailing list form:** new. The real site needs a service to hold the list, a confirmation email, a record of consent and an unsubscribe link (Canada's anti-spam law, CASL). None has been chosen.
- **WhatsApp group:** anyone with the link can join, and members can see each other's phone numbers. Consider having an admin approve new members.
- **Written for the mockup:** the heading, the subject descriptions, and the advice to phone about a funeral or anything urgent.

## Community Hall page: to confirm

- **Look:** the live page's content, order and behaviour are unchanged. Its fonts, colours and button shapes follow this mockup instead of the live site (owner, December 28, 2026).
- **Pictures and drawings** are still "to be supplied", as on the live page. The top picture is the drawing in `hall-rendering.svg`.
- **Figures, chart and dates** are fixed copies. The live page works them out from its records.

## Donate page: to confirm

Payment details, forms and sponsorship needs come from the live Donate page, read on December 27, 2026.

- **Hall figures** ($154,612 received, $173,112 projected, $1,200,000 goal) are the live hall page's, copied on December 28, 2026 and typed into `donate.html`. The real page should read them from the hall project, so that the two never disagree.
- **Hall links** go to the ways to give and the building parts on the hall page. They can't open its giving form directly. On the real site, that would need a small addition to the hall page.
- **One-time gifts go to the hall unless the donor says otherwise (owner, December 27, 2026).** This keeps the live page's rule, now shown clearly.
- **Two monthly programs:** the PAD form here supports the centre; the hall has its own three-year monthly gift. Check that the PAD form lets donors say which one they mean.
- **Email addresses:** e-transfers and PAD forms go to `treasurer@abva.org`, as on the live page. Questions about donations, receipts and sponsorship go to `donations@abva.org`, following the owner's decision for the Contact page. The live page gives the treasurer for sponsorship.
- **PAD forms by email:** donors email a void cheque or bank details, as they do now. Ordinary email isn't a safe way to send these. Consider offering mail or drop-off too.
- **Cheque mailing address** comes from the hall's payment instructions in the app. The live Donate page gives none.
- **Tax example** ($1,200 a year, about $648) comes from the hall mockup. The treasurer should confirm it, and review it each January.
- **Written for the mockup:** the headings, the short descriptions of what can be sponsored, and the questions under "Receipts and tax credits".
