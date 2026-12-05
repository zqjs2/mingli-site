# -*- coding: utf-8 -*-
"""生成先天六十四卦圆图与方图（PNG，2x 分辨率）"""
import math, os
from PIL import Image, ImageDraw, ImageFont

FONT = "C:/Windows/Fonts/msyh.ttc"
FONT_B = "C:/Windows/Fonts/msyhbd.ttc"

TRIG = {  # 自下而上三爻，1 阳 0 阴
    "乾": (1, 1, 1), "兑": (1, 1, 0), "离": (1, 0, 1), "震": (1, 0, 0),
    "巽": (0, 1, 1), "坎": (0, 1, 0), "艮": (0, 0, 1), "坤": (0, 0, 0),
}
ORDER = ["乾", "兑", "离", "震", "巽", "坎", "艮", "坤"]

# 上卦 -> (下卦顺序 乾兑离震巽坎艮坤) 的卦名
TABLE = {
    "乾": ["乾", "履", "同人", "无妄", "姤", "讼", "遁", "否"],
    "兑": ["夬", "兑", "革", "随", "大过", "困", "咸", "萃"],
    "离": ["大有", "睽", "离", "噬嗑", "鼎", "未济", "旅", "晋"],
    "震": ["大壮", "归妹", "丰", "震", "恒", "解", "小过", "豫"],
    "巽": ["小畜", "中孚", "家人", "益", "巽", "涣", "渐", "观"],
    "坎": ["需", "节", "既济", "屯", "井", "坎", "蹇", "比"],
    "艮": ["大畜", "损", "贲", "颐", "蛊", "蒙", "艮", "剥"],
    "坤": ["泰", "临", "明夷", "复", "升", "师", "谦", "坤"],
}

def six(upper, lower):
    return TRIG[lower] + TRIG[upper]  # 自下而上

def font(sz, bold=False):
    return ImageFont.truetype(FONT_B if bold else FONT, sz)

def draw_yao(d, cx, cy, lines, horizontal=True,
             length=34, thick=5, gap=13, yin_gap=10):
    """在 (cx,cy) 处画六爻；lines 自下而上；horizontal=True 时爻线水平（方图），
    否则由调用者旋转。这里只实现水平绘制。"""
    n = len(lines)
    total = (n - 1) * gap
    y0 = cy - total / 2
    for i, v in enumerate(lines):
        # lines 自下而上，绘制时上爻在上：index 0 在最下
        y = y0 + (n - 1 - i) * gap
        if v:
            d.rectangle([cx - length / 2, y - thick / 2, cx + length / 2, y + thick / 2], fill="black")
        else:
            seg = (length - yin_gap) / 2
            d.rectangle([cx - length / 2, y - thick / 2, cx - length / 2 + seg, y + thick / 2], fill="black")
            d.rectangle([cx + length / 2 - seg, y - thick / 2, cx + length / 2, y + thick / 2], fill="black")

# ---------------- 圆图 ----------------
def circle_order():
    right = ["乾"] + ["姤", "大过", "鼎", "恒", "巽", "井", "蛊", "升",
                      "讼", "困", "未济", "解", "涣", "坎", "蒙", "师",
                      "遁", "咸", "旅", "小过", "渐", "蹇", "艮", "谦",
                      "否", "萃", "晋", "豫", "观", "比", "剥", "坤"]
    left = ["复", "颐", "屯", "益", "震", "噬嗑", "随", "无妄",
            "明夷", "贲", "既济", "家人", "丰", "离", "革", "同人",
            "临", "损", "节", "中孚", "归妹", "睽", "兑", "履",
            "泰", "大畜", "需", "小畜", "大壮", "大有", "夬"]
    seq = right + left
    assert len(seq) == 64 and len(set(seq)) == 64, len(seq)
    return seq

def make_circle(path):
    S = 1600
    img = Image.new("RGB", (S, S), "white")
    d = ImageDraw.Draw(img)
    cx = cy = S / 2
    R = 720
    seq = circle_order()

    # 参考圆
    d.ellipse([cx - R, cy - R, cx + R, cy + R], outline=(200, 200, 200), width=2)
    d.ellipse([cx - 430, cy - 430, cx + 430, cy + 430], outline=(200, 200, 200), width=2)

    n = 64
    for i, name in enumerate(seq):
        a = math.radians(-90 + i * 360 / n)  # 0=顶部, 顺时针
        ux, uy = math.cos(a), math.sin(a)
        px, py = -uy, ux  # 切向
        # 找上下卦
        upper = lower = None
        for u in ORDER:
            for j, l in enumerate(ORDER):
                if TABLE[u][j] == name:
                    upper, lower = u, l
        lines = six(upper, lower)
        length = 34
        thick = 5
        gap = 12
        r_in = 490
        for k, v in enumerate(lines):  # k=0 初爻，靠内
            r = r_in + k * gap
            mx, my = cx + ux * r, cy + uy * r
            if v:
                d.line([mx - px * length / 2, my - py * length / 2,
                        mx + px * length / 2, my + py * length / 2], fill="black", width=thick)
            else:
                seg = (length - 10) / 2
                d.line([mx - px * length / 2, my - py * length / 2,
                        mx - px * (length / 2 - seg), my - py * (length / 2 - seg)], fill="black", width=thick)
                d.line([mx + px * (length / 2 - seg), my + py * (length / 2 - seg),
                        mx + px * length / 2, my + py * length / 2], fill="black", width=thick)
        # 卦名（水平书写，置于外圈）
        rn = 606
        tx, ty = cx + ux * rn, cy + uy * rn
        f = font(17, bold=True)
        w = d.textlength(name, font=f)
        d.text((tx - w / 2, ty - 12), name, font=f, fill="black")

    # 八卦方位（内圈）
    bagua = [("乾", 0, "南"), ("兑", 45 * 1, "东南"), ("离", 90, "东"), ("震", 135, "东北"),
             ("坤", 180, "北"), ("艮", 225, "西北"), ("坎", 270, "西"), ("巽", 315, "西南")]
    # 注意：屏幕坐标 y 向下，方位标注按先天图视觉位置手动指定
    pos = {"乾": (0, -1), "兑": (-0.707, -0.707), "离": (-1, 0), "震": (-0.707, 0.707),
           "坤": (0, 1), "艮": (0.707, 0.707), "坎": (1, 0), "巽": (0.707, -0.707)}
    dirname = {"乾": "南", "兑": "东南", "离": "东", "震": "东北",
               "坤": "北", "艮": "西北", "坎": "西", "巽": "西南"}
    f2 = font(19, bold=True)
    f3 = font(15)
    for t in ORDER:
        dx, dy = pos[t]
        bx, by = cx + dx * 300, cy + dy * 300
        w = d.textlength(t, font=f2)
        d.text((bx - w / 2, by - 26), t, font=f2, fill=(120, 90, 40))
        nm = dirname[t]
        w2 = d.textlength(nm, font=f3)
        d.text((bx - w2 / 2, by + 2), nm, font=f3, fill=(150, 120, 70))

    d.text((30, 24), "先天六十四卦圆图", font=font(34, True), fill="black")
    d.text((30, 76), "自乾起顺时针：右半为姤至坤（阴长），左半为复至乾（阳长）", font=font(20), fill=(90, 90, 90))
    img.save(path, quality=92)
    print("saved", path, img.size)

# ---------------- 方图 ----------------
def make_square(path):
    cell_w, cell_h = 148, 150
    m = 120
    W = m * 2 + cell_w * 8
    H = m * 2 + cell_h * 8 + 80
    img = Image.new("RGB", (W, H), "white")
    d = ImageDraw.Draw(img)
    d.text((40, 30), "先天六十四卦方图", font=font(34, True), fill="black")
    d.text((40, 80), "竖列自上卦乾起（自左向右：乾兑离震巽坎艮坤），横行自下卦乾起（自下而上：乾兑离震巽坎艮坤）",
           font=font(19), fill=(90, 90, 90))

    top = 140
    # 网格
    for r in range(9):
        y = top + r * cell_h
        d.line([m, y, m + cell_w * 8, y], fill=(215, 215, 215), width=2)
    for c in range(9):
        x = m + c * cell_w
        d.line([x, top, x, top + cell_h * 8], fill=(215, 215, 215), width=2)

    fname = font(20, bold=True)
    for rr in range(8):          # 行：自下而上 下卦 乾..坤
        lower = ORDER[rr]
        for cc in range(8):      # 列：自左向右 上卦 乾..坤
            upper = ORDER[cc]
            name = TABLE[upper][ORDER.index(lower)]
            cx = m + cc * cell_w + cell_w / 2
            cy = top + (7 - rr) * cell_h + cell_h / 2
            draw_yao(d, cx, cy - 16, six(upper, lower), length=72, thick=6, gap=11, yin_gap=16)
            w = d.textlength(name, font=fname)
            d.text((cx - w / 2, cy + 34), name, font=fname, fill="black")

    # 轴标注
    f4 = font(19, bold=True)
    for cc in range(8):
        t = ORDER[cc]
        w = d.textlength(t, font=f4)
        d.text((m + cc * cell_w + cell_w / 2 - w / 2, top + cell_h * 8 + 14), t, font=f4, fill=(120, 90, 40))
    for rr in range(8):
        t = ORDER[rr]
        w = d.textlength(t, font=f4)
        d.text((m - 36, top + (7 - rr) * cell_h + cell_h / 2 - 14 - w / 2 + 6), t, font=f4, fill=(120, 90, 40))
    d.text((m, top + cell_h * 8 + 44), "此行为上卦（自左向右：乾 兑 离 震 巽 坎 艮 坤）　｜　左侧一列为下卦（自下而上：乾 兑 离 震 巽 坎 艮 坤）", font=font(17), fill=(120, 120, 120))
    img.save(path, quality=92)
    print("saved", path, img.size)

if __name__ == "__main__":
    out = r"G:\mingli-site\docs\assets\yijing\gua64"
    os.makedirs(out, exist_ok=True)
    make_circle(os.path.join(out, "fangyuan-yuan.jpg"))
    make_square(os.path.join(out, "fangyuan-fang.jpg"))
