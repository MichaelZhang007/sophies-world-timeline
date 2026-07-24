#!/usr/bin/env python3
"""修复芝诺肖像：竖版胸像原图中心裁剪丢失面部，改为顶部偏移裁剪。"""
import io
import json
import os
import time
import urllib.parse
import urllib.request

from PIL import Image

opener = urllib.request.build_opener(
    urllib.request.ProxyHandler(
        {"http": "http://127.0.0.1:7897", "https": "http://127.0.0.1:7897"}
    )
)
opener.addheaders = [("User-Agent", "SophiesWorldTimeline/1.0")]

url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
    {
        "action": "query",
        "titles": "File:Zeno of Citium pushkin.jpg",
        "prop": "imageinfo",
        "iiprop": "url|size|mime",
        "iiurlwidth": "480",
        "format": "json",
    }
)
for i in range(5):
    try:
        with opener.open(url, timeout=40) as r:
            d = json.loads(r.read().decode())
        break
    except urllib.error.HTTPError as e:
        if e.code in (429, 503):
            time.sleep(6 * (i + 1))
            continue
        raise

info = list(d["query"]["pages"].values())[0]["imageinfo"][0]
thumb = info["thumburl"]
time.sleep(2)
for i in range(5):
    try:
        with opener.open(thumb, timeout=60) as r:
            raw = r.read()
        break
    except urllib.error.HTTPError as e:
        if e.code in (429, 503):
            time.sleep(6 * (i + 1))
            continue
        raise

img = Image.open(io.BytesIO(raw)).convert("RGB")
w, h = img.size
print("原图:", w, "x", h)
side = min(w, h)
left = (w - side) // 2
top = int((h - side) * 0.10)  # 顶部偏移，保住头部
img = img.crop((left, top, left + side, top + side)).resize((360, 360), Image.LANCZOS)
out = os.path.join(os.path.dirname(__file__), "..", "public", "portraits", "zeno.jpg")
img.save(out, "JPEG", quality=82, optimize=True)
print("zeno.jpg:", os.path.getsize(out) / 1024, "KB")
