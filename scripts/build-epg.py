#!/usr/bin/env python3
"""Build a slim web/epg.json from Freeview EPG for channels that have epgId in config.js.
Times are Asia/Bangkok (ICT, UTC+7)."""
from __future__ import annotations
import json, re, urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "web" / "config.js"
OUT = ROOT / "web" / "epg.json"
SOURCE = "https://raw.githubusercontent.com/dp247/Freeview-EPG/master/epg.xml"

def main() -> None:
    cfg = CONFIG.read_text(encoding="utf-8")
    ids = set(re.findall(r"epgId:\s*'([^']+)'", cfg))
    if not ids:
        raise SystemExit("No epgId values found in config.js")

    print(f"Fetching {SOURCE} ...")
    xml = urllib.request.urlopen(SOURCE, timeout=180).read().decode("utf-8", "ignore")
    print(f"Guide size: {len(xml)} bytes, channels mapped: {len(ids)}")

    prog_re = re.compile(
        r'<programme\s+channel="([^"]+)"\s+start="(\d{14})\s+([+-]\d{4})"\s+stop="(\d{14})\s+([+-]\d{4})"[^>]*>\s*<title[^>]*>([^<]*)</title>',
        re.S,
    )

    def parse_ts(s: str, offset: str):
        dt = datetime.strptime(s, "%Y%m%d%H%M%S")
        sign = 1 if offset[0] == "+" else -1
        oh, om = int(offset[1:3]), int(offset[3:5])
        utc = dt - timedelta(hours=sign * oh, minutes=sign * om)
        ict = utc + timedelta(hours=7)
        return utc, ict

    now_utc = datetime.now(timezone.utc).replace(tzinfo=None)
    by_ch = {k: [] for k in ids}
    for m in prog_re.finditer(xml):
        ch, start, so, stop, zo, title = m.groups()
        if ch not in by_ch:
            continue
        try:
            st_utc, st_ict = parse_ts(start, so)
            en_utc, en_ict = parse_ts(stop, zo)
        except Exception:
            continue
        title = title.strip().replace("&amp;", "&").replace("&quot;", '"')
        by_ch[ch].append({"su": st_utc, "eu": en_utc, "si": st_ict, "ei": en_ict, "title": title})

    channels = {}
    for ch, progs in by_ch.items():
        progs.sort(key=lambda p: p["su"])
        current = nxt = None
        for p in progs:
            if p["su"] <= now_utc < p["eu"]:
                current = p
            elif p["su"] > now_utc and nxt is None:
                nxt = p
        entry = {}
        if current:
            entry["now"] = current["title"]
            entry["until"] = current["ei"].strftime("%H:%M")
        if nxt:
            entry["next"] = nxt["title"]
            entry["nextAt"] = nxt["si"].strftime("%H:%M")
        channels[ch] = entry
        print(f"  {ch}: {entry.get('now', '—')}")

    out = {
        "generated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "timezone": "Asia/Bangkok",
        "source": "dp247/Freeview-EPG (filtered)",
        "channels": channels,
    }
    OUT.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {OUT} ({OUT.stat().st_size} bytes)")

if __name__ == "__main__":
    main()
