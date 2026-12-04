# RAD LIFE v4.8 playtest: navigation and exam flow

- The title screen has one **Career** entry. It opens the saved slots for Story Campaign and Original Career. Long-press or Manage Saves still opens slot management. Sandbox is no longer on the title screen; its existing data is not deleted.
- Use the on-screen **Back** button or keyboard **Escape** to exit menus and exams. The game asks before abandoning work where it would interrupt a case, a timed attempt, or an exam series. The lab also has a **Home** shortcut.
- Within a multi-view procedure, the exposure technique carries to the next view and stays editable. In the 3D lab this is kVp and mAs; in the 2D exam console the game retains kVp, mA, exposure time, AEC and grid. Positioning, centering and other projection-dependent settings still need review. A new unrelated exam starts with its own defaults.
- Portable exams show the patient's bed or stretcher instead of a fixed room X-ray table. The dedicated bedside case retains its safety checks and image review.
- This playtest does not change the public game. All existing save and practice-record keys are unchanged. Browser saves stay on the device and site where they were made. The same GitHub Pages origin should be used for continuity when upgrading. Do not clear website data to refresh; doing so can erase local saves.

## Run locally
Unzip and serve the folder using a static HTTP server (for example, `python3 -m http.server 8000`), then open `http://localhost:8000/`. GitHub Pages also works as a static host. The cases and exposure values are for game practice, not official competencies or clinical instructions.
