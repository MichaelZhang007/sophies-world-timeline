#!/usr/bin/env python3
"""从 Wikimedia Commons 下载 25 位哲学家的公有领域肖像，
统一处理成 360x360 正方形 JPEG，存入 public/portraits/。"""
import io
import json
import os
import sys
import time
import urllib.parse
import urllib.request

from PIL import Image

PROXY = "http://127.0.0.1:7897"
API = "https://commons.wikimedia.org/w/api.php"
UA = "SophiesWorldTimeline/1.0 (personal local project)"
OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "public", "portraits")
TARGET = 360  # 输出边长
MAX_BYTES = 60 * 1024

opener = urllib.request.build_opener(
    urllib.request.ProxyHandler({"http": PROXY, "https": PROXY})
)
opener.addheaders = [("User-Agent", UA)]

# 每位哲学家：(候选 Commons 文件名列表, 兜底搜索词)
CANDIDATES = {
    "thales": (["File:Thales.jpg"], "Thales of Miletus bust"),
    "heraclitus": (
        ["File:Heraclitus, Johannes Moreelse.jpg", "File:Utrecht moreelse Heraclite.JPG"],
        "Heraclitus Moreelse",
    ),
    "parmenides": (["File:Parmenides.jpg"], "Parmenides bust"),
    "democritus": (
        ["File:Democritus by Johannes Moreelse.jpg", "File:Democritus2.jpg", "File:Demokrit.jpg"],
        "Democritus bust",
    ),
    "socrates": (
        ["File:Socrates Louvre.jpg", "File:Socrate du Louvre.jpg"],
        "Socrates bust Louvre",
    ),
    "plato": (["File:Plato Silanion Musei Capitolini MC1377.jpg"], "Plato Silanion bust"),
    "aristotle": (["File:Aristotle Altemps Inv8575.jpg"], "Aristotle bust Altemps"),
    "diogenes": (
        ["File:Jean-Léon Gérôme - Diogenes - Walters 37131.jpg", "File:Diogenes of Sinope.jpg"],
        "Diogenes painting",
    ),
    "epicurus": (["File:Epicurus Louvre.jpg", "File:Epikur.jpg"], "Epicurus bust"),
    "zeno": (["File:Zeno of Citium pushkin.jpg"], "Zeno of Citium bust"),
    "plotinus": (["File:Plotinos.jpg"], "Plotinus bust"),
    "augustine": (
        [
            "File:Antonio Rodríguez - Saint Augustine - Google Art Project.jpg",
            "File:Augustine of Hippo.jpg",
        ],
        "Saint Augustine portrait Botticelli",
    ),
    "aquinas": (["File:Carlo Crivelli 007.jpg", "File:St-thomas-aquinas.jpg"], "Thomas Aquinas Crivelli"),
    "descartes": (["File:Frans Hals - Portret van René Descartes.jpg"], "Descartes portrait Hals"),
    "spinoza": (["File:Spinoza.jpg"], "Spinoza portrait"),
    "locke": (["File:JohnLocke.png", "File:John Locke.jpg"], "John Locke Kneller portrait"),
    "berkeley": (
        [
            "File:John Smibert - Bishop George Berkeley - Google Art Project.jpg",
            "File:George Berkeley by John Smibert.jpg",
        ],
        "George Berkeley portrait",
    ),
    "hume": (["File:David Hume.jpg"], "David Hume Allan Ramsay portrait"),
    "kant": (
        ["File:Immanuel Kant portrait c1790.jpg", "File:Immanuel Kant (portrait).jpg"],
        "Immanuel Kant portrait",
    ),
    "hegel": (["File:Hegel portrait by Schlesinger 1831.jpg"], "Hegel portrait 1831"),
    "kierkegaard": (
        ["File:Kierkegaard.jpg", "File:Søren Kierkegaard (1813-1855) - (cropped).jpg"],
        "Søren Kierkegaard portrait drawing",
    ),
    "darwin": (["File:Charles Darwin seated crop.jpg", "File:Charles Darwin 1880.jpg"], "Charles Darwin photograph"),
    "marx": (["File:Karl Marx 001.jpg"], "Karl Marx 1875 photograph"),
    "freud": (
        ["File:Sigmund Freud, by Max Halberstadt (cropped).jpg", "File:Sigmund Freud LIFE.jpg"],
        "Sigmund Freud portrait photograph",
    ),
    "sartre": (["File:Jean-Paul Sartre FP.JPG"], "Jean-Paul Sartre portrait"),
}


def api_get(params: dict) -> dict:
    params = {**params, "format": "json"}
    url = API + "?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(url)
    delay = 5
    for attempt in range(6):
        try:
            with opener.open(req, timeout=40) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and attempt < 5:
                print(f"    限流({e.code})，{delay}s 后重试…")
                time.sleep(delay)
                delay = min(delay * 2, 60)
                continue
            raise


def pick_from_pages(data: dict):
    """从 query.pages 中挑选第一个可用的 jpeg/png 图片信息。"""
    pages = data.get("query", {}).get("pages", {})
    for page in pages.values():
        if "missing" in page:
            continue
        infos = page.get("imageinfo") or []
        if not infos:
            continue
        info = infos[0]
        mime = info.get("mime", "")
        if mime not in ("image/jpeg", "image/png"):
            continue
        if info.get("width", 0) < 200:
            continue
        title = page.get("title", "")
        thumb = info.get("thumburl") or info.get("url")
        if thumb:
            return title, thumb
    return None


def find_image(titles, search_term):
    """优先按候选文件名精确匹配，失败后走全文搜索兜底。"""
    for title in titles:
        data = api_get(
            {
                "action": "query",
                "titles": title,
                "prop": "imageinfo",
                "iiprop": "url|size|mime",
                "iiurlwidth": "480",
            }
        )
        hit = pick_from_pages(data)
        if hit:
            return hit
    # 兜底：搜索
    data = api_get(
        {
            "action": "query",
            "generator": "search",
            "gsrsearch": search_term,
            "gsrnamespace": "6",
            "gsrlimit": "12",
            "prop": "imageinfo",
            "iiprop": "url|size|mime",
            "iiurlwidth": "480",
        }
    )
    return pick_from_pages(data)


def process(raw: bytes, out_path: str) -> int:
    img = Image.open(io.BytesIO(raw))
    img.load()
    img = img.convert("RGB")
    w, h = img.size
    side = min(w, h)
    left = (w - side) // 2
    top = (h - side) // 2
    img = img.crop((left, top, left + side, top + side))
    if side > TARGET:
        img = img.resize((TARGET, TARGET), Image.LANCZOS)
    quality = 82
    while True:
        buf = io.BytesIO()
        img.save(buf, "JPEG", quality=quality, optimize=True)
        if buf.tell() <= MAX_BYTES or quality <= 60:
            break
        quality -= 8
    data = buf.getvalue()
    with open(out_path, "wb") as f:
        f.write(data)
    return len(data)


def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    report = []
    failures = []
    for slug, (titles, search) in CANDIDATES.items():
        out_path = os.path.join(OUT_DIR, f"{slug}.jpg")
        if os.path.exists(out_path):
            # 已下载过，跳过（幂等）
            try:
                with Image.open(out_path) as im:
                    im.verify()
                print(f"[{slug}] 已存在，跳过")
                continue
            except Exception:  # noqa: BLE001
                os.remove(out_path)
        try:
            hit = find_image(titles, search)
        except Exception as e:  # noqa: BLE001
            print(f"[{slug}] API 失败: {e}")
            failures.append(slug)
            continue
        if not hit:
            print(f"[{slug}] 未找到合适图片")
            failures.append(slug)
            continue
        title, thumb = hit
        try:
            req = urllib.request.Request(thumb)
            delay = 5
            raw = None
            for attempt in range(5):
                try:
                    with opener.open(req, timeout=60) as resp:
                        raw = resp.read()
                    break
                except urllib.error.HTTPError as e:
                    if e.code in (429, 503) and attempt < 4:
                        print(f"    下载限流({e.code})，{delay}s 后重试…")
                        time.sleep(delay)
                        delay = min(delay * 2, 60)
                        continue
                    raise
            if raw is None:
                raise RuntimeError("download retries exhausted")
            size = process(raw, out_path)
            report.append({"slug": slug, "commons_file": title, "bytes": size})
            print(f"[{slug}] OK  {size/1024:.1f}KB  <- {title}")
        except Exception as e:  # noqa: BLE001
            print(f"[{slug}] 下载/处理失败: {e}  ({title})")
            failures.append(slug)
        time.sleep(2.0)

    report_path = os.path.join(OUT_DIR, "..", "..", "portraits_report.json")
    old = []
    if os.path.exists(report_path):
        try:
            with open(report_path) as f:
                old = json.load(f)
        except Exception:  # noqa: BLE001
            old = []
    merged = {e["slug"]: e for e in old}
    for e in report:
        merged[e["slug"]] = e
    with open(report_path, "w") as f:
        json.dump(list(merged.values()), f, ensure_ascii=False, indent=2)

    done = len([s for s in CANDIDATES if os.path.exists(os.path.join(OUT_DIR, f"{s}.jpg"))])
    print(f"\n本地已就绪 {done}/{len(CANDIDATES)}，失败: {failures or '无'}")
    sys.exit(1 if failures else 0)


if __name__ == "__main__":
    main()
