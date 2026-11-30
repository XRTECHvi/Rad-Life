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
