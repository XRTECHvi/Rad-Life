# RAD LIFE — Hospital Chronicles: Beyond the Lead

**Learn the job. Survive the chaos. Build your reputation. Leave a legend.**

Consolidated playable development build. No paid engine, AI service or subscription is required. Existing `radlife.v03` career storage key retained. Back up your game before updating.

## Install or update
Extract the archive. Upload all 26 files directly to the root of your existing GitHub Pages repository, including all `sfx-*.mp3` files, the title artwork, scripts, manifest and service worker. Commit changes. Reopen your existing GitHub Pages address. Do not upload the ZIP itself. The service worker has a new cache version and lists all required assets. Actual live deployment and offline reload still require testing.

## Gameplay
- Portrait and landscape, main game fits on one screen; very short menu panels can scroll.
- Tap to walk, directional pad or keyboard. ACTION interacts with nearest location. Hospital directory opens all available departments.
- 13 maps: main, inpatient, specialty wing, administration, home, town, secret basement, commute, StarBroke cafe, parking, ER, CT/MRI, IR/OR/Cath.
- 75 patient profiles, 63 staff characters including 20 fixed trainer personalities. Returning patients, branching replies, cooldowns and new major encounter variants. Baseline legendary category remains 2.5% at Normal frequency.
- 14 general radiography exam types with multiple projections where applicable; positioning, marker placement, centering, tube angle, SID/OID, collimation, protection, technique, simulated image feedback, grades, practice and competency sign-offs.
- Isolation PPE, second-tech consultations, random hallway quizzes, trainer feedback and mistake history; four 8-item legendary collections.
- Separate specialty knowledge assessment after ten qualifying specialty practice cases, in addition to the prior specialty training and branching case flows.
- Existing ScrubTalk, reputation, relationships, OJT, registry, pay, job bidding, shopping, Tycoon, on-call, retirement, hidden mysteries and other game modes retained.
- Distinct procedural pixel environments, Enhanced/Balanced/Classic options, 14 original synthesized audio files (six loops, five effects, three synthesized announcements). Audio starts after a user gesture, subject to browser policies. No actual hospital recordings or patient data are included.

## Verification
JavaScript syntax checked. Chromium smoke test with injected HTML and simulated local storage: title, character creation, commute/coffee/clock-in, an elbow exam through two views and grade, portrait/landscape fit, and no uncaught page errors in that flow. All service-worker asset paths checked on disk. Local network access blocked by browser policy; actual hosted service worker, audio playback on iPhone, save migration across all career states, and full gameplay branches not tested. See screenshots separately.

## Limitations
This is not a production-complete V1.0 game. Art is original procedural retro pixel art, not commercial-quality hand-drawn Stardew Valley assets. Audio is synthesized, not recorded hospital ambience. NPC memories and schedules, specialization, lifestyle, management, economy, transport, clinical equipment and retirement are simplified. Full autonomous NPC simulation, randomized floor layouts, comprehensive family simulation, detailed specialty equipment/independent procedural simulation, and exhaustive content balancing remain unfinished. The radiographs, techniques, projections, PPE scenarios and fictional labor contract rules are entertainment simulations, not clinically validated or applicable to real patient care or actual labor decisions. The approved title artwork uses the wording 'Leave your legacy'; menu tagline uses 'Leave a legend.'

## Morning routine and attendance update
New careers and the next workday start at home, with randomized wake-up time, hygiene, breakfast, scrubs and snooze choices. No departure-time reset. StarBroke estimates may be fast or unexpectedly delayed; abandon the queue or wait. Parking has variable availability and a live clock-in timer (two real seconds per game minute while the parking world is visible). Walk to the marked time clock and press ACTION. Menus pause the countdown. Late arrivals affect management reputation and stress; repeated late arrivals in the recent timecard trigger fictional coaching records. On-time arrivals earn XP and a streak bonus. Phone → Attendance / timecard records recent arrivals. Existing save key retained; export backup before updating. New morning logic applies to career mode only. Old saves mid-shift continue normally until the next workday. Bathroom and closet artwork and parking details added; main graphics and synthesized audio remain from the previous release.

Verification: injected-HTML Chromium test with simulated local storage passed morning tasks, coffee order, parking countdown reaching late arrival, trainer dialogue, assigned exam after clock-in, saved attendance reload, on-time arrival and portrait viewport fit. Live GitHub Pages, actual mobile audio and service worker not tested.
