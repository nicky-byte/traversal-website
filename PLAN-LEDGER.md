# DeepSeek SEO Plan Reconciliation Ledger (`PLAN-LEDGER.md`)

Reconciled on **2026-12-07** on branch `seo-1207` against every document in `/Users/nicholascalota/Downloads/Lightpath/seo-research-pending/` (`ACTION-PLAN.md`, `content-plan/pages.md`, `content-plan/long-tail-map.md`, `content-plan/blog-calendar.md`, `keywords/clusters.md`, `keywords/spanish.md`, `site-audit/usetraversal-app.md`, `ai-search/notes.md`, `links/opportunities.md`, `marketing/ADS.md`, `marketing/VIRAL.md`).

Live baseline at start of reconciliation: **78 production pages** (HEAD `e1d298e`).

## Status key

- **BUILT** — Live canonical production page or section implemented; file path and live URL listed.
- **BUILT UNDER ANOTHER URL** — Implemented under a different canonical slug; a 301-style canonical redirect stub (`rel="canonical"` + `<meta http-equiv="refresh">` + `noindex, follow` + clickable link) is planned/added at the alternate planned slug so zero planned URLs return 404.
- **FOLDED** — Explicitly folded into another page as a section or FAQ by the plan itself (verbatim plan line quoted). Where a slug was named in an earlier table, a redirect stub can also forward visitors to the parent section.
- **REFUSED BY THE PLAN** — Explicitly dropped or refused by the plan itself (verbatim plan line quoted); NOT built as a standalone page.
- **DEFERRED BY THE PLAN TO A LATER ROUND** — Deferred by the plan to a later round (verbatim plan line quoted); being built now where verified facts/docs exist, otherwise marked `BLOCKED`.
- **BLOCKED ON A MEASUREMENT** — Held because real hardware/network measurements are required and numbers must never be invented.
- **MISSING** — Planned page, hub, or section not yet built at baseline `e1d298e` (to be built in Step 2 of this reconciliation, then updated to `BUILT`).
- **OFF-SITE / OWNER ACTION** — Off-site marketing, directory submission, video production, or App Store review action outside the static website codebase.

---

## 1. Core, Hubs, Category, Pricing & Setup Pages (`ACTION-PLAN.md`, `pages.md`, `long-tail-map.md`, `clusters.md`)

| Planned URL / Item | Plan source | Baseline status (at `e1d298e`) | File / Live URL / Plan quote |
|---|---|---|---|
| `/` (Home page audit fixes + v5d launch) | `site-audit/usetraversal-app.md` F2-F8, `pages.md` L220-224 | BUILT | `index.html` -> `https://usetraversal.app/` |
| `/control-mac-from-iphone/` | `ACTION-PLAN.md` #2, `pages.md` #1 & Round 7 L517-534 | BUILT | `control-mac-from-iphone/index.html` -> `https://usetraversal.app/control-mac-from-iphone/` |
| `/control-mac-from-ipad/` | `ACTION-PLAN.md` #5, `pages.md` #2 L54-71 | BUILT | `control-mac-from-ipad/index.html` -> `https://usetraversal.app/control-mac-from-ipad/` |
| `/faq/` (Expanded 45-85w answers + refusal FAQs) | `site-audit` F2 & F9, `ACTION-PLAN.md` L387, L505 | BUILT | `faq/index.html` -> `https://usetraversal.app/faq/` |
| `/guides/` (Master directory hub) | `SEO-DONE.md`, hub architecture | BUILT | `guides/index.html` -> `https://usetraversal.app/guides/` |
| `/compare/` (Source table + limits + 18 URLs + Astropad answer + 22-row matrix) | `ACTION-PLAN.md` #3 & 2d, `pages.md` Round 3/7/9 | BUILT | `compare/index.html` -> `https://usetraversal.app/compare/` |
| `/remote-desktop-for-mac/` (Mac pillar + iMac & MacBook sections) | `pages.md` #6 L125-142, `ACTION-PLAN.md` L326, L329 | BUILT | `remote-desktop-for-mac/index.html` -> `https://usetraversal.app/remote-desktop-for-mac/` |
| `/alternatives/` (Alternatives hub) | `pages.md` #7 L144-153 | BUILT | `alternatives/index.html` -> `https://usetraversal.app/alternatives/` |
| `/problems/` (Problems hub) | `pages.md` #21, `clusters.md` L12 | BUILT | `problems/index.html` -> `https://usetraversal.app/problems/` |
| `/use-cases/` (Use-cases hub) | `long-tail-map.md` Cluster 11 L151 | BUILT | `use-cases/index.html` -> `https://usetraversal.app/use-cases/` |
| `/pricing/` (Pricing parent) | `long-tail-map.md` Cluster 12 L158 | BUILT | `pricing/index.html` -> `https://usetraversal.app/pricing/` |
| `/remote-desktop-one-time-purchase/` | `ACTION-PLAN.md` 2f #1, 2h L322, `pages.md` Round 14 L752-768 | BUILT | `remote-desktop-one-time-purchase/index.html` -> `https://usetraversal.app/remote-desktop-one-time-purchase/` |
| `/remote-desktop-no-subscription/` | `ACTION-PLAN.md` 2h L323, `long-tail-map.md` #8 | BUILT | `remote-desktop-no-subscription/index.html` -> `https://usetraversal.app/remote-desktop-no-subscription/` |
| `/remote-desktop-lifetime-license/` | `ACTION-PLAN.md` 2h L324 | BUILT | `remote-desktop-lifetime-license/index.html` -> `https://usetraversal.app/remote-desktop-lifetime-license/` |
| `/iphone-remote-desktop-app/` | `ACTION-PLAN.md` 10b #1, `pages.md` Round 12 L674-702 | BUILT | `iphone-remote-desktop-app/index.html` -> `https://usetraversal.app/iphone-remote-desktop-app/` |
| `/best-remote-desktop-app-for-ipad/` | `ACTION-PLAN.md` 10b #2 | BUILT | `best-remote-desktop-app-for-ipad/index.html` -> `https://usetraversal.app/best-remote-desktop-app-for-ipad/` |
| `/mac-remote-desktop-app/` | `ACTION-PLAN.md` 9b L149 | BUILT | `mac-remote-desktop-app/index.html` -> `https://usetraversal.app/mac-remote-desktop-app/` |
| `/best-remote-desktop-app-for-mac/` | `pages.md` #15 L25, `clusters.md` L18, L110 | MISSING | Planned category head roundup ("Reddit and PCMag own it. Long game."); build as decision-tree page per `ai-search/notes.md` L114. |
| `/best/` | `ACTION-PLAN.md` L417, `pages.md` L561 (note: in plan this described AnyViewer's 36 `/best/` pages, not a Traversal slug; owner asked about `/best/` 404) | MISSING | Add canonical redirect stub `/best/` -> `/best-remote-desktop-app-for-mac/` so `/best/` resolves cleanly without 404. |
| `/free-remote-desktop-for-mac/` | `pages.md` #16 L26, `clusters.md` L22, L128, `ai-search/notes.md` L162-166, `long-tail-map.md` L230 | MISSING | Planned genuinely useful guide to free Mac tools naming Traversal's price in paragraph 1 ("earns links and converts a small share"). |
| `/access-mac-remotely/` | `pages.md` #17 L27, `blog-calendar.md` #14 L141-148 | MISSING | Planned pillar ranking every route to reach a Mac by setup effort (beats `dualmac.app/access-mac-remotely`). |
| `/getting-started/` | `long-tail-map.md` Cluster 7 parent L123 | MISSING | Planned setup hub ("new; the FAQ covers this badly today") linking `/traversal-setup/`, permissions and Tailscale setup. |
| `/traversal-setup/` | `long-tail-map.md` Cluster 7 child L124 | MISSING | Planned step-by-step Traversal Host install, Screen Recording, Accessibility, PIN pairing and sleep check guide. |
| `/features/` | `clusters.md` L14, L86 | MISSING | Planned features hub ("`/features/` plus children. Supporting pages, built to give the comparison pages somewhere to link"). |
| `/vs/` | `pages.md` L389 | MISSING | Planned `/vs/` comparison hub linking all direct head-to-head pages. |
| `/use-mac-from-phone/` | `pages.md` #18 L28, overridden by `ACTION-PLAN.md` 9b L151 | FOLDED | Quote (`ACTION-PLAN.md` L151): "Keep it as an H2 section inside the main iPhone page, drop the `not your phone from your Mac` framing, and add a four route comparison." Folded into `control-mac-from-iphone/index.html`; add redirect stub `/use-mac-from-phone/` -> `/control-mac-from-iphone/`. |

---

## 2. Round 8 AnyViewer Attack Cluster: `/ipad/*` Pages (`content-plan/pages.md` L557-585)

| Planned URL | Plan source | Baseline status (at `e1d298e`) | File / Live URL / Notes |
|---|---|---|---|
| `/ipad/` (cluster hub) | `pages.md` L563-569 | MISSING | Hub tying together all iPad-to-Mac guides. |
| `/ipad/remote-desktop-to-mac/` | `pages.md` Round 8 #1 L565 | MISSING | Target `ipad remote desktop to mac`; beats AnyViewer's 1,385w 2024 guide with fresh Mac host section + FAQPage schema. |
| `/ipad/screen-sharing-with-mac/` | `pages.md` Round 8 #2 L566 | MISSING | Target `screen sharing mac with ipad`; covers macOS Screen Sharing vs VNC vs Traversal from iPad. |
| `/ipad/as-remote-control-for-mac/` | `pages.md` Round 8 #3 L567 | MISSING | Target `ipad as remote control for mac`; touch, Trackpad Mode, Dock, App Search, media/sound and hardware keyboard from iPad. |
| `/ipad/control-mac-from-ipad/` | `pages.md` Round 8 #4 L568 | FOLDED / BUILT UNDER ANOTHER URL | Quote (`pages.md` L568): "Merge with `/control-mac-from-ipad/` rather than duplicating." Add redirect stub `/ipad/control-mac-from-ipad/` -> `/control-mac-from-ipad/`. |
| `/ipad/mac-mini-remote-access/` | `pages.md` Round 8 #5 L569 | MISSING | Target `mac mini remote access from ipad`; covers Mac mini host, dummy HDMI plug requirement, sleep settings, Tailscale and iPad keyboard/mouse. |

---

## 3. Alternatives & Versus Pages (`ACTION-PLAN.md` 4b, 4c, 4d; `pages.md` L157-174, L280-352, L706-735, L823-854; `blog-calendar.md`)

| Planned URL | Plan source | Baseline status (at `e1d298e`) | File / Live URL / Plan quote |
|---|---|---|---|
| `/jump-desktop-alternative/` | `pages.md` #12, `SEO-DONE.md` | BUILT | `jump-desktop-alternative/index.html` -> `https://usetraversal.app/jump-desktop-alternative/` |
| `/alternatives/jump-desktop/` | `pages.md` L22, L159, `blog-calendar.md` L37, L69, L130 | BUILT UNDER ANOTHER URL | Built at `/jump-desktop-alternative/`; add canonical redirect stub `/alternatives/jump-desktop/` -> `/jump-desktop-alternative/`. |
| `/screens-5-alternative/` | `pages.md` #13, `ACTION-PLAN.md` L135-139 | BUILT | `screens-5-alternative/index.html` -> `https://usetraversal.app/screens-5-alternative/` |
| `/alternatives/screens-5/` | `pages.md` L23, L160, L768, L854, `blog-calendar.md` L69 | BUILT UNDER ANOTHER URL | Built at `/screens-5-alternative/`; add canonical redirect stub `/alternatives/screens-5/` -> `/screens-5-alternative/`. |
| `/alternatives/teamviewer/` | `pages.md` #14 L24, L161 | BUILT | `alternatives/teamviewer/index.html` -> `https://usetraversal.app/alternatives/teamviewer/` |
| `/alternatives/splashtop/` | `ACTION-PLAN.md` 4c L466, `pages.md` Round 13 L724-734 | BUILT | `alternatives/splashtop/index.html` -> `https://usetraversal.app/alternatives/splashtop/` |
| `/alternatives/apple-screen-sharing/` | `pages.md` L169, `ACTION-PLAN.md` L190, L386 | BUILT | `alternatives/apple-screen-sharing/index.html` -> `https://usetraversal.app/alternatives/apple-screen-sharing/` |
| `/alternatives/mac-screen-sharing/` | `pages.md` Round 8 #6 L570 | BUILT UNDER ANOTHER URL | Built at `/alternatives/apple-screen-sharing/`; add canonical redirect stub `/alternatives/mac-screen-sharing/` -> `/alternatives/apple-screen-sharing/`. |
| `/alternatives/sidecar/` | `long-tail-map.md` #27 L295 | BUILT | `alternatives/sidecar/index.html` -> `https://usetraversal.app/alternatives/sidecar/` |
| `/scry-alternative/` | `ACTION-PLAN.md` 4d L494, `pages.md` Round 13 L710-723 | BUILT | `scry-alternative/index.html` -> `https://usetraversal.app/scry-alternative/` |
| `/traversal-vs-macky/` | `ACTION-PLAN.md` 2h L315, `pages.md` Round 15 L823-854 | BUILT | `traversal-vs-macky/index.html` -> `https://usetraversal.app/traversal-vs-macky/` |
| `/alternatives/macky/` | `pages.md` L172 | BUILT UNDER ANOTHER URL | Built at `/traversal-vs-macky/`; add canonical redirect stub `/alternatives/macky/` -> `/traversal-vs-macky/`. |
| `/chrome-remote-desktop-on-iphone/` | `ACTION-PLAN.md` #9, `pages.md` #3 L73-88 & L250-254 | BUILT | `chrome-remote-desktop-on-iphone/index.html` -> `https://usetraversal.app/chrome-remote-desktop-on-iphone/` |
| `/vs/taco/` | `ACTION-PLAN.md` #6 & 9b L147, `pages.md` L280-322 | BUILT | `vs/taco/index.html` -> `https://usetraversal.app/vs/taco/` |
| `/vs/mighty-mouse/` | `long-tail-map.md` #20 L288, L322 | BUILT | `vs/mighty-mouse/index.html` -> `https://usetraversal.app/vs/mighty-mouse/` |
| `/alternatives/anydesk/` | `pages.md` L162, `site-audit` L24, `ACTION-PLAN.md` L187 | MISSING | Planned AnyDesk alternative for Mac + iPhone (sourced from `competitors/anydesk/`). |
| `/alternatives/rustdesk/` | `pages.md` L163, `site-audit` L24, `ACTION-PLAN.md` L190 ("moves down") | MISSING | Planned RustDesk alternative for Mac + iPhone (concede free/open-source/cross-platform; sourced from `competitors/rustdesk/`). |
| `/alternatives/chrome-remote-desktop/` | `pages.md` L81, L164 | MISSING | Planned Chrome Remote Desktop alternative for Mac + iPhone (links `/chrome-remote-desktop-on-iphone/`; sourced from `competitors/chrome-remote-desktop/`). |
| `/alternatives/realvnc/` | `pages.md` L165, `site-audit` L24, `clusters.md` L37 | MISSING | Planned RealVNC alternative for Mac + iPhone (sourced from `competitors/realvnc/`). |
| `/alternatives/parsec/` | `pages.md` L167, `clusters.md` L37, `marketing/ADS.md` L93 | MISSING | Planned Parsec alternative for Mac + iPhone (concede gaming/Windows; note Parsec has no iOS client; sourced from `competitors/parsec/`). |
| `/alternatives/astropad-workbench/` | `pages.md` L174 | MISSING | Planned Astropad Workbench alternative for Mac + iPhone/iPad ($79.99/yr vs $39.99 once; sourced from `competitors/luna-display/` & `serp/`). |
| `/vs/remolo/` | `pages.md` L324-352, L576, `clusters.md` L11, L39; deprioritised in `ACTION-PLAN.md` 4b L457 | MISSING | Full spec exists in `pages.md` L324-352; build with entity disambiguation (`Traversal: Remote Desktop vs Remolo Remote Desktop`). |
| `/vs/sill/` | `ACTION-PLAN.md` 4b L457 ("deprioritised as brand-pair pages") | MISSING | Owner explicitly requested building missing `/vs/*`; build with full disambiguation and transparent concessions (Sill is free, Apache 2.0, 120 fps, virtual display, Apple Pencil; Traversal has 4:4:4 Sharp Text and image clipboard). |
| `/vs/remio/` | `ACTION-PLAN.md` L153 ("use the full name `Remio Remote Desktop` in `/vs/remio/`"), 4b L457 | MISSING | Build with `Remio Remote Desktop` disambiguation and transparent concessions (Remio Free is free with 120 fps, 4:4:4, HDR, file send, Pencil; Traversal is Mac-only, no relay server, $39.99 once vs Remio Pro $99.99 once). |
| `/vs/mirage/` | `ACTION-PLAN.md` 4b L457 | MISSING | Build with `Mirage Remote Desktop` disambiguation ($7.99/mo, $59/yr, $199 once vs $39.99 once; sourced from `competitors/mirage/`). |
| `/jump-desktop-vs-screens-5/` | `blog-calendar.md` #6 L61-69, `clusters.md` L33 | MISSING | Planned neutral comparison of Jump Desktop vs Screens 5 for a Mac and iPhone owner (sourced 2026-12-07 prices, Screens 5.10/5.10.8, Jump 10.17.21). |
| `/alternatives/nomachine/` | `pages.md` L166, overridden by `ACTION-PLAN.md` 4c L467 | REFUSED BY THE PLAN | Quote (`ACTION-PLAN.md` L467): "`nomachine alternative` \| do not build \| Linux intent. Related searches name x2go and ThinLinc" |
| `/alternatives/hoptodesk/` | `pages.md` L170, overridden by `ACTION-PLAN.md` 4c L469 | REFUSED BY THE PLAN | Quote (`ACTION-PLAN.md` L469): "`hoptodesk alternative` \| do not build \| Free and self hosted intent. Six of nine results are directories. We have no free tier" |
| `/alternatives/openscreens/` | `pages.md` L171, overridden by `ACTION-PLAN.md` 4c L474 | REFUSED BY THE PLAN | Quote (`ACTION-PLAN.md` L474): "`openscreens alternative` \| do not build \| Collides with OpenScreen, the free MIT screen recorder. All eight results are screen recorders" |
| `/alternatives/dualmac/` | `pages.md` L173, overridden by `ACTION-PLAN.md` 4c L475 | REFUSED BY THE PLAN | Quote (`ACTION-PLAN.md` L475): "`dualmac alternative` \| do not build \| No demand. DualMac's own three pages hold 1, 2 and 5." |
| `moonlight / ferry / sill / remio / mirage alternative` | `ACTION-PLAN.md` 4c L468, L470-473 | REFUSED BY THE PLAN | Quote (`ACTION-PLAN.md` L468-473): all five marked `do not build` (game streaming / no demand / dictionary collision / name collision / brand dilution). |
| `taco vs screens`, `teamviewer vs anydesk`, `parsec vs moonlight`, `remio vs moonlight` | `ACTION-PLAN.md` 9b L153 | REFUSED BY THE PLAN | Quote (`ACTION-PLAN.md` L153): "Drop four. `taco vs screens` as a query, `teamviewer vs anydesk`..., `parsec vs moonlight`..., and `remio vs moonlight`..." |
| Competitor review pages (`jump desktop review`, `screens 5 review`, `remio review`, `taco mac review`) | `ACTION-PLAN.md` 2g L278-284 | REFUSED BY THE PLAN | Quote (`ACTION-PLAN.md` L284): "So do not write reviews of rivals. The lane is earned from outside, by publications, and a vendor writing its own review of a competitor is not credible to Google or to a reader." |

---

## 4. Devices, Hosts, Networks, Away-from-Home & Apple Disambiguation (`pages.md`, `long-tail-map.md`, `ACTION-PLAN.md`)

| Planned URL / Item | Plan source | Baseline status (at `e1d298e`) | File / Live URL / Plan quote |
|---|---|---|---|
| `/control-macbook-from-iphone/` | `ACTION-PLAN.md` 2f #2, 2h L325, `pages.md` L806-811, `long-tail-map.md` #2 | BUILT | `control-macbook-from-iphone/index.html` -> `https://usetraversal.app/control-macbook-from-iphone/` |
| `/macbook-lid-closed-remote-desktop/` | `long-tail-map.md` #32 L300 | BUILT | `macbook-lid-closed-remote-desktop/index.html` -> `https://usetraversal.app/macbook-lid-closed-remote-desktop/` |
| `/control-mac-from-iphone-duo/` | `pages.md` #11 L205-212, L260-268, `ACTION-PLAN.md` 2i L347 | BUILT | `control-mac-from-iphone-duo/index.html` -> `https://usetraversal.app/control-mac-from-iphone-duo/` |
| `/mac-mini-remote-desktop/` | `pages.md` #9 L187-194, `long-tail-map.md` #21 | BUILT | `mac-mini-remote-desktop/index.html` -> `https://usetraversal.app/mac-mini-remote-desktop/` |
| `/headless-mac/` | `pages.md` #10 L196-203, `pages.md` Round 8 #17 | BUILT | `headless-mac/index.html` -> `https://usetraversal.app/headless-mac/` |
| `/mac-mini-ai-agent-server/` | `pages.md` L232-240 | BUILT | `mac-mini-ai-agent-server/index.html` -> `https://usetraversal.app/mac-mini-ai-agent-server/` |
| `/remote-desktop-for-mac-studio/` | `ACTION-PLAN.md` 2g L292 | BUILT | `remote-desktop-for-mac-studio/index.html` -> `https://usetraversal.app/remote-desktop-for-mac-studio/` |
| `/control-mac-studio-from-iphone/` | `long-tail-map.md` L77, L82, L89 | BUILT UNDER ANOTHER URL | Built at `/remote-desktop-for-mac-studio/`; add redirect stub `/control-mac-studio-from-iphone/` -> `/remote-desktop-for-mac-studio/`. |
| `/macos-version-and-mac-requirements/` | `long-tail-map.md` #26 L294 | BUILT | `macos-version-and-mac-requirements/index.html` -> `https://usetraversal.app/macos-version-and-mac-requirements/` |
| `/remote-desktop-for-an-intel-mac/` | `long-tail-map.md` L89, L306 | FOLDED | Quote (`long-tail-map.md` L306): "`/remote-desktop-for-an-intel-mac/` folded into `/macos-version-and-mac-requirements/`, because a separate page would have about 200 words of unique content." Add redirect stub -> `/macos-version-and-mac-requirements/`. |
| `/control-imac-from-iphone/` & `remote desktop for imac` | `long-tail-map.md` L77, L82, overridden by `ACTION-PLAN.md` 2h L329, 2j L364, `pages.md` L813 | FOLDED | Quote (`ACTION-PLAN.md` L329): "Do not build. ... Add a 250 to 350 word iMac section to `/remote-desktop-for-mac/` instead." Built as H2 inside `remote-desktop-for-mac/index.html`; add redirect stub `/control-imac-from-iphone/` -> `/remote-desktop-for-mac/`. |
| `macbook remote desktop`, `MacBook Air`, `MacBook Pro` | `ACTION-PLAN.md` L133, L326, L364, L386 | FOLDED | Quote (`ACTION-PLAN.md` L326, L364, L386): H2 sections on `/remote-desktop-for-mac/` and `/control-macbook-from-iphone/`. Built in both pages. |
| `remote desktop mac to mac`, `mac mini as a server` | `ACTION-PLAN.md` L133 | REFUSED BY THE PLAN | Quote (`ACTION-PLAN.md` L133): "three that should not get pages: `remote desktop for macbook` (Windows intent), `remote desktop mac to mac`..., and `mac mini as a server`... Extend the existing pages instead." |
| `/several-macs-one-app/` | `long-tail-map.md` #33 L301 | BUILT | `several-macs-one-app/index.html` -> `https://usetraversal.app/several-macs-one-app/` |
| `/remote-desktop-over-tailscale/` | `ACTION-PLAN.md` #8, `pages.md` #4 L90-106 | BUILT | `remote-desktop-over-tailscale/index.html` -> `https://usetraversal.app/remote-desktop-over-tailscale/` |
| `/tailscale-mac-and-iphone-setup/` | `long-tail-map.md` #6 L274 | BUILT | `tailscale-mac-and-iphone-setup/index.html` -> `https://usetraversal.app/tailscale-mac-and-iphone-setup/` |
| `/remote-desktop-without-port-forwarding/` | `pages.md` #5 L108-123, Round 8 #15 | BUILT | `remote-desktop-without-port-forwarding/index.html` -> `https://usetraversal.app/remote-desktop-without-port-forwarding/` |
| `/remote-desktop-without-account/` | `pages.md` #8 L176-185, L270-272 | BUILT | `remote-desktop-without-account/index.html` -> `https://usetraversal.app/remote-desktop-without-account/` |
| `/remote-desktop-on-cellular/` | `ACTION-PLAN.md` 10b #3, 2f #3, `long-tail-map.md` #3 L271 | BUILT | `remote-desktop-on-cellular/index.html` -> `https://usetraversal.app/remote-desktop-on-cellular/` |
| `/use-cases/cellular/` | `long-tail-map.md` L271 | BUILT UNDER ANOTHER URL | Quote (`long-tail-map.md` L271): "MASTER already sends this query to `/use-cases/cellular/`, so pick one slug, not two." Add redirect stub `/use-cases/cellular/` -> `/remote-desktop-on-cellular/`. |
| `/remote-desktop-while-travelling/` | `ACTION-PLAN.md` 9b L145, `pages.md` Round 12 L639-672 | BUILT | `remote-desktop-while-travelling/index.html` -> `https://usetraversal.app/remote-desktop-while-travelling/` |
| `/remote-desktop-from-a-hotel/` | `long-tail-map.md` #35 L303 | BUILT | `remote-desktop-from-a-hotel/index.html` -> `https://usetraversal.app/remote-desktop-from-a-hotel/` |
| `/control-mac-from-another-room/` | `long-tail-map.md` #36 L304 | BUILT | `control-mac-from-another-room/index.html` -> `https://usetraversal.app/control-mac-from-another-room/` |
| `/sidecar-for-iphone/` | `ACTION-PLAN.md` 2f #5, 2h L327, `pages.md` L815, `long-tail-map.md` #5 | BUILT | `sidecar-for-iphone/index.html` -> `https://usetraversal.app/sidecar-for-iphone/` |
| `/universal-control-for-iphone/` | `long-tail-map.md` L306 | FOLDED | Quote (`long-tail-map.md` L306): "`/universal-control-for-iphone/` folded into `/sidecar-for-iphone/`, because it is the same Apple answer." Add redirect stub -> `/sidecar-for-iphone/`. |
| `/iphone-mirroring-vs-remote-desktop/` | `ACTION-PLAN.md` 2h L328, `pages.md` L817, `long-tail-map.md` #9 | BUILT | `iphone-mirroring-vs-remote-desktop/index.html` -> `https://usetraversal.app/iphone-mirroring-vs-remote-desktop/` |
| `/mirror-mac-to-iphone/` | `ACTION-PLAN.md` 2j L360 | BUILT | `mirror-mac-to-iphone/index.html` -> `https://usetraversal.app/mirror-mac-to-iphone/` |
| `/airplay-mac-to-iphone/` | `long-tail-map.md` #34 L302 | BUILT | `airplay-mac-to-iphone/index.html` -> `https://usetraversal.app/airplay-mac-to-iphone/` |
| `VPN for Mac remote desktop` | `ACTION-PLAN.md` L386 | FOLDED | Quote (`ACTION-PLAN.md` L386): "VPN as an H2 on the Tailscale page." Built in `remote-desktop-over-tailscale/index.html`. |

---

## 5. Features, Input, Controls, Use Cases & Conditional Measurement Pages

| Planned URL / Item | Plan source | Baseline status (at `e1d298e`) | File / Live URL / Plan quote |
|---|---|---|---|
| `/features/sharp-text/` | `pages.md` #19, L242-244, Round 8 #19 | BUILT | `features/sharp-text/index.html` -> `https://usetraversal.app/features/sharp-text/` |
| `/features/120fps/` | `pages.md` #20, overridden by `pages.md` L244-248 | FOLDED / BUILT UNDER ANOTHER URL | Quote (`pages.md` L244): "`/features/sharp-text/` absorbs the 120 fps page's picture quality content... Keep `/features/120fps/` only as a short page that redirects intent to the picture quality page, or drop it." Add redirect stub `/features/120fps/` -> `/features/sharp-text/`. |
| `/use-iphone-as-keyboard-for-mac/` | `ACTION-PLAN.md` 2j L358 | BUILT | `use-iphone-as-keyboard-for-mac/index.html` -> `https://usetraversal.app/use-iphone-as-keyboard-for-mac/` |
| `/use-iphone-as-mouse-for-mac/` | `ACTION-PLAN.md` 2j L359, 2e L249 | BUILT | `use-iphone-as-mouse-for-mac/index.html` -> `https://usetraversal.app/use-iphone-as-mouse-for-mac/` (includes folded Trackpad Mode + Right click sections) |
| `/right-click-on-a-mac-from-an-iphone/` | `long-tail-map.md` #17, overridden by `ACTION-PLAN.md` 2j L364 | FOLDED | Quote (`ACTION-PLAN.md` L364): "Sections, not pages: ... right click (one gesture, and five of seven results answer a different question)." Folded into `/use-iphone-as-mouse-for-mac/` and `/control-mac-from-iphone/`; add redirect stub -> `/use-iphone-as-mouse-for-mac/`. |
| `/mac-keyboard-shortcuts-on-iphone/` | `long-tail-map.md` #14 L282 | BUILT | `mac-keyboard-shortcuts-on-iphone/index.html` -> `https://usetraversal.app/mac-keyboard-shortcuts-on-iphone/` |
| `/use-a-hardware-keyboard-with-your-ipad/` | `long-tail-map.md` #15 L283 | BUILT | `use-a-hardware-keyboard-with-your-ipad/index.html` -> `https://usetraversal.app/use-a-hardware-keyboard-with-your-ipad/` |
| `/use-a-mouse-with-your-ipad/` | `long-tail-map.md` #18 L286 | BUILT | `use-a-mouse-with-your-ipad/index.html` -> `https://usetraversal.app/use-a-mouse-with-your-ipad/` |
| `/mac-dock-on-iphone/` | `long-tail-map.md` #12 L280 | BUILT | `mac-dock-on-iphone/index.html` -> `https://usetraversal.app/mac-dock-on-iphone/` |
| `/mac-app-search-from-iphone/` | `long-tail-map.md` #16 L284 | BUILT | `mac-app-search-from-iphone/index.html` -> `https://usetraversal.app/mac-app-search-from-iphone/` |
| `/mac-spaces-from-iphone/` | `long-tail-map.md` #13 L281 | BUILT | `mac-spaces-from-iphone/index.html` -> `https://usetraversal.app/mac-spaces-from-iphone/` |
| `/copy-paste-between-mac-and-iphone/` | `long-tail-map.md` #10 L278, `ai-search/notes.md` L23 | BUILT | `copy-paste-between-mac-and-iphone/index.html` -> `https://usetraversal.app/copy-paste-between-mac-and-iphone/` |
| `/hear-mac-sound-on-iphone/` | `long-tail-map.md` #11 L279 | BUILT | `hear-mac-sound-on-iphone/index.html` -> `https://usetraversal.app/hear-mac-sound-on-iphone/` |
| `/end-to-end-encrypted-remote-desktop/` | `ACTION-PLAN.md` 2e L250, 2i L351, `ai-search/notes.md` L25 | BUILT | `end-to-end-encrypted-remote-desktop/index.html` -> `https://usetraversal.app/end-to-end-encrypted-remote-desktop/` |
| `/remote-desktop-file-transfer-mac/` | `ACTION-PLAN.md` 2e L250, `ai-search/notes.md` L26 | BUILT | `remote-desktop-file-transfer-mac/index.html` -> `https://usetraversal.app/remote-desktop-file-transfer-mac/` |
| `/help-a-parent-with-their-mac-remotely/` | `ACTION-PLAN.md` #7, `blog-calendar.md` #11 | BUILT | `help-a-parent-with-their-mac-remotely/index.html` -> `https://usetraversal.app/help-a-parent-with-their-mac-remotely/` |
| `/use-cases/help-a-parent-with-their-mac/` & `/use-cases/help-a-parent-with-their-mac-remotely/` | `long-tail-map.md` #31 L299, `pages.md` Round 8 #20 L584 | BUILT UNDER ANOTHER URL | Built at `/help-a-parent-with-their-mac-remotely/`; add canonical redirect stubs at both `/use-cases/help-a-parent-with-their-mac/` and `/use-cases/help-a-parent-with-their-mac-remotely/` -> `/help-a-parent-with-their-mac-remotely/`. |
| `/use-cases/code-on-a-mac-from-an-ipad/` | `long-tail-map.md` #7 L275, `blog-calendar.md` #9 | BUILT | `use-cases/code-on-a-mac-from-an-ipad/index.html` -> `https://usetraversal.app/use-cases/code-on-a-mac-from-an-ipad/` |
| `/use-cases/check-a-render-from-your-phone/` | `long-tail-map.md` #28 L296 | BUILT | `use-cases/check-a-render-from-your-phone/index.html` -> `https://usetraversal.app/use-cases/check-a-render-from-your-phone/` |
| `/use-cases/present-from-your-mac/` | `long-tail-map.md` #30 L298 | BUILT | `use-cases/present-from-your-mac/index.html` -> `https://usetraversal.app/use-cases/present-from-your-mac/` |
| `/remote-desktop-for-photo-and-video-work/` | `long-tail-map.md` #29 L297 | BUILT | `remote-desktop-for-photo-and-video-work/index.html` -> `https://usetraversal.app/remote-desktop-for-photo-and-video-work/` |
| `/remote-desktop-for-designers-mac/` | `ACTION-PLAN.md` 2j L362 (unlocked by Apple M4 Max HEVC 4:4:4 vs 4:2:0 encoder test) | BUILT | `remote-desktop-for-designers-mac/index.html` -> `https://usetraversal.app/remote-desktop-for-designers-mac/` |
| `/remote-desktop-for-developers-mac/` | `ACTION-PLAN.md` L385 | BUILT | `remote-desktop-for-developers-mac/index.html` -> `https://usetraversal.app/remote-desktop-for-developers-mac/` |
| `/remote-desktop-for-students-mac/` | `ACTION-PLAN.md` L385 | BUILT | `remote-desktop-for-students-mac/index.html` -> `https://usetraversal.app/remote-desktop-for-students-mac/` |
| `/mac-remote-desktop-latency/` | `ACTION-PLAN.md` L385, `STATE.md` L290 | BLOCKED ON A MEASUREMENT | Requires a real, reproducible glass-to-glass / keypress-to-character input latency measurement on named Mac + iPhone/iPad hardware across 6 network rows (Ethernet-to-Wi-Fi, Wi-Fi-to-Wi-Fi, 5G Tailscale, 4G LTE Tailscale, hotspot, cross-region). Do not invent numbers. |
| `/remote-desktop-data-usage/` | `long-tail-map.md` #19 L287, `ACTION-PLAN.md` 2f #3 | BLOCKED ON A MEASUREMENT | Requires real measured megabytes per hour over 5G/LTE at named resolution, frame rate and workload (static vs scrolling vs video). Do not invent numbers. |
| `/features/multiple-monitors/` | `long-tail-map.md` L182-190, L255 | REFUSED BY THE PLAN | Quote (`long-tail-map.md` L255): "`keywords/MASTER.md` sends 10 keywords to `/features/multiple-monitors/`. That page cannot honestly exist." |
| `/features/wake/` | `long-tail-map.md` L212 | REFUSED BY THE PLAN | Quote (`long-tail-map.md` L212): "Do not build `/features/wake/`." |
| `/features/clipboard/` (as file-transfer target) | `long-tail-map.md` L256 | REFUSED BY THE PLAN / BUILT UNDER ANOTHER URL | Quote (`long-tail-map.md` L256): "Clipboard is not file transfer." Text + image clipboard is built at `/copy-paste-between-mac-and-iphone/`; file transfer refusal/trust page is built at `/remote-desktop-file-transfer-mac/`. |

---

## 6. Problems & Troubleshooting Cluster (`ACTION-PLAN.md` 2b, 2e, 2g; `clusters.md` L41-70; `long-tail-map.md` Cluster 8)

| Planned URL / Item | Plan source | Baseline status (at `e1d298e`) | File / Live URL / Plan quote |
|---|---|---|---|
| `/problems/mac-screen-sharing-not-working/` | `ACTION-PLAN.md` #4, `pages.md` Round 8 #7 | BUILT | `problems/mac-screen-sharing-not-working/index.html` -> `https://usetraversal.app/problems/mac-screen-sharing-not-working/` |
| `/problems/blurry-text-remote-desktop/` | `ACTION-PLAN.md` #10, `pages.md` Round 5 & Round 8 #8 | BUILT | `problems/blurry-text-remote-desktop/index.html` -> `https://usetraversal.app/problems/blurry-text-remote-desktop/` |
| `/problems/screen-recording-permission-mac/` | `pages.md` Round 8 #9, `long-tail-map.md` #22 | BUILT | `problems/screen-recording-permission-mac/index.html` -> `https://usetraversal.app/problems/screen-recording-permission-mac/` |
| `/accessibility-permission-mac/` | `long-tail-map.md` #25 L293 | BUILT | `accessibility-permission-mac/index.html` -> `https://usetraversal.app/accessibility-permission-mac/` |
| `/problems/mac-remote-desktop-cant-connect/` | `pages.md` Round 8 #10, `ACTION-PLAN.md` L199 | BUILT | `problems/mac-remote-desktop-cant-connect/index.html` -> `https://usetraversal.app/problems/mac-remote-desktop-cant-connect/` |
| `/problems/mac-going-to-sleep/` | `ACTION-PLAN.md` 2f #4, `long-tail-map.md` #4 | BUILT | `problems/mac-going-to-sleep/index.html` -> `https://usetraversal.app/problems/mac-going-to-sleep/` |
| `/problems/remote-desktop-without-commercial-use-detection/` | `ACTION-PLAN.md` 2g L270, `pages.md` Round 14 L770-797 | BUILT | `problems/remote-desktop-without-commercial-use-detection/index.html` -> `https://usetraversal.app/problems/remote-desktop-without-commercial-use-detection/` |
| `/remote-desktop-lag-on-wifi/` | `long-tail-map.md` #24 L292, `blog-calendar.md` #2 | BUILT | `remote-desktop-lag-on-wifi/index.html` -> `https://usetraversal.app/remote-desktop-lag-on-wifi/` |
| `/problems/blurry-text/`, `/problems/cant-connect/`, `/problems/lag/`, `/problems/permissions/`, `/problems/screen-sharing-not-working/` | Earlier slug names in `clusters.md` L56-65 & `blog-calendar.md` L17, L27, L37 | BUILT UNDER ANOTHER URL | Renamed in Rounds 4-8 to the canonical Mac slugs above; add redirect stubs so earlier links never 404. |
| `/problems/trackpad-mode/` | `ACTION-PLAN.md` 2e L249, `ai-search/notes.md` L24 | FOLDED | Quote (`ACTION-PLAN.md` L249): "`/problems/trackpad-mode/` should not be built as a standalone page. ... Fold 500 to 700 words into the trackpad use case instead." Folded into `use-iphone-as-mouse-for-mac/index.html`. |
| `/problems/no-sound/` (`remote desktop audio not working`) | `clusters.md` L53, dropped by `ACTION-PLAN.md` 2b L194 | REFUSED BY THE PLAN | Quote (`ACTION-PLAN.md` L194): "`remote desktop audio not working`: 8 of 8 results Windows. No Mac result anywhere. Drop." (Mac audio guide is built at `/hear-mac-sound-on-iphone/`.) |
| `/problems/black-screen/` (`remote desktop black screen`) | `clusters.md` L59, `blog-calendar.md` #13, dropped by `ACTION-PLAN.md` 2b L195 | REFUSED BY THE PLAN | Quote (`ACTION-PLAN.md` L195): "`remote desktop black screen`: 7 of 7 Windows. Drop." (Mac black-screen symptom is covered inside `/problems/mac-screen-sharing-not-working/` and `/problems/screen-recording-permission-mac/`.) |
| `/problems/resolution/` & `/problems/quality-settings/` (`remote desktop low resolution`) | `clusters.md` L54, L68, dropped by `ACTION-PLAN.md` 2b L196 | FOLDED / REFUSED BY THE PLAN | Quote (`ACTION-PLAN.md` L196): "`remote desktop low resolution`: 8 of 8 Windows. Drop as standalone, fold the Retina material into blurry text." Folded into `problems/blurry-text-remote-desktop/index.html`. |
| `remote desktop full screen` | `ACTION-PLAN.md` 2b L197, `BLOCKED.md` L41 | REFUSED BY THE PLAN | Quote (`ACTION-PLAN.md` L197): "`remote desktop full screen`: 7 of 8 Windows. ... Drop as written." |
| `/problems/cursor/`, `/problems/disconnects/`, `/problems/frozen/` | `clusters.md` L57, L64, L66, dropped in Round 4 (`ACTION-PLAN.md` L200) | REFUSED BY THE PLAN | Quote (`ACTION-PLAN.md` L200): "Already dropped in round 4: `remote desktop cursor problem`, `remote desktop disconnects mac`, `remote desktop frozen mac`." |
| `/problems/keyboard/`, `/problems/mouse/`, `/problems/clipboard/` | `clusters.md` L61, L62, L67, pruned by Round 5 (`ACTION-PLAN.md` L199, `clusters.md` L47) | FOLDED / REFUSED BY THE PLAN | Quote (`ACTION-PLAN.md` L199): "The problem cluster is worth about four pages, not sixteen." Mac keyboard, mouse and clipboard troubleshooting live in `/use-iphone-as-keyboard-for-mac/`, `/use-iphone-as-mouse-for-mac/` and `/copy-paste-between-mac-and-iphone/`. |

---

## 7. Blog Calendar (`content-plan/blog-calendar.md`, 15 posts)

| # | Post title | Baseline status (at `e1d298e`) | Mapping / Plan status |
|---|---|---|---|
| 1 | How to stop your Mac going to sleep when you are away | BUILT | `problems/mac-going-to-sleep/index.html` |
| 2 | Why your Mac remote desktop is slow, and what actually fixes it | BUILT | `remote-desktop-lag-on-wifi/index.html` |
| 3 | Blurry text in remote desktop: why it happens and how to fix it | BUILT | `problems/blurry-text-remote-desktop/index.html` |
| 4 | Can you control a Mac from an iPhone with no account at all? | BUILT | `remote-desktop-without-account/index.html` |
| 5 | The Mac mini headless setup that actually works | BUILT | `headless-mac/index.html` & `mac-mini-remote-desktop/index.html` |
| 6 | Jump Desktop vs Screens 5, from someone who only has a Mac and an iPhone | MISSING | Build `/jump-desktop-vs-screens-5/`. |
| 7 | The best remote desktop app for the iPhone Duo | BUILT | `control-mac-from-iphone-duo/index.html` |
| 8 | Tailscale or a relay server: how your screen actually travels | BUILT | `remote-desktop-over-tailscale/index.html` & `remote-desktop-without-port-forwarding/index.html` & `end-to-end-encrypted-remote-desktop/index.html` |
| 9 | Using your Mac from an iPad as a laptop replacement | BUILT | `use-cases/code-on-a-mac-from-an-ipad/index.html` & `control-mac-from-ipad/index.html` |
| 10 | Remote desktop on cellular: what to expect and when to wait for Wi-Fi | BUILT | `remote-desktop-on-cellular/index.html` |
| 11 | How to help a parent with their Mac from your phone | BUILT | `help-a-parent-with-their-mac-remotely/index.html` |
| 12 | What 120 frames a second actually changes on a phone | BUILT | `features/sharp-text/index.html` (plus redirect `/features/120fps/` -> `/features/sharp-text/`) |
| 13 | What is actually happening when remote desktop shows a black screen | REFUSED BY THE PLAN | Dropped by Round 5 Google re-read (`ACTION-PLAN.md` L195: 7 of 7 Windows). |
| 14 | Every way to reach a Mac from another device, ranked by effort | MISSING | Build `/access-mac-remotely/`. |
| 15 | Remote desktop for Mac: what changed in 2026 | MISSING | Build `/remote-desktop-for-mac-2026/`. |

---

## 8. Deferred Later-Round Clusters (To Build Now Where Facts/Official Docs Are Verified)

### 8A. Per-App Mac Keyboard Shortcuts (`/shortcuts/*`, `content-plan/pages.md` L354-358)

Quote (`content-plan/pages.md` L358): "Proposed for Traversal, in a later round: `/shortcuts/photoshop/`, `/shortcuts/xcode/`, `/shortcuts/final-cut-pro/`, `/shortcuts/blender/` and so on, 12 to 24 pages. Each needs the real shortcut list for that app, which must come from that app's own documentation, not from memory."

| Planned URL | Baseline status (at `e1d298e`) | Plan for Step 2 |
|---|---|---|
| `/shortcuts/` (hub) | DEFERRED BY THE PLAN TO A LATER ROUND | Build hub linking all verified Mac app shortcut guides + `/mac-keyboard-shortcuts-on-iphone/`. |
| `/shortcuts/xcode/` | DEFERRED BY THE PLAN TO A LATER ROUND | Verify shortcuts from Apple Developer / Xcode Help docs and build. |
| `/shortcuts/photoshop/` | DEFERRED BY THE PLAN TO A LATER ROUND | Verify shortcuts from Adobe HelpX Photoshop macOS docs and build. |
| `/shortcuts/final-cut-pro/` | DEFERRED BY THE PLAN TO A LATER ROUND | Verify shortcuts from Apple Support Final Cut Pro User Guide and build. |
| `/shortcuts/blender/` | DEFERRED BY THE PLAN TO A LATER ROUND | Verify shortcuts from Blender Manual docs and build. |
| `/shortcuts/vscode/` | DEFERRED BY THE PLAN TO A LATER ROUND | Verify shortcuts from Visual Studio Code macOS keybindings docs and build. |
| `/shortcuts/figma/` | DEFERRED BY THE PLAN TO A LATER ROUND | Verify shortcuts from Figma Help Center macOS shortcuts docs and build. |
| `/shortcuts/logic-pro/` | DEFERRED BY THE PLAN TO A LATER ROUND | Verify shortcuts from Apple Support Logic Pro User Guide and build. |
| `/shortcuts/lightroom/` | DEFERRED BY THE PLAN TO A LATER ROUND | Verify shortcuts from Adobe HelpX Lightroom Classic macOS docs and build. |
| `/shortcuts/davinci-resolve/` | DEFERRED BY THE PLAN TO A LATER ROUND | Verify shortcuts from Blackmagic Design DaVinci Resolve docs and build. |
| `/shortcuts/terminal/` | DEFERRED BY THE PLAN TO A LATER ROUND | Verify shortcuts from Apple Support Terminal User Guide and build. |
| `/shortcuts/finder/` | DEFERRED BY THE PLAN TO A LATER ROUND | Verify shortcuts from Apple Support macOS keyboard shortcuts docs and build. |
| `/shortcuts/safari/` | DEFERRED BY THE PLAN TO A LATER ROUND | Verify shortcuts from Apple Support Safari User Guide and build. |

### 8B. Spanish Cluster (`/es/*`, `ACTION-PLAN.md` 5b L517-519, `keywords/spanish.md` L166-206)

Quote (`ACTION-PLAN.md` L517-519): "Spanish is worth doing next quarter, as four pages, not a translation. ... The four pages, in an `/es/` tree: `/es/controlar-mac-desde-iphone/`, `/es/controlar-mac-desde-ipad/`, `/es/escritorio-remoto-mac/` as the pillar, and `/es/escritorio-remoto-sin-cuenta/` for the no account position."

| Planned URL | Baseline status (at `e1d298e`) | Plan for Step 2 |
|---|---|---|
| `/es/` (Spanish hub) | DEFERRED BY THE PLAN TO A LATER ROUND | Build Spanish landing hub linking all four Spanish pages + English link. |
| `/es/controlar-mac-desde-iphone/` | DEFERRED BY THE PLAN TO A LATER ROUND | Build native-quality Spanish guide (paired via `hreflang` with `/control-mac-from-iphone/`). |
| `/es/controlar-mac-desde-ipad/` | DEFERRED BY THE PLAN TO A LATER ROUND | Build native-quality Spanish guide including the `Controlar un Mac mini con iPad` section (`keywords/spanish.md` L170), paired via `hreflang` with `/control-mac-from-ipad/`. |
| `/es/escritorio-remoto-mac/` | DEFERRED BY THE PLAN TO A LATER ROUND | Build native-quality Spanish Mac pillar (paired via `hreflang` with `/remote-desktop-for-mac/`). |
| `/es/escritorio-remoto-sin-cuenta/` | DEFERRED BY THE PLAN TO A LATER ROUND | Build native-quality Spanish no-account guide (paired via `hreflang` with `/remote-desktop-without-account/`). |
| German (`/de/*`) | DEFERRED BY THE PLAN TO A LATER ROUND | Quote (`ACTION-PLAN.md` L521-523): "German is further away. ... Both passes need Google, either Google.de or Google.es, before they should be trusted." No German URL tree was briefed in the plan. |

---

## 9. Explicit Plan Refusals & FAQ-Only Answers (`long-tail-map.md` Section 3, `ACTION-PLAN.md` 2j L366, L387)

| Topic | Plan source | Status | Where handled |
|---|---|---|---|
| Second monitor / virtual display / extend desktop | `long-tail-map.md` L169-180, `ACTION-PLAN.md` L366 | REFUSED BY THE PLAN (50-80w refusal + links to OpenDisplay & Duet) | `iphone-mirroring-vs-remote-desktop/index.html`, `sidecar-for-iphone/index.html`, `control-mac-from-iphone/index.html`, `faq/index.html` |
| Multiple physical monitors | `long-tail-map.md` L182-190 | REFUSED BY THE PLAN (FAQ refusal + `/several-macs-one-app/` counterweight) | `several-macs-one-app/index.html`, `faq/index.html` |
| File transfer as a Traversal feature | `long-tail-map.md` L192-201, `ACTION-PLAN.md` L250 | REFUSED BY THE PLAN (trust page refusing in first 60 words) | `remote-desktop-file-transfer-mac/index.html`, `copy-paste-between-mac-and-iphone/index.html`, `faq/index.html` |
| Wake a sleeping Mac / Wake on LAN as a Traversal feature | `long-tail-map.md` L203-212, `ACTION-PLAN.md` L386 | REFUSED BY THE PLAN (settings guide + Wake on LAN H2, no wake claim) | `problems/mac-going-to-sleep/index.html`, `faq/index.html` |
| Windows / Linux host, Android / Chromebook / browser client | `long-tail-map.md` L214-224, `ACTION-PLAN.md` L387 | REFUSED BY THE PLAN (FAQ refusals) | `faq/index.html`, `control-mac-from-iphone/index.html`, `compare/index.html` |
| Apple Watch client | `ACTION-PLAN.md` L387 | REFUSED BY THE PLAN (60w FAQ refusal) | `faq/index.html` |
| Two concurrent users on one Mac | `ACTION-PLAN.md` L387 | REFUSED BY THE PLAN (60w FAQ refusal) | `faq/index.html` |
| Microphone input, Apple Pencil, game controllers, remote printing, session recording, lock-screen bypass, off-grid without internet | `long-tail-map.md` L231-239, `clusters.md` L136 | REFUSED BY THE PLAN | Stated plainly as limits on `/compare/`, `/faq/`, `/control-mac-from-ipad/`, `/remote-desktop-for-designers-mac/` |

---

## 10. Site Audit, AI Search, Links & Marketing Recommendations

| Recommendation | Source | Status | Implementing file / Note |
|---|---|---|---|
| Audit F1: Expand from 3 pages to full cluster | `site-audit/usetraversal-app.md` L13-33 | BUILT (expanding further in Step 2) | All hubs/pages + `sitemap.xml` |
| Audit F2: Meta descriptions <= 155 chars on `/`, `/control-mac-from-iphone/`, `/faq/` | `site-audit` L35-48 | BUILT | `index.html`, `control-mac-from-iphone/index.html`, `faq/index.html` (and every new page) |
| Audit F3: Keyword H2 above the fold & head term on home | `site-audit` L49-56 | BUILT | `index.html` (`.film-kicker` + `.film-sub` H2) |
| Audit F4: Contextual body links from home to guide and FAQ | `site-audit` L57-62 | BUILT | `index.html` |
| Audit F5: Remove 3 empty `<h2>` elements on home | `site-audit` L63-68 | BUILT | `index.html` (verified zero empty H2s) |
| Audit F6: Home `og:title` carries category | `site-audit` L69-74 | BUILT | `index.html` |
| Audit F7: Mobile body text >= 16px | `site-audit` L75-80 | BUILT | `assets/v5d/site.css` |
| Audit F8: Avoid 925 KB autoplay video blocking LCP | `site-audit` L81-88 | BUILT | v5d `index.html` uses lightweight WebP frames/posters (no `<video>`) |
| Audit F9: Expand FAQ answers to 40-80 words | `site-audit` L89-94 | BUILT | `faq/index.html` |
| Audit F10: Keep `robots.txt` welcoming AI crawlers and sync `llms.txt` | `site-audit` L95-98 | BUILT (updating in Step 2) | `robots.txt`, `llms.txt` |
| Audit F11: Add `Offer` prices, `sameAs`, `disambiguatingDescription`, `SoftwareApplication` on every page | `site-audit` L99-112, `ACTION-PLAN.md` 4b L458, `ai-search/notes.md` L7-11, L188 | BUILT (applied to all new pages too) | All production HTML pages |
| Audit F12: Technical housekeeping (`lang`, canonical, width/height, no overflow) | `site-audit` L113-124 | BUILT | All production HTML pages |
| Audit F13: Live App Store link returns HTTP 404 while v1.0 in review | `site-audit` L149-165 | OFF-SITE / OWNER ACTION | Tracked in `SEO-OPEN.md` |
| AI Search: `/compare/` built as extractable source table + limits line + printed URLs + checked date | `ai-search/notes.md` L65-70, `ACTION-PLAN.md` #3 | BUILT | `compare/index.html` |
| AI Search: "Verified <date>" line under comparison tables (copied from Scry) | `ACTION-PLAN.md` 4d L493, `pages.md` L746 | BUILT | All comparison & pricing pages |
| AI Search / Ads: Explicit no-free-tier / no-free-trial risk paragraph on comparison pages & `/remote-desktop-one-time-purchase/` (updated for NO DEMO release policy) | `pages.md` L736-743, `marketing/ADS.md` L50-54, owner NO-DEMO directive | BUILT | All comparison, pricing & alternative pages |
| Positioning: "Does Traversal need an app on my Mac?" FAQ & "Install on Mac" compare row | `ACTION-PLAN.md` L505 | BUILT | `faq/index.html`, `compare/index.html`, `control-mac-from-iphone/index.html` |
| Viral / Comparisons: Note dead vendor social channels where relevant (Jump Desktop YouTube inactive 6 yrs, Edovia X inactive since 2022) | `marketing/VIRAL.md` L156-173, `ACTION-PLAN.md` L419 | BUILT (reinforce on new comparison pages) | `jump-desktop-alternative/index.html`, `screens-5-alternative/index.html`, `/jump-desktop-vs-screens-5/` |
| Off-site: 60-90s 4:4:4 vs 4:2:0 YouTube demo video, iPhone Duo & headless Mac mini videos | `ACTION-PLAN.md` 2c, `marketing/VIRAL.md` L167-236 | OFF-SITE / OWNER ACTION | Logged in `SEO-OPEN.md` |
| Off-site: AlternativeTo listing, 9to5Mac Indie App Spotlight, Tailscale blog feature, Poket PC roundup, Reddit/HN participation | `links/opportunities.md`, `ACTION-PLAN.md` L529 | OFF-SITE / OWNER ACTION | Logged in `SEO-OPEN.md` |
| Off-site: Paid search / Black Friday / YouTube sponsorship ideas | `marketing/ADS.md` L87-110 | OFF-SITE / OWNER ACTION | Logged in `SEO-OPEN.md` |
| Operational: 24-hour response rule & `WATCH.md` daily/weekly checks | `ACTION-PLAN.md` 2d, `pages.md` L620-631, `WATCH.md` | OFF-SITE / OWNER ACTION | Logged in `SEO-OPEN.md` |
