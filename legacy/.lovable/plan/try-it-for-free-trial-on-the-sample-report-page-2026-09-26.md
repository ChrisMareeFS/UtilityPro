# "Try it for free" trial on the Sample Report page

## What visitors will see
- A bold, eye-catching **Try it for free** button on the Sample Report page, above John Smith's example, with a short line underneath: "One free account check + 3 free municipal questions".
- Tapping it opens a free-trial screen with two tabs:
  1. **Check my account (1 free)**
     - Visitors agree to the same POPIA notice first, then choose **Upload document** or **Go manual**, just like subscribers do.
     - Upload reads the statement with the same AI reading subscribers get. Manual shows a short form: city, water kL, electricity kWh, days in the period, the billed amounts per service, and the property value.
     - **The result is a teaser only.** Example: "We've analysed your City of Cape Town account. We found a possible problem with your **sanitation** and **electricity** charges. Water and property rates look in line." It shows no amounts, tiers, tables or savings.
     - Underneath is a big **Subscribe for R99/year to see the full analysis** button that opens the existing subscribe screen.
  2. **Ask anything (3 free)**
     - Visitors pick a city and ask general municipal questions: bylaws, disputes, meter readings, their rights.
     - They get full answers to 3 questions, with a counter showing "2 of 3 free questions left".
     - After the third answer, the question box is replaced by the subscribe prompt.
- Each internet connection (IP address) gets **one** free account check and **3** questions in total. Coming back later, refreshing the page or using a new browser tab won't reset them.

## What stays the same
- Subscribers keep everything they have now. The trial is separate and saves nothing to archived reports.
- Nothing is saved from trial uploads apart from a record that the free check was used. The statement itself is not kept.

## Technical details
- New `trial_usage` table: a salted SHA-256 hash of the IP (never the raw IP), `kind` ('analysis' | 'question') and `count`. The table has RLS enabled with no public policies. Only server code using the admin client reads or writes it.
- IP comes from the `cf-connecting-ip` / `x-forwarded-for` request headers inside public server functions. Limits are checked and counted on the server before any AI call, and the count is reserved up front so parallel requests can't slip past the limit.
- `trialAnalyse` server function: it reuses the existing extraction plus the tariff/bylaw briefing, and asks the model for strict structured output of flagged services only (`{ municipality, flagged: [{service, reason_category}], ok: [service] }`). Figures never leave the server. The client only receives service names plus a one-line, amount-free reason. City firewall: a statement whose city doesn't match the chosen city is refused without using up the free check.
- `/api/public/trial-chat` streaming route: this is the existing chat logic without account attachments. It checks and increments the question count first, then returns HTTP 429 with a friendly message once the limit is reached.
- New `FreeTrial` component, reusing `PopiaConsent`, the upload card logic and the chat rendering. The button is added to `SampleReportCard`, and the trial opens in a dialog with the prominent close X.
- Mobile-first: no horizontal scrolling at iPhone 16 Pro width. Checks: run one analysis end to end, confirm the second attempt is blocked, ask 3 questions and confirm the 4th is blocked, then check the build.
