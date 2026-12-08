# Remove horizontal scrolling across the app

## Changes
- Audit every public screen, tab, popup, report, and subscriber screen at iPhone 16 Pro width.
- Remove page-level sideways overflow while keeping wide tariff tables independently scrollable where needed.
- Make long headings, account names, filenames, figures, controls, and action rows wrap or shrink within the screen.
- Harden shared page and popup containers so future content cannot push the app wider than the phone.
- Preserve the current desktop layout and all existing behaviour.

## Verification
- Check Overview, Sample Report, free trial, Utility Audit, manual entry, saved reports, account dashboards, live chat, read-only reports, subscription, and install instructions at 402px width.
- Confirm each page has zero document-level horizontal overflow and that intended table scrolling stays contained.
- Confirm the app still builds without errors.

## Technical details
- Prefer targeted responsive utility changes in the affected components.
- Add only a small global safety baseline for document width and long content; do not hide broken layouts with a blanket body-only fix.
