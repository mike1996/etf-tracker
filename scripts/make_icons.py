#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成 PWA 图标：普通 192/512、maskable 512、apple-touch 180。

纯图形（递增柱状图 + 上升折线 + 箭头），不依赖中文字体。
站点主色 #1f6feb，与页面 accent 保持一致。改主题色时改 BG 后重跑即可。
"""
import os
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "网页", "icons")
os.makedirs(OUT, exist_ok=True)

BG = (31, 111, 235)
WHITE = (255, 255, 255)
LIGHT = (173, 205, 250)


def make(size, maskable=False):
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if maskable:
        d.rectangle([0, 0, size, size], fill=BG)
    else:
        d.rounded_rectangle([0, 0, size - 1, size - 1],
                            radius=int(size * 0.22), fill=BG)

    k = 0.80 if maskable else 1.0

    def P(x, y):
        return (size / 2 + (x - 0.5) * size * k,
                size / 2 + (y - 0.5) * size * k)

    w = max(2, int(size * 0.017 * k))
    base = 0.72
    bars = [(0.31, 0.18), (0.50, 0.30), (0.69, 0.45)]
    bw = 0.085
    for x, h in bars:
        left, right = P(x - bw / 2, base)[0], P(x + bw / 2, base)[0]
        _, bottom = P(x, base)
        _, top = P(x, base - h)
        d.rounded_rectangle([left, top, right, bottom],
                            radius=size * 0.016 * k, fill=WHITE)

    top = [P(x, base - h) for x, h in bars]
    d.line(top, fill=LIGHT, width=w, joint="curve")
    tip = P(0.84, 0.15)
    d.line([top[-1], tip], fill=LIGHT, width=w)
    r = size * 0.030 * k
    d.polygon([tip,
               (tip[0] - r * 1.7, tip[1] + r * 0.5),
               (tip[0] - r * 0.3, tip[1] + r * 1.6)], fill=LIGHT)
    return img


for name, size, mask in [
    ("icon-192.png", 192, False),
    ("icon-512.png", 512, False),
    ("icon-maskable-512.png", 512, True),
    ("apple-touch-icon.png", 180, False),
]:
    make(size, mask).save(os.path.join(OUT, name))
    print("生成", name, f"{size}x{size}", "maskable" if mask else "")
