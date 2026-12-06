# Quality Detectives — Three-Level Acceptance Report

## Scope and environment
Updated game: Easy static comparison, Medium synchronized animation, Hard interactive Three.js world. Verification uses pure rule tests in the local worker runtime, deterministic scene sampling, pixel comparison, and Chromium/Playwright desktop and mobile-touch emulation. The deployed private URL is not an anonymously verified public site.

## Acceptance matrix

| Requirement | Verification | Result |
|---|---|---|
| Exactly three levels, Easy → Medium → Hard | Pure progression tests, complete browser route and all-timeout route | Pass |
| Easy has exactly 3 differences | One SVG source with three removals; raster comparison across all 480,000 pixels | Pass |
| Medium has exactly 5 animated differences | Five stable object IDs; 480 timeline samples over 24 seconds | Pass |
| Hard has exactly 7 3D differences | Seven explicit A/B object variants; live target/background signature comparison | Pass |
| Intentional, documented differences | Configuration IDs, independent artwork inspection, scene review and actual hit tests | Pass |
| All 15 are selectable | Desktop coordinate-driven route and mobile-touch route, ending at 1,500 points | Pass |
| Moving hit areas follow objects | Bounds and rendering use the same poses; hit test uses last displayed timestamp | Pass |
| No award when Medium difference absent | Actual inactive-indicator click produces no finding | Pass |
| Observation phase and bounded replay | Clicks disabled during observation; one replay consumed then disabled | Pass |
| Medium freeze and reduced motion | Frozen pose stays fixed; timer continues; manual stepping selects all five | Pass |
| 3D rotate, zoom, pan and viewpoints | Desktop camera transform checks; touch-drag orbit; mobile camera controls | Pass |
| Timers and maximum scores | 31 rules tests; browser expiry at 45/60/120 seconds; totals 300+500+700 | Pass |
| Duplicate selections | Rules test for each of all15 IDs; duplicate browser click | Pass |
| Restart resets current level only | Confirmation and cancel exercised; earlier score retained | Pass |
| Results reflect actual play | Three scorecards, earned score, unique-attempt accuracy and elapsed active time | Pass |
| Responsive interface | Full 390px touch route; overflow checks at 320, 768, 1024 and desktop1440px | Pass |
| WebGL resource management | Lazy import; render-on-change; dispose scenes/controls/observers on exit; pixel ratio1.5 cap | Implemented |
| Failure handling | Unsupported/lost WebGL and repeated slow render errors stop timer and offer retry/home | Implemented; not exhaustively fault-injected |
| Official branding | Supplied raster logo retained unchanged; navy/cyan/white design; updated three-level copy | Pass |

## Easy — independent artwork verification
The original scene and modified scene are 800×600 and share the same SVG source. The changed areas are a checklist tick, middle pencil and cyan folder. Pixel counts: **136, 322 and 2,233**, respectively. **Zero changed pixels outside the three disjoint answer rectangles.** These edits are not independently generated images. PNG and editable SVG exports are included.

## Medium — deterministic animated verification
Five discrepancies: opposite fan rotation; document transfer on an incorrect curved path; absent conveyor parcel during a fixed cycle window; incorrect status colour during a fixed window; trolley stopping short of its destination. Employees, conveyor motion and environment otherwise share their timeline and construction.

For 480 sampled frames, each discrepancy's own coordinate resolves to its named hit area and its correct active/inactive flag. Both panels evaluate the same timestamp. At t=5 seconds all five discrepancies are visible for completion review. Actual gameplay verified observation lockout, replay limits, a non-scoring inactive click, one-use freeze, tracked-coordinate selections and five unique finds. Reduced-motion mobile play used manual half-second steps to find all five.

## Hard — actual 3D verification
Scene A and B are independent real Three.js scenes built by the same function and camera configuration. Seven variants: missing desk document, rotated inspection tool, missing cyan binder, changed equipment status colour, missing mug, displaced meeting chair and changed clock hour hand. The live diagnostic compares the seven target subtrees and also verifies that non-target pickable meshes retain the same geometry, transform, colour and opacity. A visual review was performed; shelving geometry was refined afterward to avoid intersecting solid backing.

The browser route projected real object locations into the current view and clicked the actual scene. Raycasting chooses the nearest surface; it cannot score an object through furniture. All seven were selected, including empty-location colliders. Camera rotate/zoom/pan and the matching reference view were exercised. A mobile touch route also selected all seven. Named viewpoints remain available for human close inspection even though the automated route can compute small target positions from the overview.

## Score and timing evidence
Desktop earned300/300,500/500,700/700 in order, then1,500/1,500. One deliberate Medium incorrect selection reduced accuracy but not score. A separate all-timeout route completed three levels with0 points. The phone-touch route also reached1,500. All browser routes reported zero JavaScript page errors.

Active time excludes introductory observation, replay observation and obscured Easy/Hard pauses. Medium motion-freeze time remains chargeable. When a hidden or sleeping page resumes, elapsed time is checked before accepting a new selection. Restarting the current level clears its findings, attempts, timing and limited controls.

## Portable source package verification
The final ZIP was extracted into a separate folder. Dependency installation, standalone build and the portable puzzle-verification command passed. All 30 portable pure-rule tests passed (the 31st hosted test checks the platform worker health route and is not needed for static hosting). The package includes the local Three.js runtime and its licence, with no platform SDK or private scaffolding.

## Known limits and rollout recommendations
- This is a stylized geometric 3D workplace, not a photorealistic scanned office.
- Browser automation is not proof of appropriate difficulty for every employee. Run a short staff pilot and tune administrator time limits.
- Mobile tests use Chromium touch emulation, not physical device certification. Safari, Firefox, physical phones and screen readers were not independently certified.
- The visual puzzle is not a nonvisual equivalent; provide a facilitated alternative when needed.
- The fixed authored scenes repeat across sessions. New random-scene generation and time bonuses are intentionally not included.
- No shared leaderboard, analytics or personal data storage. Browser scores are not anti-cheat secure.
- WebGL capability and speed vary by device. The game has loading/failure handling, but low-end hardware performance requires a real-device pilot.
- Hosted access may require invitation/sign-in even though the portable game has no registration.
