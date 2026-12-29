# Changelog

All notable changes to Boothera (formerly Half-Booth) are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [1.34.0] - 2026-12-29

### Added
- **Live Face AR Animal Filters with 24 Coat Variants (`@mediapipe/tasks-vision`, `faceArFilters.ts`, `faceArRuntime.ts`, `faceArMath.ts`, `faceArPrimitives.ts`, `faceArRenderer.ts`, `FaceArLiveCanvas.tsx`, `FaceArPicker.tsx`)**: Added lazy-loaded on-device face landmark tracking (`GPU -> CPU` fallback, up to 4 faces) with 6 animal families x 4 coat variants (**24 live AR looks**: Red Fox / Shiro Kitsune / Silver Fox / Sakura Fox, Caramel / Kuro Inu / Shiro Inu / Dalmatian, Shiro Neko / Kuro Neko / Oren Tabby / Mike Calico, Shiro Usagi / Kuro Usagi / Mocha Lop / Sakura Usagi, Honey Kuma / Kuro Kuma / Shiro Kuma / Berry Kuma, Classic / Red Panda / Choco Panda / Sakura Panda) rendered at 60fps in the live viewfinder and baked into 1200px captures & motion clips across Pose Match, Free Strip, and Split L | R.
- **Motion Blur Effects Suite (`blurEffect.ts`, `blurRenderer.ts`, `BlurEffectControls.tsx`, `LiveBlurRadialOverlay.tsx`)**: Added 4 controllable blur styles (`Shake` angled 11-tap handheld tremor, `Zoom` 11-tap radial speed-burst, `Spin` 11-tap dizzy rotational swirl, and `Soft` optical defocus) with a 5%-100% strength slider, quick presets (`Low 25%`, `Med 55%`, `Chaos 90%`), WebKit-safe live preview, and flexible multi-photo targeting (`Both | My Photo | Pose` in Pose Match; `Both | Left | Right` in Split L | R; all cuts in Free Strip) baked cleanly into 2x PNG and GIF/Video exports.
- **43 New Unique Built-In Poses & +3 Curated Pose Packs (170 Total Poses: `96 Solo | 51 Duo | 16 Trio | 7 Group`)**:
  - Audited, deduplicated, cleaned embedded logos/watermarks/borders (`luckin`, `BURBERRY`, `Supreme`, `adidas`, `@Elowenn`, RedNote, magazine text, floating emoji, screenshot corners), focus-cropped, and HD-upscaled 43 new poses across 3 batches.
  - Added 3 curated Pose Packs (`Halal Cats`, `Spa & Cozy`, `Street Drip`) in `samplePosePacks.ts` (9 packs total).
- **Expanded Deco Stickers & Film Filters (`stickers.ts`, `vectorStickers.ts`, `vectorStickersExtra.ts`, `filterPresets.ts`)**: Added +12 crisp vector animal/ear stickers (`16 -> 28` total), expanded animal emoji chips, and added +4 pastel film presets (`Rose Glow`, `Matcha Film`, `Lavender Mist`, `Butter Cream`; `12 -> 16` total).

## [1.33.0] - 2026-12-18

### Added & Changed
- **Automatic `0s` Tap-Per-Shot (`1-by-1`) Across All Modes (`booth.ts`, `captureLifecycle.ts`, `slotOperations.ts`, `useSampleMatch.ts`, `useBoothSession.ts`)**: Setting timer to `0s` now automatically enters `1-by-1` tap-per-shot capture across Pose Match, Free Strip, and Split L | R, keeping the camera open and advancing slot-by-slot until all panels are filled.
- **Unified `Auto | 1-by-1` Pace Control (`CapturePaceToggle.tsx`, `SampleMatchLiveStack.tsx`, `SampleMatchStage.tsx`, `StripPreviewPanel.tsx`, `ClassicStripWorkspace.tsx`)**: Brought the `Auto | 1-by-1` capture pace selector to multi-shot Classic modes (`Free Strip` and `Split L | R`) via shared `CapturePaceToggle`, displaying `1-by-1 · Tap per shot` when `0s` is active and interactive `Auto | 1-by-1` on `3s / 5s / 10s`.

## [1.32.2] - 2026-12-17

### Fixed
- **Classic Slot Live View Foreground Z-Order (`SlotLiveForegroundCanvas.tsx`, `SlotLiveCameraOverlay.tsx`, `StripPreviewPanel.tsx`, `canvasRenderer.ts`, `booth.ts`)**: Separated illustrated `Photo Hug` frame foreground artwork, custom transparent PNG overlays, and stickers onto `SlotLiveForegroundCanvas` (`z-[15]`–`z-[17]`) rendered above the active `<video>` element (`z-0`), and added `StripRenderOptions.skipForeground` so Slot Live View avoids duplicate canvas draws and keeps frame mascots visible over live camera feeds.

## [1.32.1] - 2026-12-17

### Changed
- **DRY Live Zoom Cycle (`SampleLiveToolbar.tsx`)**: Replaced the inline `cycleZoom` closure with shared `cycleCameraZoomPreset` from `src/config/cameraOptics.ts`, matching `ViewfinderToolbar.tsx`.
- **Modular Type Architecture (`booth.ts`, `boothStyling.ts`)**: Extracted paper pattern, filter, frame preset, print window, mood light, and panel ratio types into pure leaf module `src/types/boothStyling.ts` (`138L`) and re-exported them cleanly from `src/types/booth.ts` (`162L`) with zero breaking import changes.

## [1.32.0] - 2026-12-17

### Added
- **Classic `Panel Ratio` Parity (`booth.ts`, `layoutMath.ts`, `ClassicLayoutTabPanel.tsx`, `ClassicStripControls.tsx`, `StripPreviewPanel.tsx`)**: Added a 5-preset `Panel Ratio` selector (`Auto | 4:3 | 1:1 | 3:4 | 16:9`) to Free Strip & Split L | R `Layout` controls, persisted in `PaperBackgroundConfig.panelRatio`, and automatically hidden behind a helper note when an asymmetric collage template is active; propagated resolved `slotAspect` across live Hybrid viewfinder, Slot capture, crop modals, and 2x PNG / GIF / Video exports.

### Changed
- **Unified Classic Dispenser & Zoom Cycle (`DispenserActions.tsx`, `ViewfinderToolbar.tsx`, `cameraOptics.ts`)**: Removed the redundant `Edit` button from `DispenserHeader`, rendered `Undo` and `Reset` buttons only when actionable (`canUndo` / `filledCount > 0`), and upgraded `ViewfinderToolbar` zoom toggle from `0.5x`-only to the full `0.5x / 1x / 1.5x / 2x / 4x` cycle matching Pose Match.
- **Dead Code Removal (`CompositionGridLines.tsx`, `SampleMatchLiveStack.tsx`, `HybridCameraStage.tsx`, `SlotLiveCameraOverlay.tsx`)**: Extracted `CompositionGridLines` into its own dedicated module and deleted unused `CameraZoomPill.tsx`.

## [1.31.0] - 2026-12-17

### Changed
- **Clean Studio UI Overhaul (`PoseMatchHeader.tsx`, `SampleLiveToolbar.tsx`, `ViewfinderFooter.tsx`, `SampleMatchLiveStack.tsx`, `SampleMatchStage.tsx`, `SampleMatchControls.tsx`, `ClassicLayoutTabPanel.tsx`, `StripPreviewPanel.tsx`, `HybridCameraStage.tsx`)**:
  - **Locked `Fit All` Preview**: Removed the `Fit All | Zoom` header toggle so tall strips always fit cleanly on one screen.
  - **Consistent Header Controls (`Arrangement` + Dynamic `Order`)**: Moved `Stack | Side` and dynamic Order (`Pose Top` / `You Top` / `Pose Left` / `You Left`) permanently into the Pose Match stage header across all 3 states (`Before Take`, `Live Camera`, `After Take`), and show Clear (`Trash`) only when captured shots exist.
  - **Optics-Only Live Toolbar & Unobstructed Video**: Removed floating `0.5x | 1x | 1.5x | 2x | 4x` pill overlays from live camera video across both Pose Match and Classic modes, replacing them with a compact zoom preset cycle button right beside `Flip Cam`, `3x3`, and `Mirror` inside `SampleLiveToolbar.tsx`.
  - **Bottom-Right `Timer` & Streamlined 4-Block `Layout` Tab**: Moved countdown `Timer` (`0s / 3s / 5s / 10s`) to the bottom-right corner of `ViewfinderFooter.tsx`, moved `Back` + `Still` to the left, and removed duplicate `Arrangement`, `Timer`, `Take Pace`, and `Order` cards from both `Pose Match` and `Classic` `Layout` tabs (deleted unused `PoseCaptureControls.tsx`).

## [1.30.0] - 2026-12-17

### Added & Upgraded
- **12 Net-New Unique Poses + 1 HD Upgrade (127 Total Built-In Poses: `58 Solo | 47 Duo | 15 Trio | 7 Group`)**:
  - **7 Solo**: `monkey-rock-mirror-selfie.jpg`, `monkey-spa-mask-headband.jpg`, `monkey-bowlcut-stare.jpg`, `kitten-chin-paws-tilt.jpg`, `cat-squint-happy-blep.jpg`, `cat-golden-bigeyes-blep.jpg`, `cat-closeup-nose-blep.jpg`.
  - **2 Duo**: `monkey-pot-bonk-duo.jpg`, `monkey-cozy-nap-duo.jpg`, plus **HD in-place upgrade** of `monkey-wink-shock.jpg` (replacing the rough white-cutout version with the full forest scene while preserving ID `builtin-duo-monkey-wink-shock`).
  - **3 Trio**: `monkey-chihuahua-plush-trio.jpg`, `cat-paws-up-bed-trio.jpg`, `kitten-spoon-cuddle-trio.jpg`.
  - Deduplicated 2 redundant images matching existing library entries (`cat-scarf-trio.jpg`, `dog-clingy-hug.jpg`), cleanly removed embedded watermarks/text (`@silentthoughtss.07`, `"us?"`, t-shirt caption, `"MEWS NEWS"`, `@woman_is_for_who`, `"0 Ultra"` box branding, `@evildogi`), cropped excess background to focus tightly on subjects, and Lanczos-upscaled (`900–1248px` long side, `<= 138 KB`).

## [1.29.2] - 2026-12-17

### Fixed
- **Responsive 4-Button Pose Gallery Toolbar (`SampleGalleryPicker.tsx`)**: Switched the `Shuffle | Upload Pose | Edit | Reset` row to a balanced `2x2` grid (`grid-cols-2`, `min-w-0 w-full`) whenever `Reset` is visible (and `flex-wrap` + `min-w-0` in 3-button state) so `Upload Pose` never overflows past the inspector border on 360px sidebars or narrow mobile screens.
- **Cleaner Layout Tab Controls (`PoseRatioControls.tsx`, `SampleMatchControls.tsx`)**: Removed the confusing single-pair `Crop Pose 01` / `Reset` buttons from the `Layout` tab (which did not have a pair selector) and kept a clear hint guiding users to tap any pose panel on the preview canvas directly or edit/reset per pair inside `Poses`.

## [1.29.1] - 2026-12-17

### Fixed
- **Solid-Border Cut Style Inner Photo Viewport (`cutDecorations.ts`, `sampleMatchRenderer.ts`, `SampleMatchLiveStack.tsx`, `canvasRenderer.ts`)**:
  - Fixed `Cut Style: Polaroid`, `Mat Bevel`, and `Contact Sheet` painting their bottom/side borders over the bottom edges of photos (e.g. Polaroid `NO.01` covering the bottom 8.5% of square poses in `Auto`, and creating asymmetric top vs bottom blur padding in `3:4 + Fit (Full)`).
  - Photos, filters, film grain, vignette, and LED date stamps now render strictly inside `getCutOverlayContentRect()`, while `computeOverlayOuterAspect()` expands outer `Auto` panel height so the visible photo window preserves the pose's exact natural aspect ratio across Pose Match preview, live viewfinder, 2x PNG/GIF/Video exports, and Free Strip / Split L | R.

## [1.29.0] - 2026-12-17

### Added
- **`Pose Fit: Fill | Fit (Full)` Mode with Ambient Blur Backdrop (`poseFitMath.ts`, `sampleMatchRenderer.ts`, `SampleMatchLiveStack.tsx`, `PoseRatioControls.tsx`, `useSampleMatch.ts`, `SampleMatchControls.tsx`, `SampleMatchWorkspace.tsx`)**:
  - Added a `Pose Fit` segmented toggle (`Fill` vs `Fit (Full)`) directly beneath `Panel Ratio` whenever a fixed panel aspect ratio (`4:3`, `1:1`, `3:4`, `16:9`) is selected.
  - Selecting **`Fit (Full)`** renders 100% of the pose image uncropped (`contain`) over a soft blurred ambient cover backdrop + subtle scrim, rendered identically across preview canvas, live viewfinder, and 2x PNG / GIF / Video exports (with downsampled canvas blur fallback for WebKit/iOS compatibility).
- **1-Tap Canvas Pose Panel Crop (`SampleMatchStage.tsx`, `SampleMatchWorkspace.tsx`, `poseFitMath.ts`)**:
  - Clicking any Pose panel (`role === 'sample'`) directly on the Pose Match preview canvas (when not dragging a sticker) selects that pair (`activePairIndex`) and opens `PhotoCropModal` on its lossless `originalUrl` for instant reframing.

## [1.28.1] - 2026-12-17

### Fixed
- **Lossless Pose Crop Override & Reset (`useSampleAssets.ts`, `useSampleMatch.ts`, `PhotoCropModal.tsx`, `PoseRatioControls.tsx`, `SampleGalleryPicker.tsx`, `SampleMatchControls.tsx`, `SampleMatchWorkspace.tsx`)**:
  - Editing/cropping an existing pose now saves a non-destructive crop override in `editedPoseUrls` instead of creating permanent duplicate `CUSTOM` cards, and re-opening crop always loads `originalUrl`.
  - Added 1-click **Reset** / **Restore Original** actions (next to `Crop Pose` in `Layout`, beside `Edit` in `Poses`, and inside `PhotoCropModal`) plus a remove (`×`) button on every `CUSTOM` pose card so unwanted custom poses can be deleted cleanly.
- **Clearer `Delete Warning` Header Label (`DeleteGuardMenu.tsx`)**: Replaced ambiguous `"Delete Prompt"` heading with `"Delete Warning"` so users immediately recognize it as the photo delete confirmation toggle.

## [1.28.0] - 2026-12-17

### Added
- **Uniform `Panel Ratio` Selector & Quick `Crop Pose` for Pose Match (`PoseRatioControls.tsx`, `sampleLibrary.ts`, `sampleMatchRenderer.ts`, `useSampleAssets.ts`, `useSampleMatch.ts`, `SampleMatchControls.tsx`, `SampleMatchWorkspace.tsx`)**:
  - Added a `Panel Ratio` (`Auto | 4:3 | 1:1 | 3:4 | 16:9`) segmented control right inside `Pose Match -> Layout` so mixed-aspect pose photos lock to a clean uniform panel shape across live viewfinder, camera/upload crop targets, and 2x PNG / GIF / Video exports.
  - Added a 1-click **`Crop Pose`** button directly next to `Panel Ratio` that opens `PhotoCropModal` (automatically locked to the active `Panel Ratio` preset when fixed) so users can pan, zoom, flip, or rotate each pose's focal point cleanly inside any frame shape.
  - Added unit tests in `src/tests/sampleMatch.test.ts` verifying fixed aspect ratio overrides and uniform multi-pair geometry across both `stack` and `side` layouts.

## [1.27.0] - 2026-12-17

### Added
- **12 Upscaled Unique Duo Cat Poses (`src/assets/samples/duo/`, `115` Total Built-in Poses)**:
  - Deduplicated 15 submitted images via exact SHA-256 checksum matching against existing assets (automatically skipping 3 duplicates: `cat-cheek-cuddle-duo.jpg`, `cat-nerd-glasses.jpg`, and `cat-cool-sunglasses.jpg`).
  - Added 12 distinct upscaled, denoised, unsharp-masked, and web-optimized Duo cat poses (`<= 148 KB` each): `cat-head-lean-duo.jpg`, `cat-dramatic-confront-duo.jpg`, `cat-wall-pin-duo.jpg`, `cat-paw-shake-duo.jpg`, `cat-head-pat-duo.jpg`, `cat-deadpan-kiss-duo.jpg`, `cat-tuxedo-hug-kiss-duo.jpg`, `cat-golden-stack-duo.jpg`, `cat-plush-hoodie-duo.jpg`, `kitten-blep-wink-duo.jpg`, `kitten-chin-rest-duo.jpg`, and `cat-whisper-gossip-duo.jpg`.
  - Updated `src/tests/sampleMatch.test.ts` (`115` total / `45` Duo poses) and `README.md`.

## [1.26.1] - 2026-12-17

### Fixed
- **iOS & In-App Browser (Instagram/TikTok/Facebook/LINE) Export Save Sheet (`exportDelivery.ts`, `ExportSaveModal.tsx`, `slotOperations.ts`, `useBoothSession.ts`, `useSampleMatch.ts`, `App.tsx`)**:
  - Detected iOS Safari/iPadOS and social in-app WebViews (`Instagram`, `TikTok`, `Facebook`, `LINE`, `Snapchat`, `WhatsApp`) where `<a download>` on `blob:` URLs opens a dead-end image tab with no download button, routing exports to a dedicated in-app `ExportSaveModal` while preserving instant 1-click downloads on desktop and standard Android browsers (and extending blob URL revoke timeout from `1s` to `60s`).
  - Converted exported PNG/GIF blobs to `data:` URLs inside `ExportSaveModal` with touch callout enabled so iOS WKWebView press-and-hold **Save to Photos** works reliably alongside a fresh-gesture native **Save / Share to Photos** button (`navigator.share({ files })`).
  - Added unit test coverage in `src/tests/exportDelivery.test.ts` validating iOS, iPadOS, in-app WebView detection, and save-sheet pub/sub delivery.

## [1.26.0] - 2026-12-15

### Added
- **Photo Delete Confirmation Guard & Snooze Scheduler (`deleteConfirmPolicy.ts`, `useDeleteConfirm.ts`, `DeleteConfirmModal.tsx`, `DeleteGuardMenu.tsx`, `BoothHeader.tsx`, `ClassicStripWorkspace.tsx`, `SampleMatchWorkspace.tsx`, `App.tsx`)**:
  - Added an accessible themed confirmation dialog (`role="alertdialog"` with `Escape` and focus-trap support) before deleting captured photos (`Reset` / `Clear` all shots, single-slot `Clear` in `FrameSlotList`, and `Retake All` in `Pose Match`).
  - Added selectable prompt-frequency controls directly inside the dialog and in the new header `DeleteGuardMenu` shield control: **Always**, **Next session** (`sessionStorage`), **In 24 hours**, **In 7 days**, or **Never** (persisted via `localStorage`), so users can pause delete warnings on demand and re-enable them in one click anytime.
  - Added unit test coverage in `src/tests/deleteConfirmPolicy.test.ts` validating policy serialization, timestamp expiry, and status labels.

## [1.25.3] - 2026-12-15

### Fixed
- **Instant Studio Mode Switching (`App.tsx`, `useStudioRouteChunks.ts`)**: Idle-preloaded lazy studio workspace chunks (`SampleMatchWorkspace`, `ClassicStripWorkspace`, `FrameGalleryView`) and wrapped mode toggles in `startTransition` so switching between `Pose Match`, `Free Strip`, `Split L | R`, and `Frames` no longer flashes `"Loading studio..."`.
- **Classic Retake & Capture Auto-Close Lifecycle (`captureLifecycle.ts`, `ClassicStripWorkspace.tsx`, `useBoothSession.ts`)**: Clicking `Retake` while the camera is closed now opens and focuses the target slot cleanly instead of failing with a unready-stream error and slamming shut; auto-capture also keeps the camera open after mid-run cancels or incomplete `Split L | R` passes until all slots are filled.
- **Per-Slot Collage & Print Window Aspect Ratios (`captureLifecycle.ts`, `slotOperations.ts`, `useBoothSession.ts`, `ClassicStripWorkspace.tsx`)**: Camera capture, multi-photo uploads, and `PhotoCropModal` now lock to each individual cut's real aspect ratio (including asymmetric `Digital OS` collage frames and `box-only` Print Window layouts).
- **Per-Split Shot Isolation on Mode Switch (`useClassicPersistence.ts`, `useBoothSession.ts`)**: Preserved separate `shotsBySplit` arrays across `Free Strip` (`full`) and `Split L | R` (`half`) so switching modes never truncates saved shots from the other mode.
- **Borderless Live Camera Gating & Live/Export Visual Parity (`ClassicStripWorkspace.tsx`, `StripPreviewPanel.tsx`, `SlotLiveCameraOverlay.tsx`, `SampleMatchLiveStack.tsx`, `SampleMatchStage.tsx`, `LiveFrameTemplateOverlay.tsx`)**: Gated `Slot View` collage shapes on `!isSeamless`, added live radial `vignette` previews across both Classic and `Pose Match`, scaled proportional corner radii, clipped occluded collage overlaps via CSS `polygon(...)`, skipped duplicate footers on ambient-backdrop Digital OS frames, and forwarded live user captions to foreground overlays.
- **Settings Media Store Separation, Finish UI Sync & Camera Fallback (`studioStorage.ts`, `useStudioSettings.ts`, `SampleMatchWorkspace.tsx`, `PaperControls.tsx`, `SampleFramedFinishControls.tsx`, `useCameraStream.ts`)**: Moved large `useStudioSettings` paper/frame images into IndexedDB `media` storage with quota notifications, synced `PaperControls` active tab & `SampleFramedFinishControls` finish label on external mode changes, and added clean `facingMode: 'user'` fallback when a saved USB camera is disconnected.

## [1.25.2] - 2026-12-15

### Fixed
- **Paper Background Override Priority Over Digital OS Ambient Backdrop (`frameArtOsCollage.ts`, `frameGalleryArt.ts`, `canvasRenderer.ts`, `sampleMatchRenderer.ts`, `LiveFrameTemplateOverlay.tsx`, `SampleMatchLiveStack.tsx`)**: Added `shouldRenderAmbientBackdrop()` so Digital OS frames only draw their default blurred photo backdrop while untouched (`mode === 'custom-color' && customColor === template.bgColor`); switching to any `Presets` frame, `Patterns` texture (e.g. `Waffle`), custom `Base` color, or `Import` wallpaper now renders visibly behind the card chrome across both Classic and `Pose Match`.
- **`Borderless` vs `Framed Strip` Toggle Respecting Active Frames (`canvasRenderer.ts`, `StripPreviewPanel.tsx`, `ClassicStripWorkspace.tsx`)**: Gated `activeTemplate` and custom PNG overlay rendering on `!isStripSeamless(...)` in Classic mode so choosing `Borderless` collapses margins edge-to-edge immediately.
- **Fit `Slot View` Live Camera Within Viewport (`StripPreviewPanel.tsx`)**: Adjusted height-aware `slotFitWidthCss` sizing and restricted `scrollableViewport` to `4-Cut` so `IG Story` (`9:16`), `2-Cut`, and `3-Cut` stay centered without clipping the top of Slot 01 when the camera opens.

## [1.25.1] - 2026-12-15

### Fixed
- **In-Frame Live Camera Default for Illustrated Frames (`ClassicStripWorkspace.tsx`, `SlotLiveCameraOverlay.tsx`)**: Automatically switch `cameraViewMode` to `'slot'` when opening the camera with an active Frame Gallery template or custom PNG overlay, re-attach the WebRTC stream on view-mode toggles (`Slot <-> Hybrid`), and apply exact slot `borderRadius` + `forcedCutShape` cutout masking so the live camera renders directly inside sculpted/rounded windows.
- **Cross-Layout Responsive Digital OS Frames (`frameArtOsWidgets.ts`, `frameArtOsCollage.ts`)**: Clamped scale `u`, added compact single-row Safari header & slim IG card rim modes when switching layouts (`1-Cut`, `3-Cut`, `4-Cut`, `6-Cut`, or `Pose Match Stack / Side`), and anchored asymmetric collage widgets strictly inside open margins via `hasAsymmetricCollageSpace`.

## [1.25.0] - 2026-12-15

### Added
- **Digital OS & Layered Glassmorphic Collage Frames (`frameGalleryDigital.ts`, `frameArtOsWidgets.ts`, `frameArtOsCollage.ts`)**: Added `Digital OS` category (`30` total gallery templates) with 6 OS-themed templates (`Safari Story Collage`, `iOS Lockscreen Duo`, `Chat Bubble Story`, `macOS Desktop Collage`, `Y2K Retro OS 4-Cut`, `Glass Player Story`) featuring blurred hero photo backdrops (`ambientPhotoBackdrop`), frosted macOS Safari & Instagram post card layers, iOS text selection pills, translucent Focus/Music stacks, and notification overlays.
- **Asymmetric Overlapping Collage Geometry (`layoutMath.ts`, `frameGalleryArt.ts`, `canvasRenderer.ts`, `sampleMatchRenderer.ts`)**: Added `CollageSlotSpec` normalized slot positioning to `computeStripGeometry` (preserving `full` and `half` split modes), plus per-cut `drawFrameSlotChromeBeforeCut` z-layering and dynamic gallery count badges in `SampleFramedFinishControls.tsx`.

## [1.24.0] - 2026-12-15

### Added
- **Unified Persistent 4-Tab Studio Inspector Across All Modes (`ClassicStripWorkspace.tsx`, `ClassicStripControls.tsx`, `ClassicLayoutTabPanel.tsx`, `ClassicStyleTabPanel.tsx`, `ClassicStickersTabPanel.tsx`)**: Brought `Free Strip` and `Split L | R` to exact UI and feature parity with `Pose Match` using the persistent 2-column studio layout (`Layout | Poses | Style | Stickers`), `Timer` selector in `Layout`, always-accessible `Poses` tab with `Solo/Couple Pose Guides` toggle, 3-sub-tab `Style` (`Paper | Filter | Cut Style`), and 2-sub-tab `Stickers` (`Stickers | Cuts & Print`) with full Deco kiss-cut `outlined` support.
- **`Pose Match` Live Film Effects Controls (`PoseFilterControls.tsx`, `PoseStyleTabPanel.tsx`, `useStudioSettings.ts`, `SampleMatchControls.tsx`, `SampleMatchWorkspace.tsx`, `App.tsx`)**: Added persisted `Soft Vignette`, `Retro LED Date`, and `Film Grain` (`Off | Subtle | Strong`) controls directly inside `Pose Match`'s `Style -> Filter` sub-tab, completing effects parity across all modes.

### Removed
- **Legacy Floating Bottom Dock & Pop-Up Drawers**: Removed `FloatingStudioDock.tsx`, `StripEditSheet.tsx`, `LayoutFrameControls.tsx`, and `PoseControls.tsx` after migrating 100% of their capabilities into the unified right-hand inspector.

## [1.23.0] - 2026-12-14

### Added
- **`Photo Hug` vs `Clean Edge` Frame Decoration Modes (`frameGallery.ts`, `frameGalleryExtra.ts`, `FrameGalleryView.tsx`, `FrameGalleryCards.tsx`)**: Added `decorStyle: 'photo-hug' | 'clean-edge'` metadata across all 24 Frame Gallery templates along with an `All Edges | Photo Hug | Clean Edge` filter strip in the gallery header.
- **Real `slotRects` Anchor Tracking Across Renderers (`canvasRenderer.ts`, `sampleMatchRenderer.ts`, `LiveFrameTemplateOverlay.tsx`, `SampleMatchLiveStack.tsx`)**: Propagated exact cutout slot bounds (`slotRects`) across export renderers and live viewfinder overlays (`data-live-slot="true"`) so inter-slot gaps and slot rim ornaments align accurately in `4-Cut`, `2-Cut`, `3-Cut`, `6-Cut`, `IG Story`, and `Pose Match`.

### Changed
- **Cartoon-Outlined Artwork & Layout Overhaul (`frameArtCharacters.ts`, `frameArtCritters.ts`, `frameArtMotifs.ts`, `frameArtStickerMotifs.ts`, `frameGalleryArtBase.ts`, `frameGalleryArtExtra.ts`, `frameGalleryArt.ts`)**: Replaced undersized unlined icons with bold `#3D271E`-outlined mascots (including full-body footer heroes and slot-rim peeking critters with paws), scalloped heart garlands, puffy coquette bows, balloon clusters, 2-tier cake, illustrated crowns/strawberries, patterned washi tapes, responsive layout scaling (`resolveFrameAnchors`), handwritten gap scripts (`drawGapScript`), and consolidated single-scene renderers with zero duplicate mascots; removed redundant `frameGalleryPrimitivesExtra.ts`.

### Fixed
- **Canvas 2D Multi-Arc Connector Artifacts (`frameGalleryPrimitives.ts`, `vectorStickers.ts`)**: Introduced standalone `fillDot()` helper so consecutive circles (`ctx.arc()`) never chain into stray chord/triangle fills across mascot eyes, blushes, and sticker details.

## [1.22.1] - 2026-12-14

### Fixed
- **Pose Match Live Camera Orientation Flip (`SampleMatchStage.tsx`)**: Fixed opening the live camera forcing horizontal `Side View` whenever the reference pose was square/portrait by honoring `config.outputLayout` (`stack` vs `side`) by default and syncing `liveLayoutPref` back to `'auto'` when Arrangement changes.
- **Illustrated Frame & Sculpted Cutouts Missing in Live Camera (`LiveFrameTemplateOverlay.tsx`, `SampleMatchLiveStack.tsx`, `CutStyleLiveCanvas.tsx`, `HybridCameraStage.tsx`)**: Added responsive `ResizeObserver` canvas overlay layers for active Frame Gallery backdrops and foreground mascots/ornaments/footer art, plus `forcedCutShape` and `forcedBorderColor` masking so sculpted cutouts (`heart`, `scallop`, `star`, `clover`, `oval`, `diamond`) render live during camera framing in both `Pose Match` and `Classic` viewfinders.

## [1.22.0] - 2026-12-14

### Added
- **Illustrated Frame Gallery (24 Templates, 10 Cutout Shapes & IG Story 9:16)**: Added `FrameGalleryView`, `FrameGalleryCards`, and `FrameGalleryPreviewModal` featuring 24 illustrated Canvas 2D frame templates across `Couple`, `Cute`, `Series`, `Music`, and `Birthday` categories (`frameGallery.ts`, `frameGalleryExtra.ts`, `frameGalleryArt.ts`, `frameGalleryArtExtra.ts`), a new `story` layout (`540x960` / `1080x1920` 2x PNG), and 6 new sculpted cutout shapes (`heart`, `scallop`, `star`, `oval`, `clover`, `diamond`) in `cutShapePaths.ts`.
- **Custom Transparent PNG Frame Upload**: Added alpha-preserving `Upload PNG Frame` workflow persisted in IndexedDB (`customFrameStorage.ts`) with per-frame layout mapping (`4-Cut`, `2-Cut`, `3-Cut`, `6-Cut`, `IG Story`).
- **Full Frame Gallery Support Inside `Pose Match`**: Integrated all 24 illustrated templates, 10 cutout shapes, and custom PNG overlays into `sampleMatchRenderer.ts` and `SampleFramedFinishControls.tsx`, including target mode selection (`Pose Match`, `Free Strip`, `Split L | R`) in `FrameGalleryView`.
- **16 Vector Kiss-Cut Deco Stickers & 3 New Emoji Categories (`vectorStickers.ts` + `stickers.ts`)**: Added 16 Canvas 2D vector stickers (`Deco` category, with toggleable kiss-cut white outline), expanded categories with `Critters`, `Cafe`, and `Y2K`, and expanded photobooth pill tags to 16 labels.

### Changed
- **Unified Studio Navigation & In-Layout `Shoot Mode` Switcher**: Simplified `BoothHeader.tsx` to `Studio | Frames` and added `StudioModeSwitcher.tsx` inside both `Pose Match` and `Classic` `Layout` panels so switching between `Pose Match`, `Free Strip`, and `Split L | R` happens seamlessly in one place.
- **Route & Vendor Code-Splitting**: Lazy-loaded `SampleMatchWorkspace`, dynamically imported `sampleMatchExporter` in `useSampleMatch.ts`, and separated `react-vendor` in `vite.config.ts` so every bundle chunk stays cleanly under the Vite chunk threshold.

## [1.21.0] - 2026-12-14

### Added
- **9 3D Tactile Paper Patterns & Universal `Relief: Flat | Raised | Deboss` Finish (`paperTactilePatterns.ts` + `paperRenderer.ts`)**: Added 9 embossed/glossy Canvas 2D paper styles (`Quilted`, `Puff Hearts`, `Pearls`, `Ribbed`, `Waffle`, `Fluted`, `Puff Stars`, `Linen`, `Foil Shine`) bringing the library to **27** built-in paper patterns, plus a 3-mode `Relief` toggle (`Flat`, `Raised`, `Deboss`) in `PaperPatternGrid` & `PaperPatternSwatch` that renders raised bevel/drop-shadow or debossed letterpress relief across all 27 patterns.
- **Full Cut Styles in `Pose Match` + 6 New Cut Styles Across All Modes (`cutDecorationsExtra.ts` + `frameOverlays.ts`)**: Added 6 new frame overlays (`Mat Bevel`, `Photo Corners`, `Contact Sheet`, `Craft Stitch`, `Y2K Digicam`, `Photocard Lace`) across `Pose Match` (14 Cut Styles with `My Photo Only | Both` targeting in `PoseCutStyleControls`), `Free Strip` (15 styles), and `Split L | R` (15 styles), rendered live in `SampleMatchLiveStack` and baked into 2x PNG/GIF/Video exports.
- **6 Curated Pose Packs & `Shuffle All` in `Pose Match` (`samplePosePacks.ts` + `SamplePosePackBar.tsx`)**: Added 1-click themed pose packs (`Chaotic Cats`, `Cool Hoodie`, `Sweet Duo`, `Goofy Duo`, `Bestie Trio`, `Squad Chaos`) and `Shuffle All` multi-pair randomization inside `SampleGalleryPicker`.
- **Compact `Paper | Filter | Cut Style` Sub-Tabs & Sticky Camera Stage (`PoseStyleTabPanel.tsx`)**: Consolidated the `Pose Match` `Style` inspector into 3 single-screen segmented sub-tabs with active customization indicator dots and pinned the left preview/camera column (`lg:sticky lg:top-4`) in both `SampleMatchWorkspace` and `ClassicStripWorkspace`.

### Changed
- **Sweet Spot (`+25–45%`) Responsive Camera & Desktop Workspace Scaling (`sampleLibrary.ts` + workspaces)**: Upgraded live viewfinders (`computeLiveStageMaxWidthCss`, `HybridCameraStage`, `StripPreviewPanel`, `DispenserChute`) to scale cleanly with `100dvh` on large desktop monitors (`1120px` / `2xl: 1200px` workspace, `Side` `640–700px`, `Stack` `256–520px`, `Hybrid` `540–600px`) while keeping shutter controls visible in one viewport.

### Fixed
- **Live Paper Background Preview Before Capture (`LivePaperBackdrop.tsx` + `InlineMiniStrip.tsx`)**: Fixed `Patterns`, `Import` background images, `Solid Only`, and `Date` stamp readability pills not appearing live on the `Pose Match` camera stage before taking a photo, and upgraded Classic `InlineMiniStrip` to render all 27 patterns accurately via `LivePaperBackdrop`.
- **`CameraZoomPill` Narrow-Panel Clipping**: Added `px-1.5` and `max-w-full` wrappers around `CameraZoomPill` across `SampleMatchLiveStack`, `HybridCameraStage`, and `StripPreviewPanel` so `-` / `+` buttons never clip on narrow viewports.

## [1.20.1] - 2026-12-13

### Fixed
- **`SampleGalleryPicker` Header Wrapping in 360px Sidebar**: Moved the `Shuffle | Edit | Upload Pose` action buttons onto a balanced full-width row below the `Pose Gallery` heading + shown count badge, eliminating 3-line vertical wrapping and keeping `Shuffle` consistently visible without layout shifts during search filtering.

## [1.20.0] - 2026-12-13

### Added
- **103 Built-In HD Pose References (+14 New Solo Poses)**: Added 14 new expressive Solo cat, mouse, and monkey poses (`cat-round-glasses-point.jpg`, `cat-white-tilt-blep.jpg`, `cat-cream-big-yawn.jpg`, `cat-flash-squint-blep.jpg`, `kitten-scheming-smirk.jpg`, `cat-white-chaotic-scream.jpg`, `mouse-black-hoodie-smile.jpg`, `cat-orange-grey-hoodie.jpg`, `monkey-toothbrush-bedhead.jpg`, `monkey-gym-mirror-selfie.jpg`, `monkey-grey-hoodie-chill.jpg`, `monkey-suit-tie-peace.jpg`, `monkey-sleepy-selfie.jpg`, `monkey-sideeye-pink-shirt.jpg`), bringing the library to `51 Solo | 33 Duo | 12 Trio | 7 Group`.
- **960px Upscale, Edge-Aware Unsharp Mask & Watermark Cleanup**: Upscaled all 14 new poses cleanly to `960px` long edge with edge-aware 3x3 unsharp sharpening and optimized JPEG compression (`46.5 – 105.3 KB`, total library `8.42 MB`), cropped the Xiaohongshu pill watermark from `cat-white-tilt-blep.jpg`, and skipped an incoming duplicate of existing HD `monkey-close-blep.jpg`.

## [1.19.0] - 2026-12-13

### Added
- **89 HD Pose References (+15 Solo Poses, AI Clarity Restoration & Batch JPEG Optimization)**: Expanded the Pose Match library from 74 to **89** built-in poses (`37 Solo | 33 Duo | 12 Trio | 7 Group`), upscaled 11 low-resolution/blurry poses (including clean watermark removal on `cat-white-pout-stare.jpg`), and batch-optimized heavy assets (`7.84 MB -> 7.40 MB`, max `148.1 KB`).
- **Pose Gallery Quick Search & `Shuffle` Picker (`SampleGalleryPicker` + `sampleLibrary.ts`)**: Added instant keyword filtering across labels/categories, `Shuffle` random pose selection, and `loading="lazy" decoding="async"` thumbnail decoding.
- **IndexedDB v2 Split Storage (`studioStorage.ts`)**: Separated lightweight metadata (`kv` store) from heavy image/motion blobs (`media` store) with `QuotaExceededError` surfacing (`storageSetChecked`) and automatic v1 session backward compatibility.
- **Web Worker GIF89a Encoder (`gifEncoder.worker.ts` + `gifWorkerClient.ts`)**: Offloaded GIF quantization and LZW compression off the main thread with zero-copy buffer transfers and automatic synchronous fallback.

### Changed
- **`Borderless` Output Copy**: Updated UI labels and `DESIGN.md` / `README.md` from `Seamless` to `Borderless` while preserving `'seamless'` schema persistence compatibility.
- **Crop Modal Accessibility & Safety (`PhotoCropModal` + `useDialogFocusTrap.ts`)**: Added keyboard focus trapping (`Tab`/`Shift+Tab`), mouse-wheel zoom, inline error alerts, and a clear warning when cropping converts a Live Motion shot into a still photo.
- **Explicit Export Status & Mobile Tap Targets**: Updated `MotionExportBar` to show `Encoding GIF...` vs `Encoding Video...` per action, and raised mobile header/tab button heights to `40px` (`h-10 sm:h-8`/`sm:h-9`).

### Fixed
- **Classic Mode `splitMode` Snap-Back & Zoom Race**: Propagated `Use Wide Single` mode switches back to `App.tsx` (`onSplitModeChange`) and isolated `applyZoomMode` per active workspace so Classic Strip zoom and `Free Strip` transitions never get overwritten.
- **Classic Live Canvas Double-Buffering & 96-Entry LRU Cache**: Added sequence abort guards and offscreen rendering to `StripPreviewPanel` + `canvasRenderer.ts`, upgraded `imageCache.ts` from 24-entry FIFO to 96-entry LRU, cached unique `Boomerang` frames in `motionExporter.ts`, clamped shorter multi-slot clips cleanly, switched webcam capture to `image/jpeg` `0.92`, downscaled Classic custom paper/pose uploads to `1400px`, recovered `dbPromise` on failure, and stabilized `keydown` listener refs.

## [1.18.0] - 2026-12-11

### Added
- **Live Motion Strips (1.5s / 2s Clips + GIF & Video Export)**: Pre-shutter camera burst recorder (`motionCapture.ts`) captures 1.5s or 2s live clips (toggleable right in `ViewfinderFooter`) across all 3 modes (`Pose Match`, `Free Strip`, `Split L | R`), with live animated Play/Pause strip preview (`useMotionPlayback.ts`), `Loop` & `Boomerang` styles (`MotionExportBar`), pure zero-dependency GIF89a encoding (`gifEncoder.ts`), and native MP4/WebM `MediaRecorder` video export (`motionExporter.ts`).
- **18 Procedural Vector Paper Patterns & Scale Controls**: Expanded `paperPatterns.ts` and added `paperArtisticPatterns.ts` with 12 artistic styles (`Waves`, `Swirl`, `Wavy Check`, `Terrazzo`, `Aura Blur`, `Scallop`, `Hearts`, `Ribbons`, `Clouds`, `Confetti`, `Sparkles`, `Diagonal`) alongside the 6 classic patterns, complete with live mini canvas swatches (`PaperPatternSwatch`), `Compact | Normal | Bold` scale controls (`PaperPatternGrid`), and full unlock inside Pose Match (`SampleFramedFinishControls`) as well as `Free Strip` and `Split L | R`.
- **Global `Framed Strip` | `Seamless` Toggle for `Free Strip` & `Split L | R`**: Exposed unified border/seamless switching (`isStripSeamless` + `resolveEffectiveLayout`) in `LayoutFrameControls` for all grid sizes (`1-Cut`..`6-Cut`) without switching to Pose Match.
- **Automatic IndexedDB Session Persistence (`studioStorage.ts`)**: Persists captured and imported photos (with lossless `originalUrl`), live motion clips, custom poses, imported paper backgrounds, stickers, and last active workspace (`useDebouncedStorage` with `pagehide` flush) across page reloads with no `localStorage` 5 MB quota failures.

## [1.17.0] - 2026-12-11

### Fixed
- **Calibrated `0.5x` Wide Cam Across All 3 Modes**: Fixed single-lens webcams and front cameras not visibly zooming out on `0.5x` by calibrating the `1x` baseline at `1.35x` over native `1920x1080` capture (`resolveEffectiveDigitalZoom`), so switching `1x -> 0.5x` smoothly zooms out to the full `1.0x` uncropped sensor edge-to-edge (+82% FOV area) with optical `< 1x` & Ultra-Wide lens auto-switching when available, wired across `Pose Match`, `Free Strip`, and `Split L | R` (with quick `0.5x` pill in `ViewfinderToolbar`).

### Added
- **Post-Capture & Import Photo Cropper (`PhotoCropModal` + `imageEditor.ts`)**: Added drag-to-pan, crop zoom (`1x–3x`), `Flip H/V`, and `Rotate 90°` for both captured shots and lossless re-cropping of uploaded photos (`originalUrl`) in Pose Match (`PoseRetakeBar`) and Classic Strip (`FrameSlotList` -> `Cuts`).
- **Pose Shape & Orientation Editor**: Uploading a custom pose or clicking `Edit` on an active pose in `SampleGalleryPicker` opens `PhotoCropModal` with `Original`, `Horizontal (4:3)`, `Vertical (3:4)`, `Square (1:1)`, and `Wide (16:9)` presets alongside flip & rotation controls.

## [1.16.0] - 2026-12-11

### Added
- **Unified 3-Mode Boothera Navigation (`Pose Match` | `Free Strip` | `Split L | R`)**: Restored `FEATURE_FLAGS.showClassicStripModes = true` with polished cover previews, mode summaries, and unified header/cover switcher so users can shoot with Pose Match or jump straight into pose-free `Free Strip` (`1-Cut`..`6-Cut`) and `Split L | R` strips, with `0.5x` Wide Cam support across all modes.
- **Post-Capture Interactive Stickers Across All Modes**: Brought iOS Emoji & Die-Cut Stickers (`StickerControls`, `useStickerState`, `drawStickers`, and `useStickerDrag` canvas dragging) into Pose Match (`Stickers` 4th tab + `DispenserActionsFooter` shortcuts + 2x PNG bake) alongside a polished `Stickers` floating dock shortcut in Classic Strip modes, unlocked right after photos are taken.

## [1.15.0] - 2026-12-11

### Added
- **`0.5x` Wide Cam Support**: Added `0.5x` zoom preset (`CAMERA_ZOOM_PRESETS = [0.5, 1, 1.5, 2, 4]`) in `CameraZoomPill` plus a quick `0.5x` toggle button in `SampleLiveToolbar`. Supports hardware optical zoom (`MediaTrackCapabilities.zoom`), automatic Ultra-Wide camera switching via `findUltraWideDevice`, and full `16:9` (`1920x1080`) sensor `WIDE FOV` framing fallback (`computeContainDrawRect`) on standard webcams without crop loss.
- **Easy Per-Shot Retake (`PoseRetakeBar` & Live Thumbnails)**: Added `retakeSlot(idx)` and `retakeAll()` in `useSampleMatch`, a `PoseRetakeBar` below the `35MM PRINT TRAY` (`Retake Photo` for 1 Pair; `Pair 01..03` thumbnail buttons + `All` for multi-pair strips), and miniature captured thumbnails inside live viewfinder pair pills for instant in-camera retakes without losing other frames.

## [1.14.0] - 2026-12-11

### Added
- **Multi-Take Capture Pace (`Auto Timer` vs `1-by-1 Take`)**: Multi-pair sessions (`2 Pairs` and `3 Pairs`) now let users shoot all remaining pairs sequentially on a timer (`Auto`) or take one pair per shutter press (`1-by-1`), keeping the live viewfinder open until all pairs are filled before closing and delivering the strip.
- **Instant `0s` Shutter & Setup Timer Selector**: Added `0s` (instant shutter) alongside `3s`, `5s`, and `10s` (`TIMER_OPTIONS`), configurable both in the `Layout` setup tab (`PoseCaptureControls`) and inside the live viewfinder (`ViewfinderFooter` + `SampleMatchLiveStack`).

## [1.13.0] - 2026-12-11

### Added
- **`Trio` Pose Category (`Solo`, `Duo`, `Trio`, `Group`)**: Split 3-subject Trio references into a dedicated `Trio` category with a 5-column stacked category tab bar (`All`, `Solo`, `Duo`, `Trio`, `Group`) in `SampleGalleryPicker` and updated `WelcomeCover` highlights.
- **6 New 4-Subject Group Poses (`Total: 74`)**: Added `cat-squad-sunglasses-group.jpg`, `shiba-squad-stack-group.jpg`, `kitten-blep-wink-group.jpg`, `puppy-huddle-smile-group.jpg`, `monkey-goofy-selfie-group.jpg`, and `hamster-squad-row-group.jpg` to `src/assets/samples/group/` (`22` Solo, `33` Duo, `12` Trio, `7` Group).

### Changed
- **Trio Asset Organization**: Re-sorted all 12 three-subject poses (`bears-heart-trio.jpg`, `bears-hug-trio.jpg`, `bears-peek-trio.jpg`, `cat-paris-selfie-trio.jpg`, `cat-scarf-trio.jpg`, `cat-selfie-trio.jpg`, `cat-sleepy-trio.jpg`, `cat-sunglasses-trio.jpg`, `chimp-hug-trio.jpg`, `hamster-peace-trio.jpg`, `shiba-selfie-trio.jpg`, `shiba-squish-trio.jpg`) from `group/` into `src/assets/samples/trio/`.

## [1.12.0] - 2026-12-11

### Changed
- **Pose Match Rebrand**: Renamed all user-facing `Sample Match` labels across the studio header, cover, dispenser, gallery, controls, and exports (`boothera-pose-*.png`) to **Pose Match**.
- **3-Tab Pose Match Inspector (`Layout` | `Poses` | `Style`)**: Reorganized the right control panel into clean tabs and fixed the duplicate `Framed Paper & Stamp` panel bug.
- **Circular Paper Swatches**: Replaced truncated 3-column paper pill buttons with a single row of 6 circular paper swatches displaying the full active paper name cleanly.

### Added
- **`Side` (Side-by-Side) & `Stack` (Top/Bottom) Final Strip Switching**: Added instant post-capture and pre-capture switching between vertical `Stack` (`1x2`/`1x4`/`1x6`) and horizontal `Side` (`2x1`/`2x2`/`2x3`) layouts across `PoseMatchHeader`, `SampleMatchControls` (`Arrangement` + dynamic `Order`), `PosePairExamples` mini-diagrams, `35MM PRINT TRAY` live preview, and 2x PNG exports.
- **44 New Solo, Duo & Group Poses (`Total: 68`)**: Expanded the built-in Pose Gallery to `22` Solo, `33` Duo, and `13` Group references (`kitten-white-peace-blep.jpg`, `monkey-earphone-shaka.jpg`, `monkey-pink-bow-blep.jpg`, `monkey-red-hoodie-sass.jpg`, `monkey-sunset-squint.jpg`, `monkey-hoodie-shaka.jpg`, `monkey-close-blep.jpg`, `chihuahua-cap-scream.jpg`, `chihuahua-croc-hat.jpg`, `chihuahua-derp-blep.jpg`, `kitten-floral-wink-blep.jpg`, `kitten-crosseyed-blep.jpg`, `cat-shock-gasp.jpg`, `cat-grey-wink-blep.jpg`, `cat-shades-adjust.jpg`, `kitten-paw-heart.jpg`, `kitten-red-rose.jpg`, `cat-chick-hat-blep.jpg`, `cat-pink-helmet-shades.jpg`, `cat-wink-shock-selfie.jpg`, `monkey-think-idea-duo.jpg`, `husky-cat-grumpy-glare.jpg`, `samoyed-cat-blep-hug.jpg`, `cat-hamster-tower-peace.jpg`, `deer-blep-dog-smile.jpg`, `cat-lion-bunny-duo.jpg`, `pom-happy-sleepy-duo.jpg`, `kitten-cap-biscuit-duo.jpg`, `kitten-kiss-marks-duo.jpg`, `kitten-peek-closeup-duo.jpg`, `cat-cheek-cuddle-duo.jpg`, `cat-eyes-closeup-duo.jpg`, `cat-cheek-bite-duo.jpg`, `cat-cheek-kiss-duo.jpg`, `kitten-glasses-duo.jpg`, `shiba-selfie-trio.jpg`, `shiba-squish-trio.jpg`, `chimp-hug-trio.jpg`, `cat-paris-selfie-trio.jpg`, `cat-sunglasses-trio.jpg`, `cat-scarf-trio.jpg`, `bears-heart-trio.jpg`, `bears-hug-trio.jpg`, `bears-peek-trio.jpg`).
- **Visual Pair Layout Examples**: Added live mini-strip diagram cards for `1 Pair (2 cuts)`, `2 Pairs (4 cuts)`, and `3 Pairs (6 cuts)` that update with `Pose Top` / `You Top` and `Seamless` / `Framed Strip`.
- **`Fit All` | `Zoom` Print Tray Toggle**: Defaulted multi-pair and tall portrait strips to `Fit All` so all paired cuts and footer stamps remain visible at once without scroll clipping.

## [1.11.0] - 2026-12-11

### Changed
- **Rebrand to Boothera (`Match the Pose. Print the Era.`)**: Updated app title, `BOOTH / ERA` wordmark, `DEFAULT_CAPTION = 'BOOTHERA'`, export filenames (`boothera-*.png` and `boothera-sample-*.png`), `boothera:*` theme/palette storage keys (with automatic fallback from legacy `half-booth:*` keys), `README.md`, and `DESIGN.md`.
- **Lazy-Split Classic Strip Bundle**: Extracted shared settings into `useStudioSettings` and moved Classic Strip workspace (`StripPreviewPanel`, `FloatingStudioDock`, `StripEditSheet`, `useBoothSession`, and Classic renderers) behind `React.lazy` in `ClassicStripWorkspace.tsx`.
- **Sample Match Gallery & Asset Cleanup**: Replaced developer path labels (`src/assets/samples/`) with end-user copy and compressed oversized sample JPEGs in place.

### Added
- **Sample Match Framed Finish, Lens Switcher & Delivery Tray**: Added `SampleFramedFinishControls` (6 paper presets, caption input, and date stamp toggle when `Framed Strip` is active), `Flip Cam` multi-device switching in `SampleLiveToolbar`, `35MM PRINT TRAY` delivery animation on pair completion, and keyboard accessibility on the welcome cover card.

### Fixed
- **Shared Image Cache, Downscaled Custom Samples & StrictMode Slot History**: Consolidated `imageCache.ts` (`loadCachedImage` + `drawVignette`) across both renderers, added `loadImageFileAsDataUrl` downscaling (`<= 1280px`) and 24-item cap for custom samples, and combined `useShotSlots` state transitions to eliminate nested `setState` calls in React StrictMode.

## [1.10.1] - 2026-12-05

### Fixed
- **Capture Race Guard (`runGuard`)**: Replaced mutable cancel boolean flags in `useSampleMatch`, `useBoothSession`, and `useCameraStream` with a monotonic generation guard so rapid cancel-and-restart sequences (such as double-tapping Space mid-countdown) cannot run overlapping countdowns or clobber restarted capture state, and late `getUserMedia` resolves after unmount stop their tracks immediately.
- **Camera Stream Release**: Stopped active webcam tracks automatically whenever the live camera closes or the user returns to the welcome cover (`App.tsx`).
- **Upload Validation & Per-Pair Aspect Preservation**: Shared `assertImageUpload` validation (`image/*` and 15 MB limit) across user photo uploads, custom sample uploads (with collision-free UUIDs and `onerror` notices), and frame/pose reference uploads; resolved multi-file upload destinations first so every uploaded photo in a multi-pair Sample Match session crops to its own destination pair aspect ratio.
- **Stale Preview Guard, Storage Safety & Space Focus A11y**: Added a stale-render abort check in `SampleMatchStage` + `renderSampleMatchCanvas`, wrapped `useTheme` `localStorage.getItem` reads in `try/catch`, and prevented global Space shutter shortcuts from hijacking focused buttons, links, or editable elements.

## [1.10.0] - 2026-12-04

### Changed
- **Focused Sample Match Experience (Welcome Cover & Studio Header)**: Hidden `Solo Frame` and `Split L | R` toggles behind a reversible `FEATURE_FLAGS.showClassicStripModes` flag (`src/config/featureFlags.ts`) while keeping all classic strip logic and tests intact, and updated `WelcomeCover`, `BoothHeader`, and `useSampleMatch` to launch directly into **Sample Match** with real meme sample preview cards on the front cover.

## [1.9.0] - 2026-12-04

### Added
- **Zero-Scroll Smart Live View for Sample Match**: Live Camera now automatically switches to balanced `Side-by-Side` (`[Sample] | [Live Cam]`) for portrait and square samples, uses fit-to-height `Stack` sizing for wide samples so both panels always stay visible together without scrolling, includes a `Side` / `Stack` toolbar toggle, and focuses multi-pair sessions on the active pair with a one-tap `Pair 01 / 02 / 03` switcher while keeping final previews and 2x PNG exports stacked Top/Bottom.

## [1.8.2] - 2026-12-04

### Fixed
- **Dynamic Aspect Ratio Auto-Fit for Sample Match**: Automatically matches each pair's panel height, live camera frame, capture crop, and 2x PNG export to its sample photo's natural aspect ratio (portrait, square, or wide) so heads, ears, and hands are never clipped, and switched gallery thumbnails to uncropped `object-contain` framing.

## [1.8.1] - 2026-12-04

### Added
- **12 New Solo, Duo & Group Pet Meme Samples (`Total: 24`)**: Added `solo/kitten-derp-peace.jpg`, 8 Duo samples (`cat-sideeye-tuxedo.jpg`, `dog-clingy-hug.jpg`, `cat-excited-peace.jpg`, `kitten-double-think.jpg`, `cat-earphone-share.jpg`, `cat-nerd-glasses.jpg`, `cat-cool-sunglasses.jpg`, `dog-bow-derp.jpg`), and 3 Group trios (`hamster-peace-trio.jpg`, `cat-sleepy-trio.jpg`, `cat-selfie-trio.jpg`).

## [1.8.0] - 2026-12-04

### Changed
- **Paired Sample Match Rows (`1 Pair (2)`, `2 Pairs (4)`, `3 Pairs (6)`)**: Replaced stacked multi-shot layouts with consistent paired rows so every row preserves the chosen `Sample Top` / `You Top` order (e.g. `Sample 01 / You 01` followed by `Sample 02 / You 02`), complete with a `Pair 01 / 02 / 03` selector to pick different sample photos per pair.

### Added
- **9 New Solo & Duo Meme Samples**: Expanded `src/assets/samples/` to 12 curated images (`2` Solo, `9` Duo, `1` Group), including `monkey-spiky-hair.jpg`, `monkey-tongue-laugh.jpg`, `monkey-rock-tongue.jpg`, `marmot-nudge-stare.jpg`, `cat-gasp-think.jpg`, `cat-choke-blep.jpg`, `cat-silly-tongue.jpg`, `cat-goofy-squish.jpg`, and `cat-grumpy-glare.jpg`.

## [1.7.1] - 2026-12-04

### Added
- **Group Sample Asset**: Added `src/assets/samples/group/monkey-squad-huddle.jpg` (`Monkey Squad Huddle`) so the `Group` category tab comes populated out of the box alongside `Solo` and `Duo`.

## [1.7.0] - 2026-12-04

### Added
- **Categorized Sample Folders (`solo/`, `duo/`, `group/`)**: Organized `src/assets/samples/` into recursive category subfolders and added the Solo pointing monkey sample (`src/assets/samples/solo/monkey-idea-point.jpg`) alongside Duo (`src/assets/samples/duo/monkey-wink-shock.jpg`) and ready-to-drop `group/` folder.
- **Category Filter Tabs (`All`, `Solo`, `Duo`, `Group`)**: Added interactive category tabs with live counts, sample category badges, and contextual upload tagging inside `SampleGalleryPicker`.

## [1.6.0] - 2026-12-04

### Added
- **Sample Match Mode (`BoothHeader` selector)**: Added a dedicated Top/Bottom meme and pose recreation mode alongside `Solo Frame` and `Split L | R` with a live stacked viewfinder and 2x HD PNG export.
- **Auto-Loaded `src/assets/samples/` Folder**: Automatically loads every `.jpg`, `.jpeg`, `.png`, and `.webp` image in `src/assets/samples/` via Vite `import.meta.glob`, seeded with `monkey-wink-shock.jpg`, plus a custom `+ Upload Sample` button for user-provided references.
- **Swap, Seamless/Framed & Multi-Panel Stack Controls**: Toggle between `Sample Top` and `You Top` with one tap (even while live camera is running), pick `2 (1+1)`, `3 (1+2)`, or `4 (1+3)` panels, choose `Seamless Borderless` or `Framed Strip`, and apply film filters to `My Photo Only` or `Both` panels.

## [1.5.0] - 2026-12-04

### Added
- **Per-Side & Per-Cut Filter Overrides (`Filter` tab)**: Added a compact `Apply Filter To` selector (`All`, `Left (L)`, `Right (R)` in Split mode, and per-cut `01`..`0N` buttons) so each side or frame can carry its own film filter (e.g. `Seongsu` on Left vs `Noir B&W` on Right) both before shooting and after capture.
- **Per-Cut Cut Style Overrides (`Pose` tab)**: Added an `Apply Cut Style To` selector (`All` and per-cut `01`..`0N`) to mix distinct cut styles (such as `Instant Border`, `Stamp Perf`, `Washi Tape`, `Shape Mix`, `Film Roll`, and `Couple Poses` / `Solo Guides`) across frames on the same strip.
- **Live Sync Across All Previews & 2x Export**: Reflected per-slot filter and per-cut overlay overrides consistently across `Hybrid` live video + partner preview, `InlineMiniStrip`, `Slot View` canvas + `CutStyleLiveCanvas`, and `2x` PNG strip exports, with indicator dots and a one-tap `Reset` button.

## [1.4.2] - 2026-12-04

### Fixed
- **Live Cut Style & Pose Overlay Above Video**: Added `CutStyleLiveCanvas` layered above the live `<video>` in both `Slot View` and `Hybrid`, rendering `Instant Border`, `Stamp Perf`, `Shape Mix` (outer arch/pill/ticket masks matching the strip paper), `Film Roll`, `Editorial Frame`, `Washi Tape`, `Retro VHS`, and `Couple Poses` / `Solo Guides` directly over the active camera feed.

## [1.4.1] - 2026-12-04

### Fixed
- **Non-Blocking Adaptive Studio Panels**: Moved `StudioOptionPanel` (`Layout`, `Filter`, `Pose`) and `StripEditSheet` (`Edit Strip`) to dock cleanly beside `Photo Dispenser` on desktop (`>= 1024px`) and as compact bottom half-sheets (`38dvh`) on mobile so live camera, live paper updates, and the `Shoot` button are never blocked while customizing.

## [1.4.0] - 2026-12-04

### Added
- **Camera Zoom (`1x`, `1.5x`, `2x`, `4x` + `-`/`+` & Slider)**: Added floating zoom pill inside both `Hybrid` and `Slot View` camera trays plus fine slider controls in `Opts`, applying pixel-exact zoomed center cropping (`computeZoomedCoverCropRect`) on captured PNGs.
- **Camera Exposure & `3x3` Composition Grid**: Added `Exposure` (`80%` to `130%`) baked cleanly into live preview and captured frames, optional `3x3` Rule-of-Thirds grid lines, quick `Flip Cam` switcher for multi-camera setups, and keyboard shortcuts (`Space` shoot/cancel, `+`/`-` zoom, `0` reset 1x).

## [1.3.2] - 2026-12-04

### Fixed
- **Enlarged `Slot View` with Auto-Focus Scroll**: Scaled up the vertical strip preview inside `Slot View` (from ~164px up to `350px` / `420px`) inside a scrollable chute viewport that smoothly centers on the active slot (`01L` -> `04L`), making the live camera ~4x larger while keeping frame paper and neighbor slots visible.
- **Unobstructed Face Overlay**: Removed the corner `LIVE 01L` badge overlapping faces inside the active `Slot View` box (`LIVE · CUT 01L` remains clear in the tray header).
- **Wider `Hybrid` Viewfinder**: Expanded the `Hybrid` live viewfinder (`416px`) and compacted mini-strip padding so both fit cleanly above the bottom dock without vertical overlap.

## [1.3.1] - 2026-12-04

### Fixed
- **Target Half Right Synchronization**: Changing `Target Half` (`Left (L)` / `Right (R)` / `All`), layout preset, or split mode now clears any previously pinned slot index (`selectedSlotIndex`), immediately moving the live camera and shutter target to the selected half.
- **Persistent Video Element in `Slot View`**: Kept the active `<video>` node mounted across slot switches (`01L` <-> `01R`) in `SlotLiveCameraOverlay` so switching target halves never drops the camera `srcObject` stream, and raised active-button contrast on `Target Half`.

## [1.3.0] - 2026-12-04

### Changed
- **Inline Camera Inside `Photo Dispenser`**: Clicking `Open Camera` now runs the live camera directly inside `35MM PRINT TRAY` instead of switching to a separate card, auto-returning to the printed strip on completion.
- **`Hybrid` Default + `Slot View` Toggle (`Cara 2`)**: Defaults to a full live viewfinder on top paired with a clickable horizontal multi-cut live strip underneath (`InlineMiniStrip`), with a one-tap `Hybrid` / `Slot View` switch to embed the camera directly inside each vertical strip slot (`SlotLiveCameraOverlay`).

## [1.2.0] - 2026-12-04

### Changed
- **Streamlined 3-Button Floating Bottom Dock**: Replaced the single `Options` pill and 6-tab drawer with 3 focused studio capsules (`Layout`, `Filter`, `Pose`) along the bottom edge.
- **Unified `Layout & Frame` Drawer**: Placed grid presets (`Grid`) and paper customization (`Frame` colors, patterns, and image import) inside the `Layout` sheet without repeating the header's `Split L | R` switch.
- **Dedicated `Pose` Sheet**: Surfaced `Cut Style & Pose Pack` directly from the bottom dock instead of nesting it under `Frame`.
- **Contextual `Edit Strip` Sheet in `Photo Dispenser`**: Added an `Edit` pill alongside `Undo` and `Reset` to open a focused finishing drawer containing `Stickers`, `Stamp` (caption, date stamp, `Replay Print Delivery`), and `Cuts` (slot retake/replace/swap/clear).

## [1.1.1] - 2026-12-04

### Changed
- **Minimal `Photo Dispenser` Action Cluster**: Removed the `Printer` (Replay delivery) icon button from the `Photo Dispenser` top-right header so only `Undo` and `Reset` remain alongside the title.
- **Replay Control in `Options` -> `Stamp`**: Moved the print delivery replay action (`Replay Print Delivery`) into `Options` -> `Stamp` right beneath `Print Date Stamp (YYYY.MM.DD)`, automatically switching back to the Dispenser view and re-triggering the eject animation.

## [1.1.0] - 2026-12-04

### Changed
- **Unified Single-Card `Photo Dispenser` UI**: After passing the `WelcomeCover`, Studio opens directly on one centered `Photo Dispenser` card where the live camera embeds cleanly inside the same booth flow and auto-transitions back to the tray on capture completion.
- **Decluttered Camera Controls (`Cam Opts` & Cycle Timer)**: Moved secondary controls (`Target Half`, `Split Line`, `Ghost`, `Ghost Flip`, device selector) into one compact `Cam Opts` popover and unified the `3s / 5s / 10s` buttons into a single tap-cycle timer button alongside `Shoot` and `Upload`.
- **Single `Options` Pill & Collapsible Pro Effects**: Replaced the 6-icon bottom dock bar with one centered `Options` pill opening a tabbed drawer (`Layout`, `Frame`, `Effects`, `Stickers`, `Stamp`, `Cuts`), and folded `Mood Light` + `Print Window (Cutout)` inside a collapsible `Pro Studio Effects` section.

## [1.0.0] - 2026-12-03

### Added
- **GitHub Actions CI & GitHub Pages Deployment**: Added automated `typecheck`, `vitest`, and Vite build checks (`ci.yml`), plus automatic static deployment (`pages.yml`) with relative asset paths (`base: './'`).
- **Production Release Bundle (`v1.0.0`)**: Published the complete public release of Half-Booth with documentation, MIT license, and production web bundle.

## [0.9.2] - 2026-12-02

### Fixed
- **12 Distinct Couple Pose Vector Guides (`poseVectors.ts`)**: Replaced shared placeholder circles (`Cheek Lean`, `Serious vs Blep`, `Shy vs Smug`, `Grumpy vs Prop Hat`, `Jealous vs Snacking`) and diagonal slashes (`Side Peace`, `Finger Gun`) with bespoke V-sign hands, finger-gun + dodge shock, upside-down prop cup hat, soft-serve ice cream cone, comic anger vein, shy blush, `:3` smug smirk, crown & halo silhouettes shared 1:1 between live viewfinder and 2x PNG export.

## [0.9.1] - 2026-11-26

### Fixed
- **`1-Cut` Paper Margins & Patterns Support**: Automatically activates framed studio borders and footer on `1-Cut` whenever any pattern (`Polka Dot`, `Gingham`, etc.), custom color, imported image, or non-white preset is active, paired with a manual `Paper Frame` / `Full Bleed` toggle.
- **Exact Proportional Dispenser Preview**: Locked `<canvas>` aspect ratio inside `DispenserChute` and `StripPreviewPanel` so `1-Cut` and multi-cut strips never compress or look squished horizontally.

### Added
- **Independent Side & Cut Effect Targeting (`Both` / `Left (L)` / `Right (R)` + Custom Cuts)**: Both `Mood Light` and `Print Window (Cutout)` expose `Apply Side` and `Apply Cuts` controls so each half or individual cut can carry different effects simultaneously.

## [0.9.0] - 2026-11-11

### Added
- **3 New Cut Styles (`Stamp Perf`, `Washi Tape`, `Retro VHS`)**: Expanded frame overlays to 10 studio styles compatible with both `Solo Frame` and `Split L | R`.
- **Per-Cut Custom Pose Picker & Preset Packs**: Expanded `Couple Poses` to 12 options (`Serious vs Blep`, `Shy vs Smug`, `Grumpy vs Prop Hat`, `Jealous vs Snacking`, `Finger Gun`, `Crown & Halo`) and `Solo Guides` to 10 options, with per-cut dropdown selection (`CUT 01..06`), pack presets, and `Shuffle`.
- **Floating Viewfinder Pose Idea Card (`ViewfinderPoseCard`)**: Non-printed top-right studio card displaying custom vector character mood illustrations and `L/R` or `Solo` prompts per cut, quick `< / >` pose cycling, and user-uploaded reference sample photo support.
- **Custom Paper Color, 6 Studio Patterns & Image Import**: Added custom solid color picker with automatic WCAG AA footer ink contrast, 6 Canvas patterns (`Polka Dot`, `Gingham`, `Checker`, `Pin Stripes`, `Grid`, `Micro Stars`), custom image upload (`Cover` / `Tile`), and footer readability pills.

## [0.8.0] - 2026-10-09

### Fixed
- **Dual-Half Native `Print Window` & `Mood Light` in `Split L | R`**: Refactored both live viewfinder overlays and Canvas strip/PNG rendering so `Print Window (Cutout)` and `Mood Light` render independently per filled half (`01L` and `01R`) with strict clipping, zero center-seam bleed, centered `Box Only` crops, and zero overlay leakage onto empty `Partner half waiting` placeholders.

## [0.7.0] - 2026-09-04

### Added
- **Mode-Aware Pose Packs (`Couple Poses` vs `Solo Guides`)**: Scoped `Couple Poses` strictly to `Split L | R` mode and added `Solo Guides` (`Portrait Oval`, `Rule of Thirds`, `Golden Headroom`, `Close-Up Focus`, `Soft Tilt`, `Wide Frame`) strictly for `Solo Frame`, automatically sanitizing incompatible overlays when switching modes.
- **2 New Studio Cut Styles**: Added `Instant Border` (white instant-photo inner matte + `NO.01..NO.06` index) and `Editorial Frame` (35mm corner viewfinder brackets with `ISO 400`, `F/2.8`, and `FRAME 01..06` stamps) across both `Solo Frame` and `Split L | R`.

## [0.6.0] - 2026-07-22

### Added
- **Ghost Horizontal Flip (`Flip` toggle)**: Added a `Flip` toggle button beside `Ghost Opacity` in `Split L | R` mode (`scaleX(-1)`, enabled by default) so symmetric partner poses align effortlessly without retaking.
- **1px Organic Silver-Halide Film Grain (`filmGrain.ts`)**: Replaced coarse square-block noise with a cached `160x160` 1px `ImageData` Gaussian `CanvasPattern` (`overlay` blend) across studio strips and Print Window cutouts.

### Changed
- **Crystal-Clear Default (`Film Grain: Off`)**: Changed default `grainLevel` from `subtle` to `off` so clean studio photos render razor-sharp.

## [0.5.0] - 2026-06-12

### Added
- **4 Selectable Studio Accent Palettes (`AccentSwitcher`)**: Added a live palette switcher (`Palette` icon + swatch indicator) across Light and Darkroom themes for **Forest Green**, **Vintage Cobalt**, **Signal Orange**, and **Espresso Ink** with `localStorage` persistence and WCAG AA verified contrast.

### Changed
- **Original Half-Frame Split Studio Identity**: Introduced the asymmetric 2-column cover (`NO. 01 · HALF-FRAME STUDIO`, `HALF / BOOTH`, `Solo Frame` | `Split L | R`), **`35MM PRINT TRAY`** bezel with live `PRINTING`/`READY` state, and unified Studio Header.

## [0.4.0] - 2026-04-27

### Added
- **Step-In Welcome Cover Gate (`WelcomeCover`)**: Added opening gate featuring mode selector, live sample strip preview, and seamless non-destructive return via the header brand title.
- **Mobile Post-Delivery Auto-Scroll & Quick Save Bar**: Narrow viewports (`< 1024px`) automatically scroll `Photo Dispenser` into view on completion with a compact `Save PNG` quick bar.

## [0.3.0] - 2026-03-24

### Added
- **Dispenser Chute & Slide-Out Delivery Animation**: Added thermal print chute slide-out animation (`hb-strip-deliver`), subtle optional Web Audio paper-feed chime (`playPrintDeliver`), and manual `Replay` control.
- **Floating Icon Dock & Offset Studio Drawer (`FloatingStudioDock`)**: Collapsed bottom floating toolbar (`Layout`, `Effects`, `Frame`, `Stickers`, `Stamp`, `Cuts`) opening a compact offset studio drawer.

## [0.2.1] - 2026-02-18

### Fixed
- **Box Only Multi-Cut Aspect Ratio Parity**: Extended `resolveEffectiveLayout` so `2-Cut`, `3-Cut`, `4-Cut`, and `6-Cut` strips adapt every cut slot to the exact portrait `BOX ONLY` cutout aspect ratio, preventing vertical face cropping.

## [0.2.0] - 2026-02-09

### Added
- **Print Window Capture Area Toggle (`Full Scene` vs `Box Only`)**: Switch between full-color surrounding framing and standalone cropped vintage print cards (`1080px` wide at 2x export on `1-Cut`), paired with SVG `feTurbulence` live grain and extracted `useCanvasDrag`.

## [0.1.0] - 2026-01-14

### Added
- **Core Korean Self-Photo Studio (`Half-Booth`)**: Browser-only React 19 + TypeScript + Vite + HTML5 Canvas photobooth with WebRTC live countdown (`3s`/`5s`/`10s`), `Split L | R` and `Solo Frame` modes, Ghost overlay, 5 strip layouts (`1-Cut Wide` 16:9 through `6-Cut`), 12 studio filters, **Mood Light (Red Glow)** spotlight presets, **Print Window** inset cutouts with handwritten notes, draggable iOS emoji & tag stickers, Undo + Swap L/R, Studio Cream / Darkroom themes, and 2x PNG export.
