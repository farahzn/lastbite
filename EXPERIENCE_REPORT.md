# LastBite experience refinement

## What changed

- Home uses one centred column up to 720 CSS pixels with document scrolling and centred floating navigation. Scrollbars are visually hidden. Dialogs retain their own scrolling.
- Three scenes introduce Bumi, show a fridge turning ingredients into a salad and illustrate all seven My Planet stages. Neither onboarding nor replay awards progress.
- Registration, sign-in, recovery and provider selection lead to the existing household profile. Eight steps separate cooking time, shopping and confidence. The local save records the unfinished step and clears that marker on completion. Signed-in users with completed profiles open My products directly. Earlier completed profiles are treated as existing local sessions. Sign out returns to authentication and retains the kitchen.
- Profile offers **Replay introduction** without changing kitchen data and **Reset prototype to original demo** with confirmation. Reset replaces this browser’s demo data. For a fresh test without resetting a saved kitchen, use a private window.
- Bumi uses the existing SVG layers for expression, gestures and growth. Offscreen character motion pauses. Reduced motion shows the grown preview immediately. Optional sound starts off, uses short synthesised cues and follows the saved My Planet preference.
- Ingredient ideas rank available options first. Potatoes scale from single portions to family dishes. Low Effort falls back to the nearest available preparation time. No Cooking requires explicitly cold options. Storage guidance remains available when no dish fits. Times are estimates and recipe coverage is limited to the local catalogue.
- Desktop Nourish cards share equal grid tracks with flexible copy and aligned buttons. Mobile cards stack.
- **Ask** opens the dark voice demo. **Type instead** supports Enter and Send. Replies use available ingredients, dates, meal filters, shopping items, nutrition facts and real progression. The two input modes share history until the dialog closes.

## Simulation boundaries

Use fictional details. Email forms accept only the displayed demo password `Bumi1234`. No email address or password is saved by LastBite or sent to a service. Google and Apple offer a fictional local account. Recovery sends no email. All entry routes share one browser-local kitchen. There is no account isolation, cloud sync, recording, speech recognition or live AI. The microphone submits a sample question. Scripted answers can miss unfamiliar wording and cannot establish food safety. Scanner recognition remains simulated.

## Checks

The production build includes TypeScript compilation. The existing suite covers 19 domain cases. The optional Python Playwright tests use installed Chromium and take the local preview URL as their first argument. Set the SCREENSHOTS environment variable to capture images.

- `tests/responsive.py` checks nine viewports from 320×568 to 1920×1080, including tablet and landscape, plus keyboard focus, touch emulation and reduced motion.
- `tests/journey.py` exercises storytelling, both demo providers, email validation, recovery, sign-in, household resume, replay, sound persistence, voice and text history, meal navigation and reset.
- `tests/session.py` checks migration, replay, sign-out and confirmed deductions against a kitchen with existing wins and shopping data.
- Additional browser checks covered cooking modes, inventory, deductions, substitutions, shopping and checkout, scanner paths, celebrations, duplicate rewards, preferences, older local saves and all eight assistant topics.

Physical devices, native mobile keyboards, other browser engines, screen readers and audible quality on hardware were not verified. Browser checks used simulated local data.
