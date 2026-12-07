# -*- coding: utf-8 -*-
# 生成 8 家公司方形圆角 logo（彩色底 + 白色首字），固定正方形不变形
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'images')
os.makedirs(OUT, exist_ok=True)

FONT_BOLD = r'C:\Windows\Fonts\msyhbd.ttc'
FONT_REG = r'C:\Windows\Fonts\msyh.ttc'

COMPANIES = [
    ('xinghe',   '星', (37, 99, 235)),    # 星河科技 蓝
    ('yuntu',    '云', (14, 165, 164)),   # 云途信息 青
    ('zhilian',  '智', (184, 154, 0)),    # 智联软件 金
    ('gewu',     '格', (124, 92, 214)),   # 格物智能 紫
    ('lanjing',  '蓝', (31, 122, 134)),   # 蓝鲸数据 深青
    ('yuanhang', '远', (224, 123, 57)),   # 远航网络 橙
    ('xingchen', '辰', (217, 83, 111)),   # 星辰科技 玫红
    ('jianyun',  '简', (34, 122, 61)),    # 简云科技 绿
]

S = 256          # 画布
RADIUS = 56      # 圆角半径

def make(name, ch, rgb):
    img = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, S - 1, S - 1], radius=RADIUS, fill=rgb + (255,))
    font = ImageFont.truetype(FONT_BOLD, 118)
    # 居中画字
    l, t, r, b = d.textbbox((0, 0), ch, font=font)
    d.text(((S - (r - l)) / 2 - l, (S - (b - t)) / 2 - t), ch, font=font, fill=(255, 255, 255, 255))
    img.save(os.path.join(OUT, 'co-%s.png' % name))
    print('ok co-%s.png' % name)

for row in COMPANIES:
    make(*row)
print('all done')
