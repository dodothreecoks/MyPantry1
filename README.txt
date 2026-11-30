My Pantry 0.8 — 143 imported recipe records with offline title and ingredient search. Replace the existing six app files in the same GitHub Pages repository. Local storage key unchanged. Recipe content is structurally checked, not individually verified. Pantry matching is approximate, not quantity-aware. Receipt OCR and scheduled notifications remain unimplemented. Offline use requires successful initial service worker installation.

Version 0.9: What Can I Cook? ingredient matching. Name matching only; verify quantities and ingredient types.

Version 0.10: Offline rule-based original recipes, six cooking patterns. Generated recipes are not kitchen-tested; water assumed, quantities not verified.

Version 0.11: Expanded sandwich generator. Uses recognized ingredient names; generated recipes are not kitchen-tested.

Version 0.12: Six additional soup patterns. Generated quantities are suggestions for two servings, not inventory-verified.
Version 0.13: quantity checks; manual entries override pantry amounts for matching names. Unsupported units remain unverified.

0.14: Serving sliders; numeric ingredient prefixes scale, original instructions remain unchanged. Non-serving yields are not scaled.

Version 0.17: white serving slider knob; gold track unchanged.

Version 0.18: Eight offline snack patterns; original two-serving quantities, not kitchen-tested.

Version 0.19: 20 additional snack patterns (28 total). Generated recipes are not kitchen-tested.

Version 0.20: 22 additional snack patterns (50 total).

Version 0.21: alphabetical recipe categories and existing-recipe-first cook results.

Version 0.22: gold price-tag category labels on library, home and existing recipe matches.

0.24: Separate Appetizers, Dips, Pasta and Noodles; rice-based stroganoff moved to Main Dishes.

0.48: Firebase email/password and Google popup sign-in, password reset, per-user cloud document /users/{uid}, guest migration by confirmation, local account cache and revision-checked writes. Upload all files including cloud.js. Keep Spark plan and published owner-only rules. Sync now refreshes a clean account from server; conflicts pause writes, not automatically merged. Guest mode remains usable offline after initial cache installation; Firebase SDK availability and cached authentication determine whether account mode works offline. Google popup may be blocked in installed iOS PWA; try Safari. Live Firebase and iPhone testing required. Do not clear old app data before confirming cloud save.

0.49: Dedicated account screen on launch; Continue as guest opens the main app. My account is in the navigation menu. Successful online account loading opens the main app.

Version 0.50: isolated account screen with visible version marker. Update index.html, cloud.js and sw.js together.

0.51: Content-sized pages, reduced account top spacing, reset scroll on tab/account navigation and reduced automatic search scrolling. Update index.html, sw.js and README.txt; cloud.js unchanged.

0.52: Push permission, FCM device registration, test token, foreground banner and background push worker. Upload index.html, sw.js, notifications.js, firebase-messaging-sw.js and README.txt. Open installed iOS Home Screen app online, Settings > Enable Notifications, copy test token into Firebase Messaging test device. No scheduled sender or expiration alerts yet; no tokens uploaded to Firestore. Device registration and delivery need live testing. Disable removes FCM token; OS permission is managed separately.

0.54: Complete stability package. Versioned app-shell cache; notification registration restoration after enabling in this version; worker activation timeout; cached account access on cloud failure; safe revision conflicts remain unresolved manually. Upload all ten files together. Scheduled notifications still require a sender. Live browser and Firebase tests pending.

0.55: My Pantry branding and optional personalized reminders. Upload all app files plus meal-catalog.json, scripts/reminders.py and .github/workflows/pantry-reminders.yml to the existing repo, retaining folder paths. In Firebase Project settings > Service accounts, generate a private service account key if permitted. In GitHub Settings > Secrets and variables > Actions, create repository secret FIREBASE_SERVICE_ACCOUNT with the entire JSON contents. Never commit the key, paste it in chat, or upload it to the repository as a file. Enable the workflow in Actions; run it manually to check connectivity (messages only within scheduled local hours). Sign in, sync pantry, enable push, then enable personalized reminders. One device per account. Scheduled jobs may run late or be skipped; public repo schedules may disable after 60 days of inactivity. Failed sends are not retried that day to avoid duplicates. Expiration reminders at 9 AM, 3 days through date. Recipe matches are approximate; verify required ingredients. Keep Spark plan; quotas apply. GitHub scheduled workflows require the default branch. Do not grant untrusted collaborators workflow write access; they could access secrets. Live scheduler and device tests pending.

Version 0.59: 44 Food Hero entries added; 187 library entries total. Source: Food Hero — My Recipes, Oregon State University Extension Service, uploaded cookbook, pages 5–32. Directions adapted from the supplied source; no kitchen testing performed. Review source attribution and redistribution permissions before public release.

0.60: Added 110 recipe records from VA One-Pot Meals, VA Cooking Around the World, and LifeSource Winter Soups & Stews. Total 297. Automated extraction; review against source before cooking or redistribution. USU import not included.

0.61: Corrected nine flagged recipes against supplied source pages. Updated affected meal catalog entries. Cauliflower Cheese Soup source omits oven temperature for crisps; warning retained. No kitchen or live device testing. USU import still pending.

0.62: Removed Cauliflower Cheese Soup. Imported 86 Utah State cookbook recipes via automated extraction; source review required. 382 total.

0.63: Approved metallic gold chef hat replaces crown in header and account screen; refreshed home screen icons. Recipe catalogs unchanged.
