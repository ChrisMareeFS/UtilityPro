# Long-term account dashboard structure

## Goal
Each saved account gets a dashboard that stays tidy after years of use: 12+ statements a year, plus all reports and conversations, organised so a subscriber of 2–4 years can still find anything.

## Structure per account dashboard

### 1. Header (unchanged)
Account holder name, municipality, account number, plus the existing actions: Upload a newer statement, Ask the assistant to re-analyse.

### 2. Key figures + month-to-month comparison (unchanged)
Latest statement's key figures with change vs the previous month, and the existing comparison table.

### 3. Statement history — year groups, collapsible
- Statements grouped under year headings: **2026**, **2027**, … newest year first.
- The current year is open by default; older years are collapsed and expand on tap.
- Each statement row shows: statement month/date (or "upload date" label when no statement date), total due, and a month-to-month change arrow vs the previous statement.
- Rows are tappable to re-analyse that specific statement with the assistant.

### 4. Reports & conversations — per account, newest first
- This account's saved reports and conversations listed newest first.
- Each report keeps its Open saved report / Clear report actions; conversations open in the assistant.
- Long lists are capped visually (show most recent ~10, with a "Show older" expander) so the page stays short on a phone.

### 5. Mobile-first
Everything verified at iPhone 16 Pro width — no horizontal scrolling, year groups and rows tap-friendly.

## Technical notes
- No database changes needed: statements already carry `statement_date` (with upload-date fallback), and reports/conversations already link to accounts via `chat_thread_accounts`.
- Changes are confined to `src/components/AccountDashboard.tsx` (grouping + collapsible years + capped history list) and its data helper in `src/lib/subscriber-data.functions.ts` if sorting needs adjusting.
- Grouping key: statement year from `statement_date`, falling back to `created_at` year, labelled accordingly.
