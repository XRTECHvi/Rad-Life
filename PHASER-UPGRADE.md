# RAD LIFE — Phase 3: Phaser exploration bridge

The supplied Phaser master archive contains a prebuilt Phaser 4.2.1 distribution. Bundled locally with its MIT license; no CDN, accounts, subscriptions, or additional services. This is a development build from the supplied archive; consider pinning a stable release after device tests.

## Implementation
- Existing map logic and Canvas drawing remain authoritative. The new Phaser Scene displays the legacy map frame as a dynamic texture, with an independent animated walking destination marker and scene transition tween. The original map remains the input surface and accessible fallback. This is a deliberate incremental bridge, not a native Phaser tilemap or a new art pack.
- Local Phaser bundle is lazily loaded only when exploring. Canvas mode avoids additional GPU/WebGL requirements and runs at a target of 30 FPS. Pixel-art filtering, source aspect ratio, portrait/landscape resize, reduced-motion preference, map visibility, and legacy controls are retained. Actual device performance and battery impact have not been benchmarked.
- Settings > Map engine toggles between Phaser and Legacy, independently of the saved career. A separate optional presentation preference is stored locally. Missing library, initialization failure, and adapter exceptions revert to the original renderer. No existing save keys or schemas changed.
- Phaser audio/input are disabled to avoid taking over existing Web Audio, touch, keyboard and gamepad behavior. Existing Three.js exam lab, radiograph engine, campaign, art, classic modes and audio files are unchanged. Service-worker cache version and asset list updated for local Phaser files.

## Tests and limits
- Node geometry regression tests passed; JS syntax checks passed.
- Actual Phaser Canvas renderer tested with Chromium and the supplied library, using an in-memory page and simulated localStorage (not the live hosting origin). Main menu boot, career initialization, Phaser render, legacy switch, walking target, room transition, portrait/landscape dimensions, settings control and a simulated save passed with no uncaught page errors. Re-run with Python Playwright and Chromium installed: `python tests/phaser-browser.test.py`.
- Full story playthrough, real iPhone performance, WebGL, actual hosting and offline service-worker behavior are not verified. The source files for legacy drawing and gameplay are not rewritten. Keep the same hosting origin and export existing saves before deployment.

## Next checkpoint
Migrate one hospital room to native Phaser tilemaps, individual sprites and animation frames using licensed original assets. Retain the original room as a feature-flag fallback until movement and collision parity are verified. Continue with GLB anatomy and equipment separately in the Three.js lab; do not equate improved rendering with clinically validated X-rays.
