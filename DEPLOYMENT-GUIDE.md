# Quality Detectives — Three-Level Edition
## Setup, deployment and administrator guide

Campaign: **Quality: Powering Performance.**  
Tagline: **Observe. Identify. Improve.**

The game now contains exactly three sequential challenges:

| Level | Format | Findings | Default time | Maximum points |
|---|---|---:|---:|---:|
| Easy | Static office comparison | 3 | 45 seconds | 300 |
| Medium | Synchronized animated workplace | 5 | 60 seconds | 500 |
| Hard | Two real, camera-matched 3D workplaces | 7 | 120 seconds | 700 |
| Session | All three, in order | 15 | 225 active seconds | 1,500 |

A level ends when every difference is found or its timer expires. Employees continue through all three levels even if they miss findings. No negative points, time bonus, leaderboard, personal information collection or game account system.

## Quick start — no build required

The package includes the ready-to-serve game in `app/public/`.

1. Extract the ZIP.
2. With Python 3 installed, run from the extracted folder:

```sh
python -m http.server 8080 --directory app/public
```

3. Visit `http://localhost:8080`.

Use a web server, not `file://`: browser JavaScript modules and loading the 3D module require HTTP/HTTPS. Stop the local server with Ctrl+C.

## Internal deployment

Copy the entire contents of `app/public/` to an approved static web-hosting folder, such as `/quality-detectives/`. Serve `index.html` as the default document. Keep the relative paths intact. Serve `.js` as JavaScript and `.svg` as `image/svg+xml`. No database, API key, Node server or paid runtime generation service is required. HTTPS is recommended.

The game itself allows anonymous play. If the hosting system adds authentication, that is separate from the game. The Higgsfield-hosted version remains off the public community feed and may require owner/invited-user sign-in. For account-free internal access, deploy this static package on your organisation's intranet or approved hosting. Test the actual employee access link before campaign launch.

Google Fonts is an optional typography dependency; system fonts work when it is blocked. All gameplay artwork, the official logo and the 3D library are bundled locally. Social-preview metadata references a hosted cover image; replace it with your intranet image URL if needed. No analytics SDK is installed, and scores are not stored between visits.

## Administrator settings

Edit `app/public/config.js`:

```js
export const SETTINGS = {
  timers: [45, 60, 120],
  observationSeconds: 6,
  replayLimit: 1,
  motionFreezeSeconds: 10,
  pauseSeconds: 15
};
```

- `timers`: Easy, Medium and Hard time limits, in seconds. Keep three entries, each between 10 and 600.
- `observationSeconds`: initial Medium observation duration and each replay duration. Suggested 4–10.
- `replayLimit`: number of Medium observation replays. Default 1; 0 disables replay.
- `motionFreezeSeconds`: maximum duration of the one Medium freeze. The active challenge timer continues while motion is frozen.
- `pauseSeconds`: maximum duration of the one Easy/Hard pause. The scene is hidden, input is blocked and active time is paused.

This is a deployment configuration, not an authenticated shared administrator dashboard. Publish the edited file, then refresh the game. Changing settings never adds levels or changes the 3/5/7 finding counts. Time bonuses are not implemented; all 1,500 possible points come from accuracy.

## Player controls

### Easy
Compare Scene A with Scene B. Click or tap the three changed details in B. Keyboard: focus Scene B, move its crosshair with arrow keys, use Shift for small steps, then Enter or Space to select. First Enter/Space reveals the crosshair if it is not visible.

### Medium
Both scenes use exactly the same timeline. A short observation phase runs before selections unlock. Select a moving object or its expected empty location while the discrepancy is visible. Hit areas track the actual displayed frame. Finding an object in a normal state awards nothing.

Freeze motion once for up to the configured duration; this does not pause the challenge timer. Replay restarts the observation sequence and preserves findings. Observation/replay time is excluded from active time. The replay quota prevents unlimited observation resets.

For reduced motion, choose **Step-by-step motion mode** before starting Medium. It is selected automatically when the browser requests reduced motion. NEXT FRAME advances by half a second. Select visible discrepancies at each frame; the challenge countdown continues.

### Hard
These are real WebGL 3D scenes, not flat screenshots. Scene A automatically matches Scene B's camera.

- Mouse drag in B: rotate.
- Scroll or pinch: zoom.
- Right-drag or two-finger drag: pan.
- Named viewpoint buttons: Overview, Workstations, Technical desk, Records, Meeting area.
- RESET VIEW returns to the overview.
- A check on a viewpoint means that camera view has been visited; it does not certify all objects in that area were inspected.
- Click/tap an object to inspect it. Missing objects can be selected at their expected empty location.
- Keyboard: focus B, arrows rotate/tilt, Shift+arrows pan, +/− zoom, Enter/Space inspects at the centre crosshair.

The 3D code loads only when Hard begins. Rendering happens when the camera, marks or viewport change. Device pixel ratio is capped at 1.5 and phone layouts omit dynamic shadows. Loading/graphics-failure feedback is shown; failures stop the timer and do not pretend the level is completed. A repeated slow-render warning asks the employee to retry or use a faster device.

## Scoring and results

Every unique correct finding earns exactly 100 points. Repeats never add points. Incorrect selections never reduce score. Accuracy = unique correct findings divided by correct findings plus unique incorrect selections; no attempts gives 0%.

Each completion screen shows findings, elapsed active time, score, accuracy, missed differences and a quality takeaway. Medium review freezes at a time where all five discrepancies are visible; Hard remains explorable with all seven markers. A session is complete only after submitting the Hard result, producing three scorecards and a total out of 1,500.

Restart requires confirmation, clears only the current level, and preserves earlier completed levels. PLAY AGAIN creates a fresh session. Puzzles are intentionally deterministic and repeat on replay; this version does not generate new random scenes. Browser refresh loses the session; there is no score storage.

## Source code and rebuild

The source package is independent of the hosted platform. From `app/`, install Bun and run:

```sh
bun install
bun run build
bun run verify
```

Serve `app/public/` after building. The build bundles Three.js into `public/hard.js` and copies `src/logic.js` into `public/rules.js`. Do not edit the compiled `hard.js`; edit `src/hard-entry.js` and rebuild.

### File map

- `public/client.js`: UI/session orchestration, countdown, pause/replay, input and results.
- `src/logic.js`: pure session/level scoring transitions.
- `public/config.js`: timing settings, puzzle IDs, coordinates and quality lessons.
- `public/medium.js`: deterministic animated renderer, poses and tracked hit tests.
- `src/hard-entry.js`: 3D scene construction, seven variants, camera controls, closest-surface raycasting and resource cleanup.
- `public/style.css`: responsive design and accessibility preferences.
- `public/assets/easy-a.svg`, `easy-b.svg`: original editable static artwork.
- `scripts/create-easy.py`: derives Easy's three controlled changes from the supplied original source SVG and verifies its pixel difference map.
- `scripts/verify-controlled-puzzles.mjs`: portable count, tracking, unique-scoring and full-session checks.
- `scripts/three-level-browser-qa.py`, `mobile-three-level-qa.py`: authored Playwright integration tests. These expect the local preview on port 8765.

For artwork regeneration install `pillow` and `cairosvg`, then run `python app/scripts/create-easy.py` from the package root. For browser tests install Python Playwright and its Chromium browser; launch a static server on port 8765 first. The tests use the read-only `?qa=1` diagnostics to locate actual objects, then select through pointer/touch controls; no diagnostic method grants points or advances levels.

## Before campaign launch

1. Check the real employee access URL, not only the owner preview.
2. Complete one mouse and one touch session.
3. Review the included acceptance report.
4. Pilot with a small cross-department group to calibrate time limits and difficulty.
5. Offer an alternative quality-check activity for employees who cannot use a visual timed challenge. This game is not certified as a nonvisual equivalent or fully WCAG-conformant.

The tests cover Chromium desktop and mobile emulation. Physical phones, Safari, Firefox and assistive technologies require your own rollout testing. Scores are local browser state, not tamper-resistant competitive records.
