# Pizza Rush | Sunny Street

Run a little shophouse pizzeria with Chef Miso. Take orders, count Singapore money, divide pizzas and turn earned coins into new decorations. A player can take as long as they like.

## Play

Open `index.html` in a modern browser. The game loads from this folder with no build, account, network requests or API keys. For a consistent save location during development, use Node 20 or newer and run `npm start`. Open [the local shop](http://127.0.0.1:4173) and keep using that address. No install step is required.

- **Show me how** comes first. It teaches adding by clicking notes into the tray, then change: take the pizza cost away from what the customer paid, then add that change into the tray. The **Help** button opens this tutorial again. The coin button opens the shop. Then **Start first shift** can check a good starting place. The gear lets a tutor jump directly to any stage.
- **Coin button → Preview all** temporarily displays every item, even before you earn coins. Return to your shop to resume. Tap the character, bell, register or pizza to explore.
- Serve five customers to finish a day. Earn three coins for completing an order and one extra for a first try. Use the coin button to buy ingredients, a kitten helper or decorations.
- Browser storage holds one student profile per origin. Different browsers, file paths or ports may have separate saves. Private browsing or blocked storage can make progress temporary. An open tray and unfinished placement questions are transient. The current order, completed steps, misses, earnings and purchases persist when storage is available.

## Continue in Grok Build

Extract the ZIP first. Open the **pizza-rush** folder containing this README and `index.html` as your local project. Choose a Grok model explicitly in the editor if you want to avoid automatic routing to another provider. The game itself has no AI dependencies. Your editor's usage plan still applies.

Start a coding session with this prompt.

> Read AGENTS.md, PRD.md and README.md. Run npm test and npm start. Preserve the local saves, existing SVG art and no-network runtime. Test the register, the split-topping order and the 25% coupon on phone, tablet and desktop layouts. Fix any interaction or layout issues you find and add a regression test. Use local tools only. Do not call Astra or other external model APIs from this project.

This is a standalone source folder. No remote repository was cloned, modified or published. The repository address in the PRD is a reference only.

## Project map

| File | What to edit |
| --- | --- |
| PRD.md | Original supplied product requirements |
| src/art.js | SVG primitives, chef, customers, food, icons and faces |
| src/world.js | Street, window, menu, counter, register, oven, upgrades, placement of art |
| src/rules.js | Order types, placement, denominations, shop prices and mastery |
| src/game.js | Screen flow, input, hints, tutor controls, saving |
| src/style.css | Layout, motion, colors and touch controls |
| Sunny-Street.svg | Editable still showing a fully decorated shop |
| sprites/ | Transparent SVG exports for other projects or an art editor |
| tests/game.test.cjs | Rule checks and simulated playthroughs |
| fonts/ | Local Nunito and Caveat fonts and their SIL Open Font Licenses |

The shop uses layered 2D SVG. The main view is designed at 1440 × 900 with the counter at y=600. Portrait mode moves the customer to the centre. The live art is built from the functions under src. Exported SVG files are snapshots and can be edited separately. To change the game, edit the drawing functions.

## Rebuild and test

- `npm test` runs six checks, including 12,288 order variations and ten simulated days. The view adapter exercises actions and saves without rendering a browser.
- `npm run bundle` writes a one-file play copy named `Pizza-Rush.html` with the fonts, licenses, styles and scripts embedded.
- `npm run scene` updates the shop still. `node tools/export-sprites.cjs` updates the sprite pack. Back up any edits to exported SVGs before regenerating.

## Design choices and remaining checks

A conservative placement rule uses the highest consecutive fully correct checkpoint, with Stage 1 as the minimum. For mastery, seven first tries in eight current-stage orders qualify. A rolling window of up to ten keeps the 80% threshold. The fourth customer each day in later stages revisits a previous topic and is excluded from the mastery window. Ingredient costs are estimated at around one third of sales, rounded to whole dollars in Stage 1 and down to ten cents later. Game coins are separate from Singapore dollars.

The scene artwork and logic were checked independently. Physical touch interaction, native dialog layout, cross-browser saves, direct opening in Grok Build and learning outcomes with students still need validation. For a short browser check, open Shop preview, return, finish a day, buy an item and reload. Check both screen orientations. In tutor mode, visit each stage and tap Hint to see guided help. Confirm a new profile only on a disposable save.
