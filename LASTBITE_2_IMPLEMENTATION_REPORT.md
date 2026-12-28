# LastBite 2.0 | Individual expansion

**Farah Zainab · Bauhaus-Universität Weimar · Too Much Waste!**

## Comparison and authorship

The Prompt-a-thon baseline is preserved at [7d9f193](https://github.com/farahzn/lastbite/tree/promptathon-baseline). Before development, that branch and main pointed to the same commit. The original six tests and Vite production build passed. The original README, implementation report, source and Netlify configuration informed the work. Run the two branches in separate checkouts and browser profiles for comparison. Reset the prototype between participants.

The individual expansion follows Farah’s product brief. OpenAI Codex assisted with source inspection, implementation, the original SVG companion, interaction copy, Web Audio synthesis, tests, browser checks and this report. The original design and implementation remain the basis of the application. No participant research or measured environmental benefit is claimed.

| Before | Individual expansion | Decision to test |
|---|---|---|
| Products grouped by expiry, fixed featured meal | Ranked inventory matches, temporary effort preferences, rescue actions and confirmation | Can people find one practical meal quickly? |
| Binary use toggle | Count and date corrections, planning, consumption, preservation, sharing and neutral disposal | Can people tell a plan from an action? |
| Sample recipe sheets | Ingredient puzzle, available swaps, shopping handoff, alternatives and adjustable deductions | Do people understand what they have versus what they intend to buy? |
| Scanner and manual entry | Editable grocery list, duplicate warnings, simulated shopping scan and explicit checkout | Does checking home stock change the purchase decision? |
| Sample nutrition totals | Nourish links an owned ingredient to a nutrient function and a meal or planning action | Does the suggestion feel relevant and achievable? |
| Example streak, score and alerts | Boomy, local action history, seven visual stages, quiet hours and configurable digest | Is the feedback encouraging without putting pressure on participants? |

The six onboarding steps, household and dietary editing, expiry groups, product and recipe sheets, kids’ filter, profile, assistant, scanner and floating navigation remain. A single prominent rescue recommendation sits above the inventory. Check food moved into the recipe row to avoid covering products. Onest and a reduced Material Symbols Rounded font are local. The icon subset was generated from material-symbols 0.51.0 with fontTools, retaining ligatures used by the app. Regenerate it when adding icons. Font licenses are in public.

## Implementation and assumptions

- **State.** React and strict TypeScript remain client-only. The v2 store imports the original household and inventory on first use and writes a separate lastbite-demo-v2 record. It leaves lastbite-demo-v1 untouched. Fixed demo scores have no event history, so actual progress starts at zero. Reset clears v2 progress. Browser storage can be unavailable or cleared.
- **Meals.** The curated catalogue favors complete meals and earlier dates. Used and past-date batches are excluded. The earliest matching batch supplies each ingredient. Simple name variants are normalized. Portions are illustrative, with cups for milk and pieces for eggs, tomatoes and potatoes. Purchases start at one unit per list entry. Adjust quantities in Products. Effort resets on reload. Low effort allows up to ten minutes, no cooking uses the current cold ideas of five minutes or less.
- **Safety.** Recipe and substitution filters cover known ingredients in this small catalogue. They cannot verify processing, cross-contact, certification, suitability for children or every brand. Check packaging, storage, reheating and use-by instructions. No date or scan establishes safety. Preservation does not automatically extend a date.
- **Nourish.** The small library in src/kitchen.ts associates spinach with folate and cell division, tomatoes with vitamin C and collagen formation, broccoli with vitamin C and immunity, milk and yogurt with calcium and bone maintenance, and eggs and cheese with protein and muscle maintenance. Reference points for review are [EU Regulation 432/2012](https://eur-lex.europa.eu/eli/reg/2012/432/oj) and [USDA FoodData Central](https://fdc.nal.usda.gov/). These are general educational examples. No individual intake, deficiency or product-specific qualification is calculated.
- **Progress.** Confirmation records a local calendar day. Streaks count consecutive active days through today or yesterday. Growth thresholds are 0, 1, 3, 6, 10, 15 and 21 actions. Finishing, preserving and skipping extras are keyed by batch and action. Cooking uses selected batch IDs and starting quantities. Repeating an event cannot add a second win. Restoring stock does not erase achievements. Identical recreated stock can therefore suppress a later reward. The system relies on self-report. Sound defaults off and can be enabled by tapping Boomy. Motion follows the device preference.
- **Simulations.** Scanner results, shopping context, assistant replies and notifications are scripted. The digest shows up to two contextual suggestions by default, configurable with quiet hours. It recomputes when viewed and has no delivery log. Inventory dates remain accessible. There is no push, location tracking, camera inference, remote AI, account or sync. Planning and substitutions do not prove food was saved. Swaps last for the current recipe view. Shopping entries remain until explicitly removed or checked out.

## Verification and first review

Run npm test and npm run build on Node 22.18 or newer. The 13 tests cover dates, grouping, preferences, matching, deductions, duplicate names, effort filters, event identity, streaks and quiet hours. Chromium checks covered phone and desktop layouts, reduced motion, shopping and substitution, quantity editing, cooking, refresh, audio preference, scanner, profile, notifications, assistant, postponement, disposal and repeated completion. These engineering checks do not establish usability, screen-reader compatibility, sound quality or behavior on every physical device.

For the planned study with at least four participants, alternate which version appears first. Start from equivalent demo inventories. Ask participants to use food before its date, find a dinner without cooking, decide whether to buy tomatoes and resolve missing cream. Have them explain the list, final quantities and Boomy’s progress in their own words. Record completion, assistance, wrong turns and comments separately from interpretations. Review the emotional response to disposal as well as celebration. No study results are available yet.
