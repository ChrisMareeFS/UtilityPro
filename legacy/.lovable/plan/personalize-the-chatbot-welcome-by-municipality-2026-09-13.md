# Personalize the chatbot welcome by municipality

## Changes
- Read the municipality saved when the subscriber joined.
- Convert the saved municipality code into its full city name.
- Update the empty-chat welcome to say it is the AI municipal official from that city.
- Keep a general welcome when no municipality is available.
- Verify the app builds and the mobile chat welcome renders correctly.

## Technical details
- Reuse the existing subscriber profile and municipality data rather than adding new storage.
- Limit the change to the chat welcome and its municipality lookup.
