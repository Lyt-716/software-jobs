# -*- coding: utf-8 -*-
"""生成一套统一的「简约线性风」图标（PNG，4倍抗锯齿）。
tabBar 5 组(normal灰/active蓝) + 功能图标(蓝+白) + 方向图标(蓝)。
运行一次即可，全部放 images/ 下。
"""
from PIL import Image, ImageDraw
import math

SCALE = 4
SZ = 81 * SCALE
LW = 4 * SCALE

GRAY = (152, 162, 174, 255)   # #98a2ae
BLUE = (58, 110, 165, 255)    # #3a6ea5
WHITE = (255, 255, 255, 255)

def canvas():
    img = Image.new("RGBA", (SZ, SZ), (0, 0, 0, 0))
    return img, ImageDraw.Draw(img)

def finish(img, name):
    img.resize((81, 81), Image.LANCZOS).save("images/%s.png" % name)

def P(*pts):
    return [(int(x * SCALE), int(y * SCALE)) for x, y in pts]

def line(d, pts, c, w=LW):
    d.line(P(*pts), fill=c, width=w, joint="curve")

def rr(d, box, r, c, w=LW):
    d.rounded_rectangle(P(*box), radius=r * SCALE, outline=c, width=w)

# ================= tabBar =================
def draw_home(d, c):
    line(d, [(40, 15), (12, 40)], c); line(d, [(40, 15), (68, 40)], c)
    line(d, [(12, 40), (12, 66), (68, 66), (68, 40)], c)
    line(d, [(32, 66), (32, 48), (48, 48), (48, 66)], c)

def draw_jobs(d, c):
    rr(d, ((10, 28), (71, 68)), 6, c)
    d.arc(P((29, 14), (52, 42)), 180, 360, fill=c, width=LW)
    line(d, [(10, 45), (71, 45)], c, 3 * SCALE)

def draw_skills(d, c):
    pts = [(40, 18), (16, 60), (64, 60)]
    for a, b in [(0, 1), (1, 2), (2, 0)]:
        line(d, [pts[a], pts[b]], c, 3 * SCALE)
    for x, y in pts:
        d.ellipse(P((x - 9, y - 9), (x + 9, y + 9)), outline=c, width=LW)

def draw_msg(d, c):
    rr(d, ((10, 16), (71, 58)), 8, c)
    d.polygon(P((24, 56), (24, 72), (42, 56)), outline=c)
    line(d, [(24, 56), (42, 56)], c, 3 * SCALE)

def draw_mine(d, c):
    d.ellipse(P((28, 14), (54, 40)), outline=c, width=LW)
    d.arc(P((16, 42), (66, 84)), 180, 360, fill=c, width=LW)

# ================= 功能图标 =================
def draw_cloud(d, c):
    d.arc(P((16, 34), (40, 58)), 90, 270, fill=c, width=LW)
    d.arc(P((28, 18), (58, 48)), 180, 360, fill=c, width=LW)
    d.arc(P((46, 36), (66, 56)), 270, 450, fill=c, width=LW)
    line(d, [(22, 56), (62, 56)], c)

def draw_search(d, c):
    d.ellipse(P((16, 16), (54, 54)), outline=c, width=LW)
    line(d, [(50, 50), (70, 70)], c, 5 * SCALE)

def draw_chat(d, c):
    rr(d, ((9, 14), (52, 48)), 6, c)
    line(d, [(20, 48), (20, 60), (36, 48)], c, 3 * SCALE)
    rr(d, ((33, 34), (72, 62)), 6, c)
    line(d, [(44, 48), (60, 48)], c, 3 * SCALE)

def draw_calendar(d, c):
    rr(d, ((12, 20), (69, 68)), 5, c)
    line(d, [(12, 36), (69, 36)], c, 3 * SCALE)
    line(d, [(26, 14), (26, 26)], c, 3 * SCALE)
    line(d, [(55, 14), (55, 26)], c, 3 * SCALE)
    line(d, [(24, 50), (36, 50)], c, 3 * SCALE)
    line(d, [(46, 50), (58, 50)], c, 3 * SCALE)

def draw_megaphone(d, c):
    d.polygon(P((14, 34), (30, 34), (48, 20), (48, 60), (30, 46), (14, 46)), outline=c)
    d.arc(P((54, 28), (70, 52)), 290, 70, fill=c, width=3 * SCALE)
    line(d, [(24, 46), (24, 66)], c, 3 * SCALE)

def draw_clipboard(d, c):
    rr(d, ((18, 20), (63, 68)), 4, c)
    rr(d, ((30, 13), (51, 27)), 3, c, 3 * SCALE)
    line(d, [(28, 38), (53, 38)], c, 3 * SCALE)
    line(d, [(28, 50), (53, 50)], c, 3 * SCALE)

def draw_check(d, c):
    d.ellipse(P((14, 14), (67, 67)), outline=c, width=LW)
    line(d, [(28, 42), (38, 52), (55, 30)], c, 4 * SCALE)

def draw_heart(d, c):
    pts = []
    for i in range(0, 361):
        t = math.radians(i)
        x = 16 * (math.sin(t) ** 3)
        y = 13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)
        pts.append((40 + x * 1.7, 42 - y * 1.7))
    line(d, pts, c, LW)

def draw_doc(d, c):
    rr(d, ((20, 14), (61, 68)), 4, c)
    line(d, [(28, 30), (53, 30)], c, 3 * SCALE)
    line(d, [(28, 42), (53, 42)], c, 3 * SCALE)
    line(d, [(28, 54), (45, 54)], c, 3 * SCALE)

def draw_user(d, c):
    d.ellipse(P((28, 16), (54, 42)), outline=c, width=LW)
    d.arc(P((18, 44), (64, 82)), 180, 360, fill=c, width=LW)

def draw_arrow_up(d, c):
    line(d, [(24, 58), (58, 24)], c)
    line(d, [(38, 24), (58, 24), (58, 44)], c)

def draw_briefcase(d, c):  # 公文包（社招）
    draw_jobs(d, c)

def draw_book(d, c):  # 书 / 指南
    line(d, [(40, 22), (40, 66)], c)
    line(d, [(40, 24), (16, 20), (16, 60), (40, 64)], c)
    line(d, [(40, 24), (64, 20), (64, 60), (40, 64)], c)

def draw_graduation(d, c):  # 学士帽
    d.polygon(P((40, 16), (70, 32), (40, 50), (10, 32)), outline=c)
    d.arc(P((24, 44), (56, 66)), 0, 180, fill=c, width=LW)
    line(d, [(70, 32), (70, 56)], c, 3 * SCALE)

def draw_bell(d, c):  # 铃铛 / 订阅
    d.arc(P((26, 22), (54, 52)), 180, 360, fill=c, width=LW)
    line(d, [(26, 50), (18, 60)], c, 3 * SCALE)
    line(d, [(54, 50), (62, 60)], c, 3 * SCALE)
    line(d, [(16, 60), (64, 60)], c, 3 * SCALE)
    d.ellipse(P((36, 62), (44, 70)), outline=c, width=3 * SCALE)

def draw_cert(d, c):  # 证书 / 徽章
    rr(d, ((22, 14), (59, 52)), 4, c)
    line(d, [(30, 28), (51, 28)], c, 3 * SCALE)
    line(d, [(30, 38), (46, 38)], c, 3 * SCALE)
    d.polygon(P((30, 52), (26, 70), (40, 62), (54, 70), (50, 52)), outline=c)

def draw_target(d, c):  # 靶心 / 求职意向
    d.ellipse(P((14, 14), (67, 67)), outline=c, width=LW)
    d.ellipse(P((28, 28), (53, 53)), outline=c, width=LW)
    d.ellipse(P((36, 36), (45, 45)), fill=c)

def draw_help(d, c):  # 问号圈
    d.ellipse(P((14, 14), (67, 67)), outline=c, width=LW)
    d.arc(P((30, 28), (50, 46)), 180, 350, fill=c, width=3 * SCALE)
    line(d, [(40, 45), (40, 54)], c, 3 * SCALE)
    d.ellipse(P((37, 57), (43, 63)), fill=c)

def draw_setting(d, c):  # 齿轮（简化：圆+六个齿）
    d.ellipse(P((28, 28), (53, 53)), outline=c, width=LW)
    import math as m
    cx, cy = 40, 40
    for i in range(8):
        a = m.radians(i * 45)
        x1, y1 = cx + 16 * m.cos(a), cy + 16 * m.sin(a)
        x2, y2 = cx + 24 * m.cos(a), cy + 24 * m.sin(a)
        line(d, [(x1, y1), (x2, y2)], c, 6 * SCALE)

def draw_edit(d, c):  # 铅笔
    line(d, [(20, 62), (20, 50), (54, 16), (66, 28), (32, 62), (20, 62)], c, 3 * SCALE)
    line(d, [(48, 22), (60, 34)], c, 3 * SCALE)

def draw_info(d, c):  # 信息圈
    d.ellipse(P((14, 14), (67, 67)), outline=c, width=LW)
    line(d, [(40, 34), (40, 56)], c, 4 * SCALE)
    d.ellipse(P((37, 24), (43, 30)), fill=c)

# ================= 方向图标 =================
def draw_server(d, c):
    rr(d, ((16, 20), (65, 40)), 4, c)
    rr(d, ((16, 46), (65, 66)), 4, c)
    d.ellipse(P((24, 28), (30, 34)), fill=c); d.ellipse(P((24, 54), (30, 60)), fill=c)

def draw_code(d, c):
    line(d, [(30, 26), (14, 40), (30, 54)], c, 3 * SCALE)
    line(d, [(50, 26), (66, 40), (50, 54)], c, 3 * SCALE)
    line(d, [(46, 20), (34, 60)], c, 3 * SCALE)

def draw_phone(d, c):
    rr(d, ((26, 12), (55, 70)), 6, c)
    line(d, [(36, 18), (45, 18)], c, 3 * SCALE)

def draw_star(d, c):  # 鸿蒙/星
    pts = []
    for i in range(10):
        a = math.radians(-90 + i * 36)
        r = 28 if i % 2 == 0 else 11
        pts.append((40 + r * math.cos(a), 40 + r * math.sin(a)))
    d.polygon(P(*pts), outline=c)

def draw_chip(d, c):
    rr(d, ((26, 26), (55, 55)), 4, c)
    for x in (34, 47):
        line(d, [(x, 14), (x, 26)], c, 3 * SCALE)
        line(d, [(x, 55), (x, 67)], c, 3 * SCALE)
    for y in (34, 47):
        line(d, [(14, y), (26, y)], c, 3 * SCALE)
        line(d, [(55, y), (67, y)], c, 3 * SCALE)

def draw_data(d, c):  # 数据库
    d.ellipse(P((16, 20), (65, 36)), outline=c, width=LW)
    line(d, [(16, 28), (16, 60)], c, 3 * SCALE)
    line(d, [(65, 28), (65, 60)], c, 3 * SCALE)
    d.arc(P((16, 44), (65, 68)), 0, 180, fill=c, width=LW)
    line(d, [(16, 52), (65, 52)], c, 3 * SCALE)

# ================ 生成 ================
tabs = {"tab-home": draw_home, "tab-jobs": draw_jobs, "tab-skills": draw_skills,
        "tab-msg": draw_msg, "tab-mine": draw_mine}
for name, fn in tabs.items():
    for suffix, color in [("", GRAY), ("-active", BLUE)]:
        img, d = canvas(); fn(d, color); finish(img, name + suffix)

funcs = {
    "ic-cloud": draw_cloud, "ic-search": draw_search, "ic-chat": draw_chat,
    "ic-calendar": draw_calendar, "ic-megaphone": draw_megaphone,
    "ic-clipboard": draw_clipboard, "ic-check": draw_check, "ic-heart": draw_heart,
    "ic-doc": draw_doc, "ic-user": draw_user, "ic-arrow-up": draw_arrow_up,
    "ic-briefcase": draw_briefcase, "ic-book": draw_book,
    "ic-graduation": draw_graduation, "ic-bell": draw_bell, "ic-cert": draw_cert,
    "ic-target": draw_target, "ic-help": draw_help, "ic-setting": draw_setting,
    "ic-edit": draw_edit, "ic-info": draw_info,
}
for name, fn in funcs.items():
    img, d = canvas(); fn(d, BLUE); finish(img, name)
    img, d = canvas(); fn(d, WHITE); finish(img, name + "-white")

dirs = {"dir-server": draw_server, "dir-code": draw_code, "dir-phone": draw_phone,
        "dir-star": draw_star, "dir-check": draw_check, "dir-chip": draw_chip,
        "dir-data": draw_data}
for name, fn in dirs.items():
    img, d = canvas(); fn(d, BLUE); finish(img, name)

print("图标生成完成：%d 个文件" % (len(tabs) * 2 + len(funcs) * 2 + len(dirs)))
