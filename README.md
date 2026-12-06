# CarWise – Explainable Used-Car Guide (Phase 4 working app)

A simple Expo / React Native app (Android + iOS) that follows our Phase 3 Figma file (CarWise_Phase3).
**All data is sample data kept inside the app. There is no real server.**

## Install and run
1. Install Node.js 18 or newer, and the **Expo Go** app on your phone.
2. Open a terminal in this folder and run `npm install`, then `npx expo start`.
3. Scan the QR code with Expo Go (Android) or the Camera app (iOS). Your phone and laptop must be on the same Wi-Fi.
   You can also press `a` to open an Android emulator.

## Test login
- Email: `demo@carwise.pk`  Password: `carwise123`
- Or tap **Continue as Guest Buyer**. Guests can browse and compare, but they must log in to save cars, contact sellers or sell a car.
- The Sign Up tab accepts any valid email and a password of 6 characters or more. Nothing is sent anywhere.

## The three core tasks
| Task | Screens in the app (Figma screen numbers) |
|---|---|
| Start-up | S1 Splash, S2 Onboarding, S3 Log in / Sign up, S4 Home |
| T1 Find my car | S5–S7 three steps → S8 Results (budget slider) → S9 Match breakdown → S10 What-if weights |
| T2 Browse and compare | S11 Browse (filters) → S12 Car details → S13 Compare → S14 Price check → S15 Inspection checklist |
| T3 Save, contact and sell | S16 Saved cars → S17 Contact seller → S18 Seller dashboard → S19 Create / edit listing |
| Settings | S20 Profile & settings (text size, Urdu labels, log out) → S21 Help / how scores work |

Every screen has a back button (top left, 48×48) and Android's back gesture also works.

## States (same as the App-wide States page in Figma)
- **Loading:** splash, results, browse, sending a message.
- **Empty:** no matching cars, no saved cars, nothing to compare, no filter results, no listings, no help topics found.
- **Validation:** login, sign up, the three steps, contact message, create listing (year, price, mileage, city, photo), edit profile.
- **Errors:** no internet, server error, session expired, photo permission turned off, photo too big.
- **Confirmations:** clear saved cars, delete listing, log out (dialogs); remove car and clear all (toast with Undo).

**How to show the error states in the demo:** open Profile & Settings → **Testing tools** and switch on
"Pretend there is no internet", "Pretend the server fails" or "Expire my session". Real loss of internet is also detected.
For photo permission, deny photo access when the Create Listing screen asks.

## How the match score works
Pick up to 3 priorities. Priority 1 counts ×3, priority 2 ×2, priority 3 ×1. Each car has a 1–5 rating for each priority (sample data).
Points = rating × weight, and score % = points ÷ maximum points. Example: 5×3 + 4×2 + 4×1 = 27 of 30 = 90%.
On the What-if screen you can set every weight yourself (0–3) and see the ranking change.

## Accessibility (Phase 4 Step 1 rules)
Body text is 16 or larger, buttons and taps are at least 48 tall, and text colours pass WCAG AA contrast.
Profile has a text size setting (Normal 100%, Large 150%, Max 200%) and an optional Urdu label for key words.

## Differences from the Figma file
- Button labels are 18 instead of 24 so long labels fit on small phones.
- The Figma prototype switches states with buttons; the app uses the Testing tools switches instead.
- Photos you add on Create Listing come from your phone gallery. The three sample car photos are from our Figma file.

## Folder guide
- `App.js` – navigation (all 21 screens)
- `src/theme.js` – colours, font, sizes from our design system
- `src/data/cars.js` – sample cars
- `src/scoring.js` – matching and score logic
- `src/api.js` – pretend server (loading, offline and error)
- `src/store.js` – login, saved cars, compare, listings, settings (saved on the phone with AsyncStorage)
- `src/components/` – shared buttons, fields, chips, cards, dialogs, toasts, compare tray
- `src/screens/` – one file per screen

## Known limits
- Login, messages and listings are not real; they stay on the phone only.
- Market price ranges are sample numbers, not real valuations.

## Team and credits
- Built by: _(add names and who built which screens)_
- AI use: Claude (Anthropic) helped finish the missing screens, the app-wide states and this README. Declare this in Section 1 of the Phase 4 document.
- Font: Inter (Google Fonts, via `@expo-google-fonts/inter`). Car photos: taken from our CarWise_Phase3 Figma file.
- No passwords or keys are stored in this project. The test login above is fake sample data.
