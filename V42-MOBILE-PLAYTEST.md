# RAD LIFE v4.2 mobile playtest

A cumulative update to v4.1. It keeps the Story Campaign, career, Classic/Tycoon,
existing exam modes, Superstar 3D, and the IR/MRI/CT Specialty Academy.

## Changes

- In the main 2D X-ray exam engine, choose **Seated**, **Facing table**, and
  **Tabletop** for supported hand and wrist exams. The scene shows a chair and
  the limb on a horizontal detector. The previous tabletop setup still works.
- Superstar 3D checks that the central ray reaches the game anatomy target.
  Aligning the tube and detector with each other while missing the patient no
  longer receives a pass. Gameplay targets are not clinical guidance.
- The offline cache installs only when the complete build is available.
  Offline media supports byte-range requests; an unavailable exam page shows an
  offline notice instead of silently opening a different page.

## Open on iPhone

Use an HTTPS static host such as the existing GitHub Pages site. Back up your
career before updating, then put the extracted files at the site root on the
same domain and path. Keep the original build separately. Local saves do not
automatically transfer to a different host, browser, or device. The software
does not change save keys or package any player saves.

Open the game while connected first. Tap **Music: On** to unlock the title
theme; the browser may require direct interaction before audio plays. Play a
hand exam in **X-Ray Superstar** and **Superstar 3D**, then try a specialty
case. Rotate the phone. For an offline check, close and reopen the site in
Airplane Mode only after its first online load finishes.

## What is not finished

This is a playtest, not a final release. Physical iPhone Safari and progress
across an entire student-to-retirement playthrough are not yet verified. The
story and legacy career are separate modes, so this does not yet deliver a
seamless student-to-retirement campaign.
