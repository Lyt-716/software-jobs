# -*- coding: utf-8 -*-
"""直接用用户抠好的透明 PNG 原图，缩放到合适尺寸存为 cloud-buddy.png。
原图：微信接收的 IMG_8264.PNG（已是 RGBA 透明底，不要重新抠图）。
"""
from PIL import Image
import os

SRC = r'C:/Users/梁永婷/Documents/WeChat Files/wxid_jqyztp65472s22/FileStorage/File/2026-12/IMG_8264.PNG'
OUT = 'images/cloud-buddy.png'

rgba = Image.open(SRC).convert('RGBA')
W = 560
H = int(rgba.height * W / rgba.width)
rgba = rgba.resize((W, H), Image.LANCZOS)
bbox = rgba.getchannel('A').getbbox()
if bbox:
    rgba = rgba.crop(bbox)
rgba.save(OUT)
print('saved', OUT, rgba.size, os.path.getsize(OUT), 'bytes')
