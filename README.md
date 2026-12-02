# Traversal website

The official site for Traversal, the iPhone and iPad app for using your own Mac.

- `index.html`: the page and all of its words
- `style.css`: the look (black, one blue #0A84FF, system type)
- `main.js`: the top bar, the scroll scene (Home to the Mac full screen), and the dust
- `dust.js`: the drifting dust over the hero photo
- `assets/media/`: real recordings and stills of the app showing a real Mac (never the demo desktop, never AI images)

When you change `style.css`, `main.js` or `dust.js`, also bump the `?v=` number next to it in `index.html`, or phones keep the old copy.

Commit to `main` and the live site updates in about a minute.
Help, privacy and terms pages live in the separate repo `nicky-byte/traversal-support`.

## Search and AI assistants
- Domain: https://usetraversal.app (DNS on Cloudflare, `CNAME` file here; all four GitHub A records + `www` CNAME, DNS only).
- `robots.txt` welcomes search engines and AI crawlers, hides `/v/` drafts (every draft also has `noindex`).
- `sitemap.xml` lists the real pages; add new pages there.
- `llms.txt` is the plain summary for AI assistants; keep its facts in sync with the site.
- Every page has a canonical URL and JSON-LD (home: MobileApplication + Organization; FAQ: FAQPage; guide: Article).
- The hex-named `.txt` file at the root is the IndexNow key (Bing, Yandex and others). After publishing changes, ping:
  `curl "https://api.indexnow.org/indexnow?url=https://usetraversal.app/&key=<key>"`
- Facts only: everything written must match the real app. No prices.
