# Optimize the subscription screen for iPhone 16 Pro

## Changes
- Make the subscription window fit within the mobile viewport with safe margins and vertical scrolling.
- Reduce mobile-only spacing and type sizes while preserving the current desktop appearance.
- Stack the primary and secondary actions on narrow screens so labels never clip.
- Keep form controls full-width and allow supporting text to wrap naturally.
- Verify the complete flow at an iPhone 16 Pro-sized viewport and confirm the project still builds.

## Technical details
- Update only the subscription presentation in `SubscriptionPrompt.tsx`.
- Use existing design tokens and responsive utility classes; no subscription behavior will change.
