# Align the app color system

## Goal
Apply a consistent Utility Audit Pro palette across the existing app without changing its layout or functionality.

## Changes
- Keep navy blue as the dominant color for headers, navigation, headings, and primary buttons.
- Use green for successful states, active highlights, and calculation actions.
- Keep cards and forms white or soft off-white, with dark charcoal text for readability.
- Reserve yellow-gold for occasional icons and emphasis rather than large surfaces.
- Preserve the uploaded utilities photograph as the edge-to-edge background on the home and audit screens.
- Use a dark navy-and-green image tint so white text remains clear on mobile and desktop.
- Normalize inconsistent colors in key screens and controls to use the shared palette tokens.

## Technical details
- Refine the semantic palette and shared audit tokens in the global stylesheet.
- Replace isolated off-palette styling in the main navigation, home, audit, sample report, efficiency tips, subscriber workspace, and subscription dialog where necessary.
- Preserve current interactions, calculations, uploads, reports, subscriptions, and chat behavior.
- Verify the result at the current iPhone 16 Pro viewport and desktop size, then confirm the app builds cleanly.
