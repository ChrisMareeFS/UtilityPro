# Saved account dashboard and monthly comparison

## Account dashboard

- Add a dedicated **Account dashboard** page for each saved municipal account.
- Open it from the selected item under **Saved statements** in **My reports & accounts**.
- Show the account holder, account number, municipality, latest statement date, property value, water use, electricity use, and the latest water, sanitation, electricity, and rates charges.
- Keep missing figures honest with a clear “Not shown on this statement” state rather than estimating them.

## Month-to-month comparison

- Group saved statements belonging to the same municipality and account number into one account history.
- Compare each available month across water use, electricity use, and the four stored charge categories.
- Show the latest change from the previous statement and a compact visual comparison that remains usable on iPhone.
- Extend document reading to capture the statement date, billing period, and total amount on future uploads. For older statements without a captured statement date, label them by upload date so they remain usable without pretending that date is the billing month.

## Recent activity and quick actions

- List recent completed reports and unfinished conversations tied to that account, with links to reopen them.
- Add **Ask the assistant to re-analyse** to start a fresh account-linked conversation.
- Add **Upload a newer statement** directly on the dashboard. Confirm that its municipality and account number match the dashboard before adding it to that account’s history; block a mismatch with a clear explanation.
- Return to **My reports & accounts** with a prominent back control.

## Technical details

- Add an authenticated `/account/$accountId` page with its own metadata.
- Add an owner-scoped account-dashboard server read using the existing protected data access and policies; no public account data is exposed.
- Store added date/total extraction fields inside the existing extracted statement data, so no database migration is required.
- Keep the existing read-only saved-report pages and live assistant pages separate.

## Verification

- Verify the dashboard, recent activity links, re-analysis, and newer-statement upload entry at iPhone 16 Pro width.
- Verify account grouping and month comparison with existing saved statements.
- Confirm no horizontal page scrolling and a successful build.
