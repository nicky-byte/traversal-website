# Traversal Website Art Direction (`DESIGN.md`)

## 1. Point of View

Traversal is an instrument for viewing and controlling your own Mac from an iPhone or iPad. Its website should read like calm, high-craft product documentation from a hardware-and-software studio, never like a remote desktop utility page or an AI-generated landing page template.

We reject both remote desktop category tropes (laptop-beside-phone stock mockups, world maps with network lines, feature icon grids, comparison matrices, and "fast, secure, simple" triads) and AI landing page habits (centred-everything stacks, uppercase monospace eyebrows above every `h2`, glass bento cards, glowing orbs, and `01 / 02 / 03` numbered columns).

## 2. References Used and What We Took From Each

- **Apple MacBook Pro and Pro Display XDR pages (`apple.com`):** Pure `#000000` ground that dissolves stage boundaries into the page; high-contrast two-tier typography (`#F5F5F7` primary statements paired directly with `#8E8E93` supporting clauses so two sentences carry an entire band without cards or icons); motion used strictly to explain a product mechanic.
- **Things 3 by Cultured Code (`culturedcode.com/things`):** Narrative pacing structured around real interactions rather than equal-sized feature tiles. Bespoke, interactive vector diagrams highlight the exact control being discussed.
- **Halide (`halide.cam`):** Tactile respect for iOS craft, technical honesty (`HEVC` up to `120 fps`, `4:4:4` Sharp Text chroma, `Curve25519` + `HKDF` + `AES-GCM`), and accurate hardware proportions for **iPhone Duo** (`466:678` folded cover posture with camera status pill and side Dock rail vs. `951:669` unfolded inner display).
- **Linear (`linear.app`) and Raycast (`raycast.com`):** Crisp `1px` hairlines (`rgba(255, 255, 255, 0.08)`), asymmetric 12-column splits, and tactile keyboard/control schematics on dark ground rather than wrapping paragraphs in glass boxes.
- **Teenage Engineering (`teenage.engineering`):** Matter-of-fact specification clarity. Privacy, pairing, and setup are laid out as an understated horizontal specification ledger with zero decorative badges.

## 3. What Was Cut From v1 and Why

1. **Outdated or unshipped feature claims:** Cut the unshipped built-in demo pitch ("Try the built-in demo for free") and subscription/pricing copy, and restructured the entire page around Traversal's real ranked strengths: the live Home Portal with zero-reconnect zoom, `HEVC` up to `120 fps` and `4:4:4` Sharp Text, real Mac keys + hardware peripherals + Trackpad Mode, Home Dock direct-to-full-screen launch + window buttons + extra desktops, **Touch Mode (coming soon, requires macOS 27)**, iPhone Duo postures, and CryptoKit end-to-end privacy.
2. **Floating bouncing app icon and mouse-wheel scroll indicator in the hero:** Cut as template boilerplate that violates the rule against decorative continuous motion.
3. **Generic radial dot starfield and four simultaneous canvases:** Replaced with one canvas running a direct port of Traversal's shipping `DustTube` (`HomeDust.swift`: deterministic `mulberry32` seed `5150607`, 34 rings, 24 segments, 4 shells, `#CFE0F7` pale-blue dashes batched into three stroke alpha tiers under a 50% black wash).
4. **Standalone centred `.statement` bumper section:** Cut as empty scroll filler; its core facts anchor the hero and privacy ledger directly.
5. **Tilting rainbow-gradient `.portal-card`, `.portal-glow` blur orb, and fake three-dot titlebar:** Replaced with an interactive vector stage of Traversal's borderless `24px`-radius Home Portal (`1px` `rgba(255, 255, 255, 0.10)` hairline on `#000000`, zero glow) that zooms into Full Screen with the `54px` Liquid Glass Type Bar and desktop switcher when tapped.
6. **Repetitive `.eyebrow` + `h2` headers and the 6-card glass icon grid:** Cut completely. Hierarchy comes from scale, asymmetric column weight, and bespoke interactive schematics.
7. **Empty `.duo` rectangles:** Replaced with proportional schematics of `iPhone Duo` folded (`466:678` with status pill under the camera and vertical Dock/search panel) and open (`951:669` edge-to-edge uncropped Mac screen).
8. **`01 / 02 / 03` `.facts` columns, `1 / 2 / 3` `.steps` glass boxes, and `.reveal` text-hiding transitions:** Replaced with a horizontal privacy specification ledger, a quiet two-column setup footer, and immediately visible static typography with zero scroll-reveal flashes.

## 4. Visual, Spatial, and Typographic System

### Palette and Materials
- **Ground:** Pure OLED black `#000000` (`--bg`); elevated diagram plane `#08090C` (`--surface`) with `1px` `rgba(255, 255, 255, 0.08)` hairlines (`--line`).
- **Ink:** Primary `#F5F5F7` (`--ink`), secondary `#8E8E93` (`--ink-2`), quiet metadata `#636366` (`--ink-3`).
- **Single Accent:** System blue `#0A84FF` (`--accent`), used only for the primary download button, keyboard focus rings, and active/latched control states in diagrams.
- **Liquid Glass:** Used sparingly and only on controls that are Liquid Glass in the app itself (sticky header bar, action pills, Portal Type Bar, Home Dock + Search cluster, and macOS window-control capsules).

### Spatial Grid and Varied Section Rhythm
- **4px base unit** (`4, 8, 12, 16, 20, 24, 32, 44, 64, 96, 136`) inside a `1140px` 12-column container with fluid gutters `clamp(20px, 5vw, 56px)`.
- **Six distinct section architectures:**
  1. **Hero + Interactive Portal Stage:** Left-aligned editorial thesis (`cols 1-9`) above a 12-column interactive Home-to-Full-Screen Portal over `DustTube`.
  2. **Picture & Link Quality (`#picture`):** `6 / 6` editorial split pairing `HEVC 120 fps` + adaptive link prose with an interactive `4:4:4` Sharp Text vs. `4:2:0` subpixel rendering specimen.
  3. **Input & Workspace (`#control`):** Two asymmetric interactive bands (`5 / 7` for Mac Keys + Trackpad Mode; inverted `7 / 5` for Home Dock + Glass Window Controls + Extra Desktops).
  4. **Touch Mode Preview (`#touch`):** Full-width hairline-framed future spotlight clearly marked `Touch Mode, coming soon` and `Requires macOS 27`, paired with a drawn diagram of direct finger contact opening macOS 27's large glass window controls.
  5. **iPhone Duo Study (`#duo`):** Split editorial header above true-aspect `466:678` folded and `951:669` open posture schematics.
  6. **Privacy Ledger & Setup (`#private`, `#start`):** `4 / 8` horizontal specification table followed by an asymmetric `7 / 5` download block for Traversal Host 1.0.

### Typography and Copy Hygiene
- **Font stack:** `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", "Helvetica Neue", Arial, sans-serif`; `"SF Mono", ui-monospace, monospace` for technical tokens (`F1` to `F12`, `4:4:4`, `Curve25519`, `HKDF`, `AES-GCM`).
- **Copy rules:** Zero em dashes, zero en dashes, zero exclamation marks, sentence case throughout, and zero unverified claims.

## 5. Motion and Performance Contract

- **Canvas lifecycle:** The single `#dust-canvas` pauses via `IntersectionObserver` when scrolled off-screen and via `visibilitychange` when the tab is hidden. Under `prefers-reduced-motion: reduce`, it renders one static frame and stops.
- **Purposeful interactivity:** Clicking the Portal or any Dock app zooms smoothly between Home and Full Screen while driving `DustTube` radial parallax; clicking page pills switches Macs with rotational parallax; clicking Sharp Text, modifier keys, or Dock apps demonstrates each control directly.
