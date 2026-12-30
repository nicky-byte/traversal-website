"""Offline GitHub Pages checks. Run python3 .github/scripts/check_site.py (needs beautifulsoup4)."""

import hashlib
import json
import os
import re
import sys
import xml.etree.ElementTree as ET
from collections import defaultdict
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from urllib.robotparser import RobotFileParser

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[2]
SITE = "https://usetraversal.app"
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
        check(hidden == (path == "/404.html"), path, "unexpected robots indexing policy")
        if refresh:
            match = re.fullmatch(r"0;\s*url=(.+)", refresh[0].get("content", ""), re.I)
            check(match and len(refresh) == 1, path, "expected one immediate redirect")
            redirects[path] = urljoin(SITE + path, match[1]) if match else ""
        pages[path] = doc
    return pages, redirects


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


def check_schema(path, doc, lastmod):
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
    for node in nodes:
        if node["@type"] in ("WebPage", "FAQPage") and node.get("dateModified"):
            updated = doc.select_one("main .meta-line time[datetime]")
            modified = node["dateModified"]
            check((not updated or updated["datetime"] == modified) and modified == lastmod,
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


def main():
    files = list(site_files())
    pages, redirects = load_pages(files)
    public = set(pages) - set(redirects) - {"/404.html"}
    check({"/", "/download/", "/support/", "/privacy/", "/terms/"} <= public and "/404.html" in pages, "site", "missing core page")
    check((ROOT / "CNAME").read_text().strip() == urlsplit(SITE).hostname, "CNAME", "wrong domain")
    robots = (ROOT / "robots.txt").read_text()
    rules = RobotFileParser()
    rules.parse(robots.splitlines())
    check(f"Sitemap: {SITE}/sitemap.xml" in robots and "Disallow: /v/" in robots.splitlines(),
          "robots.txt", "missing sitemap or draft exclusion")
    for agent in re.findall(r"^User-agent: (.+)$", robots, re.M):
        check(not rules.can_fetch(agent, "/v/") and rules.can_fetch(agent, "/support/"),
              "robots.txt", f"incorrect draft or page rule for {agent}")
    sitemap = ET.parse(ROOT / "sitemap.xml")
    urls = [loc.text for loc in sitemap.findall("{*}url/{*}loc")]
    lastmod = {url.findtext("{*}loc"): url.findtext("{*}lastmod") for url in sitemap.findall("{*}url")}
    check(len(urls) == len(set(urls)), "sitemap.xml", "duplicate loc")
    for url in set(urls).symmetric_difference(SITE + p for p in public):
        check(False, "sitemap.xml", f"{url} {'unexpected' if url in urls else 'missing'}")

    assets = {"/" + f.relative_to(ROOT).as_posix() for f in files}
    directory = (ROOT / "llms.txt").read_text()
    listed = set(re.findall(rf"\({re.escape(SITE)}(/[^)\s]*)\)", directory))
    for path in public - listed:
        check(False, "llms.txt", f"missing {path}")
    for path in listed - public - assets:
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
        nodes = check_schema(path, doc, lastmod.get(canonical))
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
    check(len(downloads) == 1, "/download/", "expected a single active Mac installer")
    for download in downloads & assets:
        digest = hashlib.sha256((ROOT / download[1:]).read_bytes()).hexdigest()
        check(download in links["/download/"] and digest in pages["/download/"].get_text(),
              "/download/", f"missing installer or SHA-256 mismatch for {download}")
    if errors:
        sys.exit("\n".join(sorted(set(errors))))
    print(f"OK: {len(public)} public pages, {len(redirects)} redirects, {len(downloads)} installer")


if __name__ == "__main__":
    main()
