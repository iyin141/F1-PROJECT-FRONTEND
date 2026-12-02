"""Driver portraits from Wikimedia Commons, with the credit each licence requires.

For every driver in Lib/data/drivers.ts: find the driver's English Wikipedia article, take its lead image only if it
is freely licensed (pageimages with pilicense=free), read author and licence from the Commons file metadata, and save a
320 px thumbnail to public/drivers/<CODE>.jpg. Credits go to Lib/data/driverPortraits.json, which the UI reads.
Files under a licence that is not CC, public domain or the UK Open Government Licence are skipped. Re-run to refresh:
    python -I scripts/fetch_portraits.py
"""
import html
import json
import re
import sys
import time
import urllib.parse
import urllib.request
import urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UA = {"User-Agent": "F1ControlRoom-portraits/1.0 (open-source F1 data app; contact via GitHub repo)"}


def get(url, binary=False):
    for attempt in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
                data = r.read()
            time.sleep(1.0)  # stay well under Wikimedia's rate limits
            return data if binary else json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code != 429 or attempt == 5:
                raise
            time.sleep(int(e.headers.get("Retry-After") or 0) or 15 * (attempt + 1))
        except Exception:
            if attempt == 5:
                raise
            time.sleep(3)


def wiki(params):
    return get("https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode({**params, "format": "json"}))


def strip(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def drivers():
    src = (ROOT / "Lib/data/drivers.ts").read_text(encoding="utf8")
    pat = re.compile(r'code: "([A-Z]{3})".*?firstName: "([^"]+)",\s*lastName: "([^"]+)"')
    return [(c, f"{f} {l}") for c, f, l in pat.findall(src)]


def main():
    out_dir = ROOT / "public/drivers"
    out_dir.mkdir(parents=True, exist_ok=True)
    store = ROOT / "Lib/data/driverPortraits.json"
    credits = json.loads(store.read_text(encoding="utf8")) if store.exists() else {}
    missing = []
    for code, name in drivers():
        if code in credits and (out_dir / f"{code}.jpg").exists():
            continue  # resume: already fetched
        # Exact article first ("Name (racing driver)", then "Name", following redirects); search only as a fallback.
        title, fname = None, None
        for cand in (f"{name} (racing driver)", name):
            pi = wiki({"action": "query", "prop": "pageimages|categories", "titles": cand, "redirects": 1,
                       "piprop": "name", "pilicense": "free", "clcategories": "Category:Living people", "cllimit": 5})
            page = next(iter(pi["query"]["pages"].values()))
            if "missing" in page or not page.get("categories"):
                continue  # no such article, or not a biography (disambiguation pages have no "Living people")
            title, fname = page["title"], page.get("pageimage")
            break
        if title is None:
            hits = wiki({"action": "query", "list": "search", "srsearch": f'"{name}" racing driver Formula One', "srlimit": 1})["query"]["search"]
            if not hits:
                missing.append((code, "no article")); continue
            title = hits[0]["title"]
            pi = wiki({"action": "query", "prop": "pageimages", "titles": title, "piprop": "name", "pilicense": "free"})
            fname = next(iter(pi["query"]["pages"].values())).get("pageimage")
        if fname and not re.search(r"\.(jpe?g|png)$", fname, re.I):
            fname = None  # maps and logos (SVG) are not portraits
        if not fname:
            missing.append((code, f"no free lead image on '{title}'")); continue
        ii = get("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode({
            "action": "query", "titles": f"File:{fname}", "prop": "imageinfo",
            "iiprop": "url|extmetadata", "iiurlwidth": 320, "format": "json"}))
        info = next(iter(ii["query"]["pages"].values())).get("imageinfo", [{}])[0]
        meta = info.get("extmetadata", {})
        lic = strip(meta.get("LicenseShortName", {}).get("value"))
        if not re.search(r"^(CC|Public domain|PD|OGL)", lic, re.I):
            missing.append((code, f"licence '{lic}' not CC or public domain")); continue
        thumb = info.get("thumburl")
        (out_dir / f"{code}.jpg").write_bytes(get(thumb, binary=True))
        credits[code] = {
            "src": f"/drivers/{code}.jpg",
            "article": title,
            "file": fname,
            "fileUrl": info.get("descriptionurl"),
            "artist": strip(meta.get("Artist", {}).get("value")) or "Unknown author",
            "license": lic,
            "licenseUrl": strip(meta.get("LicenseUrl", {}).get("value")) or None,
        }
        print(f"{code} {title} -> {fname} [{lic}]")
        store.write_text(json.dumps(credits, indent=2, ensure_ascii=False) + "\n", encoding="utf8")
    store.write_text(json.dumps(credits, indent=2, ensure_ascii=False) + "\n", encoding="utf8")
    for code, why in missing:
        print(f"MISSING {code}: {why}", file=sys.stderr)
    print(f"{len(credits)} portraits, {len(missing)} missing")


if __name__ == "__main__":
    main()
