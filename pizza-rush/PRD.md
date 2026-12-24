# Pizza Rush — MVP Product Requirements Document (PRD)

- **Product:** Pizza Rush
- **Repository:** `https://github.com/nathoyina/pizza-rush`
- **Owner:** Nat Ho
- **Currency:** Singapore Dollars (`$` / `S$`) — notes (`$2`, `$5`, `$10`, `$20`) and coins (`$1`, `50¢`, `20¢`, `10¢`)
- **Status:** MVP Draft

---

## 1. Vision & Problem Statement

Many primary and lower-secondary students dislike math because it feels abstract, timed, and punitive. Worksheets and drills trigger math anxiety before real intuition ever forms.

**Pizza Rush** is a cozy, FarmVille-style pizza shop simulation game that teaches real-life math applications—money, decimals, fractions, and percentages—through running a shop. Math is the cash register and the kitchen, never a worksheet.

### Target Audience
- **Primary:** Students aged 8–13 (roughly P3–S1) who dislike traditional math practice.
- **Secondary:** Volunteer tutors, teachers, and parents who want a calm, self-paced practice tool for 1:1 or tablet sessions.

### Anti-Anxiety Design Principles
- **No countdown timers** on customer orders.
- **No harsh red "WRONG!" buzzers**, lost lives, or game-over screens.
- **No streak guilt** for missing days.
- **Visual scaffolding first:** when a student struggles, the shop shows visual coins, shaded slices, or discount bars instead of just repeating a number.

---

## 2. Onboarding: 60-Second "First Shift" Placement Check

On first launch, the student completes a short, friendly **Shop Readiness Check** (5–6 questions, ~60 seconds, no grade or score shown).

### Adaptive Checkpoints (in order)
The check tests four levels sequentially and **stops early after 2 misses** so students never feel overwhelmed:

1. **Checkpoint 1 — Whole-Dollar Addition & Subtraction**
   - Example: `$4 + $3`, change from `$10` for a `$6` pizza.
2. **Checkpoint 2 — Singapore Currency & Decimals**
   - Example: `$3.50 + $1.20`, exact change from `$5.00` using `$1`, `50¢`, `20¢`, `10¢` coins.
3. **Checkpoint 3 — Pizza Fractions**
   - Example: Identifying or building `1/2` and `1/4` of a pizza.
4. **Checkpoint 4 — Simple Percentages**
   - Example: `50%` off `$10`, `10%` off `$10`.

### Placement Rule
- Places the student directly into the highest stage they are comfortable starting at.
- If a student only knows basic addition and subtraction, they start in **Stage 1** and stay at that pace until they demonstrate readiness—never seeing decimals, fractions, or percentages prematurely.

---

## 3. Slow & Steady Learning Progression (4 MVP Stages)

| Stage | Math Focus | Shop Mechanics & Order Types |
| :--- | :--- | :--- |
| **Stage 1: Whole-Dollar Counter** | Addition & subtraction, whole-dollar money | Sell whole pizzas at clean whole-dollar prices (`$4`, `$6`, `$8`). Total up 2-item orders and give back whole-dollar change from `$10` or `$20` notes using clickable `$1` coins and `$2` / `$5` / `$10` notes. |
| **Stage 2: Cents & Exact Change** | Decimals & Singapore coins | Introduce `.50` prices first, then `.20` and `.10` (e.g., `$4.50` cheese pizza + `$1.20` drink). Ring up order totals, make exact change with Singapore coins (`$1`, `50¢`, `20¢`, `10¢`), and view simple daily profit (sales minus ingredient cost). |
| **Stage 3: By the Slice** | Fractions | Unlock the **Pizza Slicer** (cut pizzas into `2`, `4`, `6`, or `8` equal slices). Fulfill fractional topping orders ("half pepperoni, quarter mushroom, quarter cheese"), combine leftover slices (`2/8 + 2/8 = 1/2`), and price individual slices from a whole-pizza price (e.g., `$8` whole → `$2` per `1/4` slice). |
| **Stage 4: Happy Hour & Coupons** | Percentages & discounts | Unlock the **Promo Board**. Run shop sales starting with friendly benchmarks (`50%`, `10%`, `25%`, then `20%` off) and calculate the discount amount or final sale price before ringing up the customer. |

### Currency Rules (Singapore Currency)
- All money math uses **integer cents internally** to avoid floating-point rounding errors.
- Denominations in the register tray:
  - **Coins:** `10¢`, `20¢`, `50¢`, `$1` (no `25¢` quarters).
  - **Notes:** `$2`, `$5`, `$10`, `$20`.
- Stage 4 `25%` off questions should use prices divisible by `4` (or clean `.20`/`.50` multiples) so final prices always stay payable with Singapore coins (`10¢` increments).

---

## 4. Mastery & Scaffolding Rules

### Slow Progression Gate
- The next stage unlocks only after the student completes **8–10 orders** in the current stage with **≥80% first-try accuracy**.
- Unlocking is celebrated as a **Shop Milestone** (e.g., "You unlocked the Pizza Slicer!"), never a test score.
- **Confidence Mix:** Once in Stage 2–4, ~20% of customer orders draw from earlier stages to reinforce retention and keep confidence high.

### 3-Step Gentle Help (Instead of Failure)
1. **1st miss:** Customer smiles with a warm nudge (*"Hmm, let's recount those coins together!"*).
2. **2nd miss:** Automatic visual helper appears:
   - *Stage 1–2:* Interactive Singapore coin/note counter showing the running total.
   - *Stage 3:* Shaded interactive pizza-slice wheel showing equivalent fractions.
   - *Stage 4:* 10%-block visual discount bar showing what `10%`, `25%`, or `50%` removes.
3. **3rd miss:** Step-by-step guided walkthrough so the student finishes the order and still earns base coins (without the bonus tip).

---

## 5. Cozy "FarmVille" Meta-Loop

- **Short Shop Days:** Each day consists of **5 customer orders** (~3–5 minutes), ending with a cozy **Daily Summary** (coins earned, ingredient spend, progress toward next unlock).
- **No Real-Time Waiting Timers:** Unlike traditional mobile FarmVille games, there are no 4-hour real-world waits—students can play the next day immediately so it works smoothly inside a 30–60 minute tutoring session.
- **Visible Shop Upgrades (10–12 MVP items):**
  - *Menu / Ingredients:* Pepperoni, Mushroom, Pineapple, Drinks, Garlic Bread (adds variety to customer orders).
  - *Shop Decor & Equipment:* Checkered tablecloth, potted plants, fairy lights, brick oven, cute shop mascot (pizza-loving cat).
- The shop scene visibly transforms as upgrades are purchased.

---

## 6. Functional Requirements (MVP)

### Must Have (In Scope)
- Responsive web app (works cleanly on desktop, iPad/tablet, and mobile browsers).
- Zero login / no account required; all progress saved locally via `localStorage`.
- 60-second adaptive placement check on first run.
- All 4 math stages with Singapore currency (`$2`/`$5`/`$10`/`$20` notes; `$1`/`50¢`/`20¢`/`10¢` coins).
- 3-step visual scaffolding helpers (coin tray, slice wheel, 10%-block bar).
- Cozy shop visual with ~10–12 coin-purchasable upgrades.
- **Tutor / Parent Mode** (discreet settings drawer):
  - Jump to or unlock any stage manually.
  - Reset placement quiz or start a fresh student profile.
  - View a simple accuracy summary by topic (Add/Sub, Decimals, Fractions, Percentages).

### Out of Scope for MVP (Phase 2+)
- User accounts, authentication, or cloud sync.
- Multiplayer, social visits, or leaderboards.
- Complex math (GST/tax, compound percentages, ratio scaling, improper fractions).
- Real-time crop/oven timers.
- Background music or voiceovers (optional light sound effects toggle can be added later).

---

## 7. Success Metrics (MVP Validation)

- A math-averse student completes at least **2 full Shop Days (10 orders)** in their first tutoring session without asking to stop.
- Placement check accurately places students in under **90 seconds**.
- Students recover from mistakes using the **2nd-miss visual helper** rather than guessing randomly.
