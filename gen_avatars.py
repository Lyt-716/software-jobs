# gen_avatars.py —— 生成简洁的人物头像（透明底圆形，避免显示成扁椭圆）
from PIL import Image, ImageDraw

def avatar(name, bg, ink):
    S = 120
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse((2, 2, S - 2, S - 2), fill=bg)
    # 头
    d.ellipse((40, 24, 80, 64), fill=ink)
    # 肩膀
    d.pieslice((20, 58, 100, 126), 180, 360, fill=ink)
    im.save("images/%s.png" % name)
    print("生成 images/%s.png" % name)

avatar("avatar-hr", (223, 240, 243, 255), (58, 110, 165, 255))
avatar("avatar-recruiter", (255, 244, 207, 255), (185, 137, 0, 255))
avatar("avatar-me", (204, 255, 255, 255), (37, 110, 120, 255))
