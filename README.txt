MyPantry 0.8 — 143 imported recipe records with offline title and ingredient search. Replace the existing six app files in the same GitHub Pages repository. Local storage key unchanged. Recipe content is structurally checked, not individually verified. Pantry matching is approximate, not quantity-aware. Receipt OCR and scheduled notifications remain unimplemented. Offline use requires successful initial service worker installation.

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
