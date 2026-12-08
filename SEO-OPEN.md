# SEO-OPEN: Owner Decisions, Measurements Needed & Post-Publish Items

Branch: `seo-1207` (local only; nothing pushed, merged or pinged). Updated 2026-12-08.

## Facts update 2026-12-08

Confirmed by the owner from the app code (branch `design-1207`); these two features ARE real and in the app, overriding the earlier "Traversal does NOT transfer files" and "no microphone" statements in `seo-research-pending/GOAL.md` and `seo-build-brief.md`:

1. **Your Mac in the Files app:** Traversal adds the paired Mac to the iPhone and iPad Files app (an iOS File Provider). The Mac's Home folder, Macintosh HD and connected drives show up there; you can open a file, save one, or move it, without starting a stream. Use the homepage's existing "Your Mac in Files" wording as the reference and do not claim more (no sync engine, no speeds, no size limits, no cloud, no background transfers unless the homepage states it).
2. **Your device as the Mac's microphone:** Mac apps can use the iPhone or iPad as a microphone through the "Traversal Microphone" audio driver, which the user installs from Traversal Host on the Mac (their own step). The device only records while a Mac app is actually listening to it.
3. **Virtual display and extra desktops (from `Host/VirtualDisplay.swift` and Client "Add Desktop"):**
   - Traversal Host creates its own virtual display shaped to the iPhone or iPad, so the whole Mac desktop (menu bar, Dock, windows) fits the device's screen, and a headless Mac or Mac mini needs no dummy HDMI plug. While streaming, the Mac's own screen mirrors that display.
   - Users can add extra desktops ("Add Desktop") and switch between them inside the stream.
   - **NOT YET shipped (do not claim, do not promise, and do not write "coming soon"):** using the iPhone or iPad as a Sidecar-style extra monitor that extends the Mac while you keep working on the Mac's own screen, and any USB cable connection. The owner has asked for this feature and it is being built; keep it completely out of site claims until it ships.

> **Resolved on 2026-12-07:** Owner approved publishing Traversal's pricing ($7.99 USD/month and $39.99 USD once, no free tier, no free trial, no built-in demo in the release build; free Traversal Host for macOS 14+). The price-approval open item has been removed.

---

## 1. Open owner copy & release details (byline and DMG version)

1. **Author byline / Organization attribution:** Articles currently carry `Published 2026-12-07. Checked 2026-12-07.` with `author: Organization ("Traversal: Remote Desktop")` in JSON-LD. Owner decision: keep the plain organization attribution or add a named human author/founder byline on editorial and test pages.
2. **Mac helper DMG version & download path:** The home page links `/downloads/Traversal-Host-1.0.dmg` (copied from the approved v5d draft) alongside `https://nicky-byte.github.io/traversal-support/download.html` on guide CTAs. Owner decision: confirm whether `Traversal-Host-1.0.dmg` matches the exact public release version at launch and keep both paths updated when Traversal Host ships new versions.

---

## 2. Urgent conversion blocker: App Store link HTTP 404

- `https://apps.apple.com/app/id6841458541` returned **HTTP 404** when audited on 2026-12-04 because version 1.0 was still in App Review.
- Per the build brief, all Download on the App Store buttons have been kept intact.
- **Owner action:** confirm `https://apps.apple.com/app/id6841458541` resolves 200 OK once App Review approves v1.0 before promoting or pushing traffic to these pages.

---

## 3. Product facts needing owner confirmation before expanding claims

The research folder flagged these items as unconfirmed in `GOAL.md`, so the site deliberately refuses or omits them until the owner confirms:

1. **Multiple physical monitors and future Sidecar-style extra monitor / USB cable:** Virtual display creation (shaped to your device, mirroring on the Mac's own screen, plus `"Add Desktop"` extra desktops) is now confirmed and documented sitewide. Two items remain unshipped/unconfirmed and must NOT be claimed or promised (no `"coming soon"`): using the iPhone/iPad as a Sidecar-style extra monitor beside the Mac's own screen, USB cable connections, and switching across multiple physical monitors plugged into one Mac.
2. **Lifetime major-version policy:** `/remote-desktop-lifetime-license/` states that the $39.99 purchase does not renew and covers the current release without making unverified promises about separate future sequels. Owner can tighten wording once policy is final.
3. **Unattended access past reboot / FileVault / lock screen:** Pages do not promise lock-screen password entry or post-reboot unattended survival until tested on hardware.
4. **Silent-switch audio behaviour & clipboard images over Tailscale:** Flagged as unconfirmed in `long-tail-map.md`; no unsupported promise was made.
5. **Post-quantum key exchange roadmap:** Jump Desktop 10.17.21 shipped hybrid X25519 + ML-KEM-768 on desktop (2026-12-04). `/end-to-end-encrypted-remote-desktop/` states Traversal's current classical Curve25519 + HKDF + AES-GCM accurately.
6. **No demo / no free trial in release build:** Per owner direction ("THERE SHOULD BE NO DEMO IN RELEASE BUILD"), every page states no free tier and no free trial ($7.99/month or $39.99 once; Traversal Host on Mac is free; App Store billing and refund policies are Apple's). Owner decision whether to ever add an App Store introductory free trial later.

---

## 4. Conditional pages & follow-up hardware measurements

Per `seo-build-brief.md` item 4, no numbers were invented. Both previously blocked pages have now been built on 2026-12-08 from real same-Mac loopback measurements with explicit caveats: `/remote-desktop-data-usage/` (`DATA-USAGE-MEASUREMENTS.md`) and `/mac-remote-desktop-latency/` (`LATENCY-MEASUREMENTS.md`). One follow-up real-device measurement remains open to extend `/mac-remote-desktop-latency/`:

| Page | Open follow-up hardware measurement |
|---|---|
| `/mac-remote-desktop-latency/` (built from loopback measurement on 2026-12-08) | A high-speed camera glass-to-glass input latency test on a real physical iPhone/iPad and Mac across 6 real network rows (Ethernet-to-5GHz Wi-Fi, Wi-Fi-to-Wi-Fi, 5G Tailscale, 4G LTE Tailscale, throttled hotspot, cross-region) to add real network transit and physical touch/display scanout timings |

---

## 5. Hardware measurements, screenshots & media assets to capture next

1. **60 to 90 second YouTube demo video: 4:4:4 vs 4:2:0 side by side** (`ACTION-PLAN.md` section 2c): highest-leverage off-site asset in the research (modelled on Sill's 83-second video that reached 790K views). Record real Mac small text/code at 4:4:4 vs 4:2:0 and embed/link on `/features/sharp-text/`, `/problems/blurry-text-remote-desktop/` and `/compare/`.
2. **Live over-the-network Xcode/Terminal 4:4:4 vs 4:2:0 captures:** Encoder-level Apple M4 Max HEVC 4:4:4 vs 4:2:0 renders are published on `/remote-desktop-for-designers-mac/`; capturing full-app over-Wi-Fi screenshots on real devices will further strengthen `/problems/blurry-text-remote-desktop/`, `/compare/` and `/remote-desktop-for-developers-mac/`.
3. **Live carrier latency & cellular overhead log** (5G, LTE, throttled hotspot): host-side MB/hour measurements were completed and published on `/remote-desktop-data-usage/` (2026-12-08) and linked from `/remote-desktop-on-cellular/`; live over-the-air cellular round-trip latency and real-network overhead measurements remain open to further enrich `/remote-desktop-on-cellular/` and `/remote-desktop-data-usage/`.
4. **50-keypress typing latency & 20-click 44pt Trackpad Mode precision log** to enrich `/use-iphone-as-keyboard-for-mac/` and `/use-iphone-as-mouse-for-mac/`.
5. **Measure home page LCP after deploy** (Audit Finding 8): verify live Chrome DevTools / PageSpeed Insights field & lab metrics on the v5d home page.
6. **Add UTM parameters or App Store campaign tokens** (Audit Finding 12): optional owner decision if you want to attribute App Store installs per guide.

---

## 6. Post-publish & off-site actions (NOT executed by this build)

Per hard rules, nothing was pushed, merged, submitted or pinged:

1. **Review and merge `seo-1207` into `main`**, then push to GitHub Pages.
2. **Ping IndexNow** after publishing (`https://api.indexnow.org/indexnow?url=...&key=983879886a6ae34cfef79fc762b96b63`) and submit `https://usetraversal.app/sitemap.xml` (126 canonical URLs) in Google Search Console and Bing Webmaster Tools.
3. **Directory & earned mentions (`links/opportunities.md`):** submit Traversal to AlternativeTo, pitch 9to5Mac Indie App Spotlight, Tailscale ecosystem/community showcases and Poket PC roundup, and participate organically in r/macapps, r/MacOS, r/iPadPro and r/iPhoneDuo (never astroturfed).
4. **Spanish `/es/` and German `/de/` cluster reviews (`ACTION-PLAN.md` 5b):** The 5-page `/es/` cluster and 4-page `/de/` cluster (`/de/`, `/de/remote-desktop-ohne-anmeldung/`, `/de/mac-mit-iphone-fernsteuern/`, `/de/mac-mit-ipad-steuern/`) are now built with reciprocal EN/ES/DE `hreflang` links; a live Google.de SERP/autocomplete pass (plus TeamViewer/AnyDesk German check) and native-speaker proofread are still recommended once live.
5. **Monthly re-checks (`WATCH.md`):** re-check `https://apps.apple.com/us/app/chrome-remote-desktop/id944025852` (update `/chrome-remote-desktop-on-iphone/` if Google ever restores it), re-verify competitor prices (`taco`, `Screens 5`, `Scry`, `Remio`, `Remolo`, `Jump Desktop`, `Astropad Workbench`), and watch `macky.dev`, `astropad.com`, `taco.click` and `getsill.app` under the 24-hour rule.


## Google.de check (done 2026-12-08)
Google.de autocomplete pass written to seo-research-pending/keywords/german-google.md. Result: `remote desktop ohne anmeldung` confirmed; `mac mit iphone fernsteuern` has no Google suggestions, so the iPhone page now leads with "Mac mit iPhone steuern"; the iPad page carries "steuern" and "fernsteuern". Candidate next German pages are listed there (evidence only, not built). Ranking checks on Google.de wait until the pages are indexed.
