"""Offline GitHub Pages checks. Run python3 .github/scripts/check_site.py (needs beautifulsoup4)."""

import hashlib
import json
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
PROFILE = "/author/calota-cristiana/"
AUTHOR = "Calotă Cristiana"
errors = []


def check(ok, path, message):
    if not ok:
        errors.append(f"{path}: {message}")


def load_pages():
    pages = {}
    redirects = {}
    for file in sorted(ROOT.rglob("*.html")):
        relative = file.relative_to(ROOT)
        if any(part.startswith(".") or part == "node_modules" for part in relative.parts):
            continue
        path = re.sub(r"/index\.html$", "/", "/" + relative.as_posix())
        doc = BeautifulSoup(file.read_bytes(), "html.parser", from_encoding="utf-8")
        hidden = any("noindex" in tag.get("content", "").lower()
                     for tag in doc.select('meta[name="robots"], meta[name="googlebot"]'))
        draft = path.startswith("/v/")
        refresh = doc.select('meta[http-equiv="refresh" i]')
        check(hidden == bool(draft or refresh or path == "/404.html"), path, "unexpected robots indexing policy")
        if draft:
            continue
        if refresh:
            match = re.fullmatch(r"0;\s*url=(.+)", refresh[0].get("content", ""), re.I)
            check(match and len(refresh) == 1, path, "expected one immediate redirect")
            redirects[path] = urljoin(SITE + path, match[1]) if match else ""
        pages[path] = doc
    return pages, redirects


def is_author(person):
    return (isinstance(person, dict) and person.get("@type") == "Person"
            and person.get("name") == AUTHOR and person.get("url") == SITE + PROFILE)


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
    if path == PROFILE:
        check(any(n["@type"] == "ProfilePage" and is_author(n.get("mainEntity")) for n in nodes),
              path, "missing author profile schema")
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
        published = article.get("datePublished")
        modified = article.get("dateModified")
        dates = [t.get("datetime") for t in doc.select("main .meta-line time")]
        check(published and published in dates and modified in dates and published <= modified == lastmod,
              path, "check article, byline and sitemap dates")
        for attr, key, value in (("name", "author", AUTHOR), ("property", "article:author", SITE + PROFILE),
                                 ("property", "article:published_time", published),
                                 ("property", "article:modified_time", modified)):
            tags = doc.select(f'meta[{attr}="{key}"]')
            check([tag.get("content") for tag in tags] == [value], path, f"wrong {key}")
    for node in nodes:
        if node["@type"] == "FAQPage":
            visible = " ".join(doc.main.get_text().split())
            for entry in node.get("mainEntity", []):
                for content in (entry.get("name"), entry.get("acceptedAnswer", {}).get("text")):
                    check(content and " ".join(content.split()) in visible, path, "FAQ differs from page")
    return nodes


def references(doc):
    for tag in doc.select("[href], [src], [poster]"):
        for attr in ("href", "src", "poster"):
            if tag.has_attr(attr):
                yield tag[attr], tag.name == "a"
    for tag in doc.select("[srcset]"):
        for source in tag["srcset"].split(","):
            if source.strip():
                yield source.split()[0], False
    for tag in doc.select('meta[property="og:image"], meta[name="twitter:image"]'):
        yield tag.get("content", ""), False


def main():
    pages, redirects = load_pages()
    public = set(pages) - set(redirects) - {"/404.html"}
    check({"/", PROFILE, "/download/"} <= public and "/404.html" in pages, "site", "missing core page")
    check((ROOT / "CNAME").read_text().strip() == urlsplit(SITE).hostname, "CNAME", "wrong domain")
    robots = (ROOT / "robots.txt").read_text()
    rules = RobotFileParser()
    rules.parse(robots.splitlines())
    check(f"Sitemap: {SITE}/sitemap.xml" in robots and "Disallow: /v/" in robots.splitlines(),
          "robots.txt", "missing sitemap or draft exclusion")
    sitemap = ET.parse(ROOT / "sitemap.xml")
    urls = [loc.text for loc in sitemap.findall("{*}url/{*}loc")]
    lastmod = {url.findtext("{*}loc"): url.findtext("{*}lastmod") for url in sitemap.findall("{*}url")}
    check(len(urls) == len(set(urls)), "sitemap.xml", "duplicate loc")
    for url in set(urls).symmetric_difference(SITE + p for p in public):
        check(False, "sitemap.xml", f"{url} {'unexpected' if url in urls else 'missing'}")

    assets = {"/" + f.relative_to(ROOT).as_posix() for f in ROOT.rglob("*") if f.is_file()}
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
                check(unquote(url.fragment) in ids[target], path, f"missing fragment in {ref}")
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
