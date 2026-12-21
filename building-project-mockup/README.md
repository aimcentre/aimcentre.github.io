# Community Hall project page: static mockup

A plain HTML, CSS and JavaScript mockup of the building project page described in [../building-project-page-plan.md](../building-project-page-plan.md). It is for review by the building committee and is not part of the Piranha site.

## Open it

Double-click `index.html`. It works straight from the folder; no server or build is needed. Fonts and icons load from Google Fonts and cdnjs, so the page looks best with an internet connection.

To share it, zip the whole `building-project-mockup` folder and send the zip. The reader unzips it and opens `index.html`.

## What to change, and where

| To change | Edit |
| --- | --- |
| Goal, savings, totals, PAD figures, chart history, building parts, donor names, tiers, timeline, updates | `js/data.js`. Everything on the page that shows a number or a list is drawn from this file. |
| Headings and wording (objectives, ways to give, FAQ, the quotation) | `index.html` |
| Colours, fonts, spacing | `css/styles.css` (the colours at the top follow the live site) |
| 3D renderings and floor plan | Put the files in `images/` and change the file names in `index.html`. The hero background is set in `css/styles.css` (`.hero__image`). |

## How the hero forecast is worked out

All three figures are counted up to the target date (`targetDate` in `js/data.js`, now January 2030).

| Figure | Calculation |
| --- | --- |
| Received to date | Opening savings + one-time donations received (major donations, general donations and any grant money received) + monthly PAD donations collected so far |
| Confirmed forecast by the target date | Received to date + the monthly savings contributions still to come (`savingsMonthly`) + the monthly PAD donations still to come from confirmed donors (`pad.donors`), up to the target date |
| Pledged forecast by the target date | Confirmed forecast + new monthly pledges that are awaiting their first payment (donors in `pad.donors` whose `firstPayment` is after `lastUpdated`), from their expected start month up to the target date |

The "See your impact" calculator adds the visitor's amount to the pledged forecast. A monthly amount counts from next month (after `lastUpdated`) until the target date. A one-time amount is added as is.

Pledged major gifts and approved grants are not counted in the hero forecast. They still appear in the Progress section further down the page.

## How the growth chart is worked out

The chart is worked out from `js/data.js`, not typed in month by month:

- **Savings:** `openingSavings` in the launch month (`launchMonth`), plus `savingsMonthly` each month after that.
- **Monthly PADs:** each entry in `pad.donors` (`count` donors giving `amount` a month) counts as **pledged** from the month they sign up (`pledged`) and as **confirmed** from their first payment (`firstPayment`). A donor whose first payment is after `lastUpdated` is still a pledge.
- **Since launch:** the solid line is savings + received donations. Each month it rises by the savings contribution and the confirmed PAD payments, then steps straight up at that month's point by the first payments of newly confirmed pledges. The dotted line runs from the previous month's balance to where the balance would be if every pledge awaiting its first payment paid one month's amount. Once a pledge pays, it is part of the solid line. A pledge that pays late adds one month's amount when it does, not a backlog. The chart ends with next month, to show where today's pledges lead.
- **Projection to** the target date shows two lines. "Savings + received donations" continues from today with the monthly savings contribution and confirmed PAD payments. "With pledges" adds pledged PAD payments from their expected first payment. Payments are counted up to and including the target month. Monthly PADs are not cut off after 36 months: every donor is assumed to keep giving until the target date. Future one-time donations are not included.

The same PAD list gives the PAD totals and the hero forecast.

## Placeholders to replace

- `images/hall-rendering.svg` is a simple drawing standing in for the 3D rendering.
- `images/floor-plan.svg` is an indicative layout only.
- All money figures, donor names and dates are samples. No grants have been applied for yet; the Grants card and the hero use the `grants` stream totals, and the page does not list individual applications.
- Text in [square brackets] needs a real value.
- The quotation is a paraphrase; the teachers should choose the final wording.

## What the mockup shows

Hero with progress, objectives, design gallery with lightbox, drawings list, budget by part with "Sponsor this", progress stats, stacked progress bar, growth chart with milestones and a data table, funding streams, ways to give with a monthly calculator, a reflection on giving, donor wall (one alphabetical list with a cumulative tier scale and a tier help panel), updates, timeline, FAQ, contact and subscribe, and a give dialog showing the pledge form and recognition consent wording.

Forms do not send anything.
