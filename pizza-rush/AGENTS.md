# Pizza Rush development handoff

Read README.md and PRD.md before editing. This is a portable local game with no build dependencies, login, remote fonts, telemetry or model calls. Keep it usable offline. The player is a child learning maths at their own pace. Avoid countdowns, grades on the player screen, negative sounds, punishments and streak pressure.

## Working agreement

- Run `npm test` after changes. For a local browser use `npm start`. No dependency installation is needed.
- Keep money in integer Singapore cents and payable in multiples of 10 cents. Never introduce 25-cent coins. Keep stage 1 in whole dollars.
- Keep the single saved profile under `pizza-rush.sunny.v1` compatible or migrate it explicitly. Do not reset a profile during an upgrade.
- Keep order generation and progression in src/rules.js. New inventory keys also need a visible object in src/world.js, a Shop illustration in src/game.js and a purchase test.
- The live scene and downloadable artwork share src/art.js. Regenerate exports after editing these functions. Do not edit a generated bundle as the source of truth.
- Check a narrow phone, landscape tablet and desktop. Verify that the button below the speech bubble text is reachable, no controls obscure the customer, and the cash tray and slice wheel work with touch and keyboard.
- Preserve the two bundled font license files. No external art generator or paid service is required to modify this world.

## Suggested next pass

Prioritize real browser playtesting and save recovery when storage is unavailable. Then expand the order bank and add a cut-count selector for free practice. The current slice challenges choose the number of equal pieces for the player. Test any new hints with learners before changing placement rules.
