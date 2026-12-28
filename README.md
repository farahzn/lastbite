# LastBite — interactive rapid prototype

An independent, responsive reconstruction of the original Claude Artifacts *Fridge App* concept. LastBite explores an approachable food-waste-prevention experience: expiry-organized products, combined recipe ideas, an expressive household profile, playful progress, and demonstrations of future scanner and assistant flows.

## Run locally

Requires Node.js 20.19+ and npm.

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

## Deploy on Netlify

Connect this GitHub repository to Netlify. The included `netlify.toml` configures `npm run build` and the `dist` publish directory. No environment variables or backend required. **The repository alone does not publish a live Netlify site.**

## Demo vs. real functionality

This is an **interactive demo only**. All food recognition, camera assessment, AI conversation, health/nutrition totals, reminders, streaks and rewards are demonstrations, not verified or live services. The scanner uses a static viewfinder and a labelled sample result; it never accesses a camera or performs recognition. The assistant uses prewritten sample responses, with a badge identifying it as a demo. Nutrition values are examples rather than real calculated values. Dates on demonstration items are generated relative to the day the prototype is first opened. Editable demo inventory and household preferences are stored locally in the browser (`localStorage`) and do not sync across devices.

**Food safety:** neither an expiry label nor smell, appearance or a camera is enough to confirm food is safe to eat. Follow product instructions and authoritative food-safety guidance; when uncertain, discard food.

## Technology

React, TypeScript (strict), Vite, CSS custom-property design tokens, Material Symbols Rounded and Onest / JetBrains Mono. No paid APIs, authentication, server or database.

## Reference and scope

- `references/original-design.md` contains the original design handoff supplied by the designer.
- Screenshots supplied in the conversation were used to reconstruct look, states and interaction patterns.
- Original prototype was a design reference with hard-coded sample data, not a production app.
- This reconstruction does not add Missing, Nourish, Substitute, budgeting or real food analysis.

## Architecture

- `src/domain.ts`: canonical types, demonstration fixtures, expiry grouping, recipe filtering.
- `src/store.ts`: local persistence.
- `src/App.tsx`: screens, reusable cards, sheets and demo state machine.
- `src/styles.css`: centralized visual tokens, responsive styles and motion.
- `src/domain.test.ts`: deterministic date/group/recipe tests.

## Known limitations

Original downloadable `.dc.html` source was unavailable; saved rendered pages and the handoff document were recovered. Decorative and unobserved states have been recreated from screenshots. Scanning and AI responses are deliberately fake with visible disclosures. Fonts and icons require a network request to Google Fonts unless already cached. Reminders are visual toggles, not operating-system notifications. No background sync or cross-device persistence.