# SEO-DONE: Implemented SEO Research Map

## Summary of changes on 2026-12-08

- **Built `/mac-remote-desktop-latency/`:** Added the measured loopback latency guide backed by `LATENCY-MEASUREMENTS.md` (2026-12-08, Apple silicon MacBook Pro on macOS 27.3 with iPhone 17 Pro simulator at 1206 x 2622 and 60 Hz, 120 synthetic key presses and ~3,200 frames per run on one shared clock via debug-only probe): headline table (Home 4:4:4 still 24.4/31.8 ms key-to-screen, Home 4:4:4 scrolling 26.7/34.2 ms, Away 4:2:0 still 39.0/46.3 ms, Away 4:2:0 scrolling 31.0/38.4 ms), per-stage medians table (encode, send, loopback network, decode, screen wait), plain explanations of the adaptive playout cushion (~40 to 65 ms passive vs a few ms interacting) and strict away bitrate control, explicit caveats (loopback excludes real network time, no camera/touch/display test yet, 60 Hz simulator vs 120 Hz physical screens), zero guessed network/touch/display numbers, JSON-LD (`BreadcrumbList`, `SoftwareApplication`, `Article`, `FAQPage`), links from `/remote-desktop-on-cellular/`, `/remote-desktop-data-usage/`, `/remote-desktop-lag-on-wifi/` and `/guides/`, and updates to `sitemap.xml` (126 canonical URLs), `llms.txt`, `SEO-OPEN.md` and `PLAN-LEDGER.md`.
- **Built German `/de/` cluster (4 pages):** Added `/de/` (hub), `/de/remote-desktop-ohne-anmeldung/`, `/de/mac-mit-iphone-fernsteuern/`, and `/de/mac-mit-ipad-steuern/` in native formal German (`Sie`-form matching Screens and Remio), with German title tags, exact Apple German macOS UI names (`Systemeinstellungen`, `Datenschutz & Sicherheit`, `Bildschirmaufnahme` / `Bildschirm- & Systemaudioaufnahme`, `Bedienungshilfen`, `Bildschirmfreigabe`), German price formatting (`7,99 $ pro Monat oder 39,99 $ einmalig`), current 2026-12-08 Traversal facts (device-shaped virtual display + Add Desktop, Files app integration, Traversal Microphone driver, Tailscale away-from-home 4:2:0 / 60 fps / 10 Mbit/s), `inLanguage: "de"` JSON-LD, reciprocal EN/ES/DE `hreflang` across all paired pages, hub/footer links, `sitemap.xml` (125 canonical URLs), `llms.txt` and `SEO-OPEN.md`.
- **Built `/remote-desktop-data-usage/`:** Added the measured data usage guide backed by host-side wire byte counts on Traversal (2026-12-08, 1146 x 1776 HEVC, 5 minutes per workload) with two tables: Away from home (4:2:0, up to 60 fps, at most 10 Mbps: Idle desktop 4.0 MB/h, Reading 4.9 MB/h, Typing code 43.8 MB/h, Scrolling nonstop 1,765 MB/h / 1.765 GB/h, Full-screen video 2,419 MB/h / 2.419 GB/h) and At home Sharp Text (4:4:4, 60 fps in simulator: Idle desktop 3.7 MB/h, Reading 10.1 MB/h, Typing code 43.1 MB/h, Scrolling nonstop 2,529 MB/h / 2.529 GB/h, Full-screen video 6,236 MB/h / 6.236 GB/h), explicit method caveats (simulator loopback excludes cellular/Tailscale overhead; 120 Hz devices at home can use more on high-motion workloads), practical tips, JSON-LD (`BreadcrumbList`, `SoftwareApplication`, `Article`, `FAQPage`), internal links to and from `/remote-desktop-on-cellular/` and `/guides/`, and updates to `sitemap.xml` (121 canonical URLs), `llms.txt`, `SEO-OPEN.md` and `PLAN-LEDGER.md`.

## Summary of changes on 2026-12-07

- **Built `/remote-desktop-for-designers-mac/` (Job A):** Added the designers remote desktop page backed by the measured Apple M4 Max hardware HEVC encoder test (1720 x 1210 test card, 1 s at 120 fps, 40 Mbps target: 4:4:4 PSNR R 56.26 / G 60.18 / B 55.35 dB, Cb 0.046 / Cr 0.036, 2,153,163 bytes vs 4:2:0 PSNR R 30.34 / G 40.30 / B 29.75 dB, Cb 0.747 / Cr 0.824, 1,190,931 bytes), four lossless measured PNG renders in `assets/media/` (with whole-line 5x Menlo code crops and clean padding), designer limits (home-only 4:4:4 and 120 fps, Tailscale 4:2:0 / 60 fps / 10 Mbps, 1.5x 4:4:4 bitrate, no Apple Pencil/HDR/wide gamut/file transfer) and a sourced rival comparison naming Jump Desktop, Remio, Sill, Mirage, taco, Scry and DeskIn.
- **Synced hubs, sitemap, llms.txt & audited away-from-home claims (Job B):** Linked `/remote-desktop-for-designers-mac/` from `/guides/`, `/use-cases/`, `/features/sharp-text/`, `/problems/blurry-text-remote-desktop/`, `/remote-desktop-for-photo-and-video-work/` and `/remote-desktop-for-developers-mac/`; updated `sitemap.xml` (78 URLs), `llms.txt` and `SEO-OPEN.md`; audited every page on `seo-1207` and corrected remaining away-from-home / Tailscale 4:4:4 and 120 fps claims; removed all self-referential "honest" copy across all HTML pages and `llms.txt`.
- **Removed all built-in demo claims (Owner fact update):** Per owner direction ("THERE SHOULD BE NO DEMO IN RELEASE BUILD"), removed every mention of a free built-in demo / "try the demo" across all 78 pages, meta tags, FAQs, JSON-LD blocks, comparison table cells, `llms.txt`, `SEO-DONE.md` and `SEO-OPEN.md`. Pages now state only verified facts: no free tier and no free trial, $7.99/month or $39.99 once, Traversal Host on Mac is free, and App Store billing and refund policies are Apple's (without promising refunds).
- **Ported v5d design to the home page and all 77 article/hub pages (Job D):** Promoted the approved `v/5d` design to root `index.html` with all production media copied under `assets/v5d/` (plus `assets/app-store-badge-black.svg` and `downloads/Traversal-Host-1.0.dmg`, leaving `/v/` untouched), keeping all home SEO metadata, canonical, JSON-LD, above-the-fold keyword H2 and guides links while removing draft `noindex`. Built one shared stylesheet (`assets/v5d/site.css?v=2`) carrying exact v5d tokens, floating Warm Paper pill header, Deep Ink footer, 2 px ink outlines, hard 4x4/6x6 shadows and cream `.btn` buttons, and restyled all 77 article and hub pages while keeping every page's words, links, title, meta, canonical and JSON-LD intact. Verified 14 representative pages at 390 px and 1440 px in headless Brave (screenshots saved in `/Users/nicholascalota/Downloads/Lightpath/team/1207-site-v5d/`), fixing desktop hero overlap, CTA secondary link contrast, footer legal contrast and table header wrapping.
- **Validated entire branch (Job C + post-Job D re-validation):** Served locally over HTTP and verified all 78 pages return HTTP 200, every JSON-LD block parses cleanly, zero broken internal links or moved media paths, all meta descriptions are 155 characters or fewer, `sitemap.xml` is valid XML matching all 78 production pages, zero em or en dashes exist in visible text, and zero built-in demo claims remain.

Branch: `seo-1207` (local commits only; not pushed, not merged, IndexNow not pinged, `/v/` untouched).
Date completed: 2026-12-07.
Total production pages: **78** (3 existing pages fixed/rebuilt + 75 new production pages).

Every page carries:
- Unique `<title>` (60 characters or fewer) containing `"remote desktop"`
- Unique `<meta name="description">` (155 characters or fewer)
- Unique `<h1>` containing `"remote desktop"` (entity disambiguation against traversal.com)
- Canonical URL, Open Graph tags, Twitter Card, `apple-itunes-app` meta tag
- Valid JSON-LD (`BreadcrumbList`, `SoftwareApplication` with `sameAs` App Store URL, `alternateName`, `disambiguatingDescription` and `Offer` entries, plus page-specific `Article`, `FAQPage`, `HowTo`, `ItemList`, `Product`, `CollectionPage`, `VideoObject` or `WebPage`)
- Zero em dashes or en dashes anywhere in visible text
- Only verified Traversal facts from `GOAL.md`, sourced competitor facts with URLs and `Verified 2026-12-07` dates, and only existing media assets in `assets/media/`

---

## 1. Site Audit Findings (`site-audit/usetraversal-app.md`)

| Audit finding | Status | Implementing file(s) |
|---|---|---|
| Finding 1: Only 3 pages, no comparison/problem/use-case clusters | Done (77 pages built) | All hubs and pages listed below + `sitemap.xml` |
| Finding 2: All 3 meta descriptions over 155 characters | Done (152, 143, 141 chars) | `index.html`, `control-mac-from-iphone/index.html`, `faq/index.html` |
| Finding 3: Home missing keyword H2 above the fold & head term in H1/body | Done | `index.html`, `style.css` (`.hero-sub` + H1 carries "Remote desktop for Mac") |
| Finding 4: No in-body links from home to guide & FAQ | Done | `index.html` (`.zero` links `/faq/` & `/end-to-end-encrypted-remote-desktop/`; `#get` links `/control-mac-from-iphone/`, `/compare/`, `/remote-desktop-one-time-purchase/`, `/guides/`) |
| Finding 5: Empty H2 elements on home page | Done (verified zero empty H2s) | `index.html` |
| Finding 6: Home `og:title` was bare "Traversal" | Done (`Traversal: Remote Desktop for Mac on iPhone and iPad`) | `index.html` |
| Finding 7: Mobile body text 15px | Done (raised `.tag`, `.fine`, `.steps li::before`, body/table text to >= 16px) | `style.css?v=11`, `assets/page.css?v=2` |
| Finding 8: 925 KB video preload competing with LCP | Done (`preload="none"`, plays on IntersectionObserver visibility) | `index.html`, `main.js?v=11` (post-deploy LCP re-measure logged in `SEO-OPEN.md`) |
| Finding 9: Short one-sentence FAQ answers | Done (all 23 FAQ answers expanded to 45-85 words) | `faq/index.html` |
| Finding 10: Keep `robots.txt` and sync `llms.txt` | Done (`robots.txt` unchanged; `llms.txt` updated with all 77 pages) | `robots.txt`, `llms.txt` |
| Finding 11: Structured data upgrades (`Offer`, `VideoObject`, `HowTo`, entity disambiguation) | Done | `index.html`, `control-mac-from-iphone/index.html`, `faq/index.html`, all 74 new pages |
| Finding 12: Technical housekeeping & cache-bust `?v=` | Done (`style.css?v=11`, `main.js?v=11`, `dust.js?v=11`, `assets/page.css?v=2`) | `index.html`, `assets/page.css`, all subpages |
| Finding 13: App Store link 404 while v1.0 is in review | Kept download buttons per brief; tracked for owner | `SEO-OPEN.md` |
| Finding 14: Site unchanged since 2026-12-02 | Done (77 pages, `lastmod` 2026-12-07) | `sitemap.xml` |

---

## 2. Entity Disambiguation & Honest Positioning (`ACTION-PLAN.md` sections 1, 4b, 5)

| Plan requirement | Implementing file(s) |
|---|---|
| Never claim a single feature is unique; state 5-part combination + name rivals | `compare/index.html`, `remote-desktop-for-mac/index.html`, `features/sharp-text/index.html`, all comparison pages |
| Every title, H1 and schema carries "remote desktop" (`traversal.com` collision) | All 77 HTML pages |
| `sameAs` App Store, `disambiguatingDescription`, `SoftwareApplication` on every page | All 77 HTML pages |
| No free tier / no free trial objection paragraph (no built-in demo in release build) | `compare/index.html`, `pricing/index.html`, `remote-desktop-one-time-purchase/index.html`, `iphone-remote-desktop-app/index.html`, `vs/taco/index.html`, `scry-alternative/index.html`, `screens-5-alternative/index.html`, `jump-desktop-alternative/index.html`, `faq/index.html` |
| "Does Traversal need an app on my Mac?" FAQ & "Install on Mac" compare row | `faq/index.html`, `compare/index.html`, `control-mac-from-iphone/index.html` |
| Classical Curve25519/HKDF/AES-GCM vs Jump Desktop 10.17.21 post-quantum honesty | `end-to-end-encrypted-remote-desktop/index.html`, `jump-desktop-alternative/index.html`, `compare/index.html` |
| `Verified 2026-12-07` date + full printed source URLs on comparisons | `compare/index.html` and all comparison/pricing pages |

---

## 3. Rebuilt Core Guide & New Production Pages (Complete Item-to-File Map)

### Core & Hubs
| Plan item / URL | File |
|---|---|
| `/` (home audit fixes) | `index.html` |
| `/faq/` (expanded answers + all required refusals) | `faq/index.html` |
| `/control-mac-from-iphone/` (rebuilt: question H2s, 3 ways, 4 routes from `use-mac-from-phone`, free options, right click, where rivals win, HowTo + FAQPage) | `control-mac-from-iphone/index.html` |
| `/guides/` (master hub linking all 77 pages) | `guides/index.html` |
| `/compare/` (2-piece AI-citable source table + `Traversal limits` + 18 printed URLs + Astropad answer + 22-row matrix) | `compare/index.html` |
| `/alternatives/` (alternatives hub) | `alternatives/index.html` |
| `/problems/` (troubleshooting hub) | `problems/index.html` |
| `/use-cases/` (use-cases hub) | `use-cases/index.html` |
| `/pricing/` (pricing parent page) | `pricing/index.html` |
| `/remote-desktop-for-mac/` (Mac head hub + 250-350w iMac section + MacBook H2) | `remote-desktop-for-mac/index.html` |

### Price & Category Pages
| Plan item / URL | File |
|---|---|
| `/remote-desktop-one-time-purchase/` ($39.99 once, 5-mo break-even, trial objection, dated table) | `remote-desktop-one-time-purchase/index.html` |
| `/remote-desktop-no-subscription/` (no free tier in first 100w, free tools, 3-yr cost table) | `remote-desktop-no-subscription/index.html` |
| `/remote-desktop-lifetime-license/` (RDS CAL disambiguation, App Store licence terms, 36-mo math) | `remote-desktop-lifetime-license/index.html` |
| `/iphone-remote-desktop-app/` (host-OS split, corrects Windows App / RemotePC SERP) | `iphone-remote-desktop-app/index.html` |
| `/best-remote-desktop-app-for-ipad/` (Mac host bound, Jump Desktop answer, 3-yr cost, Apple Pencil no) | `best-remote-desktop-app-for-ipad/index.html` |
| `/mac-remote-desktop-app/` (3-bucket sort, ARD vs Screen Sharing, 10-app neutral table) | `mac-remote-desktop-app/index.html` |

### Comparisons & Alternatives
| Plan item / URL | File |
|---|---|
| `/vs/taco/` (neutral citation, `taco app` first sentence, honest concessions + macOS 14/no relay/4:4:4) | `vs/taco/index.html` |
| `/vs/mighty-mouse/` (native app vs browser AI workspace) | `vs/mighty-mouse/index.html` |
| `/scry-alternative/` ($249.99 & mandatory accounts vs $39.99 & no account) | `scry-alternative/index.html` |
| `/traversal-vs-macky/` (screen-first vs terminal-first, every claim cited) | `traversal-vs-macky/index.html` |
| `/jump-desktop-alternative/` (Fluid 480 fps + post-quantum vs no account/no relay Mac focus) | `jump-desktop-alternative/index.html` |
| `/screens-5-alternative/` (cost over time, corrects stale $74 price, Screens 5.10 & 5.10.8 updates) | `screens-5-alternative/index.html` |
| `/alternatives/splashtop/` (narrow Mac/iPhone angle conceding IT/fleet/Windows up front) | `alternatives/splashtop/index.html` |
| `/alternatives/apple-screen-sharing/` (built-in VNC limits + Screen Sharing password H2) | `alternatives/apple-screen-sharing/index.html` |
| `/alternatives/teamviewer/` (personal Mac exit from commercial flags & annual auto-renew) | `alternatives/teamviewer/index.html` |
| `/alternatives/sidecar/` (Sidecar nearby 2nd display vs remote desktop from anywhere) | `alternatives/sidecar/index.html` |
| `/chrome-remote-desktop-on-iphone/` (HTTP 404 dead App Store link, Help threads, Mac host touch limits) | `chrome-remote-desktop-on-iphone/index.html` |

### Troubleshooting & Trust Pages
| Plan item / URL | File |
|---|---|
| `/problems/mac-going-to-sleep/` (no wake honesty, Battery Options & Energy Saver, pmset/caffeinate, Wake on LAN H2) | `problems/mac-going-to-sleep/index.html` |
| `/problems/mac-screen-sharing-not-working/` (call vs remote disambiguation, 5 symptoms, HowTo + FAQPage) | `problems/mac-screen-sharing-not-working/index.html` |
| `/problems/blurry-text-remote-desktop/` (live 15-second 4:4:4 test card, 4:2:0 explained, Retina scaling folded in) | `problems/blurry-text-remote-desktop/index.html` |
| `/problems/screen-recording-permission-mac/` (first-hand macOS 14+ Screen Recording fix) | `problems/screen-recording-permission-mac/index.html` |
| `/accessibility-permission-mac/` (first-hand macOS 14+ Accessibility fix) | `accessibility-permission-mac/index.html` |
| `/problems/mac-remote-desktop-cant-connect/` (merged Wi-Fi + Tailscale + Firewall diagnosis) | `problems/mac-remote-desktop-cant-connect/index.html` |
| `/problems/remote-desktop-without-commercial-use-detection/` (respectful framing, temporary resets, cost table, Mac angle) | `problems/remote-desktop-without-commercial-use-detection/index.html` |
| `/remote-desktop-lag-on-wifi/` (2.4 vs 5/6 GHz, Ethernet, VNC overhead) | `remote-desktop-lag-on-wifi/index.html` |
| `/end-to-end-encrypted-remote-desktop/` (trust/architecture page: metadata, 3 architectures, classical vs PQ crypto, 5-question checklist) | `end-to-end-encrypted-remote-desktop/index.html` |
| `/remote-desktop-file-transfer-mac/` (trust page: first 60 words state Traversal does not transfer files; 4-row decision table) | `remote-desktop-file-transfer-mac/index.html` |

### Devices, Hosts, Networks & Apple Disambiguation
| Plan item / URL | File |
|---|---|
| `/control-mac-from-ipad/` (Sidecar vs Universal Control vs remote desktop, Magic Keyboard, Pencil honesty) | `control-mac-from-ipad/index.html` |
| `/control-macbook-from-iphone/` (`System Settings > Battery > Options`, lid closed, battery vs power, MacBook Pro & Air H2s) | `control-macbook-from-iphone/index.html` |
| `/macbook-lid-closed-remote-desktop/` (clamshell mode external display + power rules) | `macbook-lid-closed-remote-desktop/index.html` |
| `/control-mac-from-iphone-duo/` (120 fps + 4:4:4 + Mac keys inside Duo; concedes Screens 5.10.8, OpenScreens, Remio, Sill, taco) | `control-mac-from-iphone-duo/index.html` |
| `/mac-mini-remote-desktop/` (Mac mini host + dummy HDMI plug caveat) | `mac-mini-remote-desktop/index.html` |
| `/headless-mac/` (display detection, dummy plug vs virtual display, FileVault & auto-login) | `headless-mac/index.html` |
| `/mac-mini-ai-agent-server/` (reaching GUI on always-on Mac mini running coding agents) | `mac-mini-ai-agent-server/index.html` |
| `/remote-desktop-for-mac-studio/` (10Gb Ethernet, Energy Saver, headless & multi-monitor limits) | `remote-desktop-for-mac-studio/index.html` |
| `/macos-version-and-mac-requirements/` (macOS 14+, Intel Mac folded in, vs macOS 26 rivals) | `macos-version-and-mac-requirements/index.html` |
| `/several-macs-one-app/` (multiple Macs on Home, contrasted with refused multi-monitor page) | `several-macs-one-app/index.html` |
| `/remote-desktop-over-tailscale/` (Mac Tailscale guide, 4 failure modes, VPN H2 section) | `remote-desktop-over-tailscale/index.html` |
| `/tailscale-mac-and-iphone-setup/` (step-by-step Mac + iOS Tailscale install & 5G test) | `tailscale-mac-and-iphone-setup/index.html` |
| `/remote-desktop-without-port-forwarding/` (CGNAT first, 3 routes table) | `remote-desktop-without-port-forwarding/index.html` |
| `/remote-desktop-without-account/` (`without login` H2, honest comparison & trade-offs) | `remote-desktop-without-account/index.html` |
| `/remote-desktop-on-cellular/` (4G/5G over Tailscale, CGNAT, hotspot throttling, Wi-Fi handoff) | `remote-desktop-on-cellular/index.html` |
| `/remote-desktop-while-travelling/` (pre-trip checklist, hotel Wi-Fi, 3 PAA H2s, HowTo + FAQPage) | `remote-desktop-while-travelling/index.html` |
| `/remote-desktop-from-a-hotel/` (captive portal fix for Tailscale & hotspot fallback) | `remote-desktop-from-a-hotel/index.html` |
| `/control-mac-from-another-room/` (zero-VPN local Wi-Fi home use) | `control-mac-from-another-room/index.html` |
| `/sidecar-for-iphone/` (first 100w: Sidecar is iPad-only & no virtual display; Universal Control folded in; links OpenDisplay & Duet) | `sidecar-for-iphone/index.html` |
| `/iphone-mirroring-vs-remote-desktop/` (decision page: direction, proximity, EU restriction, second-monitor refusal linking OpenDisplay & Duet) | `iphone-mirroring-vs-remote-desktop/index.html` |
| `/mirror-mac-to-iphone/` (reverse of iPhone Mirroring, direction table, spec table vs Poket PC) | `mirror-mac-to-iphone/index.html` |
| `/airplay-mac-to-iphone/` (Apple says no; interactive remote desktop alternative) | `airplay-mac-to-iphone/index.html` |

### Input, Features & Use Cases
| Plan item / URL | File |
|---|---|
| `/use-iphone-as-keyboard-for-mac/` (full Mac key row, Bluetooth HID myth, 3 architectures, FileVault limit) | `use-iphone-as-keyboard-for-mac/index.html` |
| `/use-iphone-as-mouse-for-mac/` (blind pointer vs live screen, folded Trackpad Mode section, gesture table, right click) | `use-iphone-as-mouse-for-mac/index.html` |
| `/mac-keyboard-shortcuts-on-iphone/` (macOS shortcut reference from iOS) | `mac-keyboard-shortcuts-on-iphone/index.html` |
| `/use-a-hardware-keyboard-with-your-ipad/` (Magic Keyboard & iPadOS intercepted shortcuts) | `use-a-hardware-keyboard-with-your-ipad/index.html` |
| `/use-a-mouse-with-your-ipad/` (Bluetooth & USB-C mouse pointer setup on iPadOS) | `use-a-mouse-with-your-ipad/index.html` |
| `/mac-dock-on-iphone/` (Mac Dock on Traversal Home, honest taco/Sill note) | `mac-dock-on-iphone/index.html` |
| `/mac-app-search-from-iphone/` (App search from Home & Controls menu) | `mac-app-search-from-iphone/index.html` |
| `/mac-spaces-from-iphone/` (macOS extra desktops/Spaces, distinct from multiple monitors) | `mac-spaces-from-iphone/index.html` |
| `/copy-paste-between-mac-and-iphone/` (two-way text & images, explicitly not file transfer) | `copy-paste-between-mac-and-iphone/index.html` |
| `/hear-mac-sound-on-iphone/` (Mac system audio on iPhone/iPad & checks) | `hear-mac-sound-on-iphone/index.html` |
| `/features/sharp-text/` (merged 4:4:4 Sharp Text & 120Hz picture quality page) | `features/sharp-text/index.html` |
| `/help-a-parent-with-their-mac-remotely/` (iPhone-only helper story, parent scam-safety checklist, sleep honesty) | `help-a-parent-with-their-mac-remotely/index.html` |
| `/remote-desktop-for-designers-mac/` (Apple M4 Max HEVC 4:4:4 vs 4:2:0 encoder test: PSNR, Cb/Cr error, 4 lossless PNG zooms, home vs Tailscale limits, sourced rival table) | `remote-desktop-for-designers-mac/index.html` |
| `/remote-desktop-for-developers-mac/` (agrees SSH wins shells, 4 GUI jobs, Xcode honesty, options table) | `remote-desktop-for-developers-mac/index.html` |
| `/remote-desktop-for-students-mac/` (campus Windows lab concession, free tools first, verified 4-year degree cost table with sources & arithmetic) | `remote-desktop-for-students-mac/index.html` |
| `/use-cases/code-on-a-mac-from-an-ipad/` (iPad + Magic Keyboard coding workflow) | `use-cases/code-on-a-mac-from-an-ipad/index.html` |
| `/use-cases/check-a-render-from-your-phone/` (monitoring renders, exports & downloads) | `use-cases/check-a-render-from-your-phone/index.html` |
| `/remote-desktop-for-photo-and-video-work/` (4:4:4 & 120 fps review + HDR/Pencil limits) | `remote-desktop-for-photo-and-video-work/index.html` |
| `/use-cases/present-from-your-mac/` (live slides + demos vs Keynote Remote) | `use-cases/present-from-your-mac/index.html` |

---

## 4. Sections-Not-Pages & Refusals Implemented (Per Plan)

| Plan item | Where implemented |
|---|---|
| iMac (250-350 words, not a page) | `remote-desktop-for-mac/index.html` (`Remote desktop for iMac`) |
| MacBook Air & MacBook Pro (sections, not pages) | `control-macbook-from-iphone/index.html` + `remote-desktop-for-mac/index.html` |
| Right click on Mac from iPhone (section, not page) | `control-mac-from-iphone/index.html` + `use-iphone-as-mouse-for-mac/index.html` |
| Trackpad Mode (folded 500+ words, no standalone `/problems/trackpad-mode/`) | `use-iphone-as-mouse-for-mac/index.html` |
| Wake on LAN (section, not page) | `problems/mac-going-to-sleep/index.html` |
| VPN for Mac remote desktop (section, not page) | `remote-desktop-over-tailscale/index.html` |
| Screen Sharing password (section, not page) | `alternatives/apple-screen-sharing/index.html` |
| Intel Mac (folded into requirements page) | `macos-version-and-mac-requirements/index.html` |
| Universal Control for iPhone (folded into Sidecar page) | `sidecar-for-iphone/index.html` |
| Use Mac from phone 4-route comparison (folded into iPhone guide) | `control-mac-from-iphone/index.html` |
| Retina / low resolution (folded into blurry text) | `problems/blurry-text-remote-desktop/index.html` |
| Second monitor / virtual display refusal (50-80w linking OpenDisplay & Duet) | `iphone-mirroring-vs-remote-desktop/index.html`, `sidecar-for-iphone/index.html`, `control-mac-from-iphone/index.html`, `faq/index.html` |
| Apple Watch refusal FAQ (~60 words) | `faq/index.html` |
| Chromebook / web browser refusal FAQ (~60 words) | `faq/index.html` |
| Two users concurrent Mac refusal FAQ (~60 words) | `faq/index.html` |
| "Does Traversal need an app on my Mac?" FAQ | `faq/index.html` |
| Explicitly dropped pages NOT built (per ACTION-PLAN 2b, 2g, 2h, 4b, 4c, 10b) | No standalone pages built for dropped Windows problem queries, dead 9/10 alternative queries, rival reviews, bare brand-collision `/vs/` pairs, or refused virtual-display/file-transfer/wake promises |

---

## 5. Technical Files Updated

- `sitemap.xml`: regenerated with all 78 production URLs (`lastmod` 2026-12-07), `/v/` excluded, XML validated.
- `llms.txt`: updated with entity disambiguation, verified Traversal facts (including home-only 4:4:4 / 120 fps vs Tailscale 4:2:0 / 60 fps / 10 Mbps), honest limits and all 78 URLs.
- `robots.txt`: unchanged (already welcomes search & AI crawlers and disallows `/v/`).
- `SEO-OPEN.md`: tracks every owner decision, refreshed post-v5d price line inventory, no-demo release fact update, remaining conditional pages and hardware measurements still needed.

---

## 6. Job D: v5d Main Website & Unified Article Theme

- **Home page (`index.html`):** Promoted `/Users/nicholascalota/Downloads/Lightpath/website-juice/v/5d/` to root `index.html`, copying all runtime media and frame sequences (`hero-frames/`, `dock-frames/`, `files-frames/`, `menu-frames/`, `moments/`, bezels, posters, `host-icon.webp`, `main.js`) into `assets/v5d/` plus `assets/app-store-badge-black.svg` and `downloads/Traversal-Host-1.0.dmg`. Removed draft `noindex`; preserved SEO `<title>`, 152-char `<meta name="description">`, Open Graph tags, `https://usetraversal.app/` canonical, full JSON-LD (`Organization`, `WebSite`, `SoftwareApplication`/`MobileApplication` with `sameAs` and `disambiguatingDescription`, `VideoObject`), above-the-fold keyword `<h2>`, `"Remote desktop for Mac"` kicker inside `<h1>`, and body links to `/guides/`, `/control-mac-from-iphone/`, `/compare/` and `/end-to-end-encrypted-remote-desktop/`. Nothing under `/v/` was edited or referenced.
- **Shared stylesheet (`assets/v5d/site.css?v=2`):** Holds all exact v5d tokens (`#0a84ff`, `#053b78`, `#ff5924`, `#fffdf7`, `#0e0f12`, `#363b47`, `#aeb5c4`), floating Warm Paper pill header (`.top-nav-pill`), Deep Ink footer (`.site-footer`), 2 px ink outlines, hard offset shadows (`4px 4px 0 var(--ink)` / `6px 6px 0 var(--ink)`), cream `.btn` buttons, plus `body.article-page` long-form typography, lists, code blocks, figures, callout/limits boxes, horizontal-scrolling tables on phones, FAQ ruled blocks, breadcrumbs, checked/verified lines, source citation lists, hub cards and Deep Cobalt CTA panels.
- **All 77 article and hub pages restyled:** Every guide, hub, comparison, alternative, versus, pricing, FAQ, feature, problem and use-case page now uses `assets/v5d/site.css?v=2`, the v5d floating pill header and v5d Deep Ink footer, with all words, links, titles, meta descriptions, canonicals and JSON-LD preserved intact.
- **Browser verification at 390 px and 1440 px:** Captured and visually inspected 14 representative pages (`/` hero/moments/engine/setup/footer, `/remote-desktop-for-designers-mac/`, `/control-mac-from-iphone/`, `/compare/`, `/pricing/`, `/faq/`, `/guides/`, `/vs/taco/`, `/problems/blurry-text-remote-desktop/`, `/problems/mac-going-to-sleep/`, `/features/sharp-text/`, `/remote-desktop-one-time-purchase/`, `/remote-desktop-over-tailscale/`, `/remote-desktop-for-developers-mac/`) at both 390 px and 1440 px in headless Brave via CDP. All screenshots saved to `/Users/nicholascalota/Downloads/Lightpath/team/1207-site-v5d/`. Fixed desktop hero overlap, CTA secondary link contrast, footer copyright contrast and desktop table header wrapping, then re-captured and re-verified zero horizontal overflow and zero broken images across all 14 pages.

---

## 7. Complete DeepSeek Plan Reconciliation (`PLAN-LEDGER.md` & +42 Canonical Pages + 21 Redirect Stubs)

Audited every file in `/Users/nicholascalota/Downloads/Lightpath/seo-research-pending/` against the 78-page baseline and built every remaining `MISSING` page, every needed canonical redirect stub, and both deferred clusters (`/shortcuts/*` and `/es/*`). Full item-by-item audit is in `PLAN-LEDGER.md`.

- **Total canonical production pages:** **120** (up from 78; all 120 in `sitemap.xml`, `llms.txt` and linked from `/guides/` and cluster hubs).
- **Total canonical redirect stubs (`noindex, follow` + `rel="canonical"` + `<meta http-equiv="refresh">`):** **21**, eliminating every 404 on alternate or folded planned URLs (`/alternatives/jump-desktop/`, `/alternatives/screens-5/`, `/alternatives/mac-screen-sharing/`, `/alternatives/macky/`, `/use-cases/help-a-parent-with-their-mac/`, `/use-cases/help-a-parent-with-their-mac-remotely/`, `/use-cases/cellular/`, `/features/120fps/`, `/ipad/control-mac-from-ipad/`, `/use-mac-from-phone/`, `/remote-desktop-for-an-intel-mac/`, `/universal-control-for-iphone/`, `/control-imac-from-iphone/`, `/control-mac-studio-from-iphone/`, `/right-click-on-a-mac-from-an-iphone/`, `/best/`, `/problems/blurry-text/`, `/problems/cant-connect/`, `/problems/lag/`, `/problems/permissions/`, `/problems/screen-sharing-not-working/`).
- **+10 core, setup, comparison & hub pages:** `/best-remote-desktop-app-for-mac/`, `/free-remote-desktop-for-mac/`, `/access-mac-remotely/`, `/getting-started/`, `/traversal-setup/`, `/features/`, `/vs/`, `/jump-desktop-vs-screens-5/`, `/remote-desktop-for-mac-2026/`, `/ipad/`.
- **+4 Round-8 AnyViewer attack `/ipad/*` guides:** `/ipad/remote-desktop-to-mac/`, `/ipad/screen-sharing-with-mac/`, `/ipad/as-remote-control-for-mac/`, `/ipad/mac-mini-remote-access/`.
- **+4 head-to-head `/vs/*` pages:** `/vs/remolo/`, `/vs/sill/`, `/vs/remio/`, `/vs/mirage/` (all with explicit entity disambiguation and sourced vendor URLs).
- **+6 missing `/alternatives/*` pages:** `/alternatives/anydesk/`, `/alternatives/rustdesk/`, `/alternatives/chrome-remote-desktop/`, `/alternatives/realvnc/`, `/alternatives/parsec/`, `/alternatives/astropad-workbench/` (respecting every explicit `do not build` refusal in `ACTION-PLAN.md` 4c).
- **+13 `/shortcuts/*` guides (deferred cluster built using official vendor docs):** `/shortcuts/` hub + 12 verified macOS app pages (`xcode`, `photoshop`, `final-cut-pro`, `blender`, `vscode`, `figma`, `logic-pro`, `lightroom`, `davinci-resolve`, `terminal`, `finder`, `safari`), every page citing official vendor documentation.
- **+5 `/es/*` Spanish pages (deferred cluster built with bidirectional `hreflang`):** `/es/` hub, `/es/controlar-mac-desde-iphone/`, `/es/controlar-mac-desde-ipad/` (including `Controlar un Mac mini con iPad`), `/es/escritorio-remoto-mac/`, `/es/escritorio-remoto-sin-cuenta/`, paired via reciprocal `hreflang="en"` / `hreflang="es"` / `hreflang="x-default"` with their English counterparts.
- **Still held on real hardware measurements (2 pages, never invented):** `/mac-remote-desktop-latency/` and `/remote-desktop-data-usage/`.
- **Pricing approved:** Owner approved publishing Traversal's pricing ($7.99/month and $39.99 once, no free tier, no built-in demo); price-approval item removed from `SEO-OPEN.md`.
