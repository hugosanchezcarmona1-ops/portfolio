"""Render the two static entry points and the project pages, with no build dependencies."""

from html import escape
from pathlib import Path

from content import BASE, LINKEDIN, OWNER, PROJECTS, REPO

ROOT = Path(__file__).resolve().parents[1] / "docs"
NAME = "Hugo Sánchez Carmona"


def svg(name):
    paths = {
        "arrow": "M5 12h14m-6-6 6 6-6 6",
        "out": "M5 19 19 5M6 5h13v13",
        "back": "M19 12H5m6-6-6 6 6 6",
        "down": "M12 4v16m-6-6 6 6 6-6",
        "code": "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
        "globe": "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-5 5-5 15 0 20 5-5 5-15 0-20",
    }
    return f'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24"><path d="{paths[name]}"/></svg>'


def anchor(url, label, cls="inline"):
    return f'<a class="{cls}" href="{url}">{label} {svg("out")}</a>'


def render(language, project=None):
    english = language == "en"

    def t(es, en):
        return en if english else es

    def tr(pair):
        return t(*pair)

    folder = t("", "en/")
    slug = project["slug"] + "/" if project else ""
    route = folder + slug
    root = "../" * route.count("/") or "./"
    home = "../" if project else "./"
    alternate = root + t("en/", "") + slug

    def tags(p):
        return (
            '<ul class="tech">'
            + "".join(f"<li>{item}</li>" for item in p["tech"])
            + "</ul>"
        )

    title = (
        tr(project["name"]) + " · " + NAME
        if project
        else NAME
        + t(" · Datos, software e IA aplicada", " · Data, software and applied AI")
    )
    desc = (
        tr(project["intro"])
        if project
        else t(
            "Explora seis proyectos de Hugo Sánchez Carmona con demostraciones interactivas, código y pruebas, desde FASART hasta una biblioteca con búsqueda semántica.",
            "Explore six projects by Hugo Sánchez Carmona with interactive demos, code and tests, from FASART to a library with semantic search.",
        )
    )
    demo_css = (
        f'<link rel="stylesheet" href="{root}assets/demos.css">' if project else ""
    )
    out = f"""<!doctype html>
<html lang="{language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)}</title>
<meta name="description" content="{escape(desc)}">
<link rel="canonical" href="{BASE}{route}">
<link rel="alternate" hreflang="es" href="{BASE}{slug}">
<link rel="alternate" hreflang="en" href="{BASE}en/{slug}">
<meta property="og:title" content="{escape(title)}">
<meta property="og:description" content="{escape(desc)}">
<meta property="og:type" content="website">
<meta property="og:image" content="{BASE}assets/cover{t("", "-en")}.png">
<meta property="og:url" content="{BASE}{route}">
<meta name="theme-color" content="#fcfcfa">
<link rel="icon" href="{root}assets/mark.svg" type="image/svg+xml">
<link rel="preload" href="{root}assets/fonts/manrope.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{root}assets/style.css">{demo_css}
<script type="module" src="{root}js/{"case" if project else "home"}.mjs"></script>
</head>
<body data-page="{slug.rstrip("/") or "home"}">
<a class="skip" href="#main">{t("Saltar al contenido", "Skip to content")}</a>
<header><nav class="wrap top" aria-label="{t("Principal", "Main")}">
<a class="brand" href="{home}"><img width="38" height="38" src="{root}assets/mark.svg" alt=""> <span>Hugo Sánchez<span class="surname"> Carmona</span></span></a>
<div class="navlinks"><a href="{home}#projects">{t("Proyectos", "Projects")}</a><a href="{home}#about">{t("Perfil", "About")}</a></div>
<a class="language" href="{alternate}" hreflang="{t("en", "es")}" aria-label="{t("EN · View in English", "ES · Ver en español")}">{svg("globe")} {t("EN", "ES")}</a>
{anchor(LINKEDIN, "LinkedIn", "linkedin")}</nav></header>
<main id="main" class="wrap">"""
    if not project:
        buttons = [
            ("all", "Todos", "All"),
            ("data", "Datos", "Data"),
            ("software", "Software", "Software"),
            ("ai", "IA", "AI"),
        ]
        filters = "".join(
            f'<button data-filter="{key}" aria-pressed="{str(key == "all").lower()}">{t(es, en)}</button>'
            for key, es, en in buttons
        )
        out += f"""
<section class="hero"><div class="pitch">
<p class="eyebrow"><span class="dot"></span>{t("Portfolio de proyectos", "Project portfolio")}</p>
<h1>{t("Datos, software<br>e IA <em>aplicada.</em>", "Data, software<br>&amp; <em>applied AI.</em>")}</h1>
<p class="summary">{t("Soy Hugo. Desarrollo herramientas para equipos de comercio digital y operaciones. En L’Oréal automaticé la preparación de contenidos para tiendas online.", "I’m Hugo. I build tools for e-commerce and operations teams, from content automation at L’Oréal to intelligent document search.")}</p>
<div class="actions"><a class="primary" href="#projects">{t("Explorar proyectos", "Explore projects")} {svg("down")}</a>{anchor(REPO, t("Ver código", "View code"))}</div>
</div>
<figure id="surface"><div id="terrain"></div>
<figcaption><span class="chart-label">{t("Demanda por hora", "Hourly demand")}</span><span>{t("Simulación", "Simulation")}</span></figcaption>
</figure></section>
<section id="projects"><div class="section-top"><h2>{t("Proyectos", "Projects")} <sup id="count">06</sup></h2>
<div class="filters" role="group" aria-label="{t("Filtrar proyectos", "Filter projects")}">{filters}</div></div>
<div class="cards">"""
        for p in PROJECTS:
            out += f"""
<article data-roles="{" ".join(p["roles"])}"><a href="{p["slug"]}/" class="card">
<div class="art"><img src="{root}assets/{p["slug"]}.svg" alt="" width="580" height="342"></div>
<div class="card-info"><span class="eyebrow">{tr(p["field"])}</span>
<h3>{tr(p["name"])} {svg("arrow")}</h3>
<p>{tr(p["intro"])}</p>{tags(p)}</div></a></article>"""
        out += f"""
</div></section>
<section id="about"><div><p class="eyebrow">{t("Perfil", "About me")}</p><h2>{NAME}</h2></div>
<div><p>{t("Mi formación combina Digital Business con Big Data, Business Analytics e Inteligencia Artificial en ESIC. En L’Oréal trabajé con equipos de e-commerce y Salesforce Commerce Cloud. También he desarrollado herramientas para gestionar reservas, conversaciones y datos comerciales.", "I studied Digital Business at ESIC and pursued a master’s in Big Data, Business Analytics and Artificial Intelligence. At L’Oréal I worked with e-commerce teams and Salesforce Commerce Cloud. I’ve also developed tools for bookings, customer conversations and sales data.")}</p>
<p>{t("Me interesan puestos de análisis de datos, desarrollo de software junior e IA aplicada. Para hablar conmigo sobre un proyecto o una oportunidad, puedes escribirme por LinkedIn.", "I’m interested in data analyst, junior software engineer and applied AI roles. Reach out on LinkedIn to discuss a project or opportunity.")}</p>
<div class="actions">{anchor(LINKEDIN, t("Contactar en LinkedIn", "Connect on LinkedIn"), "primary")}{anchor(OWNER, "GitHub")}</div></div></section>"""
    else:
        p = project
        index = PROJECTS.index(p)
        nxt = PROJECTS[(index + 1) % len(PROJECTS)]
        extra = "".join(anchor(url, tr(label)) for label, url in p["extra"])
        src = REPO + "/blob/main/docs/js/" + (p["source"] or "interview.mjs")
        out += f"""
<div class="trail"><a href="{home}#projects">{svg("back")} {t("Proyectos", "Projects")}</a><span> / </span>{tr(p["name"])}</div>
<section class="case-head"><div><p class="eyebrow">{tr(p["field"])} &nbsp; / &nbsp; {index + 1:02d}</p>
<h1>{tr(p["title"])}</h1>{tags(p)}</div><p>{tr(p["lead"])}</p></section>
<section class="experiment" aria-labelledby="demo"><div class="demo-header"><div>
<h2 id="demo">{tr(p["demo"])}</h2><p>{tr(p["guide"])}</p></div>
{anchor(src, svg("code") + t(" Código", " Code"), "source")}</div>
<div id="app"><p>{t("Activa JavaScript para probar la demostración.", "Enable JavaScript to try the interactive demo.")}</p></div>
<p class="note">{tr(p["note"])}</p></section>
<section class="story"><div><h2>{t("Dentro del proyecto", "Inside the project")}</h2><div class="references">{extra}{anchor(REPO + "/tree/main/tests", t("Pruebas del portfolio", "Portfolio tests"))}</div></div><div>"""
        for key, label in (
            ("context", t("El problema", "The problem")),
            ("decision", t("Cómo lo resolví", "My approach")),
            ("limit", t("Qué conviene comprobar", "What to check")),
        ):
            out += f"<h3>{label}</h3><p>{tr(p[key])}</p>"
        out += f"""</div></section>
<a href="../{nxt["slug"]}/" class="next"><span class="eyebrow">{t("Siguiente proyecto", "Next project")}</span><strong>{tr(nxt["name"])} {svg("arrow")}</strong></a>"""
    out += f"""
</main>
<footer class="wrap"><span>{NAME}</span><div>{anchor(REPO, "GitHub")}{anchor(LINKEDIN, "LinkedIn")}</div></footer>
</body></html>
"""
    dest = ROOT / route / "index.html"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(out, encoding="utf-8")


if __name__ == "__main__":
    for lang in ("es", "en"):
        for item in [None] + PROJECTS:
            render(lang, item)
