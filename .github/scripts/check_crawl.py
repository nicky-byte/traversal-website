"""Audit live HTML links. Run python3 .github/scripts/check_crawl.py > /tmp/crawl.json
Requires requests and beautifulsoup4. One connection, no redirects, assets or JS.
"""
import json
import re
import sys
import time
import xml.etree.ElementTree as ET
from collections import Counter, deque
from datetime import datetime, timezone
from pathlib import Path
from statistics import median
from urllib.parse import unquote, urljoin, urlsplit
from urllib.robotparser import RobotFileParser

import requests
from bs4 import BeautifulSoup

SITE = "https://usetraversal.app"
AGENT = "TraversalSiteAudit/1.0 (+https://usetraversal.app/)"
SEARCH = "OAI-SearchBot"
SITEMAP = Path(__file__).resolve().parents[2] / "sitemap.xml"


def page_link(base, href):
    """Only public HTML paths on this static origin. Ignore query strings and fragments."""
    url = urlsplit(urljoin(base, href))
    if (url.scheme, url.netloc) != ("https", "usetraversal.app"):
        return None
    path = unquote(url.path or "/")
    # Reject encoded traversal, ambiguous separators and draft aliases before queueing.
    if not re.fullmatch(r"/(?:[\w-]+/)*(?:[\w-]+(?:\.html?)?)?", path, re.ASCII):
        return None
    if "v" in path.lower().split("/"):
        return None
    return SITE + path


def inspect_page(response, row):
    issues = row["issues"]
    if response.status_code != 200:
        issues.append(f"HTTP {response.status_code}")
        if response.is_redirect:
            row["redirect"] = response.headers["Location"]
        return []
    if "text/html" not in response.headers.get("Content-Type", "").lower():
        issues.append("expected HTML")
        return []
    doc = BeautifulSoup(response.content, "html.parser", from_encoding="utf-8")
    heading = " ".join(tag.get_text(" ", strip=True) for tag in doc.select("title, h1"))
    if not doc.main or not doc.main.get_text(strip=True) or re.search(
            r"\b(404|page not found|file not found|site not found)\b", heading, re.I):
        issues.append("possible soft 404")
        return []
    canonical = [t.get("href") for t in doc.select('link[rel~="canonical"]')]
    if canonical != [row["url"]]:
        issues.append(f"expected a self-canonical, found {canonical}")
    if doc.select_one('meta[http-equiv="refresh" i]'):
        issues.append("meta refresh")
    directives = [t.get("content", "") for t in doc.select('meta[name="robots" i]')]
    directives.append(response.headers.get("X-Robots-Tag", ""))
    if re.search(r"\b(noindex|nofollow|none)\b", " ".join(directives), re.I):
        issues.append("restrictive robots directive")
    return [page_link(row["url"], link["href"]) for link in doc.select("a[href]")
            if "nofollow" not in link.get("rel", []) and not link.has_attr("download")]


def crawl(session, rules):
    home = SITE + "/"
    pending = deque([(home, 0, None)])
    seen = {home}
    delay = max(0.25, rules.crawl_delay(AGENT) or 0)
    while pending:
        url, depth, parent = pending.popleft()
        row = dict(url=url, depth=depth, parent=parent, status=None, issues=[])
        if not rules.can_fetch(AGENT, url):
            row["issues"].append("blocked by robots.txt")
            yield row
            continue
        time.sleep(delay)
        start = time.monotonic()
        try:
            response = session.get(url, allow_redirects=False, timeout=(5, 15))
        except requests.RequestException as exc:
            row["issues"].append(str(exc))
            yield row
            continue
        row.update(status=response.status_code, ms=round((time.monotonic() - start) * 1000),
                   body_bytes=response.raw.tell(), decoded_bytes=len(response.content))
        for target in inspect_page(response, row):
            if target and target not in seen:
                seen.add(target)
                pending.append((target, depth + 1, url))
        yield row
        if response.status_code in (429, 503):
            break  # Stop on rate limiting or service unavailability.


def main():
    started = datetime.now(timezone.utc).isoformat()
    rules = RobotFileParser()
    with requests.Session() as session:
        session.headers.update({"User-Agent": AGENT, "Accept-Encoding": "gzip"})
        robots = session.get(SITE + "/robots.txt", allow_redirects=False, timeout=(5, 15))
        if robots.status_code != 200 or "user-agent:" not in robots.text.lower():
            sys.exit(f"Invalid robots.txt (HTTP {robots.status_code}), crawl stopped")
        rules.parse(robots.text.splitlines())
        pages = list(crawl(session, rules))

    # Only now read the independent inventory. Never seed the queue with its URLs.
    expected = {loc.text for loc in ET.parse(SITEMAP).findall("{*}url/{*}loc")}
    found = {page["url"] for page in pages}
    blocked = sorted(url for url in expected | found if not rules.can_fetch(SEARCH, url))
    samples = [page for page in pages if "ms" in page]
    times = sorted(page["ms"] for page in samples)
    summary = dict(
        started_utc=started, agent=AGENT, robots_status=robots.status_code,
        oai_searchbot_blocked=blocked, expected=len(expected), discovered=len(found),
        missing=sorted(expected - found), unexpected=sorted(found - expected),
        http_status=Counter(str(p["status"] or "unavailable") for p in pages),
        issue_pages=sum(bool(p["issues"]) for p in pages),
        depth=Counter(p["depth"] for p in pages),
        body_bytes=sum(p["body_bytes"] for p in samples),
        decoded_bytes=sum(p["decoded_bytes"] for p in samples),
        median_ms=median(times) if times else None,
        p95_ms=times[(95 * len(times) - 1) // 100] if times else None,
        slowest=[(p["url"], p["ms"]) for p in sorted(samples, key=lambda x: -x["ms"])[:5]],
    )
    print(json.dumps(summary, indent=2), file=sys.stderr)
    print(json.dumps({"summary": summary, "pages": pages}, indent=2))
    return int(bool(blocked or expected != found or summary["issue_pages"]))


if __name__ == "__main__":
    sys.exit(main())
