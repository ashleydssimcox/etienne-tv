#!/usr/bin/env python3
"""Build web/epg.json from multiple free XMLTV sources (all times Asia/Bangkok)."""
from __future__ import annotations
import gzip, io, json, re, urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "web" / "config.js"
OUT = ROOT / "web" / "epg.json"
SOURCES = [
    ("freeview", "https://raw.githubusercontent.com/dp247/Freeview-EPG/master/epg.xml"),
    ("openepg_uk", "https://www.open-epg.com/files/unitedkingdom.xml"),
    ("openepg_th", "https://www.open-epg.com/files/thailand.xml"),
    ("playid_th", "https://playidturl1.github.io/epgtv/thailand.xml"),
    ("iptv36_th", "https://iptv36.vercel.app/epg.xml"),
    ("pluto", "https://i.mjh.nz/PlutoTV/us.xml"),
    ("samsung_us", "https://i.mjh.nz/SamsungTVPlus/us.xml"),
    ("samsung_gb", "https://i.mjh.nz/SamsungTVPlus/gb.xml"),
]
TIME_RE = re.compile(r"\b(\d{1,2})(?:[.:](\d{2}))?\s*(am|pm|AM|PM)\b")
PROG_RE = re.compile(r"<programme\s+([^>]*?)>(.*?)</programme>", re.S)
ATTR_RE = re.compile(r'(\w+)="([^"]*)"')
TITLE_RE = re.compile(r"<title[^>]*>([^<]*)</title>")

def uk_text_times_to_ict(text: str) -> str:
    def repl(m: re.Match) -> str:
        h = int(m.group(1)); mins = int(m.group(2) or "0"); ap = m.group(3).lower()
        if ap == "pm" and h != 12: h += 12
        if ap == "am" and h == 12: h = 0
        total = (h * 60 + mins + 7 * 60) % (24 * 60)
        nh, nm = divmod(total, 60)
        return f"{(nh % 12 or 12)}:{nm:02d}{'am' if nh < 12 else 'pm'}"
    return TIME_RE.sub(repl, text)

def clean_title(title: str) -> str:
    title = title.strip().replace("&amp;", "&").replace("&quot;", '"')
    title = re.sub(r"^\.+", "", title).strip()
    title = uk_text_times_to_ict(title)
    m = re.search(r"programmes?\s+start\s+at\s+(\d{1,2}:\d{2}(?:am|pm))", title, re.I)
    if m: return "Programmes start at " + m.group(1)
    return title

def parse_ts(s: str, offset: str):
    dt = datetime.strptime(s[:14], "%Y%m%d%H%M%S")
    offset = (offset or "+0000").strip()
    sign = 1 if offset[0] == "+" else -1
    oh, om = int(offset[1:3]), int(offset[3:5])
    utc = dt - timedelta(hours=sign * oh, minutes=sign * om)
    return utc, utc + timedelta(hours=7)

def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    data = urllib.request.urlopen(req, timeout=180).read()
    if data[:2] == b"\x1f\x8b":
        data = gzip.GzipFile(fileobj=io.BytesIO(data)).read()
    return data.decode("utf-8", "ignore")

def main() -> None:
    cfg = CONFIG.read_text(encoding="utf-8")
    ids = set(re.findall(r"epgId:\s*'([^']+)'", cfg))
    by = {k: [] for k in ids}
    for src_name, url in SOURCES:
        print(f"Fetching {src_name} ...")
        try:
            xml = fetch(url)
        except Exception as e:
            print(f"  FAIL {e}")
            continue
        n = 0
        for m in PROG_RE.finditer(xml):
            attrs = dict(ATTR_RE.findall(m.group(1)))
            ch = attrs.get("channel")
            if not ch or ch not in by:
                continue
            sm = re.match(r"(\d{14})\s*([+-]\d{4})?", attrs.get("start", ""))
            em = re.match(r"(\d{14})\s*([+-]\d{4})?", attrs.get("stop", ""))
            if not sm or not em:
                continue
            try:
                su, si = parse_ts(sm.group(1), sm.group(2) or "+0000")
                eu, ei = parse_ts(em.group(1), em.group(2) or "+0000")
            except Exception:
                continue
            tm = TITLE_RE.search(m.group(2))
            if not tm:
                continue
            by[ch].append({"su": su, "eu": eu, "si": si, "ei": ei, "title": clean_title(tm.group(1))})
            n += 1
        print(f"  programmes matched: {n}")

    now_utc = datetime.now(timezone.utc).replace(tzinfo=None)
    channels = {}
    for ch, progs in by.items():
        progs.sort(key=lambda p: p["su"])
        # Keep a rolling window for the client to compute Now/Next itself
        window = [p for p in progs if p["eu"] >= now_utc - timedelta(hours=2) and p["su"] <= now_utc + timedelta(hours=18)]
        if not window:
            window = progs[:12]
        schedule = []
        for p in window[:40]:
            schedule.append({
                "title": p["title"],
                "start": p["su"].strftime("%Y-%m-%dT%H:%M:%SZ"),
                "stop": p["eu"].strftime("%Y-%m-%dT%H:%M:%SZ"),
            })
        current = nxt = None
        for p in progs:
            if p["su"] <= now_utc < p["eu"]:
                current = p
            elif p["su"] > now_utc and nxt is None:
                nxt = p
        entry = {"programmes": schedule}
        if current:
            entry["now"] = current["title"]
            if not re.search(r"programmes?\s+start", current["title"], re.I):
                entry["until"] = current["ei"].strftime("%H:%M")
            if nxt and not re.search(r"programmes?\s+start", nxt["title"], re.I):
                entry["next"] = nxt["title"]
                entry["nextAt"] = nxt["si"].strftime("%H:%M")
        channels[ch] = entry
        print(f"  {ch}: {entry.get('now', '—')} ({len(schedule)} slots)")

    out = {
        "generated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "timezone": "Asia/Bangkok",
        "note": "ICT; schedule-based; Freeview + Open-EPG + Pluto + Samsung + Thai",
        "source": "multi",
        "channels": channels,
    }
    OUT.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {OUT} ({OUT.stat().st_size} bytes)")

if __name__ == "__main__":
    main()
