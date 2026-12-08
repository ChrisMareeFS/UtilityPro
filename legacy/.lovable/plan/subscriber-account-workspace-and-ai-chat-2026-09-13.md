# Subscriber Account Workspace and AI Chat

## What will be added
- Add a subscriber workspace with two clear areas:
  - **My Accounts** for uploading PDF statements or photos, running the existing AI extraction, and reviewing saved account details and findings.
  - **Ask Utility Assistant** for voice or typed questions about a selected saved account.
- Add a visible subscriber navigation option alongside Overview, Sample Report, Utility Audit, and Efficiency Tips.
- Keep the existing manual audit form available and editable.

## Subscriber access
- Replace the temporary browser-only subscription state with real sign-in and account identity.
- Support email/password and Google sign-in.
- Continue pre-filling the subscriber's email and chosen municipality while leaving both editable.

## Saved conversations
- Use separate conversations, each with its own permanent page address.
- Show a conversation list, a new-conversation action, account selection, and saved history across devices.
- Keep every uploaded account, conversation, and message private to its signed-in subscriber.

## AI behaviour
- Send the complete conversation history and the selected account's extracted details on every turn.
- Stream the assistant's answer and show a typing state immediately.
- Render formatted answers and clearly distinguish evidence from the uploaded statement, tariff calculations, and general guidance.
- Support browser speech-to-text when available; typed input remains the universal fallback.
- Clearly state that answers are guidance and that uncertain or missing statement information should be verified with the municipality.

## Technical details
- Use Lovable Cloud authentication, database policies, and private subscriber records.
- Use the Lovable AI Gateway with the default OpenAI Responses model, streamed reasoning, and server-side key handling.
- Save completed assistant messages only after streaming finishes, and validate thread ownership before reading or writing.
- Reuse the existing PDF/XFA extraction and municipality lookup so uploaded account data powers both the form and chatbot.
- Add route-specific titles and descriptions for the subscriber workspace and conversation pages.

## Verification
- Verify sign-in and subscription entry points on mobile and desktop.
- Create two conversations, ask a question in each, reload both addresses, and confirm their histories remain separate.
- Upload a test account, confirm extraction is saved, and confirm the assistant answers using that account's values.
- Check the latest build, browser errors, and database security scan before completion.
