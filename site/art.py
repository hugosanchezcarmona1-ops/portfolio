"""Draw six lightweight, self-contained illustrations for the project index."""

from math import cos, sin
from pathlib import Path

DEST = Path(__file__).resolve().parents[1] / "docs" / "assets"
white = "#fff"
blue = "#244df4"
ink = "#172339"
slate = "#a5afc3"


def rect(x, y, w, h, fill, r=0, extra=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}" {extra}/>'


def text(
    x,
    y,
    value,
    size=14,
    color=ink,
    weight=600,
    family="Arial,sans-serif",
    anchor="start",
):
    return f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" font-weight="{weight}" fill="{color}" text-anchor="{anchor}">{value}</text>'


def circle(x, y, r, fill):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>'


def path(d, fill="none", stroke="none", width=1, extra=""):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{width}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'


def check(x, y, color):
    return path(f"M{x - 7} {y}l5 5 10-11", "none", color, 3)


def panel(x, y, w, h, fill=white, r=14):
    return rect(x, y, w, h, fill, r, 'filter="url(#shadow)"')


def save(name, begin, end, body):
    defs = f"""<defs>
<linearGradient id="bg" x2="1" y2="1"><stop stop-color="{begin}"/><stop offset="1" stop-color="{end}"/></linearGradient>
<filter id="shadow" x="-60%" width="220%" y="-50%" height="230%" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="12" stdDeviation="13" flood-color="#07133b" flood-opacity=".19"/></filter>
<pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#fff" opacity=".35"/></pattern>
</defs>"""
    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" width="580" height="342" viewBox="0 0 580 342">'
        + defs
        + rect(0, 0, 580, 342, "url(#bg)")
        + body
        + "</svg>"
    )
    (DEST / f"{name}.svg").write_text(svg + "\n")


def brief():
    body = rect(0, 0, 580, 342, "url(#grid)")
    body += '<g transform="rotate(-7 158 170)">' + panel(66, 43, 196, 231)
    body += rect(86, 64, 43, 47, "#edefff", 8) + text(96, 96, "Aa", 19, blue, 700)
    body += text(87, 144, "Brief", 24) + text(
        88, 168, "SKU  /  P01", 13, "#617090", 500, "monospace"
    )
    for j, w in enumerate([150, 127, 83]):
        body += rect(88, 194 + 16 * j, w, 6, "#dfe4ef", 3)
    body += "</g>"
    body += '<g transform="rotate(4 385 188)">' + panel(235, 78, 274, 200, "#121b38")
    body += "".join(
        circle(257 + 14 * i, 101, 4, c)
        for i, c in enumerate(["#ff9569", "#ffce75", "#78ebc5"])
    )
    body += text(422, 106, ".xml", 14, "#b7c9f8", 400, "monospace")
    for j, (s, c, dx) in enumerate(
        [
            ('&lt;preview sku="P01"&gt;', "#9db8ff", 0),
            ("&lt;before&gt;", "#56dcf6", 16),
            ("Linen", "#fbce8a", 32),
            ("&lt;/before&gt;", "#56dcf6", 16),
            ("&lt;/preview&gt;", "#9db8ff", 0),
        ]
    ):
        body += text(259 + dx, 141 + j * 25, s, 17, c, 500, "monospace")
    body += "</g>"
    body += circle(490, 258, 28, "#8ff5d3") + path(
        "M478 258l8 8 16-18", "none", "#0f414a", 5
    )
    save("fasart", "#6589ff", "#1837e7", body)


def scatter():
    body = ""
    for i in range(10):
        body += path(f"M{54 + 52 * i} 44v249", "none", "#303c55")
    for i in range(6):
        body += path(f"M54 {44 + 50 * i}h468", "none", "#303c55")
    for x, y, c in [
        (158, 136, "#a8a0ff"),
        (299, 234, "#ffb478"),
        (402, 120, "#5aead6"),
    ]:
        body += f'<ellipse cx="{x}" cy="{y}" rx="99" ry="56" transform="rotate(-24 {x} {y})" fill="{c}" fill-opacity=".08" stroke="{c}" stroke-opacity=".6" stroke-dasharray="4 5"/>'
        for i in range(23):
            angle = i * 2.39
            r = (i + 1) ** 0.5 / 5
            px, py = (
                round(82 * r * cos(angle)),
                round(45 * r * sin(angle) - 30 * r * cos(angle)),
            )
            body += circle(x + px, y + py, 4 + i % 3, c)
    body += (
        path("M363 141V63H215", "none", white, 1.3)
        + circle(363, 141, 10, white)
        + circle(363, 141, 6, "#21bda9")
    )
    body += (
        panel(164, 44, 138, 39, white, 8)
        + circle(184, 64, 5, "#16b6aa")
        + text(198, 69, "C03 · 18.4%", 15)
    )
    save("investoria", "#142542", "#0a1020", body)


def books():
    body = ""
    for i in range(5):
        body += path(
            f"M{-120 + i * 140} 337l430-250M{-120 + i * 140} 5l580 334",
            "none",
            "#f8f2ff",
            1.2,
        )
    body += '<g filter="url(#shadow)">'
    for i, (dx, depth, color, top, edge, spine) in enumerate(
        [
            (0, 166, "#593fd7", "#7660ee", "#c9bcff", "#4139b4"),
            (13, 111, "#ee6d35", "#ff9559", "#ffceb1", "#c84c2a"),
            (-4, 58, "#494cde", "#5366fd", "#bad3ff", "#353eaf"),
        ]
    ):
        body += f'<g transform="translate({dx} {depth})">'
        body += path("M144 79 302 1 437 65 278 148Z", top)
        body += path("M144 79 278 148 278 191 144 121Z", spine)
        body += path("M278 148 437 65 437 108 278 191Z", color)
        body += path("M282 152 431 75 431 101 282 179Z", "#f4f3ff")
        body += path("M286 166 429 91m-143 81 143-75", "none", edge, 2)
        body += path("M160 102l43 22m-43-13 22 11", "none", "#fff", 3)
        if i == 2:
            body += path("M223 66l87-42 34 17-87 42Z", "#e4edff") + path(
                "M280 94l69-33m-55 40 48-23", "none", "#e4edff", 4
            )
        body += "</g>"
    body += "</g>"
    body += (
        panel(329, 68, 174, 51, white, 26)
        + circle(357, 92, 9, "none")
        + '<circle cx="357" cy="92" r="9" stroke="#131923" fill="none" stroke-width="3"/>'
        + path("M363 99l7 7", "none", ink, 3)
    )
    body += rect(384, 90, 90, 6, "#bcc7e5", 3)
    save(
        "biblioteca",
        "#efeaff",
        "#bcacfd",
        '<g transform="translate(0,-29)">' + body + "</g>",
    )


def inbox():
    body = rect(0, 0, 580, 342, "url(#grid)")
    for j, (name, subtitle, color, dx) in enumerate(
        [
            ("Alba", "Web", "#c3cbff", 10),
            ("Nico", "Brief", "#ffdfbb", 61),
            ("Mar", "Email", "#b1f1d8", -5),
        ]
    ):
        y = 40 + 92 * j
        x = 91 + dx
        body += (
            panel(x, y, 338, 76)
            + circle(x + 40, y + 38, 22, color)
            + text(x + 40, y + 45, name[0], 19, ink, 700, "Arial", "middle")
        )
        body += text(x + 79, y + 33, name, 18) + rect(
            x + 79, y + 45, 105 + j * 15, 6, "#d7deec", 3
        )
        body += rect(x + 240, y + 24, 76, 28, color, 14) + text(
            x + 278, y + 43, subtitle, 14, ink, 600, "Arial", "middle"
        )
    save("hub", "#ffb478", "#fb693c", body)


def calendar():
    body = panel(55, 44, 470, 254)
    for i in range(5):
        x = 86 + i * 100
        body += text(
            x,
            84,
            ["09:00", "09:30", "10:00", "10:30", "11:00"][i],
            14,
            "#43516b",
            500,
            "monospace",
            "middle",
        )
        body += path(f"M{x} 102v169", "none", "#d5dfe6", 1, 'stroke-dasharray="4 4"')
    for y, x, w, c in [
        (109, 86, 150, "#95c4ff"),
        (151, 186, 150, "#5371ee"),
        (109, 386, 100, "#95c4ff"),
        (222, 86, 250, "#0e887a"),
        (222, 386, 100, "#0e887a"),
    ]:
        body += rect(x, y, w, 34, c, 7)
    body += rect(337, 99, 48, 169, "#eff7c4", 6)
    body += path(
        "M337 104v164M385 104v164", "none", "#759e51", 1, 'stroke-dasharray="3 4"'
    )
    body += panel(310, 152, 102, 36, ink, 8) + text(
        361, 176, "15 min", 16, white, 500, "monospace", "middle"
    )
    save("agenda", "#9ae7dc", "#57c1ae", body)


def interview():
    body = '<g transform="rotate(-6 255 165)">' + panel(108, 43, 292, 264)
    body += (
        circle(159, 96, 26, "#dfe5ff")
        + circle(159, 89, 9, blue)
        + path("M144 110q15-24 30 0q-15 17-30 0", blue)
    )
    body += rect(205, 80, 127, 10, ink, 5) + rect(205, 101, 89, 7, slate, 3)
    body += path("M135 139h236", "none", "#dce2ef", 2)
    for j, w in enumerate([191, 224, 145]):
        body += rect(137, 160 + 18 * j, w, 7, "#d9dfeb", 3)
    body += rect(137, 237, 80, 33, "#e3ebff", 6) + text(150, 259, "Python", 15, blue)
    body += "</g>"
    for j, (y, label, c, fg) in enumerate(
        [(98, "SQL", "#dce1ff", blue), (170, "Power BI", "#223551", white)]
    ):
        x = 317 - j * 31
        body += panel(x, y, 180, 56, fg if j else ink, 14)
        body += circle(x + 31, y + 28, 14, "#83ebbe" if not j else "#ffde78")
        body += (
            check(x + 31, y + 28, ink)
            if not j
            else text(x + 31, y + 34, "?", 18, ink, 700, "Arial", "middle")
        )
        body += text(x + 58, y + 35, label, 20, white if not j else ink)
    save("entrevista", "#ffe694", "#ffcb44", body)


if __name__ == "__main__":
    brief()
    scatter()
    books()
    inbox()
    calendar()
    interview()
