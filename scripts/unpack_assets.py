#!/usr/bin/env python3
"""Reconstruct binary assets uploaded as base64 chunks (GitHub MCP cannot push binaries)."""
import base64, io, tarfile, pathlib, sys

root = pathlib.Path(__file__).resolve().parents[1]
pack = root / "_pack"
parts = sorted(p for p in pack.glob("part-*.b64"))
if not parts:
    sys.exit("no _pack/part-*.b64 chunks found")
data = b"".join(p.read_bytes() for p in parts)
blob = base64.b64decode(data, validate=False)
buf = io.BytesIO(blob)
with tarfile.open(fileobj=buf, mode="r:gz") as tar:
    tar.extractall(path=root, filter="data")
print(f"unpacked {len(parts)} chunks, {len(blob)} bytes")
