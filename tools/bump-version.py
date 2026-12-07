#!/usr/bin/env python3
"""Stamp a new version on every local CSS/JS link in index.html (cache busting).

Browsers keep old copies of css/js files for a while. If index.html is new but a
cached js file is old, texts can show up as "undefined". Run this before each
release so every file URL changes together:  python3 tools/bump-version.py
"""
import re, time, pathlib
p = pathlib.Path(__file__).resolve().parent.parent / "index.html"
v = time.strftime("%Y%m%d%H%M%S")
s = p.read_text(encoding="utf-8")
s = re.sub(r'((?:src|href)="(?:js|css)/[^"?]+)(?:\?v=[^"]*)?"', rf'\1?v={v}"', s)
p.write_text(s, encoding="utf-8")
print("version", v)
