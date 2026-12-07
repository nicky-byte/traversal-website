# SEO-OPEN: Owner Decisions, Measurements Needed & Post-Publish Items

Branch: `seo-1207` (local only; nothing pushed, merged or pinged). Generated 2026-12-07.

---

## 1. Owner must OK the price on the site ($7.99/month and $39.99 once)

`README.md` originally noted "No prices", while `seo-build-brief.md` and `ACTION-PLAN.md` require printing Traversal's pricing ($7.99 USD/month and $39.99 USD lifetime, no free tier, free built-in demo) on pricing/comparison pages and inside `SoftwareApplication` `Offer` schema.

Below is the complete, exact inventory of every file and line on branch `seo-1207` that states Traversal's price so the owner can approve or adjust them before merging to `main`.

### A. Pages stating Traversal's price in visible body copy, meta tags or tables

| File | Visible body / meta line numbers | JSON-LD `Offer` & CTA lines |
|---|---|---|
| `airplay-mac-to-iphone/index.html` | L153 | L64, L70, L174 |
| `alternatives/apple-screen-sharing/index.html` | L204, L220 | L64, L70, L243 |
| `alternatives/index.html` | L144, L158, L163 | L58, L64, L183 |
| `alternatives/sidecar/index.html` | L202 | L64, L70, L238 |
| `alternatives/splashtop/index.html` | L169, L174, L197 | L64, L70, L220 |
| `alternatives/teamviewer/index.html` | L166, L194 | L64, L70, L217 |
| `best-remote-desktop-app-for-ipad/index.html` | L147, L227, L228, L292 | L64, L70, L314 |
| `chrome-remote-desktop-on-iphone/index.html` | L130, L206, L224 | L64, L70, L238 |
| `compare/index.html` | L172, L246, L362, L391, L645, L658, L671, L690 | L58, L64, L714 |
| `control-mac-from-ipad/index.html` | L254 | L64, L70, L327 |
| `control-mac-from-iphone-duo/index.html` | L168 | L64, L70, L197 |
| `control-mac-from-iphone/index.html` | L145, L169, L241 | L68, L69, L283 |
| `end-to-end-encrypted-remote-desktop/index.html` | L232 | L64, L70, L264 |
| `faq/index.html` | L54, L109 | L45, L46 |
| `guides/index.html` | L142, L154, L178, L182 | L58, L64, L445 |
| `help-a-parent-with-their-mac-remotely/index.html` | L122, L164, L204 | L64, L70, L220 |
| `iphone-mirroring-vs-remote-desktop/index.html` | L181, L205 | L64, L70, L229 |
| `iphone-remote-desktop-app/index.html` | L223, L294 | L64, L70, L319 |
| `jump-desktop-alternative/index.html` | L7, L15, L78, L106, L150, L165, L166, L240, L249 | L64, L70, L267 |
| `mac-remote-desktop-app/index.html` | L174, L266, L277 | L64, L70, L302 |
| `mirror-mac-to-iphone/index.html` | L244, L258 | L64, L70, L284 |
| `pricing/index.html` | L6, L7, L14, L15, L72, L121, L149, L170, L176, L178, L209 | L58, L64, L82, L90, L223 |
| `problems/remote-desktop-without-commercial-use-detection/index.html` | L114, L186, L193, L225, L242 | L64, L70, L258 |
| `remote-desktop-for-designers-mac/index.html` | L130, L285, L376 | L64, L70, L393 |
| `remote-desktop-for-developers-mac/index.html` | L191 | L64, L70, L267 |
| `remote-desktop-for-mac/index.html` | L106, L184, L219, L290, L297 | L64, L70, L319 |
| `remote-desktop-for-students-mac/index.html` | L174, L304, L305, L306, L312, L313, L397, L409, L411, L417, L484 | L64, L70, L111, L119, L499 |
| `remote-desktop-lifetime-license/index.html` | L7, L15, L78, L101, L134, L191, L213, L214, L215, L216, L278, L292 | L64, L70, L111, L119, L312 |
| `remote-desktop-no-subscription/index.html` | L7, L15, L78, L101, L142, L158, L186, L216, L217, L218, L219, L220, L223, L297, L301 | L64, L70, L111, L119, L315 |
| `remote-desktop-on-cellular/index.html` | L204 | L64, L70, L228 |
| `remote-desktop-one-time-purchase/index.html` | L7, L15, L78, L101, L134, L142, L186, L189, L209, L210, L218, L258, L261, L266, L315, L317, L318, L324, L326 | L64, L70, L111, L119, L345 |
| `remote-desktop-over-tailscale/index.html` | L227 | L64, L70, L281 |
| `remote-desktop-while-travelling/index.html` | L209 | L64, L70, L234 |
| `remote-desktop-without-account/index.html` | L173 | L64, L70, L258 |
| `screens-5-alternative/index.html` | L7, L15, L78, L150, L159, L175, L254 | L64, L70, L277 |
| `scry-alternative/index.html` | L7, L15, L78, L103, L106, L150, L166, L258, L272, L273 | L64, L70, L291 |
| `several-macs-one-app/index.html` | L106, L161 | L64, L70, L177 |
| `sidecar-for-iphone/index.html` | L171 | L64, L70, L208 |
| `traversal-vs-macky/index.html` | L7, L15, L78, L173, L247 | L64, L70, L282 |
| `use-iphone-as-keyboard-for-mac/index.html` | L248 | L64, L70, L287 |
| `use-iphone-as-mouse-for-mac/index.html` | L158, L205 | L64, L70, L280 |
| `vs/mighty-mouse/index.html` | L122, L171, L232, L241 | L64, L70, L255 |
| `vs/taco/index.html` | L7, L15, L78, L122, L158, L174, L283, L296 | L64, L70, L312 |

### B. Pages stating Traversal's price ONLY in JSON-LD `Offer` schema and/or the bottom CTA bar

Every remaining production page carries `"price": "7.99"` and `"price": "39.99"` inside `SoftwareApplication.offers` (for rich result / AI search extraction per Audit Finding 11) plus `$7.99/month or $39.99 once` in the page-bottom CTA (`index.html` has it in JSON-LD `offers` only, not in visible home body copy):

| File | Line numbers |
|---|---|
| `accessibility-permission-mac/index.html` | L64, L70, L208 |
| `control-mac-from-another-room/index.html` | L64, L70, L173 |
| `control-macbook-from-iphone/index.html` | L64, L70, L200 |
| `copy-paste-between-mac-and-iphone/index.html` | L64, L70, L173 |
| `features/sharp-text/index.html` | L64, L70, L239 |
| `headless-mac/index.html` | L64, L70, L199 |
| `hear-mac-sound-on-iphone/index.html` | L64, L70, L179 |
| `index.html` | L82, L90 |
| `mac-app-search-from-iphone/index.html` | L64, L70, L163 |
| `mac-dock-on-iphone/index.html` | L64, L70, L178 |
| `mac-keyboard-shortcuts-on-iphone/index.html` | L64, L70, L188 |
| `mac-mini-ai-agent-server/index.html` | L64, L70, L190 |
| `mac-mini-remote-desktop/index.html` | L64, L70, L191 |
| `mac-spaces-from-iphone/index.html` | L64, L70, L170 |
| `macbook-lid-closed-remote-desktop/index.html` | L64, L70, L174 |
| `macos-version-and-mac-requirements/index.html` | L64, L70, L243 |
| `problems/blurry-text-remote-desktop/index.html` | L64, L70, L217 |
| `problems/index.html` | L58, L64, L169 |
| `problems/mac-going-to-sleep/index.html` | L64, L70, L240 |
| `problems/mac-remote-desktop-cant-connect/index.html` | L64, L70, L193 |
| `problems/mac-screen-sharing-not-working/index.html` | L64, L70, L256 |
| `problems/screen-recording-permission-mac/index.html` | L64, L70, L226 |
| `remote-desktop-file-transfer-mac/index.html` | L64, L70, L233 |
| `remote-desktop-for-mac-studio/index.html` | L64, L70, L188 |
| `remote-desktop-for-photo-and-video-work/index.html` | L64, L70, L182 |
| `remote-desktop-from-a-hotel/index.html` | L64, L70, L173 |
| `remote-desktop-lag-on-wifi/index.html` | L64, L70, L186 |
| `remote-desktop-without-port-forwarding/index.html` | L64, L70, L218 |
| `tailscale-mac-and-iphone-setup/index.html` | L64, L70, L191 |
| `use-a-hardware-keyboard-with-your-ipad/index.html` | L64, L70, L173 |
| `use-a-mouse-with-your-ipad/index.html` | L64, L70, L173 |
| `use-cases/check-a-render-from-your-phone/index.html` | L64, L70, L178 |
| `use-cases/code-on-a-mac-from-an-ipad/index.html` | L64, L70, L173 |
| `use-cases/index.html` | L58, L64, L161 |
| `use-cases/present-from-your-mac/index.html` | L64, L70, L174 |

Also note: `llms.txt` line 9 states `$7.99 USD a month or $39.99 USD once (lifetime)`.

---

## 2. Urgent conversion blocker: App Store link HTTP 404

- `https://apps.apple.com/app/id6841458541` returned **HTTP 404** when audited on 2026-12-04 because version 1.0 was still in App Review.
- Per the build brief, all Download on the App Store buttons have been kept intact.
- **Owner action:** confirm `https://apps.apple.com/app/id6841458541` resolves 200 OK once App Review approves v1.0 before promoting or pushing traffic to these pages.

---

## 3. Product facts needing owner confirmation before expanding claims

The research folder flagged these items as unconfirmed in `GOAL.md`, so the site deliberately refuses or omits them until the owner confirms:

1. **What `extra desktops` means vs multiple physical monitors:** `GOAL.md` lists `extra desktops` (implemented as macOS Spaces). Confirm whether Traversal supports switching between multiple physical monitors plugged into one Mac, and whether it has any software virtual display support. Until confirmed, all pages state "no virtual display" and "multiple physical monitor switching not confirmed".
2. **Lifetime major-version policy:** `/remote-desktop-lifetime-license/` states honestly that the $39.99 purchase does not renew and covers the current release without making unverified promises about separate future sequels. Owner can tighten wording once policy is final.
3. **Unattended access past reboot / FileVault / lock screen:** Pages do not promise lock-screen password entry or post-reboot unattended survival until tested on hardware.
4. **Silent-switch audio behaviour & clipboard images over Tailscale:** Flagged as unconfirmed in `long-tail-map.md`; no unsupported promise was made.
5. **Post-quantum key exchange roadmap:** Jump Desktop 10.17.21 shipped hybrid X25519 + ML-KEM-768 on desktop (2026-12-04). `/end-to-end-encrypted-remote-desktop/` states Traversal's current classical Curve25519 + HKDF + AES-GCM accurately.
6. **Free trial vs built-in demo:** Every comparison and price page now addresses the 7-day trial objection honestly (Traversal has a built-in demo, while Porthole, taco and Screens 5 offer 7-day live trials). Owner decision whether to ever add an App Store introductory free trial.

---

## 4. Conditional pages NOT built yet (waiting on real measurements or tests)

Per `seo-build-brief.md` item 4, no numbers were invented. These two conditional pages are held until real on-device network measurements exist (`/remote-desktop-for-designers-mac/` moved to `SEO-DONE.md` after the Apple M4 Max HEVC 4:4:4 vs 4:2:0 encoder test was run):

| Conditional page | What measurement / evidence is required before building |
|---|---|
| `/mac-remote-desktop-latency/` | A reproducible glass-to-glass / keypress-to-character input latency measurement (named Mac model, named iPhone/iPad model, camera/timestamp method, median and worst across 6 network rows: Ethernet-to-5GHz Wi-Fi, Wi-Fi-to-Wi-Fi, 5G Tailscale, 4G LTE Tailscale, throttled hotspot, cross-region) |
| `/remote-desktop-data-usage/` | Real measured megabytes per hour over 5G/LTE at a named resolution, frame rate and workload (static reading/coding vs active scrolling vs video playback) |

---

## 5. Hardware measurements, screenshots & media assets to capture next

Existing pages are honest and complete today, and will become significantly harder to beat once these real measurements and captures are added:

1. **60 to 90 second YouTube demo video: 4:4:4 vs 4:2:0 side by side** (`ACTION-PLAN.md` section 2c): highest-leverage asset in the research (modelled on Sill's 83-second video that reached 790K views). Record real Mac small text/code at 4:4:4 vs 4:2:0 and embed/link on `/features/sharp-text/`, `/problems/blurry-text-remote-desktop/` and `/compare/`.
2. **Live over-the-network Xcode/Terminal 4:4:4 vs 4:2:0 captures:** Encoder-level Apple M4 Max HEVC 4:4:4 vs 4:2:0 renders are now published on `/remote-desktop-for-designers-mac/`; capturing full-app over-Wi-Fi screenshots on real devices will further strengthen `/problems/blurry-text-remote-desktop/`, `/compare/` and `/remote-desktop-for-developers-mac/`.
3. **Cellular MB/hour & carrier latency log** (5G, LTE, throttled hotspot) to add to `/remote-desktop-on-cellular/` and unlock `/remote-desktop-data-usage/`.
4. **50-keypress typing latency & 20-click 44pt Trackpad Mode precision log** to enrich `/use-iphone-as-keyboard-for-mac/` and `/use-iphone-as-mouse-for-mac/`.
5. **Re-measure home page LCP after deploy** (Audit Finding 8): `assets/media/mac.mp4` was switched to `preload="none"` so `assets/media/mac-poster.jpg` stays LCP; re-test in Chrome DevTools / PageSpeed Insights after deploying.
6. **Add UTM parameters or App Store campaign tokens** (Audit Finding 12): optional owner decision if you want to measure which SEO guide drives App Store installs.

---

## 6. Post-publish & off-site actions (NOT executed by this build)

Per hard rules, nothing was pushed, merged, submitted or pinged:

1. **Review and merge `seo-1207` into `main`**, then push to GitHub Pages.
2. **Ping IndexNow** after publishing (`https://api.indexnow.org/indexnow?url=...&key=983879886a6ae34cfef79fc762b96b63`) and submit `https://usetraversal.app/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
3. **Directory & earned mentions (`links/opportunities.md`):** submit Traversal to AlternativeTo, pitch 9to5Mac Indie App Spotlight and Tailscale ecosystem/community showcases, and earn organic discussion in r/macapps, r/mac, r/ipad and r/iPhoneDuo (never astroturfed).
4. **Monthly re-checks:** re-check `https://apps.apple.com/us/app/chrome-remote-desktop/id944025852` (update `/chrome-remote-desktop-on-iphone/` immediately if Google ever restores it), re-verify competitor prices (`taco` Dec 7 launch sale end, `Screens 5`, `Scry`, `Remio`, `Jump Desktop`), and watch `macky.dev` and `astropad.com` weekly under the 24-hour response rule.
5. **Spanish `/es/` tree (next quarter, `ACTION-PLAN.md` 5b):** after English pages index and Google.es SERPs are verified, author native (not machine-translated) Spanish pages: `/es/controlar-mac-desde-iphone/`, `/es/controlar-mac-desde-ipad/`, `/es/escritorio-remoto-mac/` and `/es/escritorio-remoto-sin-cuenta/`.
