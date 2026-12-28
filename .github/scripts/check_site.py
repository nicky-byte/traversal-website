"""Offline GitHub Pages checks. Run python3 .github/scripts/check_site.py (needs beautifulsoup4)."""

import csv
import hashlib
import json
import os
import re
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict
from datetime import datetime
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path
from urllib.parse import parse_qsl, unquote, urljoin, urlsplit
from urllib.robotparser import RobotFileParser

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[2]
SITE = "https://usetraversal.app"
PROFILE = "/author/calota-cristiana/"
AUTHOR = "Calotă Cristiana"
# Readable and linked, but kept out of search results, the sitemap and llms.txt.
UNLISTED = {"/blog/"} | {f"/shortcuts/{app}/" for app in
                         ("blender", "figma", "finder", "lightroom", "logic-pro", "photoshop", "safari")}
errors = []


def check(ok, path, message):
    if not ok:
        errors.append(f"{path}: {message}")


def site_files():
    """Stay out of the owner-managed draft tree, including during validation."""
    for folder, dirs, names in os.walk(ROOT):
        dirs[:] = [d for d in dirs if not d.startswith(".") and d != "node_modules"
                   and Path(folder, d) != ROOT / "v"]
        for name in names:
            yield Path(folder, name)


def load_pages(files):
    pages = {}
    redirects = {}
    for file in sorted(f for f in files if f.suffix == ".html"):
        relative = file.relative_to(ROOT)
        path = re.sub(r"/index\.html$", "/", "/" + relative.as_posix())
        doc = BeautifulSoup(file.read_bytes(), "html.parser", from_encoding="utf-8")
        hidden = any("noindex" in tag.get("content", "").lower()
                     for tag in doc.select('meta[name="robots"], meta[name="googlebot"]'))
        refresh = doc.select('meta[http-equiv="refresh" i]')
        # A redirect page must not be noindex: Google reads the instant refresh as a permanent redirect.
        check(hidden == (path == "/404.html" or path in UNLISTED), path, "unexpected robots indexing policy")
        if refresh:
            match = re.fullmatch(r"0;\s*url=(.+)", refresh[0].get("content", ""), re.I)
            check(match and len(refresh) == 1, path, "expected one immediate redirect")
            redirects[path] = urljoin(SITE + path, match[1]) if match else ""
        pages[path] = doc
    return pages, redirects


def is_author(person):
    return (isinstance(person, dict) and person.get("@type") == "Person"
            and person.get("name") == AUTHOR and person.get("url") == SITE + PROFILE)


def is_profile_timestamp(value):
    if not isinstance(value, str) or "T" not in value:
        return False
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00")).tzinfo is not None
    except ValueError:
        return False


def check_breadcrumbs(path, doc, nodes):
    if path == "/":
        return
    trails = doc.select("main nav.crumbs[aria-label]")
    lists = [n for n in nodes if n["@type"] == "BreadcrumbList"]
    if len(trails) != 1 or len(lists) != 1:
        check(False, path, "expected one breadcrumb trail and BreadcrumbList")
        return
    current = trails[0].select('[aria-current="page"]')
    check(len(current) == 1, path, "missing or duplicated current breadcrumb")
    items = trails[0].select("a[href], [aria-current=page]")
    expected = [(i, t.get_text(" ", strip=True), urljoin(SITE + path, t.get("href", "")))
                for i, t in enumerate(items, start=1)]
    graph = [(t.get("position"), t.get("name"), t.get("item"))
             for t in lists[0].get("itemListElement", [])]
    check(graph == expected and graph and graph[-1][2] == SITE + path,
          path, "structured breadcrumbs differ from the visible trail")


def check_schema(path, doc, lastmod, unlisted=False):
    nodes = []
    for script in doc.select('script[type="application/ld+json"]'):
        try:
            data = json.loads(script.string or "")
        except ValueError as exc:
            check(False, path, f"invalid JSON-LD ({exc})")
            continue
        if not isinstance(data, dict) or data.get("@context") != "https://schema.org":
            check(False, path, "missing schema.org context")
            continue
        graph = data.get("@graph", [data])
        if not isinstance(graph, list) or not all(isinstance(n, dict) and n.get("@type") for n in graph):
            check(False, path, "invalid JSON-LD graph")
            continue
        nodes.extend(graph)
    check(nodes, path, "missing structured data")
    check_breadcrumbs(path, doc, nodes)
    if path == PROFILE:
        profiles = [n for n in nodes if n["@type"] == "ProfilePage"]
        check(len(profiles) == 1 and is_author(profiles[0].get("mainEntity")),
              path, "expected one author profile")
        for profile in profiles:
            check(is_profile_timestamp(profile.get("dateCreated")), path,
                  "profile dateCreated needs an ISO 8601 timestamp with a time zone")
    articles = [n for n in nodes if n["@type"] in ("Article", "BlogPosting")]
    if doc.select_one('meta[property="og:type"][content="article"]') or articles:
        check(len(articles) == 1, path, "expected one Article or BlogPosting")
        check(any(a.get_text(strip=True) == AUTHOR and not a.find_parent(attrs={"hidden": True})
                  for a in doc.select(f'main a[href="{PROFILE}"]:not([hidden])')),
              path, "missing linked byline in main content")
    for article in articles:
        check(is_author(article.get("author")), path, "incorrect article author")
        check(article.get("mainEntityOfPage") == SITE + path, path, "wrong article URL")
        check(doc.h1 and article.get("headline") == doc.h1.get_text(strip=True), path, "wrong headline")
        snippet = doc.select_one('meta[name="description"]')
        check(snippet and article.get("description") == snippet.get("content"),
              path, "article description differs from snippet")
        published = article.get("datePublished")
        modified = article.get("dateModified")
        dates = [t.get("datetime") for t in doc.select("main .meta-line time")]
        check(published and modified and dates[:1] == [published] and modified in dates
              and published <= modified and (unlisted or modified == lastmod),
              path, "check article, byline and sitemap dates")
        for attr, key, value in (("name", "author", AUTHOR), ("property", "article:author", SITE + PROFILE),
                                 ("property", "article:published_time", published),
                                 ("property", "article:modified_time", modified)):
            tags = doc.select(f'meta[{attr}="{key}"]')
            check([tag.get("content") for tag in tags] == [value], path, f"wrong {key}")
    for node in nodes:
        if node["@type"] in ("WebPage", "FAQPage") and node.get("dateModified"):
            updated = doc.select_one("main .meta-line time[datetime]")
            modified = node["dateModified"]
            check((not updated or updated["datetime"] == modified) and (unlisted or modified == lastmod),
                  path, "check page, visible update and sitemap dates")
        if node["@type"] == "FAQPage":
            visible = " ".join(doc.main.get_text().split())
            for entry in node.get("mainEntity", []):
                for content in (entry.get("name"), entry.get("acceptedAnswer", {}).get("text")):
                    check(content and " ".join(content.split()) in visible, path, "FAQ differs from page")
    return nodes


def check_reader(path, doc, nodes):
    if "reader" in doc.body.get("class", []):
        links = [a.get("href") for a in doc.select(".chapter-nav a")]
        chapters = [h.get("id") for h in doc.select(".prose > h2")]
        check(links and len(set(links)) == len(links)
              and all(key and "#" + key in links for key in chapters),
              path, "article outline is incomplete or duplicated")
        check(doc.select_one('.nav-download[href="https://apps.apple.com/app/traversal-remote-desktop/id6841458541?pt=128889497&ct=website&mt=8"]'),
              path, "missing App Store link")
    for figure in doc.select("figure.walkthrough, figure.lesson"):
        caption = figure.find("figcaption")
        check(caption and caption.get_text(strip=True), path, "missing tutorial caption")
        for image in figure.select("img"):
            check(image.get("alt", "").strip() and image.get("width") and image.get("height"),
                  path, "tutorial image needs alternative text and dimensions")
    for video in doc.select("figure.lesson video"):
        check(video.has_attr("controls") and video.has_attr("playsinline")
              and not video.has_attr("autoplay") and video.get("poster")
              and video.get("aria-label") and video.get("src"), path, "check video controls and poster")
        metadata = [n.get("video") for n in nodes if n["@type"] == "Article"]
        check(any(isinstance(v, dict) and v.get("@type") == "VideoObject"
                  and v.get("contentUrl") == SITE + video.get("src", "")
                  and v.get("thumbnailUrl") == SITE + video.get("poster", "")
                  for v in metadata), path, "article video differs from structured data")


def check_measurements(pages):
    """Keep the downloadable data, article tables and calculator in agreement."""
    data = ROOT / "assets/data/traversal-data-usage.csv"
    with data.open(newline="") as stream:
        runs = list(csv.DictReader(stream))
    calc = pages["/tools/remote-desktop-data-calculator/"]
    script = "\n".join(tag.string or "" for tag in calc.find_all("script"))
    keys = {"idle desktop": "idle", "static reading": "reading", "coding/typing": "typing",
            "active scrolling": "scroll", "video playback": "video"}
    profiles = {"away": "420", "home": "444"}
    counts = {(r["profile"], r["workload"]): r for r in runs}
    check(len(runs) == len(counts) == len(profiles) * len(keys), data.name, "wrong set of runs")
    article = pages["/remote-desktop-data-usage/"]
    tables = article.select("table")
    check(len(tables) == len(profiles), data.name, "expected both profile tables")
    for profile, table in zip(profiles, tables):
        body = table.select("tbody tr")
        check(len(body) == len(keys), data.name, f"missing {profile} workloads")
        for task, row in zip(keys, body):
            run = counts.get((profile, task))
            if not run:
                check(False, data.name, f"missing {profile} {task}")
                continue
            media, control, total, seconds = (int(run[k]) for k in
                                             ("media_bytes", "control_bytes", "total_bytes", "duration_seconds"))
            check(total == media + control, data.name, f"unexpected total for {profile} {task}")
            chroma = profiles[profile]
            check(run["hevc_chroma"] == chroma and
                  re.search(rf'"{chroma}":\s*\{{[^}}]*\b{keys[task]}:\s*{media}\b', script)
                  and f"var CONTROL = {control};" in script and f"var DURATION = {seconds};" in script,
                  data.name, f"calculator and CSV disagree for {profile} {task}")
            hourly = total * 3600 / seconds / 1e6
            label = f"{hourly:,.0f}" if hourly >= 1000 else f"{hourly:.1f}"
            check(label + " MB" in row.get_text(" ", strip=True), data.name,
                  f"article and CSV disagree for {profile} {task}")

    latency = ROOT / "assets/data/traversal-latency.csv"
    with latency.open(newline="") as stream:
        runs = list(csv.DictReader(stream))
    table = pages["/mac-remote-desktop-latency/"].find("table")
    body = table.select("tbody tr") if table else []
    check(len(runs) == len(body) == 4, latency.name, "expected four timing runs")
    for run, row in zip(runs, body):
        cells = row.find_all(["td", "th"])
        displayed = [s for c in cells[1:] for s in re.findall(r"(\d+\.\d+) ms", c.get_text())]
        fields = ("input_to_present_p50_ms", "input_to_present_p95_ms",
                  "interactive_capture_to_present_p50_ms", "interactive_capture_to_present_p95_ms",
                  "capture_to_decode_p50_ms")
        expected = [str(Decimal(run[k]).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP)) for k in fields]
        check(displayed == expected, latency.name,
              f"article and CSV disagree for {run['profile']} {run['workload']}")


def references(doc):
    for tag in doc.select("[href], [src], [poster]"):
        for attr in ("href", "src", "poster"):
            if tag.has_attr(attr):
                yield tag[attr], tag.name == "a" and "nofollow" not in tag.get("rel", [])
    for tag in doc.select("[srcset]"):
        for source in tag["srcset"].split(","):
            if source.strip():
                yield source.split()[0], False
    for tag in doc.select('meta[property="og:image"], meta[name="twitter:image"]'):
        yield tag.get("content", ""), False


def calculator_state(fragment, doc):
    """Validate shared results against the calculator's actual form fields."""
    pairs = parse_qsl(fragment, keep_blank_values=True)
    state = dict(pairs)
    custom = state.get("s") == "custom"
    selects = {"s": "screen", "c": "conn", "f": "fps", "t": "content", "k": "codec"}
    numbers = {"h": "hours", "n": "sessions", "p": "plan"}
    if custom:
        numbers.update(w="cw", y="ch")
    flags = {"o", "i"} if custom else {"o"}
    if len(pairs) != len(state) or set(state) != set(selects) | set(numbers) | flags:
        return False
    for key, name in selects.items():
        if state[key] not in {opt["value"] for opt in doc.select(f"#{name} option")}:
            return False
    for key, name in numbers.items():
        field = doc.select_one(f"#{name}")
        if not re.fullmatch(r"[0-9]{1,4}(?:\.[0-9]{1,2})?", state[key]):
            return False
        value = Decimal(state[key])
        low = Decimal(field["min"])
        if not low <= value <= Decimal(field["max"]) or (value - low) % Decimal(field["step"]):
            return False
    return all(state[key] in ("0", "1") for key in flags)


def main():
    files = list(site_files())
    pages, redirects = load_pages(files)
    public = set(pages) - set(redirects) - {"/404.html"}
    check(UNLISTED <= public, "site", "missing unlisted page")
    listable = public - UNLISTED
    check({"/", PROFILE, "/download/"} <= public and "/404.html" in pages, "site", "missing core page")
    check((ROOT / "CNAME").read_text().strip() == urlsplit(SITE).hostname, "CNAME", "wrong domain")
    robots = (ROOT / "robots.txt").read_text()
    rules = RobotFileParser()
    rules.parse(robots.splitlines())
    check(f"Sitemap: {SITE}/sitemap.xml" in robots and "Disallow: /v/" in robots.splitlines(),
          "robots.txt", "missing sitemap or draft exclusion")
    for agent in re.findall(r"^User-agent: (.+)$", robots, re.M):
        check(not rules.can_fetch(agent, "/v/") and rules.can_fetch(agent, "/guides/"),
              "robots.txt", f"incorrect draft or guide rule for {agent}")
    sitemap = ET.parse(ROOT / "sitemap.xml")
    urls = [loc.text for loc in sitemap.findall("{*}url/{*}loc")]
    lastmod = {url.findtext("{*}loc"): url.findtext("{*}lastmod") for url in sitemap.findall("{*}url")}
    check(len(urls) == len(set(urls)), "sitemap.xml", "duplicate loc")
    for url in set(urls).symmetric_difference(SITE + p for p in listable):
        check(False, "sitemap.xml", f"{url} {'unexpected' if url in urls else 'missing'}")

    assets = {"/" + f.relative_to(ROOT).as_posix() for f in files}
    directory = (ROOT / "llms.txt").read_text()
    listed = set(re.findall(rf"\({re.escape(SITE)}(/[^)\s]*)\)", directory))
    for path in listable - listed:
        check(False, "llms.txt", f"missing {path}")
    for path in listed - listable - assets:
        check(False, "llms.txt", f"broken link to {path}")
    ids = {p: {t["id"] for t in doc.select("[id]")} for p, doc in pages.items()}
    links = defaultdict(set)
    metadata = {}
    languages = {}
    downloads = set()
    for path, doc in pages.items():
        check(len(ids[path]) == len(doc.select("[id]")), path, "duplicate id")
        for ref, anchor in references(doc):
            url = urlsplit(urljoin(SITE + path, ref))
            if url.hostname != urlsplit(SITE).hostname:
                continue
            target = unquote(url.path)
            check(ref and (target in public or target == path or
                           (target in assets and not target.endswith(".html") and not target.startswith("/v/"))),
                  path, f"broken, draft or redirect link {ref!r}")
            if url.fragment and target in pages:
                valid = unquote(url.fragment) in ids[target]
                if not valid and target == "/tools/remote-desktop-data-calculator/":
                    valid = calculator_state(url.fragment, pages[target])
                check(valid, path, f"missing or invalid fragment in {ref}")
            if anchor:
                links[path].add(target)
                if target.endswith(".dmg"):
                    downloads.add(target)
        if path == "/404.html":
            continue
        canonical = redirects.get(path, SITE + path)
        check([t.get("href") for t in doc.select('link[rel="canonical"]')] == [canonical],
              path, f"expected canonical {canonical}")
        check([t.get("content") for t in doc.select('meta[property="og:url"]')] == [canonical],
              path, "wrong og:url")
        if path in redirects:
            target = urlsplit(canonical).path
            check(canonical == SITE + target and target in public and target in links[path],
                  path, "redirect needs a direct, linked canonical destination")
            continue
        check(rules.can_fetch("Googlebot", path), path, "Googlebot blocked by robots.txt")
        check(rules.can_fetch("OAI-SearchBot", path), path, "OAI-SearchBot blocked by robots.txt")
        for selector, og in (("title", "title"), ("h1", None), ('meta[name="description"]', "description")):
            tags = doc.select(selector)
            value = (tags[0].get("content") or tags[0].get_text(" ", strip=True)) if tags else ""
            check(len(tags) == 1 and value.strip(), path, f"expected one nonempty {selector}")
            if og:
                check([t.get("content") for t in doc.select(f'meta[property="og:{og}"]')] == [value],
                      path, f"missing or inconsistent og:{og}")
            key = (selector, " ".join(value.casefold().split()))
            previous = metadata.setdefault(key, path)
            check(previous == path, path, f"duplicate {selector} with {previous}")
        alternates = doc.select('link[rel="alternate"][hreflang]')
        languages[path] = {t["hreflang"]: t.get("href") for t in alternates}
        check(len(languages[path]) == len(alternates), path, "duplicate hreflang")
        nodes = check_schema(path, doc, lastmod.get(canonical), path in UNLISTED)
        check_reader(path, doc, nodes)
        if path == "/download/":
            host_downloads = {n.get("downloadUrl") for n in nodes if n.get("name") == "Traversal Host"}
            check(host_downloads == {SITE + d for d in links[path] if d.endswith(".dmg")},
                  path, "download URL differs from schema")

    for path, cluster in languages.items():
        if cluster:
            check(cluster.get(pages[path].html.get("lang")) == SITE + path, path, "missing self hreflang")
            for lang, href in cluster.items():
                target = urlsplit(href).path
                check(target in public and href == SITE + target and cluster == languages.get(target)
                      and (lang == "x-default" or lang == pages[target].html.get("lang")),
                      path, f"inconsistent hreflang {lang} for {href}")

    seen = set()
    pending = {"/"}
    while pending:
        path = pending.pop()
        seen.add(path)
        pending.update((links[path] & public) - seen)
    for path in public - seen:
        check(False, path, "unreachable by links from home")
    for path in public - links["/guides/"] - {"/guides/"}:
        check(False, path, "missing from guide directory")
    check("/guides/" in links["/"], "/", "guide directory must be linked from home")
    topics = pages["/guides/"].select(".contents a")
    grids = pages["/guides/"].select("main .card-grid")
    check(len(topics) == len(grids) and all(
        grid.find_previous_sibling().get("id") == topic["href"].removeprefix("#")
        for topic, grid in zip(topics, grids)
    ), "/guides/", "topic navigation and guide groups differ")

    check_measurements(pages)
    check(len(downloads) == 1, "/download/", "expected a single active Mac installer")
    for download in downloads & assets:
        digest = hashlib.sha256((ROOT / download[1:]).read_bytes()).hexdigest()
        check(download in links["/download/"] and digest in pages["/download/"].get_text(),
              "/download/", f"missing installer or SHA-256 mismatch for {download}")
    if errors:
        sys.exit("\n".join(sorted(set(errors))))
    print(f"OK: {len(listable)} public pages, {len(UNLISTED)} unlisted, {len(redirects)} redirects, {len(downloads)} installer")


if __name__ == "__main__":
    main()
