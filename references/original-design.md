```
# Handoff: Fridge App (food expiry, recipes, nutrition)

## Overview
A mobile app that tracks food at home by how soon it expires. It suggests combined recipes for food that's about to expire, scans barcodes and fresh produce (with a freshness check), gives nutrition guidance for adults and kids, and has an AI voice assistant that knows the household profile. Light gamification ("you ate good today", streaks) keeps it positive, and unhealthy food is shown playfully, never as a warning.

## About the Design Files
`Fridge App.dc.html` is a **design reference built in HTML**: a clickable prototype showing intended look and behavior, not production code. Recreate it in the target codebase's environment (React Native, SwiftUI, Flutter, etc.) using its established patterns. If there's no codebase yet, pick an appropriate mobile framework. Open the file in a browser (it needs `support.js` beside it). All data, AI answers and scan results are hard-coded examples.

## Fidelity
**High-fidelity.** Final colors, type, spacing and interactions. Recreate closely, mapping to the codebase's components where they exist.

## Global layout
- Device canvas 390×844 (iPhone-class). Screen bg `oklch(0.985 0.006 85)` ≈ #FBF9F5.
- Status bar 50px tall. Content padding 64px top, 20px sides, 130px bottom (clears the navbar).
- **Navbar (exactly 3 items)**: floating pill, 20px from the sides, 24px from the bottom, 68px tall, radius 34, bg #2A2622, shadow `0 10px 30px -8px rgba(0,0,0,.4)`.
  - Left: "Products" (list icon + label). Active state: pill 48px tall, bg lime `oklch(0.86 0.17 130)` ≈ #B5DB4C, dark text. Inactive: transparent, text #D6D2CC.
  - Center: **Scanner FAB**, 72px circle, lime bg, 5px border in the screen bg color, raised 22px above the bar, barcode-scanner icon 32px.
  - Right: "Notifications" (bell icon) with a red count badge (20px, `oklch(0.65 0.2 25)`).
  - Hidden during onboarding.

## Screens

### 1. Onboarding (6 steps)
- Progress: 6 segments, 4px tall, gap 6. Done segments #2A2622, others #DCD8D2.
- Step label: 13px/600, uppercase, letter-spacing .08em, grey. Title 32px/700, tracking -0.02em. Subtitle 16px, grey.
- Steps:
  1. **Name**: text input, 56px tall, radius 16.
  2. **Household**: adults stepper; one row per child with an age stepper (0–17) and remove; "Add a child" dashed button.
  3. **Diet** (multi-select chips): No restrictions, Vegetarian, Vegan, Pescatarian, Flexitarian, Halal, Kosher, Low sugar, Low salt.
  4. **Allergies** (multi-select chips): None, Peanuts, Tree nuts, Milk/lactose, Eggs, Gluten, Soy, Fish, Shellfish, Sesame.
  5. **Cooking routine** (single-select chips):
     - Weeknight cooking time: 15/30/45 min, 1 hr+
     - Shopping frequency
     - Cooking confidence
  6. **Goals**: up to 3 selectable cards (title + one-line description, check circle at right).
- Chips: 44px tall, radius 22, 1.5px dark border. Selected: dark fill, white text.
- Footer: round back button (56px) + primary "Continue" (56px, dark). The last step says "Start using the app". When opened from Profile → Edit, the button says "Save" and returns to Profile.

### 2. Products (home)
- **Header:**
  - Left: "Hi {name} 👋" (13px grey) above "My products" (27px/700, no wrap).
  - Right: "Ask AI" dark pill (mic icon in lime) and a 48px profile button (person icon, light-green bg).
- **Daily score card:** light-green bg, radius 22.
  - Emoji, title (e.g. "Hey Lena, you ate good today! 🥦"), subtitle.
  - Streak chip ("🔥 5") in monospace.
  - 5-segment progress bar, 8px tall.
  - Copy changes with the score: <3, 3–4, ≥5 ("you crushed it 🏆"). If the last item ticked was a treat: "Fun food logged! 🎉" on pink.
- **"Cook before it's gone" card:** dark bg.
  - Top combined recipe, with ingredient chips each showing an urgency dot.
  - Tap opens the Recipes sheet with combined recipes.
- **Expiry groups**, each with a colored label + urgency emoji and a tinted container (radius 20):

  | Group | Background | Text color | Emoji |
  |---|---|---|---|
  | 1 day | `oklch(0.92 0.05 20)` | `oklch(0.52 0.17 25)` | 😱 |
  | 2–3 days | `oklch(0.93 0.045 45)` | `oklch(0.55 0.15 45)` | 😰 |
  | 4–6 days | `oklch(0.95 0.07 95)` | `oklch(0.52 0.11 85)` | 😬 |
  | 1–2 weeks | `oklch(0.93 0.04 240)` | `oklch(0.5 0.12 245)` | 🙂 |
  | 2–3 weeks | `oklch(0.93 0.06 135)` | `oklch(0.5 0.13 140)` | 🤩 |
- **Item row:**
  - 28px check circle: marks the item used (strikethrough, 45% opacity) and counts toward the daily score.
  - Name 17px/600; below it "N recipes".
  - Right: approximate time left in a mono pill: "~1 day left", "~5 days left", "~1 week left", "~2 weeks left". **Never show the raw expiry date here.**
  - No nutrition labels or colors on this page.
  - Tapping the row opens the Recipes sheet filtered to that food.
- **"Check food" floating button:** lime pill, 52px tall, bottom-right, 108px above the bottom. Opens the Scanner in Fruit & veg mode.

### 3. Recipes sheet (bottom sheet, max 86% height)
- **Header:**
  - Title "Recipes with {food}", or "Cook before it's gone" when opened from the home card.
  - Close button.
- **"Freshness check" row** (food-specific only): tinted with the expiry color; tap opens the Item detail sheet.
- **Audience toggle:** "Whole family" / "For kids". Kids recipes are adapted to the kids' ages.
- **Recipe card** (radius 18):
  - Name 16px/600, short note, time pill in mono.
  - Ingredient chips: white bg, urgency-colored dot.
  - **Nutrition level is shown only by the card color** (no letters, no labels):
    - Nutri-Score A/B: green `oklch(0.94 0.06 140)`, border `oklch(0.84 0.08 140)`
    - C: amber `oklch(0.95 0.08 88)`, border `oklch(0.86 0.1 88)`
    - D/E ("treat"): orange `oklch(0.91 0.08 55)` with **wavy scalloped top and bottom edges**, an emoji sticker (52px, rotated 12°) at the top right, and a white "fun line + power-up tip" box (e.g. "Movie night mode: on 🎬" / "Add carrot sticks to the dip for a power-up 🥕"). Never warn or shame.
  - Nutrition details (kcal, protein, highlight) are **hidden until the card is tapped**, then shown in a 3-column stat grid. The toggle label is "Nutrition ▾" / "Hide nutrition ▴".
  - Food-specific lists are sorted healthiest first.

### 4. Item detail sheet
- Name, then "~N days left" in the expiry color.
- "Approximately lasts" row (e.g. "5–7 days once opened").
- "Is it still good? Check:" Smell / Look / Touch rows, each with an icon.
- Dark "What to do with it" AI tip.
- Nutrition block. For treats: a dashed fun message.

### 5. Scanner
- Dark bg `oklch(0.24 0.01 60)`. Segmented mode control: **Barcode** / **Fruit & veg**.
- Instructions card (2 steps, mode-specific). Viewfinder 260×200 (300 wide in produce mode) with lime corner brackets; barcode mode also shows a red scan line.
- Auto-detects after 1.6s (or on tap).
- **Barcode result sheet:**
  - Product name, editable expiry date, company.
  - "More product info" expands: shelf life once opened, signs it's gone off, nutrition.
  - "Add" saves the item and returns to Products.
- **Produce result sheet:**
  - Recognised item and count.
  - Verdict row (green "Good to eat · Best within ~3–4 days").
  - Per-item breakdown (3 × fresh, 1 × overripe, with reason).
  - AI tip on what to do; nutrition line.
  - Rescan / "Add 4".

### 6. Notifications
- Daily reminder toggle (52×32 switch).
- Achievement card ("You ate good today!").
- AI tip card (dark).
- Expiry alerts tinted by urgency, each with a tip.

### 7. Profile (from the header person button)
- Avatar, name, household summary.
- 2 stat tiles: healthy streak, items saved from the bin.
- **Household profiles:** card per member with an icon avatar:
  - You: account_circle
  - Other adults: person
  - Kids <3: child_care
  - Older kids: face
  - Each card shows age/role and a portion tag.
  - "Add a child" button.
- Diet & allergies tags (allergies shown as "No tree nuts") and Goals tags, each with "Edit" (opens the matching onboarding step).
- Settings: reminder toggle, "Talk to your assistant".

### 8. AI voice assistant (full-screen overlay)
- Dark bg.
- Profile tags at the top: diet, kids, goals.
- Chat bubbles: user messages lime, AI messages translucent white.
- Suggested-question chips; a 96px lime mic orb with two halo rings; "Listening… or tap a question".
- The greeting and answers use the profile (name, diet, household, youngest kid's age).
- "Show kids recipe" closes the overlay and opens Recipes on the kids tab.

## State
- `screen`: onboarding | products | scanner | notifications | profile
- `obStep`
- Profile: `name`, `adults`, `kids[]` (ages), `diet[]`, `allergies[]`, `cookTime`, `shop`, `skill`, `goals[]` (max 3)
- `items[]`: { id, name, exp }
- `done{}`: used items
- `lastId`
- `sheet`: null | recipes | item
- `itemId`, `recipeFor`, `audience`: all | kids
- `openRecipe`: expanded card
- Scanner: `scanMode`, `found`, `moreOpen`, `expiry`
- `voice`, `messages[]`, `reminder`

Real implementation will need:
- An item store with expiry dates
- A recipe service matching several soon-to-expire items per recipe
- A Nutri-Score source
- Barcode lookup
- An image-recognition model for produce and freshness
- An LLM with voice for the assistant, fed the household profile

## Design tokens
- **Ink** #2A2622 (`oklch(0.22 0.01 60)`). Grey text `oklch(0.5 0.01 60)` / `oklch(0.42 0.02 60)`.
- **Accent lime** `oklch(0.86 0.17 130)`.
- **Surface tint** `oklch(0.94 0.012 80)`.
- **Hairline borders** `oklch(0.88 0.01 60)`.
- **Type:** Onest (400/500/600/700). JetBrains Mono 500 for pills and times.
  - Sizes: 32 / 27 / 24 / 22 / 17 / 16 / 15 / 14 / 13 / 12 / 11.
- **Radii:** 8 (pills), 12–16 (inner boxes), 18–22 (cards), 28 (sheet top), 34 (navbar), full circles.
- **Spacing:** 4 / 6 / 8 / 10 / 12 / 14 / 16 / 20 / 22 / 24.
- **Hit targets:** ≥ 40–44px.

## Assets
- Icons: Google **Material Symbols Rounded** (e.g. format_list_bulleted, barcode_scanner, notifications, mic, person, account_circle, face, child_care, nutrition, eco, auto_awesome, hourglass_bottom, air, visibility, back_hand, expand_more).
- Emoji (system) for urgency faces and treat stickers.
- Camera feed is a striped placeholder. No images.

## Files
- `Fridge App.dc.html`: the full prototype. Open it in a browser; `support.js` must sit next to it.

```

**README.md**

Document

10 KB · MD