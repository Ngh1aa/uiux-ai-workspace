#!/usr/bin/env python3
"""Rút bảng màu từ ảnh mẫu, và ghép ảnh mẫu cạnh ảnh bản dựng để chủ repo so.

Dùng:
  python3 scripts/ref-palette.py <ảnh mẫu> [--colors 8] [--json <file>]
  python3 scripts/ref-palette.py <ảnh mẫu> --compare <ảnh bản dựng> --out <ảnh ghép.png> [--width 720]

Bảng màu: gom điểm ảnh thành nhóm màu (lượng tử hoá trung vị của Pillow), in mã hex, tỉ lệ diện tích và
vai trò gợi ý (nền, chữ, nhấn) theo độ sáng và độ bão hoà. Vai trò chỉ là gợi ý để điền brand.css; màu trong
ảnh JPEG nén có sai số nhỏ.

Ảnh ghép: hai ảnh cùng chiều rộng, đặt cạnh nhau, có nhãn "Mẫu" và "Bản dựng". Không chấm giống hay không.

Cần Pillow (pip install pillow). Thoát 2 khi thiếu Pillow hoặc file.
"""
from __future__ import annotations

import argparse
import colorsys
import json
import sys
from pathlib import Path


def load_pillow():
    try:
        from PIL import Image, ImageDraw  # type: ignore
    except ImportError:
        return None
    return Image, ImageDraw


def _merge(colors: list[dict], limit: float = 40.0) -> list[dict]:
    """Gộp các nhóm màu gần nhau (khoảng cách RGB < limit) để nền nhiều sắc độ thành một màu."""
    merged: list[dict] = []
    for c in sorted(colors, key=lambda x: -x["n"]):
        for m in merged:
            if sum((a - b) ** 2 for a, b in zip(m["rgb"], c["rgb"])) ** 0.5 < limit:
                m["n"] += c["n"]
                break
        else:
            merged.append(dict(c))
    return merged


def palette(path: Path, count: int = 8) -> list[dict]:
    Image, _ = load_pillow()
    with Image.open(path) as img:
        rgb = img.convert("RGB")
        rgb.thumbnail((400, 400))
        # Lượng tử hoá nhiều nhóm rồi gộp nhóm gần nhau: nền nhiều sắc độ gộp lại, màu nhấn diện tích nhỏ
        # (nút, nhãn) vẫn tách riêng. FASTOCTREE giữ được màu hiếm tốt hơn MEDIANCUT.
        quant = rgb.quantize(colors=64, method=Image.Quantize.FASTOCTREE)
        pal = quant.getpalette() or []
        raw = [{"n": n, "rgb": tuple(pal[i * 3:i * 3 + 3])} for n, i in (quant.getcolors() or [])]
    total = sum(c["n"] for c in raw) or 1
    out = []
    for c in sorted(_merge(raw), key=lambda x: -x["n"]):
        r, g, b = c["rgb"]
        h, light, sat = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        out.append({"hex": f"#{r:02x}{g:02x}{b:02x}", "share": round(c["n"] / total, 4), "hue": round(h * 360),
                    "lightness": round(light, 3), "saturation": round(sat, 3)})
    colors = suggest_roles(out)
    return colors[:max(2, count)] + [c for c in colors[count:] if c["role"]]


def suggest_roles(colors: list[dict]) -> list[dict]:
    """Nền: màu chiếm nhiều nhất. Chữ: màu tương phản nhất với nền. Nhấn: màu bão hoà nhất còn lại."""
    if not colors:
        return colors
    for c in colors:
        c["role"] = ""
    background = colors[0]
    background["role"] = "nền"
    rest = colors[1:]
    if rest:
        text = max(rest, key=lambda c: abs(c["lightness"] - background["lightness"]))
        text["role"] = "chữ"
        # Nhấn: màu đủ đậm (không quá sáng, không quá tối), bão hoà nhất, chiếm ít nhất 0,3% diện tích.
        others = [c for c in rest if c is not text and c["share"] >= 0.003 and 0.25 <= c["lightness"] <= 0.8]
        if others:
            accent = max(others, key=lambda c: c["saturation"])
            if accent["saturation"] >= 0.45:
                accent["role"] = "nhấn"
    return colors


def compare(reference: Path, build: Path, out: Path, width: int = 720) -> Path:
    Image, ImageDraw = load_pillow()
    label_h, gap = 36, 24
    shots = []
    for path in (reference, build):
        with Image.open(path) as img:
            img = img.convert("RGB")
            ratio = width / img.width
            shots.append(img.resize((width, max(1, round(img.height * ratio)))))
    height = max(s.height for s in shots) + label_h
    canvas = Image.new("RGB", (width * 2 + gap, height), (255, 255, 255))
    draw = ImageDraw.Draw(canvas)
    for i, (shot, label) in enumerate(zip(shots, ("Mẫu", "Bản dựng"))):
        x = i * (width + gap)
        draw.text((x + 8, 10), label, fill=(20, 20, 20))
        canvas.paste(shot, (x, label_h))
    out.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(out)
    return out


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("image", type=Path)
    parser.add_argument("--colors", type=int, default=8)
    parser.add_argument("--json", type=Path)
    parser.add_argument("--compare", type=Path)
    parser.add_argument("--out", type=Path)
    parser.add_argument("--width", type=int, default=720)
    args = parser.parse_args(argv)
    if load_pillow() is None:
        print("ref-palette: cần Pillow (pip install pillow)", file=sys.stderr)
        return 2
    for path in (args.image, args.compare):
        if path and not path.is_file():
            print(f"ref-palette: không có file {path}", file=sys.stderr)
            return 2
    if args.compare:
        if not args.out:
            print("ref-palette: --compare cần --out <ảnh ghép.png>", file=sys.stderr)
            return 2
        print(f"Đã ghép: {compare(args.image, args.compare, args.out, args.width)}")
        return 0
    colors = palette(args.image, args.colors)
    for c in colors:
        print(f"  {c['hex']}  {c['share'] * 100:5.1f}%  {c['role']}")
    if args.json:
        args.json.write_text(json.dumps(colors, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
