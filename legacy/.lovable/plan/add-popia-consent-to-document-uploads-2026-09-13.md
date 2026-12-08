# Add POPIA consent to document uploads

## What will change
- Add the supplied POPIA Privacy Notice and Consent to the municipal account upload area.
- Add the same notice beside the AI assistant’s multi-document attachment control.
- Require users to select “I Agree” before the upload or attachment button becomes available.
- Keep the notice readable on iPhone-sized screens without crowding the main form or chat.

## Technical details
- Create one reusable privacy-consent panel so the wording and behaviour stay identical in both places.
- Keep consent local to each upload area and require a fresh agreement after reopening the page.
- Disable file selection until consent is selected; existing PDF/photo processing remains unchanged.
- Verify both upload paths on the 402px mobile view and desktop, then confirm the app builds successfully.
