# DH Medical Support
Next.js 14 (App Router) + MongoDB (Mongoose) + Cloudinary + GSAP + Framer Motion.

## Run
1. `cp .env.example .env.local` and fill in values
2. `npm install`
3. `npm run dev` -> http://localhost:3000
4. Optional sample data: open `/api/seed?key=YOUR_SEED_KEY`

## Deploy
Push to GitHub, import in Vercel, add the same env vars.

## Pharmacy and specialist features
- Manage pharmacy names, contact details, addresses, listed medicines, and decimal `latitude`/`longitude` coordinates in **Admin → Pharmacies**. Coordinates are required for new or edited locations.
- Manage real blood-bank directory entries in **Admin → Blood Banks**. The public `/blood-bank` page provides all-listings, nearby, and location/blood-group search tabs; the home-page services section links to the directory.
- The public pharmacy directory is separate from medicine ordering. It includes an all-pharmacies card list and automatically requests location when users open nearby search; it tracks approximate straight-line distance and opens Google Maps directions in walking or driving mode.
- `medicines` is a separately searchable list of pharmacy-listed stock. Order requests are handed off to the pharmacy through WhatsApp and must be confirmed there; there is no stock reservation or pharmacy checkout.
- The specialist finder is a local keyword matcher, not an AI model or diagnosis tool. Symptom text stays in the browser and is not submitted to the server.
- Prescription image OCR runs in the browser with Tesseract.js (`eng+ben`). It returns unverified raw text only; handwriting can be misread, and PDF uploads are stored for manual review without OCR. Original files continue to be uploaded for review.

## Current status and handoff

This section records the current implementation state for the next developer or AI assistant. Check `git status` before editing: the working tree already contains many changes from the ongoing feature work. Preserve them; do not reset or discard unrelated changes.

### Implemented

- Doctor directory cards, specialist matching, appointment requests, and admin doctor management are present. Only active and verified doctor profiles are public.
- Pharmacy administration and public directory cards are present. Nearby pharmacy search requests browser location and uses saved coordinates. Medicine ordering is separate and hands off through WhatsApp.
- A separate blood-bank page, public directory/search, admin CRUD, dashboard access, and location-coordinate fields are present.
- Provider chat accounts can be assigned by an admin: register the provider login, set its role to `doctor`, `pharmacy`, or `bloodbank` in **Admin → Users**, then use the matching account email in the provider's admin listing. Public Chat buttons require an active linked account; doctors must be verified, and pharmacies must have a verified license.
- Provider conversations require login and are private to the patient/caregiver and linked provider. Messages are stored in MongoDB. Hiding a chat removes it from that user's inbox; it does not erase the stored history. Authorized admins can review chat history at **Admin → Chat History**.
- The signed-in chat experience uses a responsive Messenger-style inbox and thread. The login dialog stays open when users click outside it and closes only from its close button or after successful sign-in.
- Audio/video calls use browser WebRTC peer-to-peer media with public STUN-assisted connection discovery. Call signaling is stored temporarily in MongoDB and has a 10-minute TTL; call media is not stored by this app.
- Prescription image OCR is browser-side and raw/unverified; PDFs remain for manual review.
- Page metadata, sitemap/robots routes, and mobile-oriented tab/card styles have been added.
- A shared `lib/distance.js` helper powers straight-line distance calculations for pharmacies and blood banks. Blood-bank nearby search requests browser location when its tab is opened, filters by radius, updates distance, and uses coordinates for map directions.
- The site-wide help widget is a free local keyword/FAQ guide. It does not call an AI service, and it routes health questions away from diagnosis or treatment advice. Each page visit starts a separate chat; recent chats are saved in that browser's local storage and can be reopened or separated with **New chat** (oldest sessions are capped).
- Pharmacy and blood-bank records support an optional HTTPS or same-site image path. Missing/broken photos use the provided 3D defaults in `public/pharmacy.jpg` and `public/bloodbankdefult.jpg`; doctor cards use `public/dcotor.jpg`. These are generic service illustrations, not photos of actual providers.

### Remaining requirements

1. **Add verified directory data:** At the last check, public APIs returned **0 pharmacies** and **0 blood banks**. Empty directory states are expected until admins add real, verified listings with location coordinates. Do not seed fabricated public listings or present generated imagery as a photo of a real business.
2. **Validate provider chat end to end:** Register test patient and provider accounts, promote the provider using **Admin → Users**, link the same login email to an active real provider record, and test message send/receive, user-side hide/reopen, admin history access, and unauthorized access denial.
3. **Test calls on real devices/networks:** Calls are best-effort P2P and may fail behind restrictive NATs or firewalls. Do not promise universal call connectivity until a secure TURN relay is deployed and tested. Obtain consent before browser camera/microphone access.
4. **Review privacy and operations before production:** Chat messages may contain sensitive health information. Publish a clear consent/retention policy, restrict and audit admin access, use backups and secure hosting, and decide a lawful retention period. User-side hide is not deletion from the database.
5. **Further validation:** Before release, repeat `git diff --check` and an isolated production build after any edits. This turn's isolated build and diff check passed. Unauthenticated `/api/chats` returned 401, `/api/admin/chats` returned 403, the chat page showed the sign-in gate, and browser validation confirmed outside clicks do not close the login dialog while the close button does. Database-backed participant flows and live calls still need real test accounts/devices.

### Instructions for the next AI assistant

1. Read this handoff and inspect `git status` before editing. Preserve all existing changes; do not reset or discard work.
2. Check the latest `README.md` implementation/remaining sections and the chat routes, schemas, and UI before making follow-up changes.
3. Run the isolated production build and fix only issues introduced by the chat work. Verify the app against MongoDB with test accounts if environment credentials are available; never invent public provider records.
4. Exercise both participant roles: a patient/caregiver starts a conversation from a linked directory card, the provider replies from `/chat`, and an admin reviews the same history at `/admin/chats`. Confirm that nonparticipants cannot read/send messages and that hide never removes database records.
5. Test audio-only and video calls in at least two browsers/devices. Explain the STUN-only limitation honestly; configure and validate a TURN service before claiming reliable production calls.
6. Confirm directory cards only show Chat for active, role-matched linked accounts. Verify account linking on doctor, pharmacy, and blood-bank admin forms.
7. Update this README with test results, deployment requirements, any unresolved risks, and the next concrete step before handing the task off.

### Relevant implementation files

- Public directories: `components/PharmacyDirectory.js`, `components/BloodBankDirectory.js`, `components/BloodBankPageContent.js`, `components/Finders.js`
- Site helper and listing imagery: `components/SiteHelpChatbot.js`, `components/DirectoryImage.js`, `components/DoctorDirectory.js`, `lib/listing-image.js`, `public/dcotor.jpg`, `public/pharmacy.jpg`, `public/bloodbankdefult.jpg`
- Admin forms: `components/admin/AdminPharmacies.js`, `components/admin/AdminBloodBanks.js`
- Provider chat UI and admin review: `components/ChatWorkspace.js`, `components/admin/AdminChatHistory.js`
- Chat APIs and authorization: `app/api/chats/`, `app/api/admin/chats/`, `lib/chat.js`, `lib/provider-accounts.js`
- Data and validation: `lib/models.js`, `lib/pharmacy.js`, `lib/blood-banks.js`, `lib/distance.js`
- Labels/styles/global provider: `lib/i18n.js`, `app/globals.css`, `components/Providers.js`
- Prescription OCR: `components/Scanner.js`, `app/api/scan/route.js`

### Safety and data notes

- Geolocation requires browser permission and saved directory coordinates. Current distances are straight-line estimates; Google Maps provides route directions.
- Medicine stock and blood-group availability must be confirmed directly with the pharmacy/blood bank.
- The specialist finder is not medical AI. OCR is not guaranteed accurate and must be checked against the uploaded original by an authorized reviewer.
- The website-help chatbot is a local navigation guide, not a medical chatbot; user questions are not sent to an AI service.
- **Site-help** chat history is isolated to the current browser profile/device, is not synchronized to an account, and should not contain sensitive medical or identity details. This is separate from provider chat, which is stored in MongoDB and can be reviewed by admins.
- Dependency audit previously reported 4 vulnerabilities (1 high, 3 critical). Review package advisories and compatibility before changing dependencies; do not apply `npm audit fix --force` blindly.
