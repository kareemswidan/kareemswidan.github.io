# Generates the designed CV PDF. Recovered from the machine it was written on;
# it was never committed, so the two PDFs it produces could not be corrected
# and had already fallen behind the web CV.
#
# Run: npm run cv:pdf   (needs Python and reportlab: pip install reportlab)

from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase.pdfmetrics import stringWidth
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph

REPO = Path(__file__).resolve().parents[2]
OUT = REPO / "Kareem_Swidan_Full_Stack_CV.pdf"
PHOTO = Path(__file__).resolve().parent / "kareem-swidan-portrait.jpeg"
PORTFOLIO = "https://kareemswidan.github.io/"

# The badge page is the part a reader can check: it carries the issuer, the
# holder's name and the issue date straight from IBM.
CERTIFICATIONS = [
    (
        "IBM RAG and Agentic AI Professional Certificate",
        "IBM via Coursera | August 2026",
        "https://www.credly.com/badges/1f0d6696-b967-4f76-87a7-1071183ed76e",
        "credly.com/badges/1f0d6696",
    ),
    (
        "IBM AI Developer Professional Certificate",
        "IBM via Coursera | August 2026",
        "https://www.credly.com/badges/b39026de-ade7-4b01-87b7-6b785c13248f",
        "credly.com/badges/b39026de",
    ),
]

W, H = A4
BLUE = colors.HexColor("#0758A5")
LIGHT_BLUE = colors.HexColor("#83AED5")
TEXT = colors.HexColor("#585858")
DARK = colors.HexColor("#272727")
LINE = colors.HexColor("#AFAFAF")
PALE = colors.HexColor("#F4F7FA")

styles = {
    "name": ParagraphStyle("name", fontName="Helvetica-Bold", fontSize=17.5, leading=20, textColor=BLUE),
    "role": ParagraphStyle("role", fontName="Helvetica-Bold", fontSize=9.2, leading=11, textColor=DARK),
    "contact": ParagraphStyle("contact", fontName="Helvetica", fontSize=8.3, leading=12, textColor=TEXT),
    "section": ParagraphStyle("section", fontName="Helvetica-Bold", fontSize=11.5, leading=14, textColor=BLUE),
    "body": ParagraphStyle("body", fontName="Helvetica", fontSize=9.0, leading=12.2, textColor=TEXT),
    "entry": ParagraphStyle("entry", fontName="Helvetica-Bold", fontSize=10.5, leading=13, textColor=BLUE),
    "meta": ParagraphStyle("meta", fontName="Helvetica-BoldOblique", fontSize=8.8, leading=11.5, textColor=colors.HexColor("#6D6D6D")),
    "small": ParagraphStyle("small", fontName="Helvetica", fontSize=8.4, leading=11.2, textColor=TEXT),
    "bullet": ParagraphStyle("bullet", fontName="Helvetica", fontSize=8.8, leading=11.6, leftIndent=12, firstLineIndent=-7, textColor=TEXT),
    "tag": ParagraphStyle("tag", fontName="Helvetica-Bold", fontSize=8.0, leading=10, textColor=BLUE),
}


def draw_paragraph(c, text, style, x, y, width, gap=0):
    p = Paragraph(text, style)
    _, height = p.wrap(width, H)
    p.drawOn(c, x, y - height)
    return y - height - gap


def section(c, title, y):
    y -= 6
    y = draw_paragraph(c, title.upper(), styles["section"], 28, y, W - 56, 3)
    c.setStrokeColor(LINE)
    c.setLineWidth(0.7)
    c.line(28, y, W - 28, y)
    return y - 11


def bullet(c, text, y, gap=2):
    return draw_paragraph(c, f"<bullet>&bull;</bullet>{text}", styles["bullet"], 38, y, W - 76, gap)


def link_buttons(c, links, y):
    x = 38
    height = 16
    bottom = y - height
    for label, url in links:
        width = max(59, stringWidth(label, "Helvetica-Bold", 7.8) + 23)
        c.setFillColor(PALE)
        c.setStrokeColor(LIGHT_BLUE)
        c.setLineWidth(0.8)
        c.roundRect(x, bottom, width, height, 5, fill=1, stroke=1)
        c.setFillColor(BLUE)
        c.setFont("Helvetica-Bold", 7.8)
        c.drawCentredString(x + width / 2, bottom + 5.1, label)
        c.linkURL(url, (x, bottom, x + width, bottom + height), relative=0)
        x += width + 7
    return bottom - 3


def entry(c, title, meta, body, y, bullets=(), links=()):
    y = draw_paragraph(c, title, styles["entry"], 28, y, W - 56, 1)
    if meta:
        y = draw_paragraph(c, meta, styles["meta"], 28, y, W - 56, 3)
    if body:
        y = draw_paragraph(c, body, styles["body"], 28, y, W - 56, 3)
    for item in bullets:
        y = bullet(c, item, y)
    if links:
        y = link_buttons(c, links, y)
    return y - 5


def page_decor(c, number):
    c.setFillColor(LIGHT_BLUE)
    c.rect(0, H - 51, 17, 51, fill=1, stroke=0)
    c.rect(W - 17, H - 51, 17, 51, fill=1, stroke=0)
    c.rect(0, 0, 17, 51, fill=1, stroke=0)
    c.rect(W - 17, 0, 17, 51, fill=1, stroke=0)
    c.setFillColor(colors.HexColor("#7B7B7B"))
    c.setFont("Helvetica", 7.5)
    c.drawRightString(W - 28, 17, f"Page {number} of 2")


def draw_round_photo(c, x, y, size):
    image = ImageReader(str(PHOTO))
    image_width, image_height = image.getSize()
    scale = max(size / image_width, size / image_height)
    draw_width = image_width * scale
    draw_height = image_height * scale
    draw_x = x + (size - draw_width) / 2
    # Bias the portrait downward inside the circular mask so the full hairline
    # and a small amount of background remain visible above the head.
    draw_y = y + (size - draw_height) / 2 - 7
    c.saveState()
    p = c.beginPath()
    p.circle(x + size/2, y + size/2, size/2 - 2)
    c.clipPath(p, stroke=0, fill=0)
    c.drawImage(image, draw_x, draw_y, draw_width, draw_height, mask="auto")
    c.restoreState()
    c.setStrokeColor(colors.HexColor("#C8C8C8"))
    c.setLineWidth(2.2)
    c.circle(x + size/2, y + size/2, size/2 - 1, stroke=1, fill=0)


def header(c):
    draw_round_photo(c, 30, H - 158, 98)
    y = H - 72
    y = draw_paragraph(c, "KAREEM SWIDAN", styles["name"], 150, y, W - 180, 2)
    y = draw_paragraph(c, "FULL-STACK DEVELOPER", styles["role"], 150, y, W - 180, 5)
    contact = (
        "<b>Phone:</b> +972 59 893 4925<br/>"
        "<b>Email:</b> <link href='mailto:kareemswidan11@gmail.com' color='#0758A5'>kareemswidan11@gmail.com</link><br/>"
        "<b>Location:</b> Gaza, Palestine<br/>"
        "<b>LinkedIn:</b> <link href='https://www.linkedin.com/in/kareem-swidan/' color='#0758A5'>kareem-swidan</link><br/>"
        "<b>GitHub:</b> <link href='https://github.com/kareemswidan' color='#0758A5'>github.com/kareemswidan</link>"
        " &nbsp;&nbsp; | &nbsp;&nbsp; <b>Portfolio:</b> "
        f"<link href='{PORTFOLIO}' color='#0758A5'>View Portfolio</link>"
    )
    draw_paragraph(c, contact, styles["contact"], 150, y, 405, 0)
    return H - 174


def compact_header(c):
    y = H - 45
    y = draw_paragraph(c, "KAREEM SWIDAN", styles["name"], 28, y, W - 56, 0)
    draw_paragraph(c, "FULL-STACK DEVELOPER  |  GAZA, PALESTINE", styles["role"], 28, y, W - 56, 0)
    c.setStrokeColor(LINE)
    c.line(28, H - 90, W - 28, H - 90)
    return H - 106


c = canvas.Canvas(str(OUT), pagesize=A4, pageCompression=1)
c.setTitle("Kareem Swidan - Full-Stack Developer CV")
c.setAuthor("Kareem Swidan")
c.setSubject("Professional Full-Stack Developer CV")

# Page 1
page_decor(c, 1)
y = header(c)
y = section(c, "About Me", y)
about = (
    "Full-Stack Developer and Applied Information Technology graduate based in Gaza, Palestine. "
    "I develop bilingual, responsive products using React, Next.js, TypeScript, Node.js, REST APIs, and relational databases. "
    "My portfolio includes six public products supported by 33 automated checks. "
    "My graduation project, SmartStay AI Palestine, is a three-role accommodation marketplace with AI-assisted planning, secure sessions, and database-level booking-conflict protection. "
    "Available immediately for remote and international Full-Stack Developer roles."
)
y = draw_paragraph(c, about, styles["body"], 28, y, W - 56, 4)

y = section(c, "Work Experience", y)
y = entry(
    c,
    "Web Development Intern - 180 Training Hours",
    "Electricity Company, Khan Younis  |  Aug 2023 - Sep 2023",
    "Contributed to an internal electricity-company web system as part of a development team, working with database-backed operational information.",
    y,
    (
        "Implemented responsive interface components and organized application data for reliable day-to-day use.",
        "Participated in functional testing, issue resolution, and team task coordination during the 180-hour placement.",
    ),
)

y = section(c, "Education and Training", y)
y = entry(
    c,
    "Bachelor's Degree in Applied Information Technology",
    "Al-Aqsa University - College of Computer & Information Technology  |  2025",
    "Final grade: <b>81.7%</b>.",
    y,
)
y = entry(
    c,
    "Graduation Project - SmartStay AI Palestine",
    "Individual Full-Stack Project  |  2025",
    "Designed and developed a bilingual marketplace for hotels, chalets, villas, resorts, and local stays across Palestine.",
    y,
    (
        "Implemented three role-based portals and nine relational database tables for customers, property owners, and administrators.",
        "Added AI-assisted recommendations, secure account sessions, property moderation, R2 image uploads, and database-level double-booking protection.",
        "Verified critical flows with 5/5 automated checks and deployed the production application on Cloudflare Workers.",
    ),
    links=(
        ("GitHub", "https://github.com/kareemswidan/smartstay-ai-palestine"),
        ("Live Demo", "https://smartstay-palestine.kareemswidan11.workers.dev/"),
    ),
)
y = entry(c, "Web Development Course", "Jan 2023 - Jul 2023", "Practical training in responsive interfaces and web application development.", y)
y = entry(c, "Entrepreneurship and Freelancing Course", "Oct 2022 - Nov 2022", "Training in client communication, project scoping, and freelance delivery.", y)
if y < 34:
    raise SystemExit(f"page 1 overflows: content ends at y={y:.1f}")
print(f"[page 1] free={y - 34:.1f}pt")
c.showPage()

# Page 2
page_decor(c, 2)
y = compact_header(c)
y = section(c, "Selected Projects", y)
y = entry(
    c,
    "SmartStay AI Palestine - Graduation Project",
    "Next.js, React, TypeScript, Cloudflare D1, Drizzle ORM, R2, Local AI",
    "Production accommodation marketplace with three role portals, nine relational tables, bilingual RTL support, secure sessions, AI trip planning, booking-conflict protection, and 5/5 automated checks.",
    y,
    links=(
        ("GitHub", "https://github.com/kareemswidan/smartstay-ai-palestine"),
        ("Live Demo", "https://smartstay-palestine.kareemswidan11.workers.dev/"),
    ),
)
y = entry(
    c,
    "Velora Mobility Marketplace",
    "Next.js 14, React, TypeScript, MySQL/MariaDB, Prisma ORM, Tailwind CSS",
    "Vehicle-services marketplace with three role portals, reservations, reviews, favorites, geolocation, inventory-aware checkout, bilingual navigation, and 6/6 automated checks.",
    y,
    links=(
        ("GitHub", "https://github.com/kareemswidan/velora-mobility-marketplace"),
        ("Live Demo", "https://kareem-product-suite.kareemswidan11.workers.dev/velora"),
    ),
)
y = entry(
    c,
    "LexiGuard AI",
    "Laravel, PHP, MySQL, Document AI, Sanctum, REST APIs",
    "Authenticated document-intelligence platform processing PDF, Word and TXT files, with text extraction, risk analysis, bilingual questions, ownership controls, administrator review, and 15/15 Laravel tests.",
    y,
    links=(
        ("GitHub", "https://github.com/kareemswidan/lexiguard-ai-laravel"),
        ("Live Demo", "https://kareem-product-suite.kareemswidan11.workers.dev/lexiguard"),
    ),
)

y = section(c, "Technical Skills", y)
skill_lines = [
    ("Core Front-End", "HTML5, CSS3, JavaScript, TypeScript, React, Next.js, Tailwind CSS, responsive design, RTL/LTR interfaces"),
    ("Core Back-End", "Node.js, Express.js, REST APIs, role-based workflows, secure server sessions"),
    ("Data & Cloud", "MySQL, PostgreSQL, Prisma ORM, Drizzle ORM, Cloudflare D1/R2, Supabase"),
    ("Additional", "PHP, Laravel, Vue.js, MongoDB, Firebase, Git, GitHub Actions, CI/CD, Postman, Linux, automated testing"),
]
for label, value in skill_lines:
    y = draw_paragraph(c, f"<b>{label}:</b> {value}", styles["small"], 28, y, W - 56, 3)

y = section(c, "Certifications", y)
for title, issuer, link, label in CERTIFICATIONS:
    y = draw_paragraph(c, title, styles["entry"], 28, y, W - 56, 1)
    y = draw_paragraph(
        c,
        f"{issuer} | <link href=\"{link}\" color=\"#0758A5\">Verify: {label}</link>",
        styles["meta"], 28, y, W - 56, 6,
    )

y = section(c, "Core Competencies", y)
for competency in (
    "End-to-end delivery from responsive UI and REST APIs to relational data models",
    "Bilingual Arabic and English products with RTL/LTR and mobile-first interfaces",
    "Role-based marketplace workflows for customers, owners, businesses, and administrators",
    "Functional testing, issue resolution, Git-based collaboration, and clear technical documentation",
):
    y = bullet(c, competency, y, 1)

y = section(c, "Language Skills", y)
y = draw_paragraph(c, "<b>Arabic:</b> Native  &nbsp;&nbsp;&nbsp; <b>English:</b> Upper-intermediate (B2, self-assessed - no formal certificate)", styles["body"], 28, y, W - 56, 3)

y = section(c, "Additional Information", y)
additional = (
    "<b>Availability:</b> Immediately &nbsp;&nbsp; | &nbsp;&nbsp; <b>Work preference:</b> Remote or international<br/>"
    "<b>Driving licence:</b> Valid"
)
y = draw_paragraph(c, additional, styles["body"], 28, y, W - 56, 0)

# The canvas does not paginate: anything drawn below the footer is still in the
# file and still extracts as text, it is just invisible. Adding a section is
# exactly how that happens, so fail loudly instead of shipping a cut-off CV.
FOOTER_TOP = 34
if y < FOOTER_TOP:
    raise SystemExit(
        f"page 2 overflows: content ends at y={y:.1f}, below the footer at {FOOTER_TOP}. "
        "Trim a section or tighten the styles."
    )

c.save()
print(f"{OUT}  (page 2 clears the footer by {y - FOOTER_TOP:.1f}pt)")
