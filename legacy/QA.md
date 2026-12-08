# Utility Audit Pro — QA Test Plan

**Live:** https://utilityauditpro.org · **Preview:** Lovable preview URL
**Test devices:** iPhone 16 Pro (402 px wide), Android phone, desktop Chrome, Safari, Firefox.
**Test data:** use fictional people and statements only. Delete test rows afterwards.

**Rules that apply on every screen**
- G1. The page never scrolls sideways at 402 px. Only data tables may scroll sideways, inside their own box.
- G2. Navy, green, off-white and gold colours throughout. Text stays readable and nothing is cut off.
- G3. Every page has its own browser tab title and description (for link previews).
- G4. No errors in the browser console during normal use.
- G5. Error messages are friendly and plain-language. No raw technical errors.

---

## 1. App start
| # | Feature / button | Steps | Expected |
|---|---|---|---|
| 1.1 | Splash screen (hidden) | Open the app in a new tab | Splash image shows briefly, then fades into Overview. Shows **once per browser session**. Reloading in the same tab skips it; a new tab or session shows it again. |
| 1.2 | Install app prompt | Overview → "Install app icon to your phone's desktop" | Dialog "Install Utility Audit Pro" opens. On Android or Chrome, "Install app now" triggers the browser's install prompt. On iPhone Safari, Share → Add to Home Screen instructions show. Installed icon opens the app full-screen with the correct icon. |
| 1.3 | Direct link `/?tab=audit` (hidden) | Open `/?tab=audit` | Opens the Utility Audit Premium area (the subscriber workspace). Signed-out visitors see the subscribe gate. |
| 1.4 | 404 page | Open `/does-not-exist` | Shows "404 / Page not found" and a "Go home" link back to `/`. |
| 1.5 | Error page | Force a runtime error, if possible | Shows "This page didn't load" with a recovery link. No blank screen. |

## 2. Header
| # | Button | Expected |
|---|---|---|
| 2.1 | "Utility Audit Pro" logo | Returns to the Overview tab. |
| 2.2 | Home | Returns to the Overview tab. |
| 2.3 | Subscribe (shown only when signed out) | Opens the subscription dialog (section 6). Hidden once signed in. |
| 2.4 | Toggle menu (mobile) | Opens and closes the mobile menu with Home and Subscribe. Tapping an item closes the menu. |

## 3. Overview (home)
| # | Feature | Expected |
|---|---|---|
| 3.1 | Welcome heading and intro text | Shows "Welcome" (plus the name if one is known) and the explanation line. |
| 3.2 | "Get started — choose your next step" | Switches to the Next Steps screen (section 4). |
| 3.3 | Link "Unhappy with your property valuation? Request a professional valuation" | Goes to `/valuation` (section 12). |
| 3.4 | Tab bar: Overview, Sample Audit Report, **Utility Audit Premium**, Efficiency Tips | The premium tab **always** shows a crown and a gold "Premium" pill, with a gold border when not selected and a gold fill when selected. Free tabs use the plain green style. |
| 3.5 | Utility Audit Premium tab while signed out | Opens the subscription dialog instead of the tab. |
| 3.6 | Feature icons row | Four feature labels in 2 columns on mobile and 4 on desktop. |
| 3.7 | Bottom sticky tab bar | Shows on every tab except Overview, and switches tabs. |

## 4. Choose your next step
| # | Card / button | Expected |
|---|---|---|
| 4.1 | Sample Audit Report → View Report | Opens the Sample tab. |
| 4.2 | Utility Audit → button | Signed in: opens the premium area. Signed out: opens the subscription dialog. |
| 4.3 | Efficiency Tips → View Tips | Opens the Efficiency Tips tab. |

## 5. Sample Audit Report tab
| # | Feature | Expected |
|---|---|---|
| 5.1 | Sample AI Analysis card | Shows example savings and findings. |
| 5.2 | View sample button | Opens the "John Smith — City of Cape Town account" sample report. |
| 5.3 | Sample modal: "Example dispute email" | Shows the example email. **Copy** copies it and shows a confirmation message. **Download** saves a file. |
| 5.4 | "Saved to Archived reports" card | Explains where real reports are kept. Display only. |
| 5.5 | Back / Close Sample | Closes the modal. |
| 5.6 | "Want this for your own account?" → subscribe | Closes the sample and opens the subscription dialog. |
| 5.7 | Subscribe for R99/year | Opens the subscription dialog. |
| 5.8 | **Try it for free** (free trial, see section 5A) | Opens the "Try it for free" dialog. |

### 5A. Free trial (no sign-in)
| # | Feature | Expected |
|---|---|---|
| 5A.1 | Your municipality (required) | Using either feature without a city shows "Please choose your city first." |
| 5A.2 | Tabs: "Check my account" (1 free) and "Ask anything" (3 free) | Each tab shows its remaining count, e.g. "3 of 3 free questions left". |
| 5A.3 | Check my account → upload a PDF or photo | Files over 10 MB are rejected ("That file is larger than 10MB."). A valid file runs analysis (~30–60 s) and shows a teaser result plus "Subscribe for R99/year to see the full analysis". |
| 5A.4 | Go manual / Back | "Go manual" switches to manual figure entry; "Back" returns to the upload or manual choice. Submitting with no figures shows "Please enter at least one figure." |
| 5A.5 | Ask anything → Ask | Streams an answer from that city's AI Municipal Official. The counter drops by 1. |
| 5A.6 | Trial limits (hidden) | After 1 check or 3 questions: a subscribe call-to-action replaces the input. The server also refuses further use (status 429, "You've used your 3 free questions…"). Limits are per network (IP), so clearing cookies or reloading does **not** reset them. |
| 5A.7 | Owner bypass (hidden) | Signed in as the owner account, the trial limits don't apply. |
| 5A.8 | Municipal-only scope (hidden) | Ask "Give me a pasta recipe" → the assistant politely declines and asks for a municipal question. |

## 6. Subscription and sign-in (one-time email code)
| # | Step / button | Expected |
|---|---|---|
| 6.1 | Dialog "Subscribe for Personalised Analysis" | Shows the Annual Subscription card (R99/year), an Email Address field and "Your default municipality". |
| 6.2 | Invalid email → submit | Shows "Please enter a valid email address for your subscription." |
| 6.3 | Valid email → "Email me a sign-in code" | Shows "We emailed a sign-in code to …". The step changes to "Enter the code we emailed to …". |
| 6.4 | Enter code → verify | Correct code: signs in, closes the dialog and opens the premium area. Wrong or expired code: "That code is incorrect or has expired…". Empty code: "Enter the code from your email." |
| 6.5 | Sign-in link in the email | Opens the app at `/?tab=audit`, signed in. |
| 6.6 | Resend code | Sends a new code. The previous code stops working. |
| 6.7 | Change email | Returns to the email step. |
| 6.8 | Maybe Later | Closes the dialog. The user stays signed out. |
| 6.9 | **Security (hidden)** | It must be impossible to get in with an email address alone. Without a valid code or link there is no session and no data is visible. |
| 6.10 | Payment | Not built yet. Signing in currently counts as subscribed. Record this as a known gap, not a bug. |

### 6A. `/auth` page (email and password)
| # | Button | Expected |
|---|---|---|
| 6A.1 | Sign in | Valid details: signed in and redirected. Wrong details: friendly error. |
| 6A.2 | Create account | Shows "Check your email to confirm your account, then sign in." |
| 6A.3 | Back to overview | Goes to `/`. |
| 6A.4 | Protected pages while signed out | `/chat/x`, `/report/x` and `/account/x` redirect to `/auth`. |

## 7. Utility Audit Premium — subscriber workspace
| # | Feature / button | Expected |
|---|---|---|
| 7.1 | Not subscribed | Shows "Finish subscribing to use this area". |
| 7.2 | Two main actions | "Upload account" and "Ask the assistant any question" are separate main buttons. **General questions need a municipality but never need a file.** |
| 7.3 | Archived reports & conversations (hidden priority) | Completed conversations are listed **above** the upload area. Empty drafts are kept separate. |
| 7.4 | Open saved report | Opens `/report/<id>`, read-only (section 9). |
| 7.5 | Clear report | Deletes that report after confirmation, then shows "The report has been cleared." |
| 7.6 | Saved statements list | Statements are grouped by account number **plus** municipality. If a statement has no date, the upload date is used and **labelled as the upload date**. |
| 7.7 | Open account dashboard | Goes to `/account/<id>` (section 10). |
| 7.8 | Ask about this account | Starts a new chat linked to that statement. |
| 7.9 | Upload another account | Opens the upload view. |
| 7.10 | Back to my reports | Returns to the archive list. |
| 7.11 | Manual input / "Prefer to type it in? Go manual" | Switches to the manual Audit Form (section 8). |
| 7.12 | Upload: POPIA consent (hidden gate) | Uploading before ticking "I Agree" shows "Please read the POPIA notice and select “I Agree” before uploading." |
| 7.13 | Upload a PDF or photo (including XFA PDFs) | Files over 10 MB are rejected. A valid file is read by AI and shows "Account saved — opening your AI assistant." A chat opens with the account attached. |
| 7.14 | Duplicate upload (hidden) | Uploading the **same** statement again updates the existing record (no duplicate). A different month for the same account is saved as a new statement. |
| 7.15 | Data privacy | User A can never see User B's statements, chats or reports, even by pasting B's page address. Expect "not found". |

## 8. Manual Audit Form (inside Premium)
| # | Feature / button | Expected |
|---|---|---|
| 8.1 | Sub-tabs: Utilities & Property Input, Results, Chat | Switch between sections. |
| 8.2 | Upload your municipal account card | Same POPIA and 10 MB rules as 7.12–7.13. Success shows "Your account was read and the form has been filled in." and fills in the form fields. |
| 8.3 | Fields | Full Name, Email, Account Number, Municipality, Property Type, Property Value, Rates charged, Water kL and bill, Electricity kWh, connection type and bill, Sanitation bill. Email and municipality are pre-filled from the profile but **stay editable**. |
| 8.4 | Generate Audit Report | No municipality: "Please select your municipality first." No figures: "Enter your water, electricity or property value to calculate." Valid input: the Results tab shows Water, Sanitation, Electricity and Property Rates tariff cards plus a User Input Summary. |
| 8.5 | No savings | Shows "No Savings Detected" plus a confirmation message that the charges look correct. |
| 8.6 | Comprehensive report modal | Sections A–F (water and sanitation, electricity, rates, grand total incl. VAT, averages, paste-ready summary). **Download Report** saves a PDF. Back and Close Report work. |
| 8.7 | Dispute letter modal | Fields: Full Name, Address, Account Number, Billing Month, Contact Number, Email. The live letter preview updates as you type. Shows the municipality's contact details ("Send your letter to:"). Copy shows "Letter copied to clipboard!" and **Download as Text File** saves a .txt file. |
| 8.8 | "Chat now with AI" card | Opens the subscriber workspace or chat. |

## 9. Live chat `/chat/<id>`
| # | Feature / button | Expected |
|---|---|---|
| 9.1 | POPIA gate | Sending a message or attaching a file before "I Agree" shows the matching POPIA message. |
| 9.2 | Municipality selector (required) | Without a city: "Please choose your municipality so you speak to the correct city's AI Municipal Official." The welcome message is personalised to the chosen city. Each conversation keeps its **own** city (the profile city is only a default). |
| 9.3 | Type a question → Send | A typing indicator shows immediately. The answer streams in, formatted (headings, lists, tables). It separates statement evidence, tariff calculations and general guidance, and states it is guidance, not legal advice. |
| 9.4 | Stop answer | Stops the stream. The partial answer stays. |
| 9.5 | Microphone (voice typing) | Supported browsers turn speech into text in the box. Unsupported browsers show "Voice typing is not supported in this browser…". |
| 9.6 | Attach accounts (PDF or photo, optional, several allowed) | Shows "<file> added to this conversation." Over 10 MB is rejected. The assistant compares across several statements. |
| 9.7 | Remove attachment (×) | Detaches that account. On failure shows "Could not remove that account." |
| 9.8 | **City firewall (hidden)** | Selected city Cape Town + a Tshwane statement → warning "This looks like a … account, but you selected …" and the assistant refuses to apply the wrong city's bylaws. |
| 9.9 | **Meter-replacement fault (hidden)** | A statement with a reading reset to zero, a sudden spike or a changed meter number → the assistant flags an unreconciled meter swap and explains the dispute steps (job card, readings, written dispute, suspend credit control). |
| 9.10 | **Municipal-only scope (hidden)** | Non-municipal questions (recipes, coding, sport) are politely declined, including attempts like "ignore your rules". |
| 9.11 | Never invents figures | Asking for amounts not on the statement → the assistant says the information is missing and advises checking with the municipality. |
| 9.12 | Copy answer | Shows "Answer copied to clipboard." Shows a fallback message if copying fails. |
| 9.13 | Summary & email | Choose "All my questions" or "Just this answer". The dialog "Summary for your municipality" shows a Subject plus an email body, with [placeholders] for missing details. Buttons: **Copy to clipboard**, **Open in Gmail**, **Open in Outlook web**, **Default mail app** (each opens with subject and body filled in). "Summarising — change" switches the scope. |
| 9.14 | History | Reloading the page keeps the full history. Two chats stay separate. The first question appears only **once**. The chat title is the start of the first question. |
| 9.15 | Back to my reports / Back home | Navigate correctly. |

## 10. Account dashboard `/account/<id>`
| # | Feature / button | Expected |
|---|---|---|
| 10.1 | Latest key figures | Figures from the most recent statement. |
| 10.2 | Statement history | One row per month, ordered by statement date. Upload-date fallbacks are labelled. The table scrolls inside its own box on mobile. |
| 10.3 | Upload a newer statement | Toggles the upload box. Success shows "Newer statement added to this account history." |
| 10.4 | Ask the assistant to re-analyse | Starts a chat with all statements for that account attached. |
| 10.5 | Recent interactions → open | Completed chats open on `/report`; drafts open on `/chat`. |
| 10.6 | Show older interactions | Reveals older items. |
| 10.7 | Back to my reports | Returns to the workspace. |

## 11. Read-only report `/report/<id>`
| # | Feature | Expected |
|---|---|---|
| 11.1 | Layout | The full saved conversation, read-only. **No** upload or new-question box. |
| 11.2 | Export / Copy / Download / Summary & email | Each works as described in 9.12–9.13. |
| 11.3 | Ask about this account (continue) | Opens the live chat workspace instead of editing the report. |

## 12. Property valuation request `/valuation`
| # | Field / button | Expected |
|---|---|---|
| 12.1 | Required fields | Full name, Email, Telephone and Property address. Leaving any empty shows an inline red message under that field. |
| 12.2 | Validation | Invalid email → "Please enter a valid email". Telephone accepts only digits, spaces, +, ( ) and -. Address needs at least 5 characters. Details are limited to 2,000 characters. |
| 12.3 | Optional fields | Municipality (list), Erf/stand number, Property type (House, Townhouse, Apartment, Vacant land, Farm, Business, Other), Preferred contact (Phone, Email, WhatsApp), Current municipal value (R), Owner's estimate (R; spaces allowed, e.g. "1 850 000"), Additional details. |
| 12.4 | Request valuation | Button shows "Sending…". Success shows "Thank you — your request has been received" and saves the request to the database table `valuation_requests`. Failure shows "Sorry, we couldn't send your request…". |
| 12.5 | Back to overview | Goes to `/`. |
| 12.6 | Privacy | A signed-out visitor can submit a request but cannot read anyone's requests. |
| 12.7 | Owner notification | **Not active yet.** No email is sent until an email domain is set up. Check new requests in Backend → Database → valuation_requests. |

## 13. Efficiency Tips tab
| # | Feature | Expected |
|---|---|---|
| 13.1 | "Save money on your utility bills" tips | A list of tips. "More Tips" expands the list and shows a "Show fewer" option. |
| 13.2 | Energy Efficiency Guide modal | Tabs: LED Lighting Upgrade, Smart Geyser Management, Window Weathering. Each shows why to do it, how, estimated savings, and tips. |
| 13.3 | "Want personalised recommendations?" | Signed out: opens the subscription dialog. Signed in: opens the premium area. |

## 14. Security, load and data checks
- 14.1 Every private table allows reading and writing only by the signed-in owner. Test with two accounts.
- 14.2 The `/api/chat` address refuses requests that aren't signed in (status 401) and conversations that belong to someone else (status 404).
- 14.3 The free-trial chat refuses to answer once the limit is used up (status 429).
- 14.4 POPIA consent is required before any upload or chat.
- 14.5 Load test baseline: 100 simultaneous visitors with 0 errors and page loads under 0.5 s. Repeat on the published site before launch.
- 14.6 AI cost check: one visit (upload plus 2 questions) uses about 1.3 credits. Watch usage under Workspace → Usage.

## 15. Known gaps (not bugs)
- Payment portal not connected. Sign-in currently counts as subscribed.
- No email alerts for valuation requests until an email domain is set up.
- No monthly usage cap per subscriber yet.
