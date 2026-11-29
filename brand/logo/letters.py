"""The Krijo Studio letters, drawn from scratch (no font).

y points down, the cap line is 0 and the baseline is H. `s` is the vertical stroke and `h` the horizontal one,
so widths can change without changing the stroke weight.
"""

import math

import pathops
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

KAPPA = 0.60  # curve handle length: slightly squarer than a circle
LEG = math.tan(math.radians(15))  # the legs of K and R lean 15 degrees


def poly(pts):
    p = pathops.Path()
    pen = p.getPen()
    pen.moveTo(pts[0])
    for q in pts[1:]:
        pen.lineTo(q)
    pen.closePath()
    return p


def union(paths):
    r = pathops.Path()
    for p in paths:
        r = pathops.op(r, p, pathops.PathOp.UNION)
    return r


def diff(a, b):
    return pathops.op(a, b, pathops.PathOp.DIFFERENCE)


def inter(a, b):
    return pathops.op(a, b, pathops.PathOp.INTERSECTION)


def shift(p, dx, dy=0.0):
    r = pathops.Path()
    p.draw(TransformPen(r.getPen(), (1, 0, 0, 1, dx, dy)))
    return r


def to_d(p):
    pen = SVGPathPen(None, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
    p.draw(pen)
    return pen.getCommands()


def box(x0, y0, x1, y1, tl=(0, 0), tr=(0, 0), br=(0, 0), bl=(0, 0)):
    """A box whose corners are (rx, ry) radii; (0, 0) is a square corner."""
    k = 1 - KAPPA
    p = pathops.Path()
    pen = p.getPen()
    pen.moveTo((x0 + tl[0], y0))
    pen.lineTo((x1 - tr[0], y0))
    if tr[0]:
        pen.curveTo((x1 - tr[0] * k, y0), (x1, y0 + tr[1] * k), (x1, y0 + tr[1]))
    pen.lineTo((x1, y1 - br[1]))
    if br[0]:
        pen.curveTo((x1, y1 - br[1] * k), (x1 - br[0] * k, y1), (x1 - br[0], y1))
    pen.lineTo((x0 + bl[0], y1))
    if bl[0]:
        pen.curveTo((x0 + bl[0] * k, y1), (x0, y1 - bl[1] * k), (x0, y1 - bl[1]))
    pen.lineTo((x0, y0 + tl[1]))
    if tl[0]:
        pen.curveTo((x0, y0 + tl[1] * k), (x0 + tl[0] * k, y0), (x0 + tl[0], y0))
    pen.closePath()
    return p


class Face:
    """One line of letters: cap height H, vertical stroke s, horizontal stroke h."""

    def __init__(self, H, s, h=None, over=0.012):
        self.H, self.s, self.h = H, s, h or s * 0.86
        self.o = H * over  # overshoot for round letters

    def radii(self, w):
        """Outer and inner corner radii of a round letter."""
        rx = w * 0.5
        ry = min(self.H * 0.34, rx * 1.12)
        irx = max(rx - self.s, 2)
        return (rx, ry), (irx, max(min(ry - self.h, irx * 1.5), 2))

    def O(self, w):
        s, h, o = self.s, self.h, self.o
        ro, ri = self.radii(w)
        return diff(
            box(0, -o, w, self.H + o, ro, ro, ro, ro),
            box(s, h - o, w - s, self.H + o - h, ri, ri, ri, ri),
        )

    def D(self, w):
        s, h, z = self.s, self.h, (0, 0)
        ro, ri = self.radii(w)
        return diff(box(0, 0, w, self.H, z, ro, ro, z), box(s, h, w - s, self.H - h, z, ri, ri, z))

    def U(self, w):
        s, z = self.s, (0, 0)
        ro, ri = self.radii(w)
        yb = self.H + self.o
        return diff(box(0, 0, w, yb, z, z, ro, ro), box(s, -5, w - s, yb - self.h, z, z, ri, ri))

    def J(self, w, hook=0.36):
        y = self.H * (1 - hook)
        return diff(self.U(w), poly([(-5, -10), (w - self.s, -10), (w - self.s, y), (-5, y)]))

    def I(self, w=None):
        return box(0, 0, self.s, self.H)

    def T(self, w):
        return union([box(0, 0, w, self.h), box((w - self.s) / 2, 0, (w + self.s) / 2, self.H)])

    def R(self, w):
        """Round bowl; the leg runs from under the bowl out to the baseline."""
        H, s, h, z = self.H, self.s, self.h, (0, 0)
        bw = w * 0.97
        bh = H * 0.565
        ro, ri = self.radii(bw)
        out = (ro[0], min(ro[1], bh * 0.5))
        iry = max(min(ri[1], (bh - 2 * h) * 0.5), 2)
        ins = (min(ri[0], iry * 1.15), iry)
        bowl = diff(box(0, 0, bw, bh, z, out, out, z), box(s, h, bw - s, bh - h, z, ins, ins, z))
        leg_w = s * 1.03
        xb = w + s * 0.05
        y0 = bh - h * 0.6
        lean = min(LEG, (xb - s * 1.12 - leg_w) / (H - y0))  # keep the leg clear of the stem
        xt = xb - lean * (H - y0)
        leg = poly([(xt - leg_w, y0), (xt, y0), (xb, H), (xb - leg_w, H)])
        return union([box(0, 0, s, H), bowl, leg])

    def K(self, w, reach=0.42, join=0.68):
        """The arm narrows toward the stem; the leg starts on the arm's centre line, so nothing pokes out."""
        H, s = self.H, self.s
        x0 = s - 1
        arm = poly([(w - s * 1.15, 0), (w - s * 0.02, 0), (x0, H * join), (x0, H * reach)])
        leg_w = s * 1.08
        xb = w + s * 0.05
        lean = max(LEG, (w - s) * 0.84 / H)
        leg = poly([(xb - lean * H - leg_w, 0), (xb - lean * H, 0), (xb, H), (xb - leg_w, H)])
        below = poly([
            (w - s * 0.58, 0), (x0, H * (join + reach) / 2), (x0, H + 5), (w + 99, H + 5), (w + 99, 0),
        ])
        return union([box(0, 0, s, H), arm, inter(leg, below)])

    def S(self, w):
        """Point-symmetric: the lower edge of the spine is the upper edge turned 180 degrees."""
        H, s, h = self.H, self.s, self.h
        (R, ry_out), (r, _) = self.radii(w)
        k = 1 - KAPPA
        y0, y1 = -self.o, H + self.o
        m = (y0 + y1) / 2
        cut = H * 0.335  # depth of the two terminals
        ya, yc = m - H * 0.118, m + H * 0.232
        bend = (yc - ya) * 0.54
        Ry = min(ry_out, ya - y0)
        ry = max((2 * m - yc) - (y0 + h), 1)
        za, zc = 2 * m - ya, 2 * m - yc
        p = pathops.Path()
        q = p.getPen()
        q.moveTo((w, y0 + cut))
        q.lineTo((w, y0 + Ry))
        q.curveTo((w, y0 + Ry * k), (w - R * k, y0), (w - R, y0))
        q.lineTo((R, y0))
        q.curveTo((R * k, y0), (0, y0 + Ry * k), (0, y0 + Ry))
        q.lineTo((0, ya))
        q.curveTo((0, ya + bend), (w - s, yc - bend), (w - s, yc))
        q.lineTo((w - s, y1 - h - ry))
        q.curveTo((w - s, y1 - h - ry * k), (w - s - r * k, y1 - h), (w - s - r, y1 - h))
        q.lineTo((s + r, y1 - h))
        q.curveTo((s + r * k, y1 - h), (s, y1 - h - ry * k), (s, y1 - h - ry))
        q.lineTo((s, y1 - cut))
        q.lineTo((0, y1 - cut))
        q.lineTo((0, y1 - Ry))
        q.curveTo((0, y1 - Ry * k), (R * k, y1), (R, y1))
        q.lineTo((w - R, y1))
        q.curveTo((w - R * k, y1), (w, y1 - Ry * k), (w, y1 - Ry))
        q.lineTo((w, za))
        q.curveTo((w, za - bend), (s, zc + bend), (s, zc))
        q.lineTo((s, y0 + h + ry))
        q.curveTo((s, y0 + h + ry * k), (s + r * k, y0 + h), (s + r, y0 + h))
        q.lineTo((w - s - r, y0 + h))
        q.curveTo((w - s - r * k, y0 + h), (w - s, y0 + h + ry * k), (w - s, y0 + h + ry))
        q.lineTo((w - s, y0 + cut))
        q.closePath()
        return p


KERN = {"KR": 1, "JO": -1, "ST": -2, "TU": -1}


def line(face, word, widths, gap, y=0.0):
    """Set a word. Returns its letter shapes and its width."""
    x, out = 0.0, []
    for i, ch in enumerate(word):
        w = face.s if ch == "I" else widths[ch]
        out.append(shift(getattr(face, ch)(w), x, y))
        x += w
        if i < len(word) - 1:
            x += gap + KERN.get(word[i:i + 2], 0)
    return out, x


def fit(face, word, widths, gap, target):
    """Scale only the letter widths (never the strokes) so the word is exactly `target` wide."""
    fixed = face.s * word.count("I") + gap * (len(word) - 1)
    fixed += sum(KERN.get(word[i:i + 2], 0) for i in range(len(word) - 1))
    f = (target - fixed) / sum(widths[c] for c in word if c != "I")
    return {c: w * f for c, w in widths.items()}


def block(width, H1, H2, s1, s2, gap, h1, h2, w1, w2):
    """KRIJO over STUDIO, both lines exactly `width` wide."""
    a, b = Face(H1, s1, h1), Face(H2, s2, h2)
    top, _ = line(a, "KRIJO", fit(a, "KRIJO", w1, gap, width), gap)
    low, _ = line(b, "STUDIO", fit(b, "STUDIO", w2, gap, width), gap, H1 + gap * 1.15)
    return top + low
