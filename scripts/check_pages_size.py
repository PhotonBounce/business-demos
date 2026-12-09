#!/usr/bin/env python3
"""MAINT guardrail (Fable King condition #4, PB-20261209-005034-f44c0f):
Fail if published Pages tree exceeds 900 MB (below GitHub Pages 1 GB hard limit)
and list the top 15 largest files."""
import pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
LIMIT_MB = 900.0
files = [(f.stat().st_size, f.relative_to(ROOT)) for f in ROOT.rglob("*") if f.is_file() and ".git" not in f.parts]
total_mb = sum(sz for sz, _ in files) / (1024 * 1024)
print(f"Pages tree raw size: {total_mb:.1f} MB (guardrail: {LIMIT_MB:.0f} MB)")
if total_mb > LIMIT_MB:
    print("TOP 15 LARGEST FILES:")
    for sz, rel in sorted(files, reverse=True)[:15]:
        print(f"  {sz/(1024*1024):6.1f} MB  {rel}")
    sys.exit(1)
print("SIZE GUARDRAIL PASS")
