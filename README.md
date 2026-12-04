# RAD LIFE v4.7 playtest

See [V4.7 bedside mobile chest](V47-MOBILE-CHEST.md) for the portable case and image-review workflow.

# RAD LIFE v4.6 playtest

See [V4.6 Story audio and exam groups](V46-STORY-AUDIO-EXAM-GROUPS.md) for music, overhead pages, and the 3D exam picker.

# RAD LIFE v4.5 playtest

See [V4.5 tabletop close-up](V45-TABLETOP-CAMERA.md) for automatic hand and wrist framing.

# RAD LIFE v4.4 Student Trainer playtest

See [V4.4 multi-view practice](V44-PROCEDURE-SERIES.md) for the 2027 default and full-series drills.

# RAD LIFE v4.3 Student Trainer playtest

See [V4.3 Student Trainer notes](V43-STUDENT-TRAINER.md) for save controls, the checklist, and rollout notes.

# RAD LIFE v4.2 mobile playtest

See [V4.2 mobile playtest notes](V42-MOBILE-PLAYTEST.md) for changes and what to test next.

# RAD LIFE — Hospital Chronicles: Beyond the Lead
## Scene System Preview
Update the separate Core Preview GitHub repository, not your original game. This package retains the preview save key `radlife.core.preview.1`. Export a backup first. Upload all extracted files at the root, including the WebP images, JS files and audio. The service worker has a new cache version.

### New scene system
- Existing top-down navigation remains. On opening a scene, a brief fade identifies the room. Dedicated art appears behind the actual interactive controls.
- Six new generated and cropped backgrounds: inpatient, nurse station, café, bedroom, bathroom/kitchen, ER. Existing X-ray room art and animated geometry are retained. The inpatient exam now uses inpatient art. The café interior is reused for drive-thru dialogue, not a separately animated drive-thru.
- Coffee cart orders now take variable time and cost money. Home morning routine and hospital encounters show location-specific artwork.

### Risk balancing (fictional probabilities, not clinical rates)
- Unsafe solo fall-risk transfer: 5% fall, 10% near miss, 85% no injury with coaching and safe assistance before continuing. Appropriate help avoids this simulated transfer event.
- Ignoring an eligible warning during a major event: 8% safety escalation, 12% complaint, 80% coaching without formal complaint. The team intervenes in all cases. These percentages apply only to the unsafe choice.
- Rushing the initial patient conversation: 15% formal complaint, 85% no formal report; relationship effects remain.
- Persistent incident records remain. New risk history records rolled safety outcomes. Existing encounter categories and the normal 2.5% legendary chance are preserved. Serious identification violations and safety blocks still require intervention.

### Verification
Isolated Chromium test with assets embedded and simulated browser storage: morning, coffee cart, staff scene, clock-in, forced fall, near miss, no-injury outcome, threshold tests, inpatient examination and portrait/landscape page bounds. No live GitHub deployment, service-worker or physical iPhone test. Art is improved for cutaway scenes, not a fully rebuilt overworld or animated cast. Audio retained from the core preview; synthesized, not real recordings. Clinical content and rates are fictional and not validated.

## Previous core preview changes
- Original generated pixel-art X-ray room background, animated geometry scene with
  visible patient (bed/table or upright depending on exam setup), movable detector,
  tube rotation, SID/OID adjustments, collimation field, marker and shielding.
- Decorative art crops and floor texture added to the existing main/inpatient/ER maps.
- Fall-risk decisions: assistance is safe; choosing an unsafe transfer alone can
  produce a fall or a near miss. A fall stops the exam, records a failed grade and
  affects reputation, complaints and management approval. Safety log is available
  via Phone > Safety record, with incident details also in the existing union record.
- Visitor directions and staff questions during hallway movement, with an encounter
  cooldown and per-shift cap.
- New original synthesized tube motor sound, played when a geometry slider changes
  with sound enabled; existing synthesized audio is retained.
- Existing career, specialty, ScrubTalk, commute, equipment and Tycoon code retained.

## Verification and limitations
An isolated Chromium test with simulated localStorage exercised the geometry
screen, visible rotation, safe transfer, forced fall, report, saved incident
and directions; portrait and landscape layout checked at 390x844 and 844x390.
Local HTTP/file navigation is blocked in the environment. The actual service
worker, browser audio playback, iPhone and GitHub deployment are not verified.
No clinical validation. All cases, probabilities, policies and exam targets are
fictional game mechanics. No actual medical advice or patient information.
The room background is a dedicated asset; characters and most world maps still
use simplified procedural sprites. This is a core development preview, not a
complete polished 16-bit rebuild or a Godot migration. The audio is synthetic,
not recorded in a hospital. No real employer branding was added.


## Startup recovery update
The main index.html now embeds all six game scripts, and shows a startup error if initialization fails. The cache version is updated; optional asset downloads no longer block cache installation. Existing save keys remain unchanged. For an existing complete installation replace index.html and sw.js at the same repository root. For a fresh install upload the entire ZIP contents.

## Story Campaign Edition — playable development preview
Upload all files at the repository root (not the enclosing folder). Open GitHub Pages, choose Story Campaign or X-Ray Superstar from the title menu. The original career modes and artwork remain. Story saves use `radlife.story.v1`, separate from original career saves; Superstar records use `radlife.superstar.v1`. The simulator uses disposable state. Back up your previous build and browser data before updating. Story saves are local to the browser/site and do not transfer between repositories or devices.

Implemented: adjustable 2–120 minimum days per semester; four semester gates; opening prologue and portrait customization; classroom lecture/homework/study and short written quizzes; timed practicals; eight fictional school signoffs (ten qualifying practices per exam); worklist, tracking and classmate interactions; popup exam controls, visible tube and stepwise demonstration; per-projection scoring; final trauma mission, fictional registry and job selection; ER/ICU competing requests, delegation and basic UOR review; separate Superstar practice and records. Prior fall probabilities remain 5% fall / 10% near miss when an unsafe transfer occurs; eligible portable IV dislodgement 2%, 1% with requested assistance. These are fictional simulation probabilities.

Limitations: clinical curriculum and techniques are unvalidated and intentionally simplified. The log is a subset, not the official ARRT checklist. Campaign uses scene-based navigation, not yet integrated walking routes or distinct hospital maps; classmate storylines, school assignments and post-graduation systems are limited, and there is no full dismissal, romance, union grievance, online leaderboard, or retirement integration in Story Campaign. Classroom artwork is a simplified SVG; existing patient sprites and synthesized sound remain. Small panels may scroll. Independent assessments suppress instructional help but permit safety assistance. No real clinical guidance or credentials.

Testing: Chromium isolated in-memory HTML/asset test (browser navigation restricted in this environment; storage mocked). Started a new student, advanced prologue, completed a three-view hand practice and recorded competency progress; tested popup options and a 15-degree angle control, hidden assessment hints, semester gate, academic score, UOR review using a seeded incident, finale/registry/job/worklist using seeded late-game state. No JavaScript page errors in these paths. No complete four-semester playthrough, live GitHub deployment, actual offline service-worker test or physical iPhone test.

## Gameplay & visualization update (2026-12-01)
- New full-screen examination console with Position, Geometry, Technique and Checklist tabs. Fourteen checklist rows per projection; checkmarks indicate selections, not clinical correctness. Defaults require confirmation or adjustment. The game warns once if the player attempts exposure with unchecked items.
- Independent posture, receptor, patient orientation (front, back, left/right lateral, RAO/LAO/RPO/LPO, supine/prone), body-part position, arm placement and degree controls. Positive tube angle is toward the head in the side-view schematic. The canvas and orientation inset are illustrative 2D sprites, not a geometrically calibrated 3D simulation.
- The tube visibly rotates with one-degree control. Independent SID/OID, centering, marker and collimation; kVp, mA, time, grid and AEC remain fictional training values. The existing scoring model is augmented with posture, receptor, patient orientation, rotation and arm checks. No claim of clinical validation.
- Legacy looping ambience and PA audio disabled by default in the consolidated game. Quiet synthesized, event-triggered tones replace continuous ambience, with a persistent sound toggle. This is not a library of real machine recordings. Existing audio assets remain in the package for compatibility.
- Existing story and career save keys are unchanged. The new service-worker cache identifier invalidates the previous preview cache. Back up saves before upgrading. Original ZIP is untouched. Upload every file to the existing preview repository, or replace index.html and sw.js if all older assets already exist; the new gameplay.js and gameplay.css are included as readable source and inlined into index.html.
- Tested in isolated Chromium using inlined assets and a local-storage shim because direct navigation was blocked in the test environment: startup, actual posture/orientation menu clicks, portrait and landscape, 15-degree tube angle, two-projection chest demonstration and grade, checklist reset, Judet 45-degree orientation and incorrect orientation faults. No live GitHub, physical iPhone, actual sound listening or real offline service-worker test.

## Superstar 3D lab preview (December 1, 2026)
Open `Superstar 3D` on the cover menu or `lab3d.html` directly. Existing career files and saves are retained; the lab uses its own `rad3d.records` and `rad3d.sound` keys and does not grant campaign competencies. No third-party runtime dependency. The renderer draws actual 3D polygon geometry through Canvas 2D, with camera orbit, joint controls, independent source and detector geometry, field visualization, and short event-only audio. Six preliminary projections: chest PA/lateral, hand PA/oblique, wrist PA/lateral. The radiograph is an approximate perspective projection of original procedural anatomy and attenuation primitives, not clinical anatomy data, a physics-validated DRR, or a diagnosis tool. Positioning and scoring are simplified; technique values are illustrative. Some patient scenarios are text prompts only. The main campaign keeps its prior examination engine. Panels scroll internally on small displays. No physical iPhone or GitHub deployment test; offline cache list updated but actual service-worker behavior not tested in the isolated browser. Browser checks used inline content with an in-memory storage stand-in because navigation was blocked in the test environment.

## Music / Replit handoff update
Original synthesized 17.8-second retro instrumental title loop (`title-theme.mp3`), independent menu toggle and volume preference (`radlife.menu.music.v1`). Browser audio starts on a deliberate tap, stops when leaving the main menu, and pauses while the page is hidden. Gameplay effects retain their existing settings and no background static loop was restored. The menu music logic is embedded in index.html, with menu-music.js retained as editable source. Cache version updated. AGENTS.md contains approved requirements, known gaps and development priorities for Replit or a later Godot migration. Run locally using `python3 -m http.server 3000 --bind 0.0.0.0` from this folder. A new host will have separate browser localStorage; export save backups before migrating. This is a development handoff, not a finished game.

## Phase 3 — Phaser exploration bridge
See PHASER-UPGRADE.md for the incremental Phaser integration, test coverage, fallback and limitations. Existing gameplay remains authoritative. Use Settings > Map engine to select the legacy view if needed.

## Specialty Academy preview
See SPECIALTY-ACADEMY.md for the new IR/MRI/CT practice mode, safety gates, tests, limitations, and separate records.

See [SUPERSTAR-V41.md](SUPERSTAR-V41.md) for the V4.1 training/audio patch.

## v4.8 playtest
See [V48-NAVIGATION-AND-EXAMS.md](V48-NAVIGATION-AND-EXAMS.md) for title navigation, exam back controls, portable beds, and technique carryover.

## v4.9 playtest
See [V49-FULL-SETUP-AND-DIALOGUE.md](V49-FULL-SETUP-AND-DIALOGUE.md) for full setup carryover and optional Story conversations.

## v5.0 playtest
See [V50-HOSPITAL-CUTAWAYS.md](V50-HOSPITAL-CUTAWAYS.md) for the three short animated hospital scenes.

## v5.1 playtest
See [V51-LIVING-HOSPITAL.md](V51-LIVING-HOSPITAL.md) for fullscreen dialogue, shift decisions, quest milestones, and revised cutaways.
