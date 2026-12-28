#!/usr/bin/env python3
"""Build a slim web/epg.json from Freeview EPG for channels that have epgId in config.js.
All times (until, nextAt, and clock times inside titles) are Asia/Bangkok (ICT, UTC+7).
UK source times are treated as the XMLTV offset (usually UTC/GMT in winter)."""
from __future__ import annotations
import json, re, urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = ROOT / "web" / "config.js"
OUT = ROOT / "web" / "epg.json"
SOURCE = "https://raw.githubusercontent.com/dp247/Freeview-EPG/master/epg.xml"

TIME_RE = re.compile(r"\b(\d{1,2})(?:[.:](\d{2}))?\s*(am|pm|AM|PM)\b")

def uk_text_times_to_ict(text: str) -> str:
    """Shift am/pm clock times in programme titles from UK (UTC in winter) to ICT (+7)."""
    def repl(m: re.Match) -> str:
        h = int(m.group(1))
        mins = int(m.group(2) or "0")
        ap = m.group(3).lower()
        if ap == "pm" and h != 12:
            h += 12
        if ap == "am" and h == 12:
            h = 0
        total = (h * 60 + mins + 7 * 60) % (24 * 60)
        nh, nm = divmod(total, 60)
        suffix = "am" if nh < 12 else "pm"
        disp = nh % 12 or 12
        return f"{disp}:{nm:02d}{suffix}"
    return TIME_RE.sub(repl, text)

def parse_ts(s: str, offset: str):
    dt = datetime.strptime(s, "%Y%m%d%H%M%S")
    sign = 1 if offset[0] == "+" else -1
    oh, om = int(offset[1:3]), int(offset[3:5])
    utc = dt - timedelta(hours=sign * oh, minutes=sign * om)
    ict = utc + timedelta(hours=7)
    return utc, ict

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
        title = uk_text_times_to_ict(title)
        by_ch[ch].append(
            {"su": st_utc, "eu": en_utc, "si": st_ict, "ei": en_ict, "title": title}
        )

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
        "note": "until/nextAt and times inside titles are Asia/Bangkok (ICT)",
        "source": "dp247/Freeview-EPG (filtered)",
        "channels": channels,
    }
    OUT.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {OUT} ({OUT.stat().st_size} bytes)")

if __name__ == "__main__":
    main()
