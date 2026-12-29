# LastBite 2.1 | Visual experience and interaction refinement

**Farah Zainab · Bauhaus-Universität Weimar · Too Much Waste!**

## Scope and comparison

The research question is whether clearer inventory actions and a more expressive companion help households decide what to use, preserve or skip buying. No participant outcomes or environmental savings have been measured.

The original prototype remains on [promptathon-baseline](https://github.com/farahzn/lastbite/tree/promptathon-baseline) at 7d9f193. [LastBite 2.0](https://github.com/farahzn/lastbite/tree/lastbite-2) remains at 3d8e367. This pass started on lastbite-2.1 from that commit. The same GitHub-connected Netlify project serves [LastBite](https://lastbite-478r.netlify.app). Access controls were left unchanged.

| Area | 2.0 | 2.1 |
|---|---|---|
| Products | Tall stack above inventory, controls could overlap rows | Shorter companion, compact rescue actions, illustrated rows and reserved space for floating navigation |
| Companion | Simple planet and text history | Bumi has articulated expressions, layered lighting, moving growth elements, a seven-stage timeline and collected badges |
| Inventory | Correction form before decisions | Immediate use, planning, sharing and disposal actions with optional count and date editing |
| Cooking | Time-based filter and limited preparation copy | Explicit cold recipes, additional quick options, preparation steps and relevant safety notes |
| Shopping | Text inventory and a prominent purchase override | Illustrated quantities, progressive disclosure, prioritised use of existing stock and a return path from corrections |
| Missing | Ingredient chips | Connected pieces, separate on-list and missing states, a snapping substitute and a completion reaction |
| Nourish | Technical nutrient summaries | Benefit headlines, current quantity, date context and a relevant action |
| Scanner and alerts | Sample text over the scanner line and generic date alerts | Isolated scan frame, simulated recognition, ingredient feedback and actionable date reminders |
| Layout | Wide bottom sheets and competing controls | One application structure, an 800 px maximum shell, compact desktop dialogs and mobile sheets |

## Implementation decisions

- React, strict TypeScript, Vite, CSS and browser storage remain the stack. No additional packages, external AI services or camera permissions were introduced. Original vector artwork lives in src/Bumi.tsx and src/Ingredient.tsx. Unknown ingredients receive a lettered grocery bag. Related foods may share a drawing.
- The existing lastbite-demo-v2 data key, inventory identifiers, household profile, wins and thresholds of 0, 1, 3, 6, 10, 15 and 21 remain intact. Missing list quantities default to one. Reminder read state follows the current set of dated products. Growth remains symbolic and independent of streak expiry.
- Stock changes commit immediately. The one-second ingredient flight and Bumi reaction are nonblocking. Ingredient selection and substitution use smaller reactions. Meaningful wins use a celebration sheet and threshold crossings use full-screen growth with a dismissible sequence. CSS and native browser motion respect reduced motion. Web Audio follows the stored sound preference.
- A shopping decision to use existing food records a skipped purchase once per matching batch. A use-today plan, a correction, a purchase or a puzzle alone does not count. A meal uses the earliest eligible batch per ingredient. The deduction identity uses batch IDs and starting amounts. Restoring identical quantities after a correction can cause a later matching deduction to be treated as already recorded.
- The curated meal and substitution rules are limited. No Cooking requires an explicit cold preparation flag. Low Effort ranks short, simple hot preparations separately from cold options. Diet and allergen filters cover recognised examples only. Check labels, storage conditions and cross-contact. The source model stores one generic date without a verified date type. Sample dates are illustrative. No visual inspection, scan or generic date can establish safety.
- Scanner results, assistant responses and delivery of notifications remain simulations. No background scheduling or location tracking runs. Quiet hours and the daily suggestion limit affect the in-app digest. Nutrition content uses the general nutrient functions documented in the 2.0 report.

## Verification

The original 13 tests passed before editing. All 17 tests passed after refinement, including checks for mode selection, quantity language, puzzle eligibility and preserved evolution thresholds. The production build passed strict TypeScript compilation and Vite bundling.

Chromium checks covered 320×568, 375×667, 390×844, 430×932, 768×960, 1024×768, 1280×600, 1440×960, 1920×1080 and 844×390 landscape. Home and puzzle checks found no horizontal overflow in the tested panels. Separate Chromium runs at 125% and 200% zoom verified the shopping dialog fit its available width. Screenshots were inspected at phone, tablet and desktop sizes. The review gallery and silent browser recording accompany this report separately.

Browser interactions covered onboarding, profile and food preferences, manual addition, both scanner samples, correcting duplicates, changing quantities, purchasing, modes, ingredient substitution, Nourish, cooking, partial deductions, preservation, sharing, postponement, disposal, notifications, assistant questions, reset-free reloads and a synthetic seven-stage history. Checks also covered empty inventory, long names, past dates, repeated actions, Escape, returning focus, preservation of scroll position and reduced motion. Web Audio oscillator creation was checked with sound on and off. Audio quality was not evaluated by listening.

An animation recording verified the product catch, puzzle snap, growth, cooking-mode reactions and simulated scan. Review exposed a scanner CSS collision that compressed the produce frame. The final recording shows the corrected frame. The reporting artifacts use browser captures, not participant data.

## Next review

Check whether people discover the first inventory action, understand the distinction between buying and owning, and can tell why Bumi grew. Use separate browser profiles for comparison because the two versions share storage. Check access from a participant account before scheduling sessions. Physical phones, Safari, Firefox, assistive technology and participant usability still require validation.

Farah supplied the product direction and review brief. OpenAI Codex assisted with implementation, original SVG artwork, copy, testing, browser capture and this report.
