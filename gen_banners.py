# gen_banners.py —— 生成首页轮播图（本地图片，无外部依赖）
from PIL import Image, ImageDraw, ImageFont

W, H = 690, 240
BG = (204, 255, 255, 255)      # #CCFFFF 用户指定浅蓝
INK = (31, 90, 102, 255)       # 深青色文字，浅底上清晰
YELLOW = (184, 154, 0, 255)    # #B89A00 与薪资同色，全站统一

robots = [
    ("写好代码，找到热爱", "大湾区软件岗位 · 每日更新", "去逛逛 →"),
    ("实习 / 校招 / 社招", "4-6 个月实习岗正在招人", "找实习 →"),
    ("云帮帮帮你改简历", "AI 助手在线，求职不孤单", "聊一聊 →"),
]

def draw_banner(idx, title, sub, action):
    im = Image.new("RGBA", (W, H), BG)
    d = ImageDraw.Draw(im)
    try:
        f_title = ImageFont.truetype("C:/Windows/Fonts/msyhbd.ttc", 40)
        f_sub = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 22)
        f_act = ImageFont.truetype("C:/Windows/Fonts/msyhbd.ttc", 20)
    except Exception:
        f_title = f_sub = f_act = ImageFont.load_default()

    # 左侧黄色竖条 + 标题文案
    d.rounded_rectangle((28, 42, 36, 198), radius=4, fill=YELLOW)
    d.text((56, 46), title, font=f_title, fill=INK)
    d.text((58, 108), sub, font=f_sub, fill=(65, 120, 130, 255))
    d.rounded_rectangle((58, 156, 210, 206), radius=20, fill=YELLOW)
    d.text((80, 166), action, font=f_act, fill=(255, 255, 255, 255))

    # 右侧抽象装饰：三张叠起的「职位卡」
    ox, oy = 452, 40
    for k in range(3):
        x, y = ox + k * 18, oy + k * 12
        d.rounded_rectangle((x, y, x + 170, y + 152), radius=16,
                            fill=(255, 255, 255, 235))
    d.rounded_rectangle((ox + 22, oy + 24, ox + 132, oy + 40), radius=8, fill=(160, 220, 226, 255))
    d.rounded_rectangle((ox + 22, oy + 58, ox + 148, oy + 73), radius=8, fill=(205, 236, 239, 255))
    d.rounded_rectangle((ox + 22, oy + 89, ox + 106, oy + 104), radius=8, fill=(205, 236, 239, 255))
    d.rounded_rectangle((ox + 22, oy + 118, ox + 92, oy + 134), radius=8, fill=YELLOW)
    im.convert("RGB").save(f"images/banner-{idx}.png", quality=95)
    print("生成 images/banner-%d.png" % idx)

for i, item in enumerate(robots, 1):
    draw_banner(i, *item)
